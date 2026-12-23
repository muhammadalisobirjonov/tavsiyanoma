'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const {openDb,makeServer,setOwner}=require('./server.js');
let U,srv,db;
function client(){let ck='';return async(act,b={},h={})=>{const r=await fetch(U+'/api/'+act,{method:'POST',headers:{'content-type':'application/json',cookie:ck,...h},body:JSON.stringify(b)});const c=r.headers.get('set-cookie');if(c)ck=c.split(';')[0];return{code:r.status,cookie:c,...await r.json()}}}
const P='parol-12345',rec={n:'Test Testov',b:'1995-05-05',k:'Begona Kafe',r:'Oshpaz',f:'2025-01-01',t:'2026-01-01',w:6,h:3,s:[2,2,99,'x'],g:[0],ok:true};
const own=client(),dir=client(),dir2=client(),hr=client(),anon=client();
test.before(async()=>{db=openDb(':memory:');await setOwner(db,{phone:'901111111',pass:P,name:'Ega'});srv=makeServer(db);await new Promise(r=>srv.listen(0,'127.0.0.1',r));U='http://127.0.0.1:'+srv.address().port;A.equal((await own('login',{phone:'+998 90 111-11-11',pass:P})).code,200)});
test.after(()=>{srv.closeAllConnections();srv.close()});
test('kirmagan odam hech narsa ko‘rmaydi',async()=>{for(const a of['search','add','team','teamAdd','teamSet','orgs','orgSet','pend','records','recordSet','log','password','logout'])A.equal((await anon(a)).code,401,a);for(const a of['constructor','__proto__','toString'])A.notEqual((await own(a)).code,200)});
test('ariza faqat ega ruxsatidan keyin ochiladi',async()=>{
  A.equal((await dir('apply',{name:'Rahbar Bir',org:'Kafe Bir',phone:'902222222',pass:'qisqa'})).code,400);
  A.equal((await dir('apply',{name:'Rahbar Bir',org:'Kafe Bir',phone:'902222222',pass:P})).code,200);A.equal((await dir2('apply',{name:'Rahbar Ikki',org:'Kafe Ikki',phone:'903333333',pass:P})).code,200);
  A.equal((await dir('login',{phone:'902222222',pass:P})).error,'Arizangiz hali ko‘rib chiqilmagan.');A.equal((await dir('me')).user,null);
  for(const o of(await own('orgs')).list)A.equal((await own('orgSet',{id:o.id,do:'approve'})).code,200);
  const l=await dir('login',{phone:'902222222',pass:P});A.equal(l.code,200);A.match(l.cookie,/HttpOnly; SameSite=Strict/);await dir2('login',{phone:'903333333',pass:P});
});
test('nazorat faqat egada',async()=>{for(const a of['orgs','orgSet','pend','records','recordSet','log'])A.equal((await dir(a,{id:1,do:'close',status:'approved'})).code,403,a)});
test('jamoa: vaqtinchalik parol, begona jamoa yopiq',async()=>{
  A.equal((await dir('teamAdd',{name:'X',phone:'904444444',role:'director'})).code,400);A.equal((await dir('teamAdd',{name:'X',phone:'904444444',role:'owner'})).code,400);
  const {pass}=await dir('teamAdd',{name:'Hr Bir',phone:'904444444',role:'hr'});await hr('login',{phone:'904444444',pass});A.equal((await hr('me')).user.temp,true);
  A.equal((await hr('search',{name:'a b',birth:'1995-05-05',ok:true})).code,403);A.equal((await hr('password',{old:'xato',pass:P})).code,400);A.equal((await hr('password',{old:pass,pass:P})).code,200);
  A.equal((await hr('team')).code,403);const m=(await dir('team')).list.find(x=>x.role==='hr');A.ok(!('pass' in m));
  A.equal((await dir2('teamSet',{id:m.id,do:'reset'})).code,404);A.ok(!(await dir2('team')).list.some(x=>x.id===m.id));
  const me=(await dir('team')).list.find(x=>x.role==='director');A.equal((await dir('teamSet',{id:me.id,do:'close'})).code,404);
});
test('yozuv tasdiqlanguncha ko‘rinmaydi, restoran nomi almashtirib bo‘lmaydi',async()=>{
  const s=()=>dir2('search',{name:'Testov  ТЕСТ',birth:'1995-05-05',ok:true});
  A.equal((await hr('add',{...rec,ok:false})).code,400);A.equal((await hr('add',{...rec,t:'2999-01-01'})).code,400);A.equal((await hr('add',{...rec,b:'1995-02-31'})).code,400);A.equal((await hr('add',{...rec,p:'data:image/svg+xml;base64,AAAA'})).code,400);
  A.equal((await hr('add',rec)).code,200);A.equal((await s()).list.length,0);
  const x=(await own('pend')).list[0];A.equal(x.k,'Kafe Bir');A.deepEqual(x.s,[2]);A.equal((await own('recordSet',{id:x.id,status:'deleted'})).code,400);await own('recordSet',{id:x.id,status:'approved'});
  const l=(await s()).list;A.equal(l.length,1);A.equal(l[0].w,6);
  A.equal((await dir2('search',{name:'Test Testov',birth:'1995-05-06',ok:true})).list.length,0);A.equal((await dir2('search',{name:'Test',birth:'1995-05-05',ok:true})).code,400);A.equal((await dir2('search',{name:'Test Testov',birth:'1995-05-05'})).code,400);
  A.equal((await own('log')).list.find(y=>y.ok).place,'Kafe Ikki');
});
test('2 yildan oshgan sabab serverdan chiqmaydi',async()=>{await hr('add',{...rec,n:'Eski Xodim',f:'2020-01-01',t:'2021-01-01'});const x=(await own('pend')).list[0];await own('recordSet',{id:x.id,status:'approved'});const r=(await dir2('search',{name:'Eski Xodim',birth:rec.b,ok:true})).list[0];A.equal(r.w,null);A.equal(r.h,null)});
test('boshqa saytdan so‘rov rad etiladi',async()=>{A.equal((await own('log',{},{origin:'https://yomon.example'})).code,403);A.equal((await own('log',{},{'content-type':'text/plain'})).code,415)});
test('fayllar: faqat public ochiq',async()=>{for(const p of['/server.js','/../server.js','/%2e%2e/server.js','/horeca.db'])A.equal((await fetch(U+p)).status,404,p)});
test('yopilgan restoran va xodim darhol chiqib ketadi',async()=>{
  const m=(await dir('team')).list.find(x=>x.role==='hr');await dir('teamSet',{id:m.id,do:'close'});A.equal((await hr('me')).user,null);A.equal((await hr('login',{phone:'904444444',pass:P})).code,403);
  const o=(await own('orgs')).list.find(x=>x.name==='Kafe Bir');await own('orgSet',{id:o.id,do:'close'});A.equal((await dir('team')).code,401);A.equal((await dir('login',{phone:'902222222',pass:P})).code,403);
});
test('parol va qidiruv cheklovi',async()=>{let c;for(let i=0;i<9;i++)c=(await anon('login',{phone:'903333333',pass:'xato'+i})).code;A.equal(c,429);for(let i=0;i<41;i++)c=(await dir2('search',{name:'Yo Q',birth:'1990-01-01',ok:true})).code;A.equal(c,429)});
