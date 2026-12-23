// खेमराज, मुद्रित पृ.53–54, श्लोक 19–20। ये ग्रन्थ के नियत अनुमानित
// दिन-अन्तर हैं, वर्तमान खगोलीय घटना का स्वतंत्र प्रमाण नहीं।
const INNER_ORDER=['eastSet','westRise','vakra','westSet','eastRise','margi'];
const OUTER_ORDER=['westSet','eastRise','vakra','margi'];
const DAYS=Object.freeze({
  budha:Object.freeze([32,32,3,16,3,32]),
  shukra:Object.freeze([60,240,22,8,22,240]),
  mangala:Object.freeze([120,300,60,300]),
  guru:Object.freeze([30,128,120,128]),
  shani:Object.freeze([38,105,135,105]),
});
function cycle(planet){
  if(!Object.prototype.hasOwnProperty.call(DAYS,planet))throw new Error(`अज्ञात ग्रह: ${planet}`);
  return {order:planet==='budha'||planet==='shukra'?INNER_ORDER:OUTER_ORDER,days:DAYS[planet]};
}
/** ज्ञात घटना से अगले चक्र को छपे दिन-अन्तरों में लौटाएँ (पहली घटना के बाद)। */
export function taraEventIntervalsKhemraj(planet,fromEvent){
  const {order,days}=cycle(planet);
  const start=order.indexOf(fromEvent);
  if(start<0)throw new Error(`अज्ञात घटना: ${fromEvent}`);
  let elapsedDays=0;
  return order.map((_,i)=>{
    const at=(start+i)%order.length;
    elapsedDays+=days[at];
    return {event:order[(at+1)%order.length],daysAfterPrevious:days[at],daysAfterStart:elapsedDays};
  });
}
