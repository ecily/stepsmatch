// Existing API workflow for the explicitly authorized public FIELD-002 test.
// Default: read-only preflight. --apply creates at most 3 providers + 3 offers.
// No server/job import, native DB writes, updates, deletes, index or NDA changes.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile, open, unlink } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import mongoose from 'mongoose';
import { isOfferMatchableForPush } from '../utils/offerPolicy.js';

export const TAG = 'stepsmatch_field_002_gratwein_v1';
export const API = 'https://api.stepsmatch.com/api';
export const WINDOW = { from: '2026-11-20T00:00:00+01:00', to: '2026-11-22T23:59:59+01:00' };
export const SITES = [
  { key:'p1', name:'TEST Café Gratwein', offer:'TEST Kaffee und Kuchen – 4,90 € – fiktiv', sub:'Cafe', interest:'cafe', point:[15.318235,47.1292998], radius:100, address:'TEST-Ort Hauptplatz Gratwein; öffentlicher Kartenanker, kein Betrieb' },
  { key:'p2', name:'TEST Restaurant Judendorf', offer:'TEST Mittagsmenü – 9,90 € – fiktiv', sub:'Restaurant', interest:'restaurant', point:[15.34405,47.11842], radius:150, address:'TEST-Ort Bahnhof Judendorf-Straßengel; öffentlicher Vorplatz, kein Betrieb' },
  { key:'p3', name:'TEST Bäckerei Gratwein', offer:'TEST Frühstücksaktion – 3,90 € – fiktiv', sub:'Baeckerei', interest:'baeckerei', point:[15.32277,47.1294], radius:100, address:'TEST-Ort Bahnhof Gratwein-Gratkorn; öffentlicher Vorplatz, kein Betrieb' },
];
export const marker = s => `${TAG}:${s.key}:provider`;
export function payloads(s, { ownerId, categoryId, subcategoryId, providerId }) {
  const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const location={type:'Point',coordinates:[...s.point]};
  return {
    provider:{name:s.name,user:String(ownerId),category:'Gastronomie',categoryId:String(categoryId),address:s.address,
      description:`[${marker(s)}] FIKTIVER TESTANBIETER für den öffentlichen Pre-Alpha-Feldtest. Kein realer Betrieb, keine Einlösung, kein Verkauf.`,location,radiusMeters:s.radius},
    offer:{provider:String(providerId),category:'Gastronomie',subcategory:s.sub,categoryId:String(categoryId),subcategoryId:String(subcategoryId),
      name:s.offer,description:'FIKTIVES TESTANGEBOT. Preis nur Testinhalt: keine Einlösung, kein Verkauf, keine reale Leistung. Öffentlicher Standort-/Geofence-Test.',
      demoSeedTag:TAG,demoKey:`${s.key}:offer`,demoLabel:'TEST · FIKTIV · keine Einlösung · kein Partnerbetrieb',
      contentType:'official_test_provider',contentKind:'demo_offer_without_claim',publicVisibility:'active_public_demo',pushEligibility:'eligible_normal',suggestedPushPriority:'normal',
      interestsRequired:[s.interest],radius:s.radius,location,images:[],geoValidity:'point_radius',
      validDates:{...WINDOW},validFrom:WINDOW.from,validTo:WINDOW.to,validDays:days,activeDays:days,
      validTimes:{from:'00:00',to:'23:59'},activeTimeWindows:[{from:'00:00',to:'23:59'}],
      riskNote:'Öffentlicher, ausdrücklich freigegebener Pre-Alpha-Test. Fiktiver Anbieter/Testpreis; keine Waren, Leistungen oder Partnerschaft.'}
  };
}
const stable=v=>JSON.stringify(v,(_,x)=>x&&x._bsontype==='ObjectId'?String(x):x);
function contains(actual, expected, path='') {
  if(expected&&typeof expected==='object'&&!Array.isArray(expected)) {
    for(const [k,v] of Object.entries(expected)) contains(actual?.[k],v,`${path}.${k}`);
  } else if(/validDates\.(from|to)$|validFrom$|validTo$/.test(path)) assert.equal(+new Date(actual),+new Date(expected),path);
  else assert.equal(stable(actual),stable(expected),path);
}
// Validate before reading .env, creating a lock or connecting to any service.
export function expectedReplicaSet(env) {
  const name = env.FIELD002_EXPECTED_REPLICA_SET;
  if (typeof name !== 'string' || name.length > 64 || !/^atlas-[a-zA-Z0-9]+-shard-[0-9]+$/.test(name)) {
    throw new Error('Invalid FIELD002_EXPECTED_REPLICA_SET');
  }
  return name;
}

export function verifyReplicaSet(actual, expected) {
  if (!actual || actual !== expected) throw new Error('Unexpected MongoDB replica set');
}

// Preserve the original single-app restriction without publishing the app ID.
export function backendAppId(env) {
  const id = env.FIELD002_BACKEND_APP_ID;
  if (typeof id !== 'string' || createHash('sha256').update(id).digest('hex') !== 'be4a578ca03aa4fdc489835123c3a6e59b13e36621ed560ee2d5d3c1c7269c1d') {
    throw new Error('Invalid FIELD002_BACKEND_APP_ID');
  }
  return id;
}

async function run() {
  const expectedSet = expectedReplicaSet(process.env);
  const appId = backendAppId(process.env);
  const mode=process.argv[2]||'--check';
  assert.ok(['--check','--apply','--verify'].includes(mode),'mode');
  const email=String(process.env.FIELD002_OWNER_EMAIL||'').trim().toLowerCase();
  assert.ok(email.includes('@'),'FIELD002_OWNER_EMAIL required locally');
  const require=createRequire(import.meta.url);
  const {MongoClient,ObjectId}=require('mongodb');
  const cfg=require('dotenv').parse(await readFile(new URL('../.env',import.meta.url)));
  const client=new MongoClient(cfg.MONGO_URI,{serverSelectionTimeoutMS:15000,retryWrites:false});
  const root=new URL('../../',import.meta.url), manifestURL=new URL('temp_field_002_run.json.tmp',root), lockURL=new URL('temp_field_002.lock.tmp',root);
  let lock;
  const result={mode,startedAt:new Date().toISOString(),created:{providers:0,offers:0},writesVia:'existing authenticated API only',sites:[]};
  const save=()=>writeFile(manifestURL,JSON.stringify(result,null,2),'utf8');
  try {
    if(mode==='--apply')lock=await open(lockURL,'wx');
    await client.connect();const db=client.db();
    assert.equal(db.databaseName,'stepsmatch');verifyReplicaSet((await db.admin().command({hello:1})).setName, expectedSet);
    const env={...process.env};delete env.DIGITALOCEAN_ACCESS_TOKEN;
    const raw=JSON.parse(execFileSync('doctl',['apps','get',appId,'-o','json'],{encoding:'utf8',env,windowsHide:true,maxBuffer:16000000}));
    const app=Array.isArray(raw)?raw[0]:raw;
    const effective=Object.fromEntries([...(app.spec.envs||[]),...(app.spec.services[0].envs||[])].map(e=>[e.key,e.value]));
    assert.equal(effective.MONGO_URI,cfg.MONGO_URI,'production Mongo identity');assert.equal(app.active_deployment.phase,'ACTIVE');
    result.backendSha=app.active_deployment.services[0].source_commit_hash;
    assert.equal(result.backendSha,'2fd96caa4418d70d0d2d1d03fd97887d86a3f36b','reviewed backend source');
    const users=await db.collection('users').find({email},{projection:{_id:1,emailVerified:1,interests:1}}).toArray();
    assert.equal(users.length,1,'unique owner');const owner=users[0];assert.equal(owner.emailVerified,true,'verified owner');
    const testers=await db.collection('testers').find({email,status:'accepted',ndaVersion:'v1.0',acceptedAt:{$type:'date'}},{projection:{key:1}}).toArray();
    assert.equal(testers.length,1,'existing accepted operator tester');const key=testers[0].key;
    const request=async(path,{body,method='GET'}={})=>{
      assert.ok(method==='GET'||(mode==='--apply'&&method==='POST'&&['/providers','/offers'].includes(path)),'request scope');
      const r=await fetch(API+path,{method,redirect:'error',signal:AbortSignal.timeout(45000),headers:{'Content-Type':'application/json','X-Tester-Key':key},...(body?{body:JSON.stringify(body)}:{})});
      assert.ok(r.headers.get('content-type')?.includes('application/json'),`JSON ${path}`);
      const json=await r.json();assert.ok(r.ok,`HTTP ${r.status} ${path}`);return json;
    };
    await request('/testers/session');await request('/health');await request('/location/ping');
    const cats=await db.collection('categories').find({slug:'gastronomie'}).toArray();assert.equal(cats.length,1,'category');
    const cat=cats[0], contexts=[];
    mongoose.set('autoIndex',false);mongoose.set('autoCreate',false);
    const {default:Provider}=await import('../models/Provider.js');const {default:Offer}=await import('../models/Offer.js');
    const candidates=await db.collection('providers').find({$or:[{name:{$in:SITES.map(s=>s.name)}},{description:{$regex:TAG}},{demoSeedTag:TAG}]}).toArray();
    const existingOffers=await db.collection('offers').find({$or:[{demoSeedTag:TAG},{name:{$in:SITES.map(s=>s.offer)}}]}).toArray();
    assert.ok(candidates.length<=3&&existingOffers.length<=3,'maximum seed scope');
    for(const s of SITES){
      const subs=await db.collection('subcategories').find({category:cat._id,slug:s.interest}).toArray();assert.equal(subs.length,1,'subcategory');
      const ps=candidates.filter(p=>p.name===s.name);assert.ok(ps.length<=1,'duplicate provider');const p=ps[0];
      const providerId=p?String(p._id):createHash('sha256').update(marker(s)).digest('hex').slice(0,24);
      const planned=payloads(s,{ownerId:owner._id,categoryId:cat._id,subcategoryId:subs[0]._id,providerId});
      await new Provider(planned.provider).validate();await new Offer(planned.offer).validate();
      if(p)contains(p,planned.provider);
      const os=existingOffers.filter(o=>o.demoSeedTag===TAG&&o.demoKey===`${s.key}:offer`);assert.ok(os.length<=1,'duplicate offer marker');const o=os[0];
      if(o){assert.ok(p,'offer without seed provider');contains(o,planned.offer);}
      assert.ok(!existingOffers.some(x=>x.name===s.offer&&String(x._id)!==String(o?._id)),'offer name collision');
      assert.ok((owner.interests||[]).map(v=>v.toLowerCase()).includes(s.interest),'owner interest');
      if(mode==='--apply')assert.equal(isOfferMatchableForPush(planned.offer,{now:new Date(),distanceMeters:0}),true,'active public window');
      contexts.push({s,p,o,planned});
    }
    assert.equal(candidates.length,contexts.filter(c=>c.p).length,'unrecognized provider marker');
    assert.equal(existingOffers.length,contexts.filter(c=>c.o).length,'unrecognized offer marker');
    const digestDocs=docs=>createHash('sha256').update(docs.map(stable).sort().join('\n')).digest('hex');
    const protectedSnapshot=async()=>Object.fromEntries(await Promise.all(['users','testers','categories','subcategories','providers','offers'].map(async name=>{
      const filter=name==='providers'?{description:{$not:new RegExp(TAG)}}:name==='offers'?{demoSeedTag:{$ne:TAG}}:{};
      return [name,digestDocs(await db.collection(name).find(filter).toArray())];
    })));
    const before=await protectedSnapshot();
    const tokens=await db.collection('pushtokens').find({userId:owner._id},{projection:{valid:1,disabled:1,deviceId:1,lastHeartbeatAt:1,lastLocationAt:1}}).toArray();
    result.heartbeatSample={observedAt:new Date().toISOString(),tokenRows:tokens.length,active:tokens.filter(t=>t.valid!==false&&!t.disabled).length,newestHeartbeat:tokens.map(t=>t.lastHeartbeatAt).filter(Boolean).sort().at(-1)};
    result.preflight={mongo:'OK',cluster:'confirmed',schemas:6,existingProviders:candidates.length,existingOffers:existingOffers.length,window:WINDOW,operatorNda:'accepted; unchanged',publicPushAccepted:true};
    if(mode==='--apply'&&lock)await save();
    for(const ctx of contexts){
      const {s,planned}=ctx;let p=ctx.p,o=ctx.o;
      if(mode==='--apply'&&!p){
        // Recheck immediately before the POST; never retry an uncertain write.
        assert.equal(await db.collection('providers').countDocuments({name:s.name}),0,'provider appeared');
        p=await request('/providers',{method:'POST',body:planned.provider});assert.ok(p._id);contains(p,planned.provider);
        result.created.providers++;result.sites.push({key:s.key,providerId:String(p._id),offerId:null,providerCreated:true,offerCreated:false});await save();
      }
      if(mode==='--apply'&&!o){
        assert.equal(await db.collection('offers').countDocuments({demoSeedTag:TAG,demoKey:`${s.key}:offer`}),0,'offer appeared');
        const body={...planned.offer,provider:String(p._id)};
        const response=await request('/offers',{method:'POST',body});o=response.offer||response;assert.ok(o._id);contains(o,body);
        result.created.offers++;
        const row=result.sites.find(x=>x.key===s.key)||{key:s.key,providerId:String(p._id),offerId:String(o._id),providerCreated:false};
        row.offerId=String(o._id);row.offerCreated=true;row.notify={ok:response.notify?.ok,sent:response.notify?.sent,tried:response.notify?.tried,reason:response.notify?.reason};
        if(!result.sites.includes(row))result.sites.push(row);await save();
      }
      if(mode!=='--apply'||!result.sites.some(x=>x.key===s.key))result.sites.push({key:s.key,providerId:p?String(p._id):null,offerId:o?String(o._id):null,present:!!o});
      if(mode==='--verify'||(mode==='--apply'&&p&&o)){
        assert.ok(p&&o,'complete test set');
        const id=String(o._id);
        const pp=await db.collection('providers').findOne({_id:new ObjectId(p._id)}),oo=await db.collection('offers').findOne({_id:new ObjectId(id)});
        contains(pp,planned.provider);contains(oo,{...planned.offer,provider:String(p._id)});
        const list=await request(`/offers?activeNow=1&withProvider=1&interests=${s.interest}&lat=${s.point[1]}&lng=${s.point[0]}&maxDistanceM=8000&limit=100`);
        const rows=Array.isArray(list)?list:list.data||list.offers||list.docs||[];assert.ok(rows.some(x=>String(x._id)===id),'inside feed');
        const outside=await request(`/offers?activeNow=1&interests=${s.interest}&lat=${s.point[1]+0.006}&lng=${s.point[0]}&maxDistanceM=8000&limit=100`);
        const out=Array.isArray(outside)?outside:outside.data||outside.offers||outside.docs||[];assert.ok(!out.some(x=>String(x._id)===id),'outside feed');
        const gf=await request(`/offers/nearby-geofence?lat=${s.point[1]}&lng=${s.point[0]}&maxDistance=5000&limit=100`);assert.ok(gf.geofences?.some(x=>x.offerId===id),'API geofence candidate');
        const actual=await request('/offers?withProvider=1&fields=_id,title,name,location,provider,radius,validTimes,validDays,validDates');
        const ar=Array.isArray(actual)?actual:actual.data||[];assert.ok(ar.some(x=>String(x._id)===id),'active initializer candidate');
      }
    }
    assert.deepEqual(await protectedSnapshot(),before,'unrelated business, user and NDA documents unchanged');
    result.protectedDocumentsUnchanged=true;result.finishedAt=new Date().toISOString();
    if(mode==='--apply')await save();
    console.log(JSON.stringify(result,null,2));
  }catch(e){
    result.error={type:e.name,code:e.code||'CHECK_FAILED',check:e instanceof assert.AssertionError?e.message.split('\n')[0].slice(0,140):'operation_failed'};
    if(mode==='--apply'&&lock)await save();
    console.log(JSON.stringify(result,null,2));process.exitCode=1;
  }finally{await client.close();if(lock){await lock.close();await unlink(lockURL);}}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await run();
