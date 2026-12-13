'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const glyph={
 inicio:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1Z',
 cartera:'M3 7h18v13H3z M8 7V4h8v3 M3 11q9 5 18 0 M12 12v3',
 aportar:'M12 5v14 M5 12h14', horizonte:'M3 18l7-7 4 4 7-9 M14 6h7v7',
 aula:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 settings:'M3 6h9m4 0h5M3 18h3m4 0h11M16 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M11 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 eye:'M2 12Q12 -3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 hide:'M3 3l18 18 M4 8l-2 4q6 9 14 6M8 6q8-3 14 6l-2 3',
 moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 right:'M5 12h14m-6-6 6 6-6 6', next:'M9 5l7 7-7 7',close:'M5 5l14 14M5 19 19 5',
 ring:'M10 3a9 9 0 1 0 11 11H10ZM14 2v8h8a9 9 0 0 0-8-8',
 goal:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5L22 2m-5 0v5h5',
 edit:'M4 16 17 3l4 4L8 20l-5 1z M14 6l4 4',back:'M19 12H5l6-6M5 12l6 6',
 check:'M4 12l5 5L20 6', download:'M4 16v5h16v-5M12 3v13l5-5m-5 5-5-5',
 upload:'M4 16v5h16v-5M12 16V3L7 8m5-5 5 5', lock:'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3',
 wallet:'M20 6H5a2 2 0 0 1 0-4h13v4M3 4v15a2 2 0 0 0 2 2h15V6M21 11h-6v5h6z',
};
const icon=(k,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyph[k]}"/></svg>`;
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const num=(n,d=0)=>n.toLocaleString('es-ES',{useGrouping:'always',minimumFractionDigits:d,maximumFractionDigits:d});
const eur=(n,d=0)=>num(n,d)+' €',cash=v=>eur(v/100,2),pct=x=>num(+x.toFixed(2),Number.isInteger(+x.toFixed(2))?0:2)+' %';
const dec=x=>String(x).replace('.',',');
function read(str,d=2,min=0,max=9999999999){
 const s=String(str).trim().replace(/\s/g,'');
 const x=d===2&&max>=100000&&!s.includes(',')&&/^\d{1,3}(\.\d{3})+$/.test(s)?s.replaceAll('.',''):s.includes(',')&&/^-?\d{1,3}(\.\d{3})+,\d+$/.test(s)?s.replaceAll('.',''):s;
 const n=Number(x.replace(',','.'));
 if(!/^-?\d+([.,]\d+)?$/.test(x)||(x.split(/[.,]/)[1]||'').length>d||!(n>=min&&n<=max))throw Error('Introduce un número entre '+dec(min)+' y '+dec(max)+' con hasta '+d+' decimales. Usa la coma para los decimales.');
 return n;
}
const cents=s=>Math.round(read(s)*100);
const key='rumbo-atlantico-1';
function today(){const t=new Date();return [t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-')}
const palette=['#188e88','#f7a94c','#6686dc','#c778ac','#69bace','#a18be4','#b9815c','#b8ba55'];
const color=i=>palette[i%palette.length],dot=i=>`<i class="dot" style="background:${color(i)}"></i>`;
const demo=()=>({demo:true,name:'Cartera de ejemplo',date:today(),rows:[{name:'Renta variable',v:750000,w:700000},{name:'Renta fija',v:160000,w:200000},{name:'Liquidez',v:90000,w:100000}],goal:300000,monthly:500,rate:5,fee:0,years:20,amount:50000,history:[]});
let plan=demo(),dark=false,masked=false,lessonDone=[],screen='',goalMode=false,amount=plan.amount,localIssue=false;
try{
 const saved=localStorage.getItem(key);if(saved)plan=validate(JSON.parse(saved));
 dark=localStorage.getItem('atlantico-theme')==='night';
 lessonDone=JSON.parse(localStorage.getItem('atlantico-aula')||'[]');if(!Array.isArray(lessonDone))lessonDone=[];
}catch{localIssue=true}
amount=plan.amount;
function save(next){
 if(next.rows!==plan.rows)compare=null;
 try{localStorage.setItem(key,JSON.stringify(next));localIssue=false}catch{localIssue=true}
 if(plan.amount!==next.amount||plan.rows!==next.rows)amount=next.amount;plan=next;
}
const total=()=>sum(plan.rows.map(r=>r.v));
const modal=$('dialog');
function pop(title,body){
 modal.innerHTML=`<div class="between"><h2 id="modalTitle">${title}</h2><button class="round" data-act="close" aria-label="Cerrar">${icon('close')}</button></div>${body}<p class="err" role="alert"></p>`;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function toast(message){
 $('#toast').textContent=message;clearTimeout(toast.id);toast.id=setTimeout(()=>$('#toast').textContent='',3500);
}
function round(act,k,title){return `<button class="round" data-act="${act}" aria-label="${title}" title="${title}">${icon(k)}</button>`}
const pages={inicio:'Inicio',cartera:'Cartera',aportar:'Aportar',horizonte:'Horizonte',aula:'Aula'};
function header(){
 document.documentElement.dataset.theme=dark?'night':'day';
 $('nav').innerHTML=Object.entries(pages).map(([k,v])=>`<a href="#${k}" ${screen===k?'aria-current="page"':''}>${icon(k)}${v}</a>`).join('');
 $('#actions').innerHTML=round('theme',dark?'sun':'moon',dark?'Modo claro':'Modo oscuro')+round('settings','settings','Ajustes y copias');
}
const title=(k,text,href)=>`<div class="between"><h2><span class="ic">${icon(k,21)}</span>${text}</h2>${href?`<a href="#${href}" class="round" aria-label="Abrir ${pages[href]}">${icon('right',19)}</a>`:''}</div>`;
const nameLabel=()=>`<span class="name">${esc(plan.name)}${plan.demo&&plan.name!=='Cartera de ejemplo'?' · Ejemplo':''}</span>`;
function heading(t,action=''){return `<div class="heading between"><div><a href="#inicio" class="link">${icon('back',16)} Inicio</a><h1>${t}</h1></div>${action}</div>`}
function donut(){
 const V=total();let start=0;
 const weights=plan.rows.map(r=>V&&!goalMode?r.v/V:r.w/SCALE);
 return `<article class="card mix">${title('ring','Distribución',screen==='cartera'?'':'cartera')}
 <div class="composition"><div class="donut"><svg viewBox="0 0 200 200" aria-hidden="true">${weights.map((f,i)=>{
 const gap=weights.filter(Boolean).length>1?Math.min(f*30,0.82):0;
 let str=f?`<circle cx="100" cy="100" r="85" fill="none" stroke="${color(i)}" stroke-width="23" pathLength="100" stroke-dasharray="${f*100-gap} 100" stroke-dashoffset="${-start-gap/2}" transform="rotate(-90 100 100)"/>`:'';start+=100*f;return str}).join('')}</svg>
 <div><strong>${plan.rows.length}</strong><small>${plan.rows.length===1?'posición':'posiciones'}</small></div></div>
 <div class="legend">${plan.rows.slice(0,4).map((r,i)=>`<div>${dot(i)}<span>${esc(r.name)}</span><b>${pct(weights[i]*100)}</b></div>`).join('')}${weights.length>4?`<a class="link" href="#cartera">Ver las ${weights.length} posiciones</a>`:''}</div></div>
 <div class="line between"><span>${V&&!goalMode?'Pesos actuales':'Pesos objetivo'}</span>${V?`<button class="link" data-act="swap">${goalMode?'Ver actuales':'Ver objetivo'} ${icon('ring',16)}</button>`:''}</div></article>`
}
function progress(){
 const ratio=total()/100/plan.goal*100;
 return `<article class="card goal">${title('goal','Libertad financiera','horizonte')}
 <div class="between"><span>${masked?'••••':eur(total()/100)} <small>de ${masked?'••••':eur(plan.goal)}</small></span><b>${pct(ratio)}</b></div>
 <progress max="100" value="${Math.min(100,ratio)}" aria-label="Objetivo cubierto"></progress>
 <button class="link" data-act="params">Editar objetivo ${icon('edit',15)}</button></article>`
}
function home(){
 const next=stories.findIndex(s=>!lessonDone.includes(s[0]));
 return `<section class="hero"><div class="scene"></div><div class="heroText">
 <h1>Patrimonio total ${round('mask',masked?'hide':'eye',masked?'Mostrar importes':'Ocultar importes de inicio')}</h1>
 <div class="balance ${total()>999999999?'huge':total()>9999999?'long':''}">${masked?'••••••':num(Math.floor(total()/100))}${masked?'':`<span>,${String(total()%100).padStart(2,'0')}</span>`} €</div>
 <button class="subline" data-act="settings" title="Cambiar o importar cartera"><span class="status"></span>${nameLabel()} ${plan.demo?'':`<span class="valuation"> · ${dateText(plan.date)}</span>`} ${icon("next",14)}</button>
 <div class="row"><a class="btn gold" href="#aportar">${icon('aportar')} Aportar</a><a href="#cartera" class="btn glass">${icon('wallet',18)} Mi cartera</a></div>
 </div></section>
 <div class="grid"><div id="chart"></div>${donut()}</div>
 <div class="grid flip">${progress()}<article class="card lessonBanner">${title('aula','Aula práctica','aula')}<h3>${next<0?'Has completado las diez historias':lessonNames[next]}</h3>
 <a class="link" href="#aula/${next<0?0:next}">${next<0?'Volver a leer':'Leer historia '+(next+1)+' de 10'} ${icon('right',16)}</a>${boat()}</article></div>
 ${plan.demo?`<div class="line between demoLine"><span>Estás probando RUMBO con datos ficticios.</span><button class="link" data-act="new">Crear mi cartera ${icon('right',17)}</button></div>`:''}`
}
function boat(){return `<svg class="boat" viewBox="0 0 240 140" aria-hidden="true"><circle cx="143" cy="64" r="54" fill="#ffb356" opacity=".58"/><path d="M7 111Q54 68 89 91T234 64V132H7" fill="#84c9c4"/><path d="M87 102h97l-13 12H99z" fill="#143a52"/><path d="M136 17v83H90Q119 67 136 17" fill="#168986"/><path d="M141 27v72h39z" fill="#fff"/><path d="M0 113q40-10 93 1t154-10v36H0" fill="#218c94"/><path d="M4 126q33-8 95 1t145-10" fill="none" stroke="#abdcd6" stroke-width="3"/><path d="M65 47l8 3 8-7m4-12 6 3 5-5" fill="none" stroke="#315164" stroke-width="2"/></svg>`}

let compare=null;
function chart(){
 const drawing=!$('.plot');
 const Y=plan.years,V=total()/100,M=plan.monthly,R=plan.rate-plan.fee;
 const A=project(V,M,R,Y),B=project(V,M,0,Y),C=screen==='horizonte'&&compare!==null?project(V,compare,R,Y):null;
 const max=Math.max(...A,...B,...(C||[]),1),scale=10**Math.floor(Math.log10(max/3));
 const ceil=3*scale*([1,1.25,1.5,2,2.5,3,4,5,6,7,8,9,10].find(n=>n*3*scale>=max)||10);
 const times=Array.from({length:Math.min(Y,4)+1},(_,i)=>Math.round(i*Y/Math.min(Y,4)));
 const x=i=>i/Y*500,y=v=>150-144*v/ceil;
 const path=arr=>arr.map((v,i)=>(i?'L':'M')+x(i)+' '+y(v)).join(' ');
 const hide=masked&&screen==='inicio',money=v=>hide?'••••':eur(v);
 const tick=v=>hide?'—':v>=1e12?dec(+(v/1e12).toPrecision(3))+' B':v>=1e9?dec(+(v/1e9).toPrecision(3))+' mil M':v>=1e6?dec(+(v/1e6).toPrecision(3))+' M':v>=1000?dec(+(v/1000).toPrecision(3))+' mil':dec(+v.toPrecision(3));
 $('#chart').innerHTML=`<article class="card proj">
 <div class="between charthead"><h2><span class="ic">${icon('horizonte',22)}</span>Proyección</h2><div class="range">${[5,10,20,30,...(![5,10,20,30].includes(Y)?[Y]:[])].sort((a,b)=>a-b).map(n=>`<button data-years="${n}" aria-pressed="${Y===n}" aria-label="${n} años">${n}A</button>`).join('')}</div></div>
 <div class="forecast"><strong id="projected">${money(A[Y])}</strong> <span id="yearlabel">en ${Y} años</span></div>
 <button class="link basis" data-act="params">${hide?'••••':eur(M,M%1?2:0)}/mes · ${pct(+R.toFixed(2))} anual ${icon('edit',14)}</button>
 <div class="plot ${drawing?'animate':''}" role="slider" aria-label="Años de proyección" aria-valuenow="${Y}" aria-valuemin="0" aria-valuemax="${Y}" tabindex="0">
 ${[0,1,2,3].map(i=>`<span class="tick" style="top:${4+32*i}%">${tick(ceil*(3-i)/3)}</span>`).join('')}
 <svg preserveAspectRatio="none" viewBox="0 0 500 150" aria-hidden="true">
 <defs><linearGradient id="tint" x2="0" y2="1"><stop stop-color="#20b9a2" stop-opacity=".29"/><stop offset="1" stop-color="#20b9a2" stop-opacity=".015"/></linearGradient></defs>
 ${[6,54,102,150].map(n=>`<path d="M0 ${n}H500" stroke="var(--line)" stroke-dasharray="4 4"/>`).join('')}
 <path fill="url(#tint)" d="${path(A)}L500 150H0Z"/>
 <path d="${path(B)}" stroke="var(--secondary)" stroke-width="2" stroke-dasharray="5 5" fill="none"/>
 ${C?`<path d="${path(C)}" stroke="#e99a35" stroke-width="2.8" fill="none"/>`:''}
 <path d="${path(A)}" fill="none" stroke="var(--teal)" stroke-width="3.1" stroke-linecap="round"/></svg>
 <div class="tooltip" hidden></div><i class="guide"></i><i class="spot"></i>
 <div class="axis">${times.map(i=>`<span style="left:${i*100/Y}%">${i?new Date().getFullYear()+i:'Hoy'}</span>`).join('')}</div></div>
 <div class="keys"><span>Estimación</span><span>Inicial + aportaciones</span>${C?'<span>Alternativa</span>':''}</div>
 </article>`;
 const plot=$('.plot');
 let index=Y;
 function show(i){
  index=Math.max(0,Math.min(Y,i));
  plot.style.setProperty('--pos',index/Y*100+'%');plot.style.setProperty('--top',y(A[index])/1.5+'%');
  $('#projected').textContent=money(A[index]);$('#yearlabel').textContent=index?'en '+index+(index===1?' año':' años'):'hoy';
  plot.setAttribute('aria-valuenow',index);plot.setAttribute('aria-valuetext',$('#yearlabel').textContent+' · '+money(A[index]));
  plot.classList.toggle('moving',index!==Y);
  const tip=$('.tooltip');
  tip.hidden=index===Y||hide;
  tip.classList.toggle('toleft',index>Y/2);
  tip.innerHTML=`<b>${new Date().getFullYear()+index}</b> · ${money(A[index])}<br>Base y aportado · ${money(B[index])}${C?'<br>Alternativa · '+money(C[index]):''}`;
 }
 show(Y);
 plot.onpointermove=plot.onpointerdown=e=>show(Math.round((e.clientX-plot.getBoundingClientRect().left)/plot.clientWidth*Y));
 plot.onpointerleave=e=>{if(e.pointerType==='mouse')show(Y)};
 plot.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();show(e.key==='Home'?0:e.key==='End'?Y:index+(e.key==='ArrowRight'?1:-1))}};
}
const field=(label,key,value,suffix='',extra='')=>`<label>${label}<span class="input"><input id="${key}" inputmode="decimal" value="${esc(dec(value))}" required ${extra}>${suffix}</span></label>`;
function params(){
 pop('Configurar horizonte',`<p>El capital inicial es el saldo de tu cartera. Prueba tus propios supuestos.</p><form id="params">
 <div class="fields">${field('Aportación mensual','monthly',plan.monthly,'€')}${field('Plazo (1 a 50 años)','years',plan.years,'años')}
 ${field('Rentabilidad anual','rate',plan.rate,'%')}${field('Costes anuales','fee',plan.fee,'%')}</div>
 ${field('Objetivo de libertad financiera','goal',plan.goal,'€')}
 <p>La simulación resta los costes a la rentabilidad anual. Puedes introducir una rentabilidad negativa.</p>
 <button class="btn primary">Guardar escenario</button></form>`);
 $('#params').onsubmit=e=>{
  e.preventDefault();try{
   const next={...plan,monthly:read($('#monthly').value,2,0,10000000),years:read($('#years').value,0,1,50),rate:read($('#rate').value,2,-80,50),fee:read($('#fee').value,2,0,10),goal:read($('#goal').value,2,.01,999999999999)};
   save(next);modal.close();render(false);toast('Escenario actualizado');
  }catch(err){$('dialog .err').textContent=err.message}
 }
}
function horizon(){
 const Y=plan.years,V=total()/100,M=plan.monthly,A=project(V,M,plan.rate-plan.fee,Y),B=V+M*Y*12;
 const hit=A.findIndex(x=>x>=plan.goal),need=quota(V,plan.goal,plan.rate-plan.fee,Y);
 return `${heading('Horizonte','<button class="btn primary" data-act="params">'+icon('settings',18)+' Ajustar</button>')}
 <div class="grid"><div id="chart"></div><article class="card detail">${title('goal','Tu objetivo')}
 <h3 class="big">${eur(plan.goal)}</h3><p>${hit===0?'El saldo actual ya cubre el objetivo.':hit<0?'El capital estimado queda por debajo de tu objetivo durante este plazo.':'Primer cierre anual por encima o al nivel de tu objetivo en '+(new Date().getFullYear()+hit)+'.'}</p>
 ${stat('Capital inicial',cash(total()))}${stat('Aportaciones en '+Y+' años',eur(B-V,2))}${stat('Resultado simulado',eur(A[Y]-B,2))}
 <div class="needed"><span>Cuota teórica para llegar en ${Y} años</span><strong>${eur(need,2)}/mes</strong>${need<=10000000?`<button class="link" data-test="${need}">Comparar esta cuota ${icon('right',16)}</button>`:''}</div></article></div>
 <div class="grid even"><article class="card">${title('horizonte','Compara aportaciones')}<p>Modifica la cuota mensual y compara el capital al final de ${Y} años.</p>
 ${field('Cuota alternativa','compare',compare??M+100,'€/mes')}<div id="difference" aria-live="polite"></div></article>
 <article class="card">${title('ring','Simula una caída')}<p>¿Qué pasaría si toda la cartera perdiera valor de golpe?</p>
 <label>Caída hipotética <output id="dropVal"></output><input type="range" min="0" max="80" step="1" value="30" id="drop"></label><div id="dropResult"></div></article></div>
 <article class="card notes"><h3>Cómo leer la simulación</h3><p>Capitalización mensual equivalente al ${pct(plan.rate)} anual menos ${pct(plan.fee)} de costes anuales y aportaciones a fin de mes. Euros nominales, sin inflación ni impuestos. La comparación cambia solo la aportación. La caída es un ejercicio independiente.</p><p>El objetivo es una cifra de capital elegida para el ejercicio. Alcanzarla no garantiza ingresos suficientes. La rentabilidad real varía y puedes perder dinero.</p></article>`
}
const stat=(a,b)=>`<div class="between stat"><span>${a}</span><b>${b}</b></div>`;
function comparePlot(){
 try{
  compare=read($('#compare').value,2,0,10000000);
  const calc=m=>project(total()/100,m,plan.rate-plan.fee,plan.years).at(-1),delta=calc(compare)-calc(plan.monthly);
  $('#difference').innerHTML=stat('Capital alternativo',eur(calc(compare)))+stat('Diferencia total',(delta>0?'+':'')+eur(delta))+stat('Diferencia en aportaciones',eur((compare-plan.monthly)*12*plan.years,2))
 }catch(err){compare=null;$('#difference').textContent=err.message}
 chart()
}
function drawdown(){
 const n=+$('#drop').value;
 $('#dropVal').textContent='−'+n+' %';
 $('#dropResult').innerHTML=stat('Pérdida',eur(total()*n/10000,2))+stat('Saldo restante',eur(total()*(100-n)/10000,2))+stat('Subida para recuperar el saldo',total()?pct(n*100/(100-n)):'—');
}
function dateText(date){return date.split('-').reverse().join('/')}
function portfolio(){
 const V=total();
 return `${heading('Mi cartera','<button class="btn primary" data-act="edit">'+icon('edit',17)+' Editar</button>')}
 <div class="grid"><article class="card detail">${title('wallet',nameLabel())}
 <h3 class="big">${cash(V)}</h3><p>Saldos del ${dateText(plan.date)} · ${plan.demo?'Datos ficticios':'Registro manual'}</p>
 <div class="row wrapRow"><a class="btn gold" href="#aportar">${icon('aportar')} Aportar</a><button class="btn" data-act="new">Crear cartera</button></div>
 <button class="link" data-act="import">${icon('upload',16)} Importar copia de RUMBO</button></article>${donut()}</div>
 <article class="card"><h2>Posiciones</h2><div class="table"><div class="tr th"><span>Nombre</span><span>Saldo</span><span>Actual</span><span>Objetivo</span></div>
 ${plan.rows.map((r,i)=>`<div class="tr"><b>${dot(i)}${esc(r.name)}</b><span>${cash(r.v)}</span><span>${V?pct(100*r.v/V):'—'}</span><span>${pct(r.w/10000)}</span></div>`).join('')}</div>
 <button class="link" data-act="edit">Actualizar saldos y pesos ${icon('edit',16)}</button></article>
 <article class="card"><h2>Actividad</h2>${plan.history.length?plan.history.slice().reverse().map(h=>stat(dateText(h.date)+' · '+esc(h.text),cash(h.v))).join(''):'<p>Aquí verás los cambios que registres en esta versión.</p>'}</article>`
}
function edit(fresh){
 const source=fresh?[{name:'',v:0,w:0}]:plan.rows;
 const row=r=>`<div class="editRow"><label>Posición<input class="rname" required maxlength="60" placeholder="Nombre" value="${esc(r.name)}"></label><label>Saldo (€)<input class="rv" inputmode="decimal" required value="${dec(r.v/100)}"></label><label>Peso (%)<input class="rw" inputmode="decimal" required value="${dec(r.w/10000)}"></label>${round('remove','close','Eliminar posición')}</div>`;
 pop(fresh?'Crear cartera':'Editar cartera',`<p>${fresh?'Al guardar sustituirás la cartera activa. Puedes hacer una copia desde Ajustes antes de continuar.':'Actualiza todos los importes a la misma fecha.'}</p>
 <form id="edit"><div class="fields"><label>Nombre de cartera<input required maxlength="60" id="pname" value="${fresh?'Mi cartera':esc(plan.name)}"></label><label>Fecha de valoración<input id="date" type="date" value="${fresh?today():plan.date}" max="${today()}" required></label></div>
 <div id="rows">${source.map(row).join('')}</div><div class="between"><button type="button" class="link" id="add">${icon('aportar',16)} Añadir posición</button><b id="weight" role="status"></b></div>
 <p>Registra el efectivo una sola vez. Utiliza nombres distintos. Los pesos deben sumar el 100 %.</p>
 <button class="btn primary">${fresh?'Guardar nueva cartera':'Guardar cambios'}</button></form>`);
 function update(){
  try{const x=sum($$('.rw').map(i=>Math.round(read(i.value,4,0,100)*10000)));$('#weight').textContent=dec(x/10000)+' / 100 %';$('#weight').style.color=x===SCALE?'var(--teal)':'var(--red)'}catch{$('#weight').textContent='Revisa los pesos'}
 }
 $('#rows').oninput=update;update();
 $('#rows').onclick=e=>{const b=e.target.closest('button');if(b){b.closest('.editRow').remove();update()}};
 $('#add').onclick=()=>{$('#rows').insertAdjacentHTML('beforeend',row({name:'',w:0,v:0}));$$('.rname').at(-1).focus();update()};
 $('#edit').onsubmit=e=>{
  e.preventDefault();try{
   const rows=$$('.editRow').map(el=>({name:el.querySelector('.rname').value.trim(),v:cents(el.querySelector('.rv').value),w:Math.round(read(el.querySelector('.rw').value,4,0,100)*10000)}));
   const next={...(fresh?{...demo(),demo:false,amount:0,monthly:0,rate:0}:plan),date:$('#date').value,name:$('#pname').value.trim(),rows};
   if(!fresh)next.history=[...plan.history,{date:today(),text:'Actualización de cartera',v:sum(rows.map(r=>r.v))}];
   validate(next);
   if(fresh&&!plan.demo&&!confirm('¿Sustituir la cartera guardada en este navegador?'))return;
   save(next);modal.close();navigate('cartera');toast('Cartera actualizada')
  }catch(err){$('dialog .err').textContent=err.message}
 };
}

function contribute(){
 return `${heading('Aportar')}<div class="grid flip allocation"><article class="card">${title('wallet','Nueva aportación')}
 <p>${nameLabel()} · ${cash(total())}</p>${field('Importe disponible','amount',amount/100,'€')}
 <div class="chips">${[100,250,500,1000].map(n=>`<button data-amount="${n}">${eur(n)}</button>`).join('')}</div>
 <div class="method"><label for="method">Reparto</label><select id="method"><option value="p">Proporcional</option><option value="w" ${plan.classic?'selected':''}>Ponderado · Faro clásico</option></select></div></article>
 <article class="card">${title('ring','Reparto de la aportación')}<div id="result" aria-live="polite"></div></article>
 <article class="card review">${title('goal','Después de aportar')}<div id="preview"></div><p>Simulación con saldos del ${dateText(plan.date)}. El efectivo que ya figura en tu cartera no cuenta como dinero nuevo.</p>
 ${plan.date!==today()?'<p class="err">Actualiza la fecha y los saldos antes de registrar una aportación.</p>':''}<button class="link" data-act="edit">Revisar saldos ${icon('edit',15)}</button></article>
</div>
 <article class="card notes"><details><summary>Cómo se calcula el reparto</summary><p><b>Proporcional.</b> Para cada posición multiplicamos el saldo total tras aportar por su peso objetivo. Restamos el saldo actual y repartimos el dinero nuevo en proporción a las cantidades positivas que faltan. Los céntimos sobrantes van a los mayores restos decimales. En caso de empate se respeta el orden de la cartera.</p>
 <p><b>Ponderado.</b> Faro clásico da prioridad a las posiciones con menor proporción cubierta de su objetivo. Reparte solo entre posiciones con peso positivo, sin vender.</p><p>El mínimo teórico se obtiene dividiendo cada saldo por su peso objetivo y restando el total actual. Tomamos el mayor resultado positivo y redondeamos hacia arriba al céntimo. Los pesos pueden diferir por redondeo.</p><p>Se suponen precios constantes, fracciones disponibles y ausencia de comisiones y mínimos. El efectivo sin invertir en una operación real se debe registrar por separado. Revisa las condiciones operativas y fiscales de cada fondo o ETF con tu entidad.</p></details></article>`
}
function simulate(){
 try{
  const a=cents($('#amount').value),z=allocate(plan.rows,a,plan.classic);amount=a;
  $('#preview').innerHTML=stat('Patrimonio tras aportar',cash(z.end))+stat('Mínimo teórico sin vender',Number.isSafeInteger(z.min)?cash(z.min):'—')+
   (z.min===Infinity?'<p>Hay saldo con objetivo del 0 %. Ninguna aportación finita puede eliminarlo.</p>':z.min>a&&Number.isSafeInteger(z.min)?`<p>Faltarían <b>${cash(z.min-a)}</b> de dinero nuevo para alcanzar los pesos a precios constantes.</p>${z.min<=999999999900?`<button class="link" data-amount="${z.min/100}">Probar el mínimo ${icon('right',15)}</button>`:''}`:'');
  $('#result').innerHTML=plan.rows.map((r,i)=>{
   const after=z.end?(r.v+z.parts[i])/z.end*100:0,w=r.w/10000;
   return `<details class="part"><summary><span class="between"><b>${dot(i)}${esc(r.name)}</b><strong>${cash(z.parts[i])} ${icon("next",15)}</strong></span>
   <div class="meter"><div style="background:${color(i)};width:${after}%"></div><i style="left:${w}%"></i></div>
   <small>${z.total?pct(r.v/z.total*100):'—'} → ${z.end?pct(after):'—'} · Objetivo ${pct(w)}${z.residual[i]?' · '+(z.residual[i]>0?'Faltan ':'Sobran ')+cash(Math.abs(z.residual[i])):''}</small></summary><div class="breakdown">${stat('Saldo inicial',cash(r.v))}${stat('Después de aportar',cash(r.v+z.parts[i]))}${stat('Objetivo en euros',cash(r.v+z.parts[i]+z.residual[i]))}</div></details>`
  }).join('')+stat('Total distribuido',cash(a))+`<p class="notice">${!z.end?'Sin saldo ni aportación.':z.remaining?'Queda una desviación. El exceso sobre los objetivos suma '+cash(z.remaining)+'. Es un ajuste interno teórico, distinto del dinero nuevo necesario.':'Los saldos coinciden con el objetivo redondeado a céntimos.'}</p>
  <button class="btn primary" data-act="record" ${a&&plan.date===today()?'':'disabled'}>Registrar aportación</button><p class="fine">Solo actualiza esta cartera local. RUMBO no ejecuta operaciones.</p>`;
 }catch(err){$('#preview').innerHTML='';$('#result').textContent=err.message}
}
function record(){
 const a=cents($('#amount').value),z=allocate(plan.rows,a,plan.classic);
 if(!a||plan.date!==today())return;
 pop('Registrar '+cash(a),`<p>El saldo de ${nameLabel()} pasará de ${cash(z.total)} a ${cash(z.end)}. Regístralo solo si los importes coinciden con los que quieres anotar.</p>
 ${plan.rows.map((r,i)=>stat(esc(r.name),cash(z.parts[i]))).join('')}<button id="confirm" class="btn primary">Confirmar registro local</button>`);
 $('#confirm').onclick=()=>{
  save({...plan,rows:plan.rows.map((r,i)=>({...r,v:r.v+z.parts[i]})),amount:a,history:[...plan.history,{date:today(),text:'Aportación',v:a}]});modal.close();navigate('cartera');toast('Aportación registrada');
 }
}
const lessonNames=['¿Vender en plena caída?','El precio de acertar','Esperar al precio perfecto','Cuando un banco desaparece','Dos caídas, dos riesgos','Diversificar en una crisis','Vivir de los dividendos','Quién guarda tus claves','¿Aportar el doble?','Cuando también cuesta comprar'];
function classroom(){
 const s=location.hash.split('/')[1],i=Number(s);
 if(!s||!Number.isInteger(i)||!stories[i])return `${heading('Aula práctica')}<article class="card lessonBanner intro"><h2>Diez decisiones de inversión</h2><p>Explora una situación real, piensa qué harías y descubre qué pasó después.</p><b>${stories.filter(c=>lessonDone.includes(c[0])).length} de 10 historias leídas</b>${boat()}</article>
 <div class="lessons">${stories.map((c,j)=>`<a href="#aula/${j}" class="card between"><span class="ic">${lessonDone.includes(c[0])?icon('check'):String(j+1).padStart(2,'0')}</span><b>${lessonNames[j]}</b>${icon('next',16)}</a>`).join('')}</div>`;
 const [id,,opening,body,q,end,sources]=stories[i];
 return `<article class="card reading"><a href="#aula" class="link">${icon('back',16)} Aula práctica · ${i+1} de 10</a><h1>${lessonNames[i]}</h1><p>${esc(opening)}</p><p>${esc(body)}</p><h3>${esc(q)}</h3>
 <button class="btn primary" data-act="reveal">Ver qué pasó ${icon('right',17)}</button>
 <div id="outcome" hidden><p>${esc(end)}</p><h3>Fuentes de la historia</h3>${sources.filter(a=>/^https?:/.test(a[1])).map(([name,url])=>`<a class="link" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(name)} ↗</a>`).join('')}
 <a class="btn" href="#aula${i===9?'':'/'+(i+1)}">${i===9?'Volver al aula':'Siguiente historia'} ${icon('right',17)}</a></div></article>`
}
function settings(){
 pop('Ajustes y copias',`<p>${nameLabel()} · ${plan.demo?'Datos ficticios':'Cartera local'}</p>
 <div class="settings"><button data-act="new">${icon('aportar')} Crear cartera</button><button data-act="import">${icon('upload')} Importar copia JSON</button>
 <button data-act="export">${icon('download')} Guardar copia JSON</button><button data-act="csv">${icon('download')} Exportar posiciones CSV</button>
 <a href="/faro.html" target="_blank" rel="noopener">${icon('back')} Abrir Faro clásico</a><button data-act="reset">${icon('close')} Restablecer ejemplo</button></div>
 <p>Los datos se guardan en este navegador para esta dirección. Las cifras del ejemplo son ficticias. Faro clásico tiene su propio registro. Importa una copia para traer sus posiciones. Guarda el original para conservar el historial previo.</p><p>Los archivos de copia incluyen importes sin cifrar. Usa datos de prueba.</p>`);
}
function download(csv){
 const quote=s=>'"'+(/^[=+\-@\t\r]/.test(s)?"'":'')+s.replaceAll('"','""')+'"';
 const body=csv?'\uFEFFPosición;Saldo en euros;Peso objetivo (%)\r\n'+plan.rows.map(r=>[quote(r.name),dec(r.v/100),dec(r.w/10000)].join(';')).join('\r\n'):JSON.stringify({format:'atlantico-1',plan},null,2);
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:csv?'text/csv':'application/json'}));a.download='RUMBO-'+today()+(csv?'.csv':'.json');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function validate(p){
 const label=x=>typeof x==='string'&&x.trim()&&x.length<=60;
 const date=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x&&x<=today();
 if(p.classic!==undefined&&typeof p.classic!=='boolean'||!label(p.name)||!date(p.date)||typeof p.demo!=='boolean'||!Array.isArray(p.rows)||!p.rows.length||p.rows.some(r=>!label(r.name)))throw Error('Revisa la fecha y los nombres de la cartera y sus posiciones.');
 if(new Set(p.rows.map(r=>r.name.trim().toLowerCase())).size!==p.rows.length)throw Error('Cada posición necesita un nombre diferente.');
 allocate(p.rows,p.amount);
 if(![p.goal,p.rate,p.years,p.fee,p.monthly].every(Number.isFinite)||!Number.isInteger(p.years)||p.years<1||p.years>50||p.rate< -80||p.rate>50||p.fee<0||p.fee>10||p.goal<=0||p.goal>999999999999||p.monthly<0||p.amount>999999999900||p.monthly>10000000||!Array.isArray(p.history)||p.history.some(h=>!date(h.date)||!label(h.text)||!Number.isSafeInteger(h.v)||h.v<0))throw Error('Los parámetros de la copia no son válidos.');
 return p;
}
function fromClassic(d){
 const models={refugio:[60,40,0],horizonte:[65,25,10],cumbre:[70,0,30]};
 const val=id=>{if(ids.has(id))throw Error();ids.add(id);const x=d.hold[id]??0;if(!Number.isFinite(x)||x<0)throw Error('Saldo no válido');return Math.round(x*100)};
 let rows,name;const ids=new Set();
 if(d.type==='custom'){
  name=d.customName||'Mi cartera';
  rows=d.custom.map((r,i)=>({name:r.name,v:val(r.id||'c'+i),w:Number.isFinite(r.pct)?Math.round(r.pct*10000):NaN}));
 }else{
  if(!Object.hasOwn(models,d.type))throw Error('Falta una cartera activa.');
  const [eq,b,c]=models[d.type],fraction=(weight,n,def)=>Math.round(weight*Math.min(40,Math.max(0,+n||def))*100);
  const em=fraction(eq,d.market.em,11.85),eth=d.type==='cumbre'?fraction(c,d.market.eth,11.43):0;
  name='RUMBO '+({refugio:'Refugio',horizonte:'Travesía',cumbre:'Cumbre'})[d.type];
  rows=[['world','Desarrollados',eq*10000-em],['em','Emergentes',em],['bonds','Bonos',b*10000],['btc','Bitcoin',c*10000-eth],['eth','Ethereum',eth]].filter(r=>r[2]>0).map(([id,name,w])=>({name,v:val(id),w}));
 }
 const legacy={world:'Desarrollados',em:'Emergentes',bonds:'Bonos',btc:'Bitcoin',eth:'Ethereum'};
 for(const [id,value] of Object.entries(d.hold)){
  if(!Number.isFinite(value)||value<0)throw Error();
  if(!ids.has(id)&&value>0){
   const old=d.assetArchive?.[id]||d.custom?.find(r=>r.id===id);
   rows.push({name:old?.short||old?.name||legacy[id]||'Posición '+(rows.length+1),v:val(id),w:0});
  }
 }
 const scenario=d.scenario?.values;
 if(!Number.isFinite(d.money)||d.money<0)throw Error();
 const rounding=SCALE-sum(rows.map(r=>r.w));
 if(Math.abs(rounding)<=rows.length/2)rows.reduce((a,b)=>a.w>b.w?a:b).w+=rounding;
 return validate({...demo(),demo:false,classic:true,name,rows,amount:Math.round(d.money*100),monthly:scenario?.monthly??d.money,fee:+(scenario?.fee??0).toFixed(2),rate:+(scenario?.rate??0).toFixed(2),goal:d.freedom?.target??300000});
}
function importCopy(){
 pop('Importar cartera',`<p>Selecciona un JSON de Faro clásico o de esta versión. Podrás revisar el total antes de sustituir tu cartera.</p><input type="file" id="file" accept=".json,application/json"><div id="review"></div>`);
 $('#file').onchange=async e=>{
  const file=e.target.files[0];$('#review').textContent='';$('dialog .err').textContent='';if(!file)return;
  try{
   if(file.size>3000000)throw Error();
   const d=JSON.parse((await file.text()).replace(/^\uFEFF/,'')),classic=d.format!=='atlantico-1';
   const next=classic?fromClassic(d):validate(d.plan);
   if(!$('#review')||$('#file')!==e.target||e.target.files[0]!==file)return;
   $('#review').innerHTML=stat(esc(next.name),cash(sum(next.rows.map(r=>r.v))))+next.rows.map(r=>stat(esc(r.name),cash(r.v))).join('')+`<p>${classic?'Se importan los saldos y pesos con el método ponderado. Revisa los saldos a fecha de hoy y los supuestos. El historial y las retiradas se mantienen en el archivo original. ':''}Esto sustituirá la cartera de esta versión.</p><button class="btn primary" id="accept">Confirmar importación</button>`;
   $('#accept').onclick=()=>{save(next);modal.close();navigate('cartera');toast('Copia importada')};
  }catch{if($('dialog .err'))$('dialog .err').textContent='No se ha podido validar la copia. Revisa el formato, los saldos y los pesos. Tu cartera sigue intacta.'}
 };
}
function navigate(k){if(location.hash==='#'+k)render();else location.hash=k}
function render(scroll=true){
 if(modal.open)modal.close();
 const route=location.hash.slice(1).split('/')[0];
 if(scroll)goalMode=false;screen=Object.hasOwn(pages,route)?route:'inicio';
 header();document.title=pages[screen]+' · RUMBO Faro Atlántico';
 $('#vista').innerHTML=(localIssue?'<p class="err">No se ha podido leer o guardar la cartera local. Exporta una copia antes de salir.</p>':'')+({inicio:home,cartera:portfolio,aportar:contribute,horizonte:horizon,aula:classroom})[screen]();
 if(screen==='inicio')chart();
 if(screen==='aportar'){$('#method').onchange=()=>{const draft=amount;save({...plan,classic:$('#method').value==='w'});amount=draft;simulate()};$('#amount').oninput=simulate;simulate()}
 if(screen==='horizonte'){$('#compare').oninput=comparePlot;$('#drop').oninput=drawdown;comparePlot();drawdown()}
 if(scroll){window.scrollTo(0,0);$('#vista').focus({preventScroll:true})}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.test){
  $('#compare').value=dec(+b.dataset.test);comparePlot();$('#compare').scrollIntoView({block:'center'});toast('Cuota alternativa actualizada');return
 }
 if(b.dataset.years){
  save({...plan,years:+b.dataset.years});render(false);return
 }
 if(b.dataset.amount){$('#amount').value=dec(+b.dataset.amount);simulate();return}
 switch(b.dataset.act){
 case 'close':modal.close();break;
 case 'theme':dark=!dark;header();try{localStorage.setItem('atlantico-theme',dark?'night':'day')}catch{}break;
 case 'swap':goalMode=!goalMode;$('.mix').outerHTML=donut();$('[data-act=swap]').focus({preventScroll:true});break;
 case 'mask':masked=!masked;render(false);break;
 case 'settings':settings();break;
 case 'params':params();break;
 case 'edit':edit(false);break;
 case 'new':edit(true);break;
 case 'record':record();break;
 case 'import':importCopy();break;
 case 'export':download(false);break;
 case 'csv':download(true);break;
 case 'reset':if(confirm('¿Borrar la cartera de esta versión y recuperar el ejemplo?')){save(demo());modal.close();navigate('inicio')}break;
 case 'reveal':{
  const id=stories[+location.hash.split('/')[1]][0];
  if(!lessonDone.includes(id))lessonDone.push(id);
  try{localStorage.setItem('atlantico-aula',JSON.stringify(lessonDone))}catch{}
  b.hidden=true;$('#outcome').hidden=false;$('#outcome').scrollIntoView({block:'nearest'});break
 }
 }
});
window.addEventListener('hashchange',()=>render());
window.addEventListener('storage',e=>{if(e.key===key){try{plan=validate(JSON.parse(e.newValue));amount=plan.amount;render();toast('Cartera actualizada en otra pestaña')}catch{}}});
render();

