const {PRESETS,validatePolicy}=require('./refundPolicy');
const fail=message=>Object.assign(Error(message),{status:400});
// Owner overrides are separate from the automatic customer cancellation decision.
function refundChoiceTarget({choice,totalCents,policy,amountCents,noShow=false}){
 if(!Number.isSafeInteger(totalCents)||totalCents<=0)throw fail('Review the original payment.');
 if(choice==='full')return totalCents;
 if(choice==='custom'){
  if(!Number.isSafeInteger(amountCents)||amountCents<=0||amountCents>totalCents)throw fail('Enter an amount within the original payment.');
  return null; // Custom is an additional amount, not a cumulative target.
 }
 if(!Object.hasOwn(PRESETS,choice||''))throw fail('Choose a refund option.');
 const selected=policy?.mode===choice?validatePolicy(policy):PRESETS[choice];
 return Math.round(totalCents*(noShow?selected.noShowRefundPercent:selected.lateRefundPercent)/100);
}
module.exports={refundChoiceTarget};
