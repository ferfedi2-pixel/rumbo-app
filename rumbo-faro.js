(function(){
 'use strict';
 const get=id=>document.getElementById(id);
 const root=get('faroTools'), form=get('rfForm'), mode=get('rfMode'), money=get('rfMoney'), rows=get('rfRows'), status=get('rfStatus');
 if(!root||!form)return;
 const eur=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',minimumFractionDigits:2});
 const pct=new Intl.NumberFormat('es-ES',{minimumFractionDigits:0,maximumFractionDigits:2});
 const demo=[{short:'Renta variable',w:70},{short:'Bonos',w:30}];
 const node=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n;};
 const percent=(x,den)=>den>0?pct.format(x/den*100)+' %':'—';
 function simulate(){
  rows.replaceChildren();
  const useDemo=mode.value==='demo', list=useDemo?demo:assets();
  const v=useDemo?[7500,2500]:list.map(a=>Number(s.hold[a.id]??0));
  const amount=money.valueAsNumber;
  if(!Number.isFinite(amount)||amount<0||amount>1e8||Math.abs(amount*100-Math.round(amount*100))>0.00001){status.textContent='Introduce un importe entre 0 y 100 millones, con un máximo de dos decimales.';return;}
  if(!list.length){status.textContent='Todavía no hay una cartera configurada. Puedes elegir «Ejemplo 70/30» o abrir Mi cartera.';return;}
  const M=Math.round(amount*100)/100, before=v.reduce((r,x)=>r+x,0), after=before+M;
  let adds;
  try{adds=allocation(list,v,M);}
  catch{status.textContent='Revisa que los pesos objetivo sumen 100 % y que los saldos sean válidos.';return;}
  const closest=list.map((a,i)=>({a,i,gap:after?a.w-100*(v[i]+adds[i])/after:0})).sort((a,b)=>Math.abs(b.gap)-Math.abs(a.gap));
  const lead=closest[0];
  status.textContent=after===0?'Sin saldo ni aportación aún. Los pesos aparecerán cuando haya dinero.':
    (M?('Reparto simulado: '+eur.format(M)+' sin ventas. '):'Sin nueva aportación. ')+
    (Math.abs(lead.gap)<.005?'El reparto queda alineado con los objetivos al redondear a dos decimales.':
      'Mayor desviación tras aportar: '+lead.a.short+' queda '+pct.format(Math.abs(lead.gap))+' puntos '+(lead.gap>0?'por debajo':'por encima')+' del objetivo.');
  list.forEach((a,i)=>{
   const li=node('li');li.className='rf-row';
   [[a.short||a.name,'Activo'],[percent(v[i],before),'Antes'],[eur.format(adds[i]),'Aportación'],[percent(v[i]+adds[i],after),'Después'],[pct.format(a.w)+' %','Objetivo']].forEach(([v,k])=>{
    const col=node('div');col.append(node('small',k),node('b',v));li.append(col);
   });rows.append(li);
  });
 }
 get('rfOpen').addEventListener('click',()=>{
  const panel=get('faroSim');panel.hidden=!panel.hidden;
  get('rfOpen').setAttribute('aria-expanded',String(!panel.hidden));
  if(!panel.hidden){simulate();get('faroSimTitle').focus();panel.scrollIntoView({block:'nearest'});}
 });
 form.addEventListener('submit',e=>{e.preventDefault();simulate();});
 mode.addEventListener('change',simulate);
})();
