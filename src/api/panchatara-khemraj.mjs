// Original Khemraj 1925 printed pp7–18 and 32–52.
// Source-only means (no later Director-specific inner-planet dhruva sanskara),
// complete two-shighra stages, last-segment correction and printed classical speed.
import {assertInteger,normalizeDegrees} from '../core/validate.mjs';
import {degreesToDms} from '../core/units.mjs';
import {dhruva} from '../madhyamadhikara/dhruva.mjs';
import {kshepaka} from '../madhyamadhikara/kshepaka.mjs';
import {taraJanya} from '../madhyamadhikara/tara-janya.mjs';
import {madhyamaSuryaBudhaShukra} from '../madhyamadhikara/surya-budha-shukra.mjs';
import {DAILY_GATI_VIKALA} from '../madhyamadhikara/daily-gati.mjs';
import {dwitiyaShighraPhala,sphutaTaraFromMeanCenter} from '../panchatara/shighra.mjs';
import {lastShighraPositionKhemraj,taraGatiKhemraj} from '../panchatara/gati-khemraj.mjs';
import {taraVakraKhemraj} from '../panchatara/events-khemraj.mjs';

const VIKALA=3600,CIRCLE=360*VIKALA;
const KEYS=Object.freeze({mangala:'mangala',budha:'budhaKendra',guru:'guru',shukra:'shukraKendra',shani:'shani'});
const mod=(x,m)=>((x%m)+m)%m;
const asVikala=({rashi,amsha,kala,vikala})=>rashi*30*VIKALA+amsha*VIKALA+kala*60+vikala;
const safeInteger=(label,n,max)=>{
  assertInteger(label,n,{min:0,max});
  if(!Number.isSafeInteger(n))throw new Error(`${label} must be a safe integer`);
};

// Printed pp7–9: multiply original dhruva by chakra, subtract from
// aharganotpanna, then add kshepaka. Work in whole vikala as printed.
function sourceMean(born,key,chakra){
  const bornVikala=asVikala(born);
  const dhruvaVikala=asVikala(dhruva(key));
  const kshepakaVikala=asVikala(kshepaka(key,'khemraj'));
  const dhruvaCycleVikala=mod(dhruvaVikala*chakra,CIRCLE);
  const meanVikala=mod(bornVikala-dhruvaCycleVikala+kshepakaVikala,CIRCLE);
  return {bornVikala,dhruvaVikala,dhruvaCycleVikala,kshepakaVikala,meanVikala,
    deg:meanVikala/VIKALA,dms:degreesToDms(meanVikala/VIKALA),
    dhruvaSource:'printed p8 (PDF24), shlokas 6–7',
    kshepakaSource:'printed p9 (PDF25), shloka 8'};
}

/**
 * Five classical planets from independently established source ahargana and chakra.
 * @param {{ahargana:number,chakra:number}} input Nonnegative integer source day/cycle counts.
 * @returns {{source:string,ahargana:number,chakra:number,sunMean:object,planets:object}} Source mean/centre, first and second shighra, manda correction, corrected true longitude and classical speed.
 * This is source reference longitude, not a Gregorian-date, location or birth-time solver.
 */
export function panchataraKhemraj(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
  for(const key of Object.keys(input))if(key!=='ahargana'&&key!=='chakra')throw new Error(`Unsupported input: ${key}`);
  const {ahargana,chakra}=input;
  // Ensure integer products used by the source helpers are within IEEE-754 exact integer range.
  safeInteger('ahargana',ahargana,Math.floor(Number.MAX_SAFE_INTEGER/(10*VIKALA)));
  safeInteger('chakra',chakra,Math.floor(Number.MAX_SAFE_INTEGER/CIRCLE));
  const sunMean=sourceMean(madhyamaSuryaBudhaShukra(ahargana).dms,'surya',chakra);
  const planets={};

  for(const [planet,key] of Object.entries(KEYS)){
    const born=taraJanya(planet,ahargana);
    const mean=sourceMean(born.dms,key,chakra);
    const inner=key!==planet;
    const chain=inner
      ?sphutaTaraFromMeanCenter(planet,{madhyamaRavi:sunMean.deg,madhyamaKendra:mean.deg})
      :dwitiyaShighraPhala(planet,{madhyamaRavi:sunMean.deg,madhyamaGraha:mean.deg});
    // Printed p49 shloka 13: Mars/Venus last segment, same sign as second shighra.
    // Printed p50 shloka 14: special speed branch for Mars/Mercury/Venus.
    const lastCorrectionDeg=lastShighraPositionKhemraj(planet,chain.kendra2);
    const deg=normalizeDegrees(chain.sphuta+lastCorrectionDeg);
    const speed=taraGatiKhemraj(planet,{
      meanVikala:DAILY_GATI_VIKALA[inner?'surya':planet],
      mandaKendraDeg:chain.mandaKendra,shighraKendraDeg:chain.kendra2
    });
    planets[planet]={
      meanKind:inner?'shighra-centre':'mean-longitude',born,mean,chain,
      lastCorrectionDeg,deg,dms:degreesToDms(deg),speed,
      vakraFromCenter:taraVakraKhemraj(planet,chain.kendra2)
    };
  }
  return {source:'grahalaghava-khemraj-1925',ahargana,chakra,sunMean,planets};
}
