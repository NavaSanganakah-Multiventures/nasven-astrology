// Khemraj 1925 printed p209 (PDF225), general backward mean graha rule.
// Only the full Sun example is independently printed; other means derived.
import {purvaShakaAharganaKhemraj,purvaShakaMadhyamaKhemraj} from '../core/purva-shaka-khemraj.mjs';
import {degreesToDms} from '../core/units.mjs';
import {madhyamaSuryaBudhaShukra} from '../madhyamadhikara/surya-budha-shukra.mjs';
import {madhyamaChandra} from '../madhyamadhikara/chandra.mjs';
import {madhyamaChandraUchcha} from '../madhyamadhikara/chandrochcha-rahu.mjs';
import {taraJanya} from '../madhyamadhikara/tara-janya.mjs';
import {rahuKhemraj} from './rahu-khemraj.mjs';
import {dhruva} from '../madhyamadhikara/dhruva.mjs';
import {kshepaka} from '../madhyamadhikara/kshepaka.mjs';

const INPUTS=new Set(['shaka','gataMasa','gataTithi']);
const CIRCLE=1296000;
const v=d=>d.rashi*108000+d.amsha*3600+d.kala*60+d.vikala;
const angle=vikala=>({vikala,deg:vikala/3600,dms:degreesToDms(vikala/3600)});

/**
 * Pre-Shaka1442 source lunar coordinates -> backward ahargana ->
 * p209 general dhruva*chakra+kshepaka−born rule. Inner planets are centres,
 * Moon apogee is a separate quantity; no explicit extra printed examples.
 * No Gregorian conversion, true positions or source-unverified cycle borrowing.
 */
export function purvaShakaMeansKhemraj(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Explicit source inputs required');
  for(const key of Object.keys(input))if(!INPUTS.has(key))throw new Error(`Unsupported input: ${key}`);
  const day=purvaShakaAharganaKhemraj(input);
  const {ahargana,chakra}=day;
  const born={
    surya:madhyamaSuryaBudhaShukra(ahargana).dms,
    chandra:madhyamaChandra(ahargana).dms,
    chandraUchcha:madhyamaChandraUchcha(ahargana).dms,
    rahu:rahuKhemraj({ahargana,chakra:0}).born.dms,
    mangala:taraJanya('mangala',ahargana).dms,
    budhaKendra:taraJanya('budha',ahargana).dms,
    guru:taraJanya('guru',ahargana).dms,
    shukraKendra:taraJanya('shukra',ahargana).dms,
    shani:taraJanya('shani',ahargana).dms
  };
  const means={};
  for(const [key,dms] of Object.entries(born)){
    const dhruvaVikala=v(dhruva(key));
    const kshepakaVikala=v(kshepaka(key,'khemraj'));
    const aharganotpannaVikala=v(dms);
    const r=purvaShakaMadhyamaKhemraj({chakra,dhruvaVikala,kshepakaVikala,aharganotpannaVikala});
    means[key]={...angle(r.grahaVikala),born:angle(aharganotpannaVikala),
      dhruva:angle(dhruvaVikala),kshepaka:angle(kshepakaVikala),origin:angle(r.originVikala),
      dhruvaChakraVikala:r.dhruvaChakraVikala,
      kind:key.endsWith('Kendra')?'mean-centre':key==='chandraUchcha'?'lunar-apogee':'mean-longitude',
      evidence:key==='surya'?'p209 independent printed example':'p209 general rule, derived; no separate printed example'};
  }
  const ketu=angle((means.rahu.vikala+CIRCLE/2)%CIRCLE);
  return {source:'grahalaghava-khemraj-1925',scope:'pre-Shaka1442 backward source means/centres, not true positions or Gregorian',day,means,
    ketu:{...ketu,derived:'opposite mean Rahu'}};
}
