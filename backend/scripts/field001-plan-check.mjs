// Isolated checks: no MongoDB connection, no server/jobs, no sends.
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { buildPlan, SITES } from './field001-plan.mjs';
import { isOfferMatchableInApp,isOfferMatchableForPush } from '../utils/offerPolicy.js';
mongoose.set('autoIndex',false);mongoose.set('autoCreate',false);
const {default:Provider}=await import('../models/Provider.js');
const {default:Offer}=await import('../models/Offer.js');
const mobileRequire=createRequire(new URL('../../mobile/package.json',import.meta.url));
const ts=mobileRequire('typescript');
async function loadMobile(file){const source=await readFile(new URL(file,import.meta.url),'utf8');const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;return import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));}
const mobileActive=await loadMobile('../../mobile/utils/isOfferActiveNow.ts');
const mobileInterests=await loadMobile('../../mobile/utils/interests.ts');
const args={ownerId:'000000000000000000000001',validFrom:'2026-11-21T00:00:00+01:00',validTo:'2026-11-23T23:59:59+01:00'};
const plan=buildPlan(args);assert.deepEqual(plan,buildPlan(args));
assert.equal(plan.providers.length,3);assert.equal(plan.offers.length,3);
assert.equal(new Set([...plan.providers,...plan.offers].map(d=>d._id)).size,6);
for(const p of plan.providers)await new Provider(p).validate();
let quarantineChecks=0,compatibilityChecks=0;
for(const [i,o] of plan.offers.entries()){
 await new Offer(o).validate();assert.equal(o.provider,plan.providers[i]._id);
 assert.deepEqual(o.location,plan.providers[i].location);
 const mid=new Date('2026-11-22T12:00:00+01:00');
 assert.equal(isOfferMatchableInApp(o,{now:mid,distanceMeters:10}),false);
 assert.equal(isOfferMatchableForPush(o,{now:mid,distanceMeters:10}),false);quarantineChecks++;
 // Synthetic activation illustrates compatibility, not recipient isolation.
 const active={...o,publicVisibility:'active_public_demo',pushEligibility:'eligible_normal'};
 for(const instant of ['2026-11-21T00:00:00+01:00','2026-11-22T03:00:00+01:00','2026-11-23T23:59:59+01:00']){
  const now=new Date(instant);assert.equal(isOfferMatchableInApp(active,{now,distanceMeters:20}),true);assert.equal(mobileActive.isOfferActiveNow(active,'Europe/Vienna',now),true);compatibilityChecks++;
 }
 for(const instant of ['2026-11-20T23:59:59+01:00','2026-11-24T00:00:00+01:00']){
  const now=new Date(instant);assert.equal(isOfferMatchableInApp(active,{now,distanceMeters:20}),false);assert.equal(mobileActive.isOfferActiveNow(active,'Europe/Vienna',now),false);compatibilityChecks++;
 }
 assert.equal(mobileInterests.matchesInterests(active,new Set([SITES[i].interest])),true);
 assert.equal(isOfferMatchableForPush(active,{now:mid,distanceMeters:20}),true);
 const inAppOnly={...active,pushEligibility:'in_app_only'};
 assert.equal(isOfferMatchableForPush(inAppOnly,{now:mid,distanceMeters:20}),false);
 assert.equal(isOfferMatchableInApp(inAppOnly,{now:mid,distanceMeters:20}),true);
 assert.equal(mobileActive.isOfferActiveNow(inAppOnly,'Europe/Vienna',mid),true);
 assert.equal(mobileInterests.matchesInterests(inAppOnly,new Set([SITES[i].interest])),true);
}
assert.throws(()=>buildPlan({...args,validFrom:'2026-11-21T10:00:00+01:00'}));
assert.throws(()=>buildPlan({...args,validTo:'2026-11-20T23:59:59+01:00'}));
assert.throws(()=>buildPlan({...args,validTo:'2026-12-20T23:59:59+01:00'}));
const distance=(a,b)=>{const r=x=>x*Math.PI/180;const dl=r(b[1]-a[1]),dn=r(b[0]-a[0]);return 6371000*2*Math.asin(Math.sqrt(Math.sin(dl/2)**2+Math.cos(r(a[1]))*Math.cos(r(b[1]))*Math.sin(dn/2)**2));};
console.log(JSON.stringify({schemas:'6/6 valid offline',deterministic:true,quarantineChecks,backendMobileTimeChecks:compatibilityChecks,interestChecks:3,inAppOnlyStillPassesMobileTimeAndInterests:3,invalidWindowChecks:3,pairs:SITES.flatMap((a,i)=>SITES.slice(i+1).map(b=>({a:a.key,b:b.key,meters:Math.round(distance(a.coordinates,b.coordinates)),baseCirclesOverlap:distance(a.coordinates,b.coordinates)<a.radius+b.radius}))),mongoConnected:false,productionWrites:0,notificationsSent:0}));
