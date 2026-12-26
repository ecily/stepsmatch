// Offline planning only. No database, filesystem write, network or notification API.
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export const SEED_TAG = 'stepsmatch_field_001_gratwein_v1';
export const SITES = Object.freeze([
  { key:'gratwein-cafe', name:'TEST Café Ortszentrum Gratwein', offer:'TEST Kaffee/Kuchen – keine Einlösung', subcategory:'Cafe', interest:'cafe', coordinates:[15.318235,47.1292998], radius:100, source:'https://www.openstreetmap.org/node/1147616136' },
  { key:'judendorf-restaurant', name:'TEST Restaurant Bahnhof Judendorf', offer:'TEST Mittagsmenü – keine Einlösung', subcategory:'Restaurant', interest:'restaurant', coordinates:[15.34405,47.11842], radius:150, source:'https://bahnhof.oebb.at/de/steiermark/judendorf-strassengel' },
  { key:'gratwein-baeckerei', name:'TEST Baeckerei Bahnhof Gratwein-Gratkorn', offer:'TEST Frühstücksaktion – keine Einlösung', subcategory:'Baeckerei', interest:'baeckerei', coordinates:[15.32277,47.1294], radius:100, source:'https://bahnhof.oebb.at/de/steiermark/gratwein-gratkorn' },
]);
const objectId = key => createHash('sha256').update(SEED_TAG+':'+key).digest('hex').slice(0,24);
const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export function buildPlan({ownerId,validFrom,validTo}) {
  if(!/^[a-f0-9]{24}$/i.test(ownerId||''))throw Error('A valid existing owner ID is required locally.');
  for(const value of [validFrom,validTo])if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(value||''))throw Error('Explicit ISO dates with time zone required.');
  const from=new Date(validFrom),to=new Date(validTo);
  if(!Number.isFinite(+from)||!Number.isFinite(+to)||to<=from||to-from>74*3600000)throw Error('Use a positive window of at most three local days.');
  const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Vienna',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  if(fmt.format(from)!=='00:00:00'||fmt.format(to)!=='23:59:59')throw Error('Use whole Europe/Vienna days, from 00:00:00 to 23:59:59.');
  const providers=[],offers=[];
  for(const site of SITES){
    const providerId=objectId(site.key+':provider'),offerId=objectId(site.key+':offer');
    const common={demoSeedTag:SEED_TAG,demoLabel:'TEST – FIKTIV – kein echtes Angebot, kein Partnerbetrieb',publicVisibility:'silent_admin_only',contentType:'official_test_provider',sourceUrl:site.source};
    providers.push({_id:providerId,...common,demoKey:site.key+':provider',name:site.name,user:ownerId,address:'Öffentlicher Testpunkt: '+site.name.replace(/^TEST /,''),category:'Gastronomie',subcategory:site.subcategory,description:'FIKTIVER TESTANBIETER. Keine Waren, Preise oder Leistungen erhältlich.',radiusMeters:site.radius,location:{type:'Point',coordinates:[...site.coordinates]}});
    offers.push({_id:offerId,...common,demoKey:site.key+':offer',provider:providerId,name:site.offer,description:'FIKTIVES TESTANGEBOT für Standort-/Geofence-Prüfung. Keine Einlösung, kein Verkauf, keine echte Verfügbarkeit.',category:'Gastronomie',subcategory:site.subcategory,interestsRequired:[site.interest],contentKind:'demo_offer_without_claim',pushEligibility:'in_app_only',suggestedPushPriority:'normal',radius:site.radius,geoValidity:'point_radius',validDates:{from:from.toISOString(),to:to.toISOString()},validFrom:from.toISOString(),validTo:to.toISOString(),validDays:[...days],activeDays:[...days],validTimes:{from:'00:00',to:'23:59'},activeTimeWindows:[{from:'00:00',to:'23:59'}],location:{type:'Point',coordinates:[...site.coordinates]},riskNote:'QUARANTÄNE. Nicht importieren/aktivieren, bevor Empfängerisolierung auf allen Backend- und Mobile-Pfaden freigegeben und geprüft ist.',images:[],foundCounter:0});
  }
  return {mode:'OFFLINE_PLAN_NOT_AUTHORIZATION',productionSeedBlocked:true,reason:'Current production has no per-user field-test audience gate, including local notifications.',seedTag:SEED_TAG,timeZone:'Europe/Vienna',requiredBeforeAnyImport:['Separate seed authorization','Implemented and verified audience isolation for authenticated test user; preferably pinned Android device','Resolve categoryId/subcategoryId by current taxonomy; verify owner and test user'],proposedAudienceRequirement:{fieldName:'fieldTestUserId',value:ownerId,implemented:false,belongsInPayloadOnlyAfterApprovedSchemaChange:true},providers,offers};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    if(process.argv.slice(2).some(x=>['--apply','--seed','--cleanup','--activate'].includes(x)))throw Error('Write/activation modes do not exist.');
    const [ownerId,validFrom,validTo]=process.argv.slice(2);
    console.log(JSON.stringify(buildPlan({ownerId,validFrom,validTo}),null,2));
  }catch(error){console.error(error.message);process.exitCode=1;}
}
