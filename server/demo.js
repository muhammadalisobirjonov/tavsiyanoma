// Faqat sinov uchun: o'ylab topilgan restoranlar va xodimlar. Haqiqiy bazada ishlatilmaydi.
'use strict';
const {setOwner,nameKey,hash}=require('./server.js');
module.exports=async db=>{
  if(db.prepare('SELECT count(*) c FROM users').get().c)return;
  const PASS='namuna-2026',now=Date.now();
  await setOwner(db,{phone:'900000001',pass:PASS,name:'Bosh Nazoratchi'});
  const h=await hash(PASS),org=(n,s)=>db.prepare('INSERT INTO orgs(name,status,created) VALUES(?,?,?)').run(n,s,now).lastInsertRowid;
  const usr=(o,r,n,p)=>db.prepare('INSERT INTO users(org,role,name,phone,pass) VALUES(?,?,?,?,?)').run(o,r,n,p,h).lastInsertRowid;
  const a=org('Olov Pitsa','active');const boss=usr(a,'director','Sardor Namunov','998900000002');usr(a,'hr','Laylo Misolova','998900000003');
  usr(org('Yashil Stol','pending'),'director','Umid Chinorov','998900000004');
  const add=(x,st='approved')=>db.prepare('INSERT INTO records(org,author,n,nk,b,k,r,f,t,w,h,s,g,a,status,changed) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(a,boss,x.n,nameKey(x.n),x.b,x.k,x.r,x.f,x.t,x.w,x.h,JSON.stringify(x.s),JSON.stringify(x.g),x.a||null,st,now);
  const R=['Barista','Pitsa ustasi','Oshpaz','Oshpaz yordamchisi','Ofitsiant','Kassir','Kuryer','Administrator','Farrosh'],DEF=[[0,4],[1,8],[2,3],[3,8],[4,8],[5,4],[6,4],[7,5,9],[8]];
  const F='Akmal Alisher Anvar Aziz Bobur Davron Diyor Elyor Farhod Hasan Ilhom Islom Kamol Laziz Murod'.split(' '),L='Daryoyev Chinorov Bulutov Shamolov Terakov Irmoqov Buloqov Sohilov'.split(' '),K=['Olov Pitsa','Burchak Kafe','Choy va Non','Tandir Uyi','Qahva Bekati'];
  for(let i=0;i<60;i++){const r=i%9,y=2023+i%3,w=[0,1,2,3,6][i%5];add({n:F[i%15]+' '+L[(i*3+(i/15|0))%8],b:`${1985+i%20}-0${1+i%9}-1${i%10}`,k:K[i%5],r:R[r],f:`${y}-02-01`,t:`${y+1}-0${1+i%9}-15`,w,h:w<5?i%2:1,s:DEF[r],g:w<5?[i%6]:[]})}
  add({n:'Jasur Namunov',b:'1998-04-12',k:'Burchak Kafe',r:'Barista',f:'2022-03-01',t:'2023-06-15',w:0,h:0,s:[0,4],g:[1]});
  add({n:'Jasur Namunov',b:'1998-04-12',k:'Olov Pitsa',r:'Barista',f:'2024-02-01',t:'2025-11-20',w:6,h:1,s:[0,4],g:[3],a:'O‘sha paytda o‘qish bilan birga ishlaganman. Hozir to‘liq kunga tayyorman.'});
  add({n:'Bekzod Sinovov',b:'1996-01-25',k:'Olov Pitsa',r:'Oshpaz yordamchisi',f:'2026-09-01',t:'2026-11-28',w:5,h:2,s:[3,8],g:[]},'pending');
};
