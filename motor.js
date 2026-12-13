'use strict';
// Céntimos enteros y pesos en millonésimas. Los productos cruzados usan BigInt.
const SCALE=1000000;
const sum=xs=>xs.reduce((a,b)=>a+b,0);
function splitCents(cents,weights){
  const denominator=weights.reduce((a,b)=>a+b,0n);
  if(!cents)return weights.map(()=>0);
  if(!denominator)throw Error('Faltan pesos para repartir el dinero.');
  const products=weights.map(w=>w*BigInt(cents));
  const parts=products.map(x=>Number(x/denominator));
  const order=products.map((x,i)=>({i,r:x%denominator})).sort((a,b)=>a.r===b.r?a.i-b.i:a.r>b.r?-1:1);
  const leftover=cents-sum(parts);
  for(let i=0;i<leftover;i++)parts[order[i].i]++;
  return parts;
}
function allocate(rows,amount,classic=false){
  if(!rows.length||rows.length>100||rows.some(r=>!Number.isSafeInteger(r.v)||r.v<0||!Number.isInteger(r.w)||r.w<0||r.w>SCALE)||!Number.isSafeInteger(amount)||amount<0)throw Error('Revisa los saldos, los pesos y la aportación.');
  if(sum(rows.map(r=>r.w))!==SCALE)throw Error('Los pesos deben sumar el 100 %.');
  const total=sum(rows.map(r=>r.v)),end=total+amount;
  if(end>99999999999999)throw Error('El importe supera el límite del simulador.');
  const gaps=rows.map(r=>BigInt(r.w)*BigInt(end)-BigInt(r.v)*BigInt(SCALE));
  const parts=classic?weighted(rows,amount):splitCents(amount,gaps.map(x=>x>0n?x:0n));
  const targets=splitCents(end,rows.map(r=>BigInt(r.w)));
  const residual=rows.map((r,i)=>targets[i]-r.v-parts[i]);
  const min=Math.max(0,...rows.map(r=>r.w?Number((BigInt(r.v)*BigInt(SCALE)+BigInt(r.w-1))/BigInt(r.w))-total:r.v?Infinity:0));
  return {total,end,parts,residual,min,remaining:sum(residual.filter(x=>x>0))};
}
function project(start,monthly,annual,years){
  const factor=Math.pow(1+annual/100,1/12),points=[start];
  let value=start;
  for(let i=1;i<=years*12;i++){
    value=value*factor+monthly;
    if(i%12===0)points.push(value);
  }
  return points;
}
if(typeof module!=='undefined')module.exports={allocate,project,quota};

// Faro 3.4. Igualar la cobertura de los pesos sin reducir ninguna posición.
// El reparto continuo se redondea según el menor incremento del error ponderado.
function weighted(rows,amount){
 const items=rows.map(({v,w},i)=>({v:BigInt(v),w:BigInt(w),i})).filter(x=>x.w);
 const active=items.slice().sort((a,b)=>Math.sign(Number(a.v*b.w-b.v*a.w)));
 let capital=BigInt(amount),weight=0n;
 for(const x of active){
  if(weight && x.v*weight>=capital*x.w)break;
  capital+=x.v;weight+=x.w;
 }
 const parts=rows.map(r=>r.w?Math.max(0,Number(capital*BigInt(r.w)/weight)-r.v):0);
 const cost=x=>2n*(x.v+BigInt(parts[x.i]))+1n;
 for(let left=amount-sum(parts);left>0;left--){
  const best=items.reduce((a,b)=>cost(b)*a.w<cost(a)*b.w?b:a);
  parts[best.i]++;
 }
 return parts;
}
function quota(V,goal,R,Y){
 const gap=goal-project(V,0,R,Y).at(-1);
 return Math.max(0,Math.ceil(gap/project(0,1,R,Y).at(-1)*100)/100);
}
