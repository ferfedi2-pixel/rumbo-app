/* RUMBO · Refinada 2. Extiende la V1 refinada sin modificar sus archivos originales. */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const money=n=>Math.round(Number(n)||0).toLocaleString('de-DE')+' €';
const exact=n=>Number(n).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const percent=n=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:2})+'%';
// La cobertura compara el peso de cartera con el peso elegido para ese activo.
function coverage(value,total,target){
 return total>0 && target>0 ? 10000*value/total/target : null;
}
function asPercent(n, signed=false){
 if(n===null || !Number.isFinite(n))return '—';
 const x=Math.round(Math.abs(n)*100)/100;
 return (signed && x ? (n<0?'−':'+'):'')+x.toLocaleString('es-ES',{maximumFractionDigits:2})+' %';
}
function driftMarkup(asset,balance,value){
 if(!(balance>0))return '';
 const level=coverage(value,balance,asset.w);
 if(level===null)return '<small class="r34-drift">Objetivo 0 %</small>';
 const gap=level-100, label=asPercent(gap,true);
 const tone=label==='0 %'?'even':gap<0?'under':'over';
 return '<small class="r34-drift r34-drift-'+tone+'" aria-label="Desviación relativa al objetivo '+label+'">Desviación <span>'+label+'</span></small>';
}
const svg=(path)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">'+path+'</svg>';
const icons={inicio:svg('<path d="m3 10 9-7 9 7v11h-6v-7H9v7H3z"/>'),cartera:svg('<rect x="3" y="6" width="18" height="15" rx="3"/><path d="M8 6V3h8v3M3 12h18m-11 0v3h4v-3"/>'),activos:svg('<circle cx="8" cy="8" r="5"/><circle cx="16" cy="16" r="5"/>'),rebalanceo:svg('<path d="M12 3v18M3 12h18"/>'),horizonte:svg('<path d="M3 20V4m0 16h18M6 15l5-5 4 3 6-9"/>')};
const globe=svg('<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 6h14M5 18h14"/>');
function badge(a){return '<span class="asset-symbol" style="--asset:'+esc(a.color)+'">'+(a.id==='btc'?'<img src="/assets/coins/btc.svg" alt="">':a.id==='eth'?'<img src="/assets/coins/eth.png" alt="">':a.id==='world'||a.id==='em'?globe:a.id==='bonds'?svg('<path d="M4 9h16M3 21h18M5 9v12m7-12v12m7-12v12M3 7l9-4 9 4z"/>'):esc(a.short.slice(0,1)))+'</span>'}
// Mantener fijo el faro. Dos recortes de la propia ilustración restauran el cielo y desplazan el disco.
const landscape=document.querySelector('#faroPanel .faroArt img');
if(landscape && CSS.supports('width','1cqh') && CSS.supports('clip-path','ellipse(1% 2% at 50% 50%)')){
 for(const layer of ['sky','sun']){
  const detail=landscape.cloneNode(false);
  detail.alt='';
  detail.className='faro-'+layer;
  landscape.parentElement.append(detail);
 }
}
const nav=document.querySelector('.nav');nav.id='r2Nav';
nav.innerHTML=[['inicio','Inicio'],['cartera','Cartera'],['rebalanceo','Aportar'],['horizonte','Horizonte']].map(([id,name])=>'<button data-v="'+id+'" aria-label="'+name+'">'+icons[id]+'<span>'+name+'</span></button>').join('');
nav.querySelectorAll('button').forEach(b=>b.onclick=()=>go(b.dataset.v));
const assetPage=document.createElement('section');assetPage.id='activos';assetPage.className='view';assetPage.innerHTML='<div class="r2-heading"><h1>Planes</h1></div><div id="assetCatalog"></div><button class="btn" id="editPlanFromAssets">Editar plan</button>';
document.querySelector('main').append(assetPage);
$('editPlanFromAssets').onclick=()=>{customToggle.click()};
// Los planes se consultan juntos; Cartera queda dedicada a los saldos.
const planSelection=$('models').closest('.card'),customPlan=$('customCard');
const activeOverview=document.createElement('div');activeOverview.id='reviewActivePlan';
assetPage.querySelector('.r2-heading').after(activeOverview);
const componentHeading=document.createElement('h3');componentHeading.className='review-section-label';componentHeading.id='reviewComponentsTitle';componentHeading.textContent='Composición del plan';
$('assetCatalog').before(componentHeading);
const planCosts=document.createElement('details');planCosts.id='reviewPlanCosts';planCosts.className='review-cost-details';
$('assetCatalog').after(planCosts);
assetPage.append(planSelection,customPlan);
const originalGo=go;go=function(id){originalGo(id);document.body.dataset.page=id;nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===id?'page':'false'))};
// Pesos de ejemplo estables: no actualizar objetivos por datos de mercado.
$('refresh').onclick=()=>{};$('refresh').hidden=true;
for(const a of Object.values(PROD)){a.detail=a.name;delete a.isin;delete a.ter}
const notes={world:'Renta variable de países desarrollados. Puede sufrir caídas importantes.',em:'Renta variable de mercados emergentes. Añade exposición geográfica con riesgos propios.',bonds:'Renta fija global. Su valor también puede caer por tipos de interés, crédito o divisa.',btc:'Criptoactivo de alta volatilidad. Puede sufrir pérdidas muy elevadas.',eth:'Criptoactivo de alta volatilidad, con riesgos de mercado y tecnológicos.'};
// Editor: selección rápida, nombre, color y pasos de cinco puntos.
renderCustom=function(){
$('customAssets').innerHTML=s.custom.map((a,i)=>'<div class="r2-editor-row"><select aria-label="Seleccionar activo '+(i+1)+'" onchange="r2Select('+i+',this.value)"><option value="">Personalizado</option>'+Object.values(PROD).map(x=>'<option value="'+x.id+'" '+(a.name===x.short?'selected':'')+'>'+x.short+'</option>').join('')+'</select><div class="r2-editor-name"><input type="color" aria-label="Color '+(i+1)+'" value="'+esc(a.color)+'" onchange="editA('+i+',\'color\',this.value)"><input aria-label="Nombre '+(i+1)+'" value="'+esc(a.name)+'" placeholder="Nombre del activo" onchange="editA('+i+',\'name\',this.value)"></div><div class="r2-stepper"><button aria-label="Restar 5 puntos a '+esc(a.name)+'" onclick="r2Step('+i+',-5)">−</button><label><input aria-label="Porcentaje '+(i+1)+'" type="number" min="0" max="100" step="5" value="'+a.pct+'" onchange="editA('+i+',\'pct\',Math.max(0,Math.min(100,Number(this.value)||0)))"><span>%</span></label><button aria-label="Sumar 5 puntos a '+esc(a.name)+'" onclick="r2Step('+i+',5)">+</button><button class="r2-delete" aria-label="Eliminar '+esc(a.name)+'" onclick="delA('+i+')">×</button></div></div>').join('')||'<p>Añade el primer activo de tu plan.</p>';
const sum=s.custom.reduce((z,a)=>z+Number(a.pct||0),0);$('customSum').textContent=percent(sum);$('customSum').classList.toggle('invalid',Math.abs(sum-100)>.00001);$('useCustom').disabled=!s.custom.length||Math.abs(sum-100)>.00001;
};
window.editA=(i,k,v)=>{s.custom[i][k]=k==='pct'?+v:v;renderCustom()};
window.r2Select=(i,id)=>{if(!PROD[id])return;s.custom[i].name=PROD[id].short;s.custom[i].color=PROD[id].color;renderCustom()};
window.r2Step=(i,d)=>{s.custom[i].pct=Math.max(0,Math.min(100,Number(s.custom[i].pct||0)+d));renderCustom()};
// Optimización ponderada: minimiza la suma de (peso final - objetivo)^2 / objetivo.
function r34Band(weight){return Math.min(5,Math.max(2,weight*.2))}
allocation=function(list,values,amount){
 if(!list.length||values.length!==list.length||!Number.isFinite(amount)||amount<0||values.some(v=>!Number.isFinite(v)||v<0)||list.some(x=>!Number.isFinite(x.w)||x.w<0)||Math.abs(list.reduce((z,x)=>z+x.w,0)-100)>1e-6)throw Error('Revisa los valores y los pesos: deben sumar 100%.');
 const cents=Math.round(amount*100),V=values.reduce((z,v)=>z+v,0);
 if(!cents)return list.map(()=>0);
 const T=V+cents/100;
 const items=list.map((x,i)=>({i,w:x.w/100,g:T*x.w/100-values[i]})).filter(x=>x.w>0);
 const sorted=[...items].sort((a,b)=>b.g/b.w-a.g/a.w||a.i-b.i);
 let G=0,W=0,lambda=0;
 for(let k=0;k<sorted.length;k++){
  G+=sorted[k].g;W+=sorted[k].w;
  const cut=(G-cents/100)/W;
  if(k===sorted.length-1||cut>=sorted[k+1].g/sorted[k+1].w){lambda=cut;break}
 }
 const whole=list.map(()=>0);
 for(const x of items)whole[x.i]=Math.max(0,Math.floor((x.g-lambda*x.w)*100+1e-8));
 let rest=cents-whole.reduce((z,v)=>z+v,0);
 // Redondeo discreto óptimo: menor incremento marginal del error ponderado.
 while(rest>0){
  const best=items.reduce((a,b)=>((2*(whole[b.i]-b.g*100)+1)/b.w)<((2*(whole[a.i]-a.g*100)+1)/a.w)?b:a);
  whole[best.i]++;rest--;
 }
 while(rest<0){
  const best=items.filter(x=>whole[x.i]>0).reduce((a,b)=>((-2*(whole[b.i]-b.g*100)+1)/b.w)<((-2*(whole[a.i]-a.g*100)+1)/a.w)?b:a);
  whole[best.i]--;rest++;
 }
 return whole.map(v=>v/100);
};
function goalCoverage(asset,level){
 if(!asset.w)return '<p class="goal-unavailable">Sin peso objetivo</p>';
 if(level===null)return '<p class="goal-unavailable">Sin saldo para comparar</p>';
 const color=/^#[0-9a-f]{6}$/i.test(asset.color)?asset.color:'#93bfdf';
 return `<div class="goal-coverage goal-readings">
  <span>Tras aportar</span>
  <div class="goal-track" aria-hidden="true"><b style="width:${Math.min(100,level)}%;background:${color}"></b></div>
  <strong>${asPercent(level)}</strong>
 </div>`;
}
function resultRow(a,i,value,added,V,T){
 const after=value+added, current=coverage(value,V,a.w), next=coverage(after,T,a.w);
 const name=esc(a.short), paused=added===0;
 const columns=[
  ['Actual',exact(value),asPercent(V?100*value/V:null),current],
  ['Tras aportar',exact(after),asPercent(T?100*after/T:null),next],
  ['Objetivo',exact(T*a.w/100),asPercent(a.w),a.w?100:null]
 ];
 const row=(key,label)=>'<tr>'+columns.map(c=>{
  const val=key===3?asPercent(c[3]===null?null:c[3]-100,true):c[key];
  return '<td aria-label="'+label+' '+val+'">'+val+'</td>';
 }).join('')+'</tr>';
 return `<div class="r2-result">
  <div class="r2-result-top">${badge(a)}
   <div class="r2-result-name"><strong>${name}</strong><span class="result-action${paused?' r34-pause':''}">${paused?'Pausar':'Aportar'}</span></div>
   <div class="r2-result-value ${added>=10000?"wide-amount":""}"><b>${exact(added)}</b></div>
   <button type="button" class="asset-more" aria-label="Detalle de ${name}" aria-controls="comparison-${i}" aria-expanded="false" onclick="r2Detail(this)">+</button>
  </div>
  ${goalCoverage(a,next)}
  <div class="r2-detail" id="comparison-${i}" hidden>
   <table class="review-allocation-compare" aria-label="Comparación de capital y peso de ${name}">
    <thead><tr>${columns.map(c=>'<th scope="col">'+c[0]+'</th>').join('')}</tr></thead>
    <tbody>${row(1,'Importe')}${row(2,'Peso en cartera')}${row(3,'Desviación relativa')}</tbody>
   </table>
  </div>
 </div>`;
}
const baseCalc=calcNow;
calcNow=function(){
 const list=assets(),input=$('newMoney');if(!list.length){$('results').innerHTML='';return}
 const A=Number(input.value),vals=list.map(a=>Number(s.hold[a.id]||0));
 if(!input.value.trim()||!Number.isFinite(A)||A<0||vals.some(v=>!Number.isFinite(v)||v<0)||Math.abs(list.reduce((z,a)=>z+a.w,0)-100)>1e-6){$('results').innerHTML='<p role="alert" class="r2-error">Introduce valores válidos y un reparto que sume 100%.</p>';$('registerContribution').disabled=true;if($('r2Residual'))$('r2Residual').hidden=true;return}
 try{baseCalc()}catch(e){$('results').textContent=e.message;$('registerContribution').disabled=true;return}
 const V=vals.reduce((z,v)=>z+v,0),adds=allocation(list,vals,A),T=V+A;
 const min=list.some((a,i)=>a.w===0&&vals[i]>0)?Infinity:Math.max(0,...list.filter(a=>a.w>0).map(a=>Number(s.hold[a.id]||0)/(a.w/100)-V));
 $('results').innerHTML=list.map((a,i)=>resultRow(a,i,vals[i],adds[i],V,T)).join('');
 $('contrib').textContent=money(A);
 let summary=$('r2Residual');if(!summary){summary=document.createElement('details');summary.id='r2Residual';$('results').after(summary)}
 summary.hidden=false;
 const residual=list.some((a,i)=>T&&Math.abs((vals[i]+adds[i])/T*100-a.w)>.000001);
 summary.innerHTML='<summary>'+(T===0?'Introduce tu capital para comparar':residual?'Quedan desviaciones · ver resumen':'Reparto objetivo alcanzado')+'</summary><p>Aportación mínima teórica para recuperar los pesos: <b>'+(Number.isFinite(min)?exact(min):'no es posible solo con aportaciones')+'</b>.</p><p><b>Optimización ponderada:</b> se minimizan las desviaciones finales teniendo en cuenta el peso objetivo de cada activo, sin ventas. Los activos con objetivo cero no reciben aportaciones. Las bandas no alteran el reparto.</p><p>Sin cambios de precios ni costes. El cálculo conserva los céntimos.</p>';
 $('rebalanceAlert')?.remove();
 $('registerContribution').disabled=!(A>0);
};
window.r2Detail=b=>{const d=b.closest('.r2-result').querySelector('.r2-detail');d.hidden=!d.hidden;b.textContent=d.hidden?'+':'−';b.setAttribute('aria-expanded',String(!d.hidden))};
// Horizonte: simulación en euros nominales, con supuestos independientes de la cartera.
const maxProjectionYears=50;
const scenarioFields=[
 {key:'capital',label:'Saldo de partida',unit:'€',min:0,max:1e9},
 {key:'monthly',label:'Aportación mensual',unit:'€',min:0,max:1e9},
 {key:'rate',label:'Rentabilidad anual',unit:'%',min:-100,max:100},
 {key:'fee',label:'Costes anuales',unit:'%',min:0,max:100}
];
const legacyH=document.createElement('div');legacyH.hidden=true;legacyH.append(...$('horizonte').childNodes);
$('horizonte').innerHTML=`<div class="r2-heading"><h1>Horizonte</h1></div>
<div id="r2Projection"></div><div class="r2-horizon-controls">
 <label for="r2YearInput">Horizonte <strong id="r2Years"></strong></label><input id="r2YearInput" aria-label="Horizonte en años" type="range" min="1" max="${maxProjectionYears}" step="1">
 <form id="r2ScenarioForm">
  <div class="r2-fields">${scenarioFields.map(({key,label,unit,min,max})=>`<div class="r2-scenario-field"><label for="scenario-${key}">${label}<span class="r2-scenario-unit" hidden> (${unit})</span></label><output id="scenario-display-${key}"></output><input id="scenario-${key}" type="number" inputmode="decimal" min="${min}" max="${max}" step="any" required disabled hidden></div>`).join('')}</div>
  <div class="r2-scenario-actions"><button type="button" class="btn ghost" id="r2UsePortfolio">Usar mi cartera</button><button type="submit" class="btn" id="r2EditScenario">Editar valores</button></div>
  <p class="r2-scenario-status" id="r2ScenarioStatus" role="status"></p>
 </form>
 <details><summary>Supuestos y límites</summary><p>Los valores de cartera toman el saldo total y el último importe indicado en Aportar como aportación mensual. Los planes RUMBO usan su rentabilidad supuesta y los gastos corrientes ponderados por pesos objetivo. En un plan propio, la rentabilidad y los costes parten de 0 % hasta que los indiques.</p><p>El cálculo descuenta los costes de la rentabilidad supuesta y añade las aportaciones al final de cada mes. Los resultados se expresan en euros nominales, sin impuestos ni ajuste por inflación. Los costes de referencia no incluyen compraventas ni otros costes de operación. Puedes perder capital.</p></details>
</div>`;
$('horizonte').append(legacyH);
let scenarioEditing=false;
const scenarioYears=()=>Math.min(maxProjectionYears,Math.max(1,Math.round(Number(s.scenario?.years)||maxProjectionYears)));
function portfolioScenario(){
 const active=model();
 const fee=active?(window.rumboProductDetails?.weightedAnnualCost(assets().filter(a=>a.w>0))??0):0;
 return {capital:total(),monthly:Number(s.money)||0,rate:active?.rate??0,fee:Number(fee.toFixed(8))};
}
const scenarioValues=()=>s.scenario?.values??portfolioScenario();
const scenarioEuro=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',useGrouping:'always',minimumFractionDigits:0,maximumFractionDigits:2});
const scenarioRate=new Intl.NumberFormat('es-ES',{maximumFractionDigits:3});
function renderScenarioControls(values){
 for(const {key,unit} of scenarioFields){
  const input=$('scenario-'+key),display=$('scenario-display-'+key);
  input.disabled=input.hidden=!scenarioEditing;
  display.hidden=scenarioEditing;
  input.parentElement.querySelector('.r2-scenario-unit').hidden=!scenarioEditing;
  if(!scenarioEditing)display.textContent=unit==='€'?scenarioEuro.format(values[key]):scenarioRate.format(values[key])+' %';
 }
 $('r2EditScenario').textContent=scenarioEditing?'OK':'Editar valores';
 $('r2ScenarioStatus').textContent=scenarioEditing?'Prueba otros valores. Solo se aplican a esta simulación.':s.scenario?.values?'Valores de simulación · tu cartera sigue igual.':model()?'Datos de tu cartera y supuestos de tu plan.':s.type?'Datos de tu cartera · indica la rentabilidad y los costes si los conoces.':'Define tus valores para probar una simulación.';
}
const goalBox=document.createElement('section');goalBox.id='lfHorizon';goalBox.className='lf-box';
goalBox.innerHTML='<details><summary>Plazo del objetivo</summary><form id="lfForm"><label>Objetivo (€)<input required id="lfTarget" type="number" step=".01" min=".01" max="1000000000"></label><label>Tu edad actual (opcional)<input id="lfAge" type="number" min="0" max="115" step="1" placeholder="Tu edad actual"></label><button class="btn">Guardar objetivo</button></form><p id="lfEstimate" aria-live="polite"></p><small>Escenario en euros nominales. Se capitaliza cada mes después de costes y se aporta al final del mes. Sin impuestos ni ajuste por inflación. </small></details>';
$('r2Projection').before(goalBox);
const targetValue=()=>s.freedom?.target||300000;

const drawBox=document.createElement('section');
drawBox.id='lfIncome';drawBox.tabIndex=-1;
drawBox.innerHTML=`<h2>Libertad financiera</h2><div class="lf-progress"><strong id="lfGoalTotal"></strong><span id="lfRatio"></span></div><progress id="lfMeter" max="100" aria-label="Progreso del objetivo"></progress>
<details id="lfDisclosure"><summary>Retiradas al alcanzar el objetivo</summary>
<div id="lfIncomeResult" aria-live="polite"></div>
<details><summary>Hasta la pensión</summary><div id="lfBridge"></div></details>
<details id="lfOptions"><summary>Editar valores</summary><form id="lfDrawForm">
<label>Capital objetivo (€)<input name="target" type="number" min=".01" max="1000000000" step=".01" required></label>
<label>Rentabilidad anual (%)<input name="rate" type="number" min="-100" max="100" step="any" required></label>
<label>Inflación anual (%)<input name="inflation" type="number" min="0" max="50" step="any" required></label>
<label>Años hasta la pensión<input name="bridge" type="number" min="0" max="30" step="1" required></label>
<label>Puente (€/mes)<input name="first" type="number" min="0" max="10000000" step=".01" required></label>
<label>Complemento (€/mes)<input name="second" type="number" min="0" max="10000000" step=".01" required></label>
<button class="btn">Guardar</button></form></details>
<details><summary>Supuestos</summary><p id="lfBasis"></p><p>La retirada estimada mantiene el poder adquisitivo si se cumple la rentabilidad supuesta.</p><p>Simulación de 30 años desde que alcanzas el objetivo. Los importes se expresan en euros del inicio de las retiradas. Cada mes se aplica la rentabilidad después de costes e inflación y se retira al final del mes. El complemento es lo que sale de tu cartera una vez que cobras la pensión.</p><p>Las caídas tempranas pueden agotar el saldo antes. El modelo usa una rentabilidad constante. En fondos, la tributación depende de la ganancia al reembolsar. Comprueba tu pensión y tus cotizaciones antes de fijar el puente.</p><p><a href="https://www.cnmv.es/DocPortal/Publicaciones/Guias/GuiaFiscalidadFondosInversion2026.pdf">CNMV</a> · <a href="https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/PrestacionesPensionesTrabajadores/10963/28393/28396/28472">Seguridad Social</a> · <a href="https://www.schwab.com/learn/story/timing-matters-understanding-sequence-returns-risk">Riesgo de retiradas</a> · 7 dic 2026</p></details></details>`;
goalBox.before(drawBox);
const drawDefaults={inflation:2,bridge:15,first:1500,second:600};
const drawRate=v=>model()||s.type||s.scenario?.values?v.rate:6;
const wholeEuro=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0,useGrouping:'always'});
function incomeProjection(target,rate,fee,opts){
 const factor=Math.pow((1+rate/100)*(1-fee/100)/(1+opts.inflation/100),1/12);
 let balance=target, atPension=target, shortfall=0;
 for(let month=1;month<=360;month++){
  const available=balance*factor,withdrawal=month<=opts.bridge*12?opts.first:opts.second;
  if(!shortfall && available+1e-8<withdrawal)shortfall=month;
  balance=Math.max(0,available-withdrawal);
  if(month===opts.bridge*12)atPension=balance;
 }
 return {monthly:target*(factor-1),atPension,balance,shortfall};
}
const goalProgress=value=>scenarioRate.format(Math.round(value*10)/10)+' %';
function renderIncome(v){
 const target=targetValue(),rate=drawRate(v),opts={...drawDefaults,...s.drawdown};
 const {monthly,atPension,balance,shortfall}=incomeProjection(target,rate,v.fee,opts);
 const euros=n=>wholeEuro.format(n);
 $('lfBasis').textContent=euros(target)+' · '+scenarioRate.format(rate)+' % anual supuesto · inflación '+scenarioRate.format(opts.inflation)+' % · costes '+scenarioRate.format(v.fee)+' %';
 const row=(phase,draw,end)=>'<tr><th scope="row">'+phase+'</th><td>'+euros(draw)+'</td><td>'+euros(end)+'</td></tr>';
 const covered=total()/target*100;
 $('lfGoalTotal').textContent=euros(target);
 $('lfRatio').textContent=goalProgress(covered);
 $('lfMeter').value=Math.min(100,covered);
 $('lfIncomeResult').innerHTML=monthly>=0?'<p class="lf-lead"><strong>'+euros(monthly)+'/mes</strong>Brutos estimados para conservar el capital real.</p>':'<p>El capital pierde poder adquisitivo incluso sin retiradas.</p>';
 $('lfBridge').innerHTML='<table><caption>Euros del inicio de las retiradas</caption><thead><tr><th>Etapa</th><th>Bruto/mes</th><th>Saldo final</th></tr></thead><tbody>'+(opts.bridge?row('Puente · '+opts.bridge+' años',opts.first,atPension):'')+(opts.bridge<30?row('Pensión · '+(30-opts.bridge)+' años',opts.second,balance):'')+'</tbody></table>'+(shortfall?'<p>Saldo insuficiente en el mes '+shortfall+'.</p>':'');
 const fields=$('lfDrawForm').elements;
 if(!$('lfOptions').open)for(const [key,val] of Object.entries({target,rate,...opts}))fields.namedItem(key).value=val;
}
$('lfOptions').addEventListener('toggle',()=>{if(!$('lfOptions').open)renderIncome(scenarioValues())});
$('lfDrawForm').onsubmit=e=>{
 e.preventDefault();const n=k=>e.target.elements.namedItem(k).valueAsNumber,v=scenarioValues();
 if(n('rate')!==drawRate(v))s.scenario={years:scenarioYears(),values:{...v,rate:n('rate')}};
 s.drawdown=Object.fromEntries(Object.keys(drawDefaults).map(k=>[k,n(k)]));
 s.freedom={...s.freedom,target:n('target')};$('lfTarget').value=n('target');$('lfOptions').open=false;
 save();renderH();
};
$('faroGoalLink').onclick=e=>{e.preventDefault();$('lfDisclosure').open=false;go('horizonte');requestAnimationFrame(()=>{drawBox.scrollIntoView({block:'start'});drawBox.focus({preventScroll:true})})};

function monthsToGoal(capital,monthly,factor,target){
 if(capital>=target)return 0;
 if(factor===1)return monthly>0?Math.ceil((target-capital)/monthly):Infinity;
 if(factor===0)return monthly>=target?1:Infinity;
 if(factor<1 && monthly/(1-factor)<=target)return Infinity;
 const growth=capital*(factor-1)+monthly;
 if(growth<=0)return Infinity;
 return Math.max(1,Math.ceil(Math.log1p((target-capital)*(factor-1)/growth)/Math.log(factor)-1e-10));
}
function freedom(values){
 const t=targetValue(), actual=total(), age=s.freedom?.age, now=new Date();
 const m=monthsToGoal(values.capital,values.monthly,Math.pow((1+values.rate/100)*(1-values.fee/100),1/12),t);
 const duration=n=>[Math.floor(n/12)?Math.floor(n/12)+' años':'',n%12?n%12+' meses':''].filter(Boolean).join(' y ');
 let est='Con estos supuestos el objetivo no se alcanza.';
 if(m===0)est='El saldo de partida ya cubre el objetivo.';
 else if(Number.isFinite(m)&&m<=1200){const date=new Date(now.getFullYear(),now.getMonth()+m,1);est='Plazo estimado: '+duration(m)+' · '+date.toLocaleDateString('es-ES',{month:'long',year:'numeric'})+(age!=null?' · edad aproximada: '+(age+Math.floor(m/12))+' años':'')+'.';}
 else if(Number.isFinite(m))est='El plazo estimado supera los 100 años.';
 $('lfEstimate').textContent=est+' Partida: '+scenarioEuro.format(values.capital)+' · '+scenarioEuro.format(values.monthly)+'/mes · rentabilidad '+scenarioRate.format(values.rate)+' % y costes '+scenarioRate.format(values.fee)+' % anuales.';
 const p=actual/t*100;
 $('faroGoalName').textContent=scenarioEuro.format(t);
 $('faroGoalName').previousElementSibling.textContent=s.freedom?.target?'Libertad financiera':'Meta de ejemplo';
 $('faroProgress').textContent=goalProgress(p);
 $('faroBar').hidden=false;$('faroBar').value=Math.min(100,p);
}
$('lfTarget').value=targetValue();$('lfAge').value=s.freedom?.age??'';
$('lfForm').onsubmit=e=>{e.preventDefault();s.freedom={target:$('lfTarget').valueAsNumber,age:$('lfAge').value===''?null:$('lfAge').valueAsNumber};save();renderH()};
const horizonYears=n=>n+(n===1?' año':' años');
const axisNumber=new Intl.NumberFormat('es-ES',{maximumFractionDigits:3,useGrouping:'always'});
function axisMoney(n){
 if(n>=1e12)return n.toExponential(2).replace('.',',');
 if(n>=1e6)return axisNumber.format(n/1e6)+'M';
 if(n>=1000)return axisNumber.format(n/1000)+'k';
 return axisNumber.format(n);
}
function projectionChart(points,years){
 const end=points.at(-1), peak=Math.max(1,...points.flatMap(p=>[p.v,p.p]));
 // Intervalos redondos, con el máximo de ambas series dentro del eje.
 const unit=10**Math.floor(Math.log10(peak/4));
 const step=Math.max(1,Math.ceil(unit*[1,1.5,2,2.5,3,4,5,6,8,10].find(n=>n*unit>=peak/4)));
 const count=Math.ceil(peak/step), limit=count*step;
 const ticks=Array.from({length:count+1},(_,i)=>(count-i)*step);
 const divisions=years<=2?years:years===4||years===5?2:3;
 const yearsShown=Array.from({length:divisions+1},(_,i)=>Math.round(i*years/divisions));
 const line=key=>points.map((p,i)=>(i?'L':'M')+(1000*i/years).toFixed(2)+','+(400*(1-p[key]/limit)).toFixed(2)).join(' ');
 const capital=line('p'), total=line('v');
 const diff=Math.round(end.v-end.p);
 const gain=(diff>0?'+':diff<0?'−':'')+money(Math.abs(diff));
 return `<div class="r2-capital">
  <strong>${money(end.v)}</strong>
  <small>${horizonYears(years)}</small>
 </div>
 <div class="projection-figure" role="img" aria-label="Proyección a ${horizonYears(years)}. Patrimonio estimado en verde, ${money(end.v)}. Capital invertido en dorado, ${money(end.p)}.">
  <div class="projection-axis">${ticks.map(n=>'<span>'+axisMoney(n)+'</span>').join('')}</div>
  <svg class="r2-chart" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
   <defs>
    <linearGradient id="mintFill" x1="0" y1="0" x2="0" y2="1">
     <stop stop-color="#39c6a3" stop-opacity=".46"/><stop offset="1" stop-color="#39c6a3" stop-opacity=".02"/>
    </linearGradient>
   </defs>
   ${ticks.map((_,i)=>`<path d="M0,${400*i/count}h1000" stroke="#384c5d" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>`).join('')}
   <path d="${total} L1000,400 H0 Z" fill="url(#mintFill)"/>
   <path d="${capital} L1000,400 H0 Z" fill="#eac88d" opacity=".22"/>
   <path d="${capital}" stroke="#efcf98" stroke-width="2" vector-effect="non-scaling-stroke" fill="none"/>
   <path d="${total}" stroke="#54d6b6" stroke-width="2.5" vector-effect="non-scaling-stroke" fill="none"/>
  </svg>
  <div class="projection-years">${yearsShown.map(n=>`<span style="left:${100*n/years}%">${horizonYears(n)}</span>`).join('')}</div>
 </div>
 <div class="r2-projection-totals">
  <div><span>Capital invertido</span><strong>${money(end.p)}</strong></div>
  <div class="${diff<0?'projection-loss':''}"><span>${diff<0?'Pérdida estimada':'Ganancia estimada'}</span><strong>${gain}</strong></div>
 </div>`;
}
renderH=function(){
 const values=scenarioValues(),{capital:st,monthly:m,rate,fee}=values,years=scenarioYears(),r=Math.pow((1+rate/100)*(1-fee/100),1/12)-1;
 let val=st,paid=st;const points=[{v:st,p:st}];
 for(let month=1;month<=years*12;month++){val=val*(1+r)+m;paid+=m;if(month%12===0)points.push({v:val,p:paid})}
 $('r2Projection').innerHTML=projectionChart(points,years);
 $('r2Years').textContent=years+(years===1?' año':' años');const slider=$('r2YearInput');slider.value=years;
 slider.style.setProperty('--elapsed',100*(years-1)/(maxProjectionYears-1)+'%');
 renderScenarioControls(values);freedom(values);renderIncome(values);
};
$('r2YearInput').oninput=e=>{s.scenario={years:Number(e.target.value),values:s.scenario?.values??null};save();renderH()};
$('r2ScenarioForm').onsubmit=e=>{
 e.preventDefault();
 if(!scenarioEditing){
  const values=scenarioValues();
  scenarioEditing=true;
  for(const {key} of scenarioFields)$('scenario-'+key).value=values[key];
  renderScenarioControls(values);
  $('scenario-capital').focus();
  return;
 }
 const values=Object.fromEntries(scenarioFields.map(({key})=>[key,$('scenario-'+key).valueAsNumber]));
 s.scenario={years:scenarioYears(),values};
 scenarioEditing=false;save();renderH();$('r2EditScenario').focus();
};
$('r2UsePortfolio').onclick=()=>{
 s.scenario={years:scenarioYears(),values:null};
 scenarioEditing=false;save();renderH();
 $('r2ScenarioStatus').textContent='Datos de tu cartera aplicados.';
};
const goWithReviewNav=go;
go=function(id){if(id!=='horizonte'){scenarioEditing=false;$('lfDisclosure').open=false}goWithReviewNav(id);document.querySelector('.app > main').scrollTop=0};
// Los importes se validan y guardan juntos. El reparto solo usa saldos confirmados.
const balanceList=$('holds'),balanceForm=document.createElement('form');
balanceForm.id='r34BalanceForm';balanceList.before(balanceForm);balanceForm.append(balanceList);
balanceForm.insertAdjacentHTML('beforeend','<div class="r34-balance-actions"><button type="submit" class="btn" id="r34SaveBalances">Actualizar</button><span role="status" id="r34BalanceStatus"></span></div>');
const balanceFormat=new Intl.NumberFormat('es-ES',{useGrouping:'always',maximumFractionDigits:2});
const readBalance=text=>{
 const v=text.trim();
 if(/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(v))return Number(v.replaceAll('.','').replace(',','.'));
 if(/^\d+\.\d{1,2}$/.test(v))return Number(v);
 return NaN;
};
balanceForm.onsubmit=e=>{
 e.preventDefault();
 const next={...s.hold},list=assets(),inputs=balanceList.querySelectorAll('input');
 for(let i=0;i<inputs.length;i++){
  const input=inputs[i],value=readBalance(input.value);
  if(!Number.isFinite(value)||value>Number.MAX_SAFE_INTEGER/100){
   input.setCustomValidity('Introduce un saldo válido, mayor o igual que cero, con hasta dos decimales.');input.reportValidity();return;
  }
  next[list[i].id]=value;
 }
 s.hold=next;save();render();$('r34BalanceStatus').textContent='Saldos actualizados.';
};
$('results').closest('.card').querySelector('.head').hidden=true;
const baseRender=render;render=function(){baseRender();polish()};
function polish(){
 const active=!!s.type,plan=$('activePlanCard');
 document.querySelector('#cartera .hero').hidden=true;
 const sel=$('models').closest('.card');sel.querySelector('.head h2').textContent=active?'Otros planes':'Elige un plan';
 if(!sel.querySelector('.r2-plan-intro')){const p=document.createElement('p');p.className='r2-plan-intro';p.textContent='Tres repartos de ejemplo, con distintos niveles de riesgo. O crea el tuyo.';sel.querySelector('.head').after(p)}
 plan.querySelector('.plan-active-head p')?.remove();
 $('rebalanceReview').hidden=true;$('selected').hidden=true;
 const holds=$('holds').closest('.card');holds.querySelector('h2').textContent='Saldos actuales';$('rebName').textContent=money(total());
 const held=assets(),balance=total();$('r34BalanceStatus').textContent='';
 $('holds').querySelectorAll('.hold').forEach((row,i)=>{
  const a=held[i],value=Number(s.hold[a.id]||0),input=row.querySelector('input'),name=row.querySelector('b');
  row.querySelector('.badge')?.remove();row.insertAdjacentHTML('afterbegin',badge(a));
  name.nextElementSibling?.remove();name.insertAdjacentHTML('afterend',driftMarkup(a,balance,value));
  input.setAttribute('aria-label','Saldo actual de '+a.short);input.removeAttribute('onchange');input.type='text';input.inputMode='decimal';input.required=true;input.placeholder='';input.value=balanceFormat.format(value);
  if(!input.parentElement.classList.contains('r34-euro-field')){
    const wrap=document.createElement('span');wrap.className='r34-euro-field';
    input.before(wrap);wrap.append(input);
   }
   input.onfocus=()=>{input.dataset.previousBalance=input.value;input.value='';};
   input.onblur=()=>{if(!input.value.trim())input.value=input.dataset.previousBalance||'0';};
   input.oninput=()=>{input.setCustomValidity('');$('r34BalanceStatus').textContent='Cambios sin guardar.';};
 });
 $('assetCatalog').innerHTML=assets().map(a=>'<article class="r2-catalog-row">'+badge(a)+'<div><h2>'+esc(a.short)+'</h2><p>'+esc(notes[a.id]||'Componente definido por ti. Comprueba su riesgo, liquidez y costes.')+'</p><span>Objetivo '+percent(a.w)+'</span></div></article>').join('')||'<p class="r2-empty">Crea tu cartera para ver aquí sus activos.</p>';
 $('editPlanFromAssets').textContent='Editar mi plan';$('editPlanFromAssets').hidden=s.type!=='custom';
 document.querySelector('#rebalanceo h1').textContent='Aportar';document.querySelector('#rebalanceo .hero p').hidden=true;
 document.querySelector('#rebalanceo .hero .kick').hidden=true;document.querySelector('#rebalanceo .hero .num').hidden=true;
 document.querySelector('.contribute-input .head').hidden=true;document.querySelector('.contribute-input .flow-help').hidden=true;
 $('newMoney').previousElementSibling.textContent='Nueva aportación (€)';
 $('homeTotal').textContent=money(total());

}
const footer=document.createElement('footer');footer.className='r2-footer';footer.textContent='Invertir implica riesgo de pérdida.';document.querySelector('main').append(footer);
for(const ext of ['JSON','CSV']){let b=document.createElement('button');b.className='btn ghost';b.textContent='Exportar '+ext;b.onclick=()=>{const data=ext==='JSON'?JSON.stringify(s,null,2):'Activo;Capital actual;Peso objetivo\r\n'+assets().map(a=>[a.short,s.hold[a.id]||0,a.w].map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n');const url=URL.createObjectURL(new Blob(['\ufeff'+data],{type:ext==='JSON'?'application/json':'text/csv'})),link=document.createElement('a');link.href=url;link.download='rumbo-refinada-2.'+ext.toLowerCase();link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};$('settingsActions').append(b)}

function readPortfolioCopy(text){
 const data=JSON.parse(text.replace(/^\uFEFF/,''));
 const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const number=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isFinite(x)&&x>=min&&x<=max;
 const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]+$/.test(x)&&!(x in Object.prototype)&&x!=='prototype';
 const amounts=x=>object(x)&&Object.entries(x).every(([k,v])=>id(k)&&number(v));
 const asset=x=>object(x)&&id(x.id)&&typeof x.name==='string'&&/^#[a-f0-9]{6}$/i.test(x.color);
 const invalid=()=>{throw Error('Selecciona el JSON exportado desde Ajustes de RUMBO.')};
 if(!object(data)||!(data.type===null||data.type==='custom'||Object.hasOwn(MODELS,data.type))||
    !amounts(data.hold)||!Array.isArray(data.custom)||!data.custom.every(x=>asset(x)&&number(x.pct,0,100))||
    !number(data.money)||!object(data.market)||!number(data.market.em,0,100)||!number(data.market.eth,0,100))invalid();
 if(data.assetArchive&&(!object(data.assetArchive)||!Object.entries(data.assetArchive).every(([k,v])=>id(k)&&asset(v))))invalid();
 if(data.contributions&&(!Array.isArray(data.contributions)||!data.contributions.every(x=>object(x)&&typeof x.at==='string'&&number(x.amount)&&amounts(x.allocations))))invalid();
 if(data.planHistory&&!Array.isArray(data.planHistory))invalid();
 const scenario=data.scenario?.values;
 if(scenario&&(!object(scenario)||!number(scenario.capital)||!number(scenario.monthly)||!number(scenario.rate,-100,100)||!number(scenario.fee,0,100)))invalid();
 if(data.freedom&&(!number(data.freedom.target,.01)||data.freedom.age!=null&&!number(data.freedom.age,0,115)))invalid();
 if(data.drawdown&&(!number(data.drawdown.first)||!number(data.drawdown.second)||!number(data.drawdown.inflation,0,50)||!Number.isInteger(data.drawdown.bridge)||!number(data.drawdown.bridge,0,30)))invalid();
 const copy={};
 for(const k of ['user','type','customName','customRate','custom','hold','money','market','assetArchive','planSetAt','planHistory','transitionByContributions','contributions','scenario','freedom','drawdown'])
  if(Object.hasOwn(data,k))copy[k]=data[k];
 return copy;
}
const filePicker=document.createElement('input');filePicker.type='file';filePicker.accept='.json,application/json';filePicker.hidden=true;
const restore=document.createElement('button');restore.type='button';restore.className='btn ghost';restore.textContent='Importar copia';
const importStatus=document.createElement('p');importStatus.setAttribute('role','status');
$('settingsActions').append(restore,filePicker,importStatus);
restore.onclick=()=>{filePicker.value='';filePicker.click()};
filePicker.onchange=async()=>{
 const file=filePicker.files[0];if(!file)return;
 try{
  const snapshot=localStorage.getItem(KEY);
  const copy=readPortfolioCopy(await file.text());
  const balance=Object.values(copy.hold).reduce((sum,v)=>sum+v,0);
  if(!confirm('¿Cargar esta copia con '+scenarioEuro.format(balance)+' de saldo? Sustituirá los datos de RUMBO en este navegador.'))return;
  if(snapshot!==localStorage.getItem(KEY))throw Error('La cartera cambió mientras abrías la copia. Vuelve a importarla.');
  localStorage.setItem(KEY,JSON.stringify(copy));location.reload();
 }catch(error){importStatus.textContent=error instanceof SyntaxError?'El archivo no contiene una copia JSON válida.':error.message}
};

render();go('inicio');
})();
