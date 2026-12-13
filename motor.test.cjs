const assert=require('node:assert/strict');
const {allocate,project,quota}=require('./motor.js');
const sum=a=>a.reduce((x,y)=>x+y,0);
const build=(v=[750000,160000,90000],w=[700000,200000,100000])=>v.map((v,i)=>({v,w:w[i]}));
const cases=[
 [build(),50000,[0,38462,11538]],
 [build([700000,200000,100000]),50000,[35000,10000,5000]],
 [build([0,0,0]),50000,[35000,10000,5000]],
 [build(),0,[0,0,0]],
 [build([0,0],[500000,500000]),1,[1,0]],
 [build([0,15],[1000000,0]),50,[50,0]],
];
cases.forEach(([rows,a,expected])=>assert.deepEqual(allocate(rows,a).parts,expected));
assert.deepEqual(allocate(build(),50000,true).parts,[0,40000,10000]);
assert.equal(allocate(build(),50000).min,71429);
assert.equal(allocate(build(),71429).remaining,0);
assert.equal(allocate(build([100,50],[1000000,0]),1000).min,Infinity);
for(const [r,a] of [[build(),-1],[[],5000],[build([100,150]),30],[build([50,10],[1000001,-1]),50],[build([20,-5],[500000,500000]),0],[build(),1.1],[build(),NaN]])assert.throws(()=>allocate(r,a));
assert.equal(project(0,100,0,50).at(-1),60000);
assert.ok(Math.abs(project(10000,500,5,20).at(-1)-229435.32)<1);
let seed=19;
const random=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
for(let i=0;i<5000;i++){
 const w1=random(1000001),w2=random(1000001-w1),rows=build([random(1e8),random(1e8),random(1e8)],[w1,w2,1000000-w1-w2]),a=random(1e7);
 for(const classic of [true,false]){
  const r=allocate(rows,a,classic);
  assert.equal(sum(r.parts),a);
  assert.equal(sum(r.residual),0);
  assert.equal(sum(rows.map(x=>x.v))+a,r.end);
  r.parts.forEach((v,j)=>{assert.ok(v>=0&&Number.isSafeInteger(v));if(!rows[j].w)assert.equal(v,0)});
 }
 const R=random(26)-10,Y=1+random(50),V=random(1e5),target=random(1e6),M=quota(V,target,R,Y);
 assert.ok(project(V,M,R,Y).at(-1)>=target-.0001);
 if(M>0)assert.ok(project(V,M-.01,R,Y).at(-1)<=target+.0001);
}
console.log('OK · casos de referencia, límites, 10000 repartos y 5000 cuotas');
