// Offline checks of the exact FIELD-002 payloads against existing product code.
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { expectedReplicaSet, verifyReplicaSet, backendAppId, SITES, TAG, WINDOW, marker, payloads } from './field002.mjs';
import { isOfferMatchableForPush } from '../utils/offerPolicy.js';
// Synthetic inputs only. No .env, MongoClient, doctl or API calls.
const sample = 'atlas-example-shard-0';
for (const value of [undefined, '', ' ', '*', 'atlas-', sample + ' ', sample + '\n', 42]) {
  assert.throws(() => expectedReplicaSet({ FIELD002_EXPECTED_REPLICA_SET: value }), /Invalid FIELD002/);
}
const expected = expectedReplicaSet({ FIELD002_EXPECTED_REPLICA_SET: sample });
assert.equal(expected, sample);
verifyReplicaSet(sample, expected);
for (const actual of [undefined, '', 'atlas-other-shard-0']) {
  assert.throws(() => verifyReplicaSet(actual, expected), /Unexpected MongoDB/);
}
for (const id of [undefined, '', '00000000-0000-0000-0000-000000000000']) {
  assert.throws(() => backendAppId({ FIELD002_BACKEND_APP_ID: id }), /Invalid FIELD002/);
}

mongoose.set('autoIndex',false);mongoose.set('autoCreate',false);
const {default:Provider}=await import('../models/Provider.js');
const {default:Offer}=await import('../models/Offer.js');
const require=createRequire(new URL('../../mobile/package.json',import.meta.url));
const ts=require('typescript');
async function load(file){const source=await readFile(new URL(file,import.meta.url),'utf8');const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;return import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));}
const active=await load('../../mobile/utils/isOfferActiveNow.ts'), interests=await load('../../mobile/utils/interests.ts');
let schemas=0,timeChecks=0,interestChecks=0,radiusChecks=0;
for(const s of SITES){
 const args={ownerId:'000000000000000000000001',categoryId:'000000000000000000000002',subcategoryId:'000000000000000000000003',providerId:'000000000000000000000004'};
 const p=payloads(s,args);assert.deepEqual(p,payloads(s,args));
 assert.ok(p.provider.description.includes(marker(s)));assert.equal(p.offer.demoSeedTag,TAG);
 assert.ok(p.provider.name.startsWith('TEST '));assert.ok(p.offer.name.startsWith('TEST '));assert.ok(p.offer.name.includes('fiktiv'));
 assert.equal(p.offer.description.length<=250,true);assert.deepEqual(p.provider.location,p.offer.location);
 await new Provider(p.provider).validate();await new Offer(p.offer).validate();schemas+=2;
 for(const instant of [WINDOW.from,'2026-11-21T03:00:00+01:00',WINDOW.to]){
  const now=new Date(instant);assert.equal(active.isOfferActiveNow(p.offer,'Europe/Vienna',now),true);assert.equal(isOfferMatchableForPush(p.offer,{now,distanceMeters:0}),true);timeChecks++;
 }
 for(const instant of ['2026-11-19T23:59:59+01:00','2026-11-23T00:00:00+01:00']){
  const now=new Date(instant);assert.equal(active.isOfferActiveNow(p.offer,'Europe/Vienna',now),false);assert.equal(isOfferMatchableForPush(p.offer,{now,distanceMeters:0}),false);timeChecks++;
 }
 assert.equal(interests.matchesInterests(p.offer,new Set([s.interest])),true);assert.equal(interests.matchesInterests(p.offer,new Set(['tennis'])),false);interestChecks+=2;
 assert.equal(isOfferMatchableForPush(p.offer,{now:new Date('2026-11-21T12:00:00+01:00'),distanceMeters:s.radius-1}),true);
 assert.equal(isOfferMatchableForPush(p.offer,{now:new Date('2026-11-21T12:00:00+01:00'),distanceMeters:s.radius+600}),false);radiusChecks+=2;
}
console.log(JSON.stringify({schemas,timeChecks,interestChecks,radiusChecks,repeatablePayloads:true,mongoConnected:false,productionWrites:0,notificationsSent:0}));
