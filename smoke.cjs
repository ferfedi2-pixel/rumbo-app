const {chromium}=require("playwright");
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN || chromium.executablePath(),args:['--disable-gpu']})
try {
const ctx=await browser.newContext();
await ctx.route('http://rumbo.test/**',async r=>{let f=new URL(r.request().url()).pathname;try{await r.fulfill({path:f==='/'?'index.html':'.'+f})}catch{await r.fulfill({status:404,body:''})}});
const p=await ctx.newPage();p.setDefaultTimeout(4500);p.on('pageerror',console.error)
const open=async(w,path='')=>{await p.setViewportSize({width:w,height:w<700?844:925});await p.goto('http://rumbo.test/#'+path);await p.waitForTimeout(100)}
const click=async q=>p.locator(q).first().click();
const snap=async (name,fullPage=false)=>{await p.waitForTimeout(380);await p.screenshot({path:name+'.png',fullPage})};
const assert=require("node:assert/strict"),errors=[];
p.on('pageerror',e=>errors.push(e.message));
const text=q=>p.locator(q).first().innerText().then(x=>x.replaceAll('\u00a0',' '));
const match=async(q,r)=>assert.match(await text(q),r);
const act=k=>click('[data-act="'+k+'"]');
const fill=(q,v)=>p.locator(q).first().fill(v);
const route=async name=>{await p.evaluate(k=>location.hash=k,name);await p.waitForFunction(k=>screen===k.split('/')[0]&&location.hash==='#'+k,name);await p.waitForTimeout(35)};
await open(390,'inicio');
await match('.balance',/10.000,00/);await act('mask');assert.ok(!(await text('#vista')).includes('10.000'));await act('mask');
await act('theme');await snap('night390');await act('theme');
await act('swap');await match('.legend',/70 %/);
await click('[data-years="10"]');await match('#yearlabel',/10/);await click('[data-years="20"]');
await p.locator('.plot').press('ArrowLeft');await match('#yearlabel',/19/);
await act('params');await fill('#years','50');await click('#params button');await match('#yearlabel',/50/);
await click('[data-years="20"]');await route('horizonte');await click('[data-test]');await match('#difference',/300.00/);await fill('#compare','0');await match('#difference',/−|-|0/);await p.locator('#drop').press('End');await match('#dropResult',/400/);
await route('aportar');await match('#result',/384,62/);await click('.part summary');await match('.part .breakdown',/7.350/);
await p.selectOption('#method','w');await match('#result',/400,00/);await p.selectOption('#method','p');
await fill('#amount','-5');assert.equal(await p.locator('[data-act=record]').count(),0);
await fill('#amount','0');assert.ok(await p.locator('[data-act=record]').isDisabled());await fill('#amount','500');await click('#preview .link');await match('#result',/coinciden/);
await fill('#amount','500,00');await act('record');await click('#confirm');await p.waitForSelector('.table');await match('.detail',/10.500/);
await p.reload();await match('.detail',/10.500/);
await act('new');await fill('.rname','Bonos');await fill('.rv','1.200,50');await fill('.rw','70');await click('#edit .primary');await match('.err',/100/);
await click('#add');await p.locator('.rname').last().fill('Acciones');await p.locator('.rv').last().fill('500');await p.locator('.rw').last().fill('30');await click('#edit .primary');await match('.detail',/1.700,50/);
await act('settings');const download=p.waitForEvent('download');await act('export');const file=await (await download).path();await act('close');
const upload=async(data)=>{await act('import');await p.setInputFiles('#file',{name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})};
await upload({foo:1});await match('.err',/validar/);await act('close');
await upload({type:'cumbre',hold:{world:100,em:200,eth:50,btc:100,bonds:150},market:{em:11.85,eth:11.43},custom:[],money:15});await click('#accept');await match('.detail',/600,00/);await match('.table',/Bonos/);
await route('aportar');assert.equal(await p.inputValue('#method'),'w');await route('cartera');await act('import');await p.setInputFiles('#file',file);await click('#accept');await match('.detail',/1.700,50/);
await route('aula');for(let i=0;i<10;i++){await route('aula/'+i);await act('reveal');assert.ok((await text('#outcome')).length>60)}
await route('aula');await match('.intro',/10 de 10/);
p.on('dialog',async dialog=>dialog.accept());await act('settings');await act('reset');await p.waitForSelector('.hero');console.log('PASS flujos');
for(let w of [320,360,390,430,700,768,910,1024,1366,1600]){
 await p.setViewportSize({width:w,height:w<700?844:950});
 for(let path of ['inicio','cartera','aportar','horizonte','aula','aula/4']){
  await route(path);
  const overflow=await p.evaluate(()=>{let a=[];if(document.documentElement.scrollWidth>innerWidth)a.push('document');for(let x of document.querySelectorAll('h2,.btn,.hero,.card,.axis span,.stat,.legend,.tr,.subline,.balance,.part,.keys,.range,.row,nav,.bar'))if(x.clientWidth&&x.scrollWidth>x.clientWidth+3)a.push([x.className,x.scrollWidth,x.clientWidth]);return a});
  if(overflow.length)errors.push([w,path,overflow]);
  if([320,390,1366].includes(w)&&['inicio','aportar','horizonte'].includes(path)){await p.waitForTimeout(320);await snap('qa'+w+path)}
 }
}
console.log(JSON.stringify(errors));assert.equal(errors.length,0);
}finally{await browser.close()}})()
