// Source 1925 Khemraj, pp97–104: explicit amanta position/lagna, lambana,
// corrected tribhona and nati, magnitudes, separately recalculated contacts.
import {assertInteger} from '../core/validate.mjs';
import {krantiKhemraj} from '../triprashna/kranti-khemraj.mjs';
import {chalanaKhemraj,eclipseSharaKhemraj} from '../chandragrahana/parva-khemraj.mjs';
import {tribhonaKhemraj,solarLambanaKhemraj,solarLambanaCorrectionsKhemraj,solarNatiKhemraj,
  solarEclipseMagnitudeKhemraj,solarContactPalaKhemraj} from '../suryagrahana/parva-khemraj.mjs';
const CIRCLE=1296000;
const mod=n=>((n%CIRCLE)+CIRCLE)%CIRCLE;
const allowed=['amantaPala','sunVikala','nodeVikala','lagnaVikala','latitudeVikala','ayanamshaVikala',
  'sunSpeedVikala','moonSpeedVikala','sharaRounding'];

/** Caller supplies verified source amanta, lagna, signed north-positive latitude,
 * ayanamsha and speeds. The p100 whole vs p101 nearest shara is explicit.
 * This is not a Gregorian date search or actual solar eclipse visibility.
 */
export function solarParvaKhemraj(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
  for(const k of Object.keys(input))if(!allowed.includes(k))throw new Error('Unsupported input: '+k);
  const {amantaPala,sunVikala,nodeVikala,lagnaVikala,latitudeVikala,ayanamshaVikala,
    sunSpeedVikala,moonSpeedVikala,sharaRounding}=input;
  assertInteger('amantaPala',amantaPala,{min:0,max:3599});
  for(const [k,v] of Object.entries({sunVikala,nodeVikala,lagnaVikala,ayanamshaVikala}))
    assertInteger(k,v,{min:0,max:CIRCLE-1});
  assertInteger('latitudeVikala',latitudeVikala,{min:-323999,max:323999});
  assertInteger('sunSpeedVikala',sunSpeedVikala,{min:1});
  assertInteger('moonSpeedVikala',moonSpeedVikala,{min:sunSpeedVikala+1});
  if(!['truncated','nearest'].includes(sharaRounding))throw new Error('Explicit sharaRounding: truncated or nearest required');
  const nataFor=tribhona=>{
    const kranti=krantiKhemraj((tribhona+ayanamshaVikala)/3600);
    return {kranti,nataVikala:Math.round(kranti.deg*3600)-latitudeVikala};
  };
  const tribhona=tribhonaKhemraj(lagnaVikala);
  const nata=nataFor(tribhona);
  const lambana=solarLambanaKhemraj({nataVikala:nata.nataVikala,tribhonaVikala:tribhona,sunVikala});
  const corrected=solarLambanaCorrectionsKhemraj({lambanaPala:lambana.signedLambanaPala,
    vyangyaVikala:mod(sunVikala-nodeVikala),tribhonaVikala:tribhona,amantaPala});
  const correctedNata=nataFor(corrected.correctedTribhonaVikala);
  const nati=solarNatiKhemraj(correctedNata.nataVikala);
  const shara=eclipseSharaKhemraj({sunDeg:corrected.correctedVyangyaVikala/3600,nodeDeg:0});
  const sharaMagnitude=sharaRounding==='nearest'?Math.round(shara.bhuja*11/7*60):shara.sharaPratiAngula;
  // The helper's direction is zero when its truncated magnitude is zero.
  // Derive direction from the unrounded corrected angle for nearest rounding.
  const sharaDirection=sharaMagnitude===0?'शून्य':corrected.correctedVyangyaVikala<CIRCLE/2?'उत्तर':'दक्षिण';
  const signedSharaPratiAngula=sharaDirection==='दक्षिण'?-sharaMagnitude:sharaMagnitude;
  const magnitude=solarEclipseMagnitudeKhemraj({sunSpeedVikala,moonSpeedVikala,
    sharaPratiAngula:signedSharaPratiAngula,natiPratiAngula:nati.signedNatiPratiAngula});
  const contactAt=sign=>{
    const offsetPala=sign*magnitude.sthitiPala;
    const tribhonaVikala=mod(tribhona+offsetPala*360);
    const moved=chalanaKhemraj({grahaDeg:sunVikala/3600,signedSpeedVikala:sunSpeedVikala,signedPala:offsetPala});
    const contactSunVikala=mod(sunVikala+moved.moveVikala);
    const contactNata=nataFor(tribhonaVikala);
    return {offsetPala,tribhonaVikala,sunVikala:contactSunVikala,nata:contactNata,
      lambana:solarLambanaKhemraj({nataVikala:contactNata.nataVikala,tribhonaVikala,sunVikala:contactSunVikala})};
  };
  let contacts=null,contactStages=null;
  if(magnitude.reportable&&magnitude.sthitiPala>0){
    const sparsha=contactAt(-1),moksha=contactAt(1);
    contacts=solarContactPalaKhemraj({amantaPala,sthitiPala:magnitude.sthitiPala,
      sparshaLambanaPala:sparsha.lambana.signedLambanaPala,mokshaLambanaPala:moksha.lambana.signedLambanaPala});
    contactStages={sparsha,moksha};
  }
  // Keep signed offsets, never wrap them as if observed on this civil date.
  return {source:'grahalaghava-khemraj-1925',scope:'explicit source amanta and recalculated contact estimates, not civil date or visibility',
    amantaPala,tribhona,nata,lambana,corrected,correctedNata,nati,
    shara:{bhuja:shara.bhuja,direction:sharaDirection,truncatedPratiAngula:shara.sharaPratiAngula,
      signedPratiAngula:signedSharaPratiAngula,rounding:sharaRounding},
    magnitude,contacts,contactStages};
}
