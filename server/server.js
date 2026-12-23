// Horeca Black serveri. Qo'shimcha paket kerak emas, Node 22.13+ yetarli.
// Ishga tushirish: README.md
'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),C=require('node:crypto');
const {DatabaseSync}=require('node:sqlite');
const scrypt=require('node:util').promisify(C.scrypt);

const DAY=864e5,SESSION=14*DAY;
const N={reason:10,again:4,skill:10,gain:6};
const ROLES=['Barista','Pitsa ustasi','Oshpaz','Oshpaz yordamchisi','Ofitsiant','Kassir','Kuryer','Administrator','Farrosh'];

class Bad extends Error{constructor(code,msg){super(msg);this.code=code}}
const need=(ok,msg,code=400)=>{if(!ok)throw new Bad(code,msg)};
const sha=s=>C.createHash('sha256').update(s).digest('hex');
const text=(x,max=80)=>typeof x==='string'?x.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,max):'';
const today=()=>new Date(Date.now()+5*36e5).toISOString().slice(0,10); // Toshkent vaqti
const isDate=s=>typeof s==='string'&&/^(19|20)\d\d-\d\d-\d\d$/.test(s)&&!isNaN(new Date(s))&&new Date(s).toISOString().slice(0,10)===s;
const phone=x=>{let d=String(x??'').replace(/\D/g,'');if(d.length===9)d='998'+d;return d.length>=10&&d.length<=15?d:''};
const picks=(x,n)=>Array.isArray(x)?[...new Set(x)].filter(i=>Number.isInteger(i)&&i>=0&&i<n):[];

const CYR={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'j',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sh',ъ:'',ы:'i',ь:'',э:'e',ю:'yu',я:'ya',ў:'o',қ:'q',ғ:'g',ҳ:'h'};
// Lotin/kirill, x/h, tutuq belgisi va so'z tartibi farq qilsa ham bir odam topiladi
const nameKey=s=>s.toLowerCase().replace(/[а-яёўқғҳ]/g,c=>CYR[c]).replace(/[‘’ʻʼ`´']/g,'').replace(/x/g,'h').trim().split(/\s+/).sort().join(' ');

async function hash(p){const s=C.randomBytes(16);return s.toString('hex')+':'+(await scrypt(p,s,32)).toString('hex')}
async function check(p,h){const[s,k]=h.split(':');return C.timingSafeEqual(await scrypt(p,Buffer.from(s,'hex'),32),Buffer.from(k,'hex'))}
const DUMMY='00'.repeat(16)+':'+'00'.repeat(32);
const goodPass=p=>typeof p==='string'&&p.length>=8&&p.length<=200;
const tempPass=()=>{const a='abcdefghjkmnpqrstuvwxyz23456789';const s=Array.from({length:10},()=>a[C.randomInt(a.length)]).join('');return s.slice(0,5)+'-'+s.slice(5)};

function openDb(file){
  const db=new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL;PRAGMA foreign_keys=ON;PRAGMA busy_timeout=5000;PRAGMA secure_delete=ON;
  CREATE TABLE IF NOT EXISTS orgs(id INTEGER PRIMARY KEY,name TEXT NOT NULL,status TEXT NOT NULL,created INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,org INTEGER NOT NULL REFERENCES orgs(id),role TEXT NOT NULL,name TEXT NOT NULL,phone TEXT NOT NULL UNIQUE,pass TEXT NOT NULL,temp INTEGER NOT NULL DEFAULT 0,active INTEGER NOT NULL DEFAULT 1);
  CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,till INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS records(id INTEGER PRIMARY KEY,org INTEGER REFERENCES orgs(id),author INTEGER REFERENCES users(id) ON DELETE SET NULL,n TEXT NOT NULL,nk TEXT NOT NULL,b TEXT NOT NULL,k TEXT NOT NULL,r TEXT NOT NULL,f TEXT NOT NULL,t TEXT NOT NULL,w INTEGER NOT NULL,h INTEGER NOT NULL,s TEXT NOT NULL,g TEXT NOT NULL,a TEXT,p TEXT,status TEXT NOT NULL,changed INTEGER NOT NULL);
  CREATE INDEX IF NOT EXISTS person ON records(nk,b);CREATE INDEX IF NOT EXISTS state ON records(status);
  CREATE TABLE IF NOT EXISTS log(id INTEGER PRIMARY KEY,who TEXT NOT NULL,place TEXT NOT NULL,n TEXT NOT NULL,ok INTEGER NOT NULL,at INTEGER NOT NULL);`);
  return db;
}

async function setOwner(db,{phone:ph,pass,name}){
  ph=phone(ph);need(ph,'Telefon raqami noto‘g‘ri.');need(goodPass(pass),'Parol kamida 8 ta belgidan iborat bo‘lsin.');
  const h=await hash(pass),u=db.prepare("SELECT id,role FROM users WHERE phone=?").get(ph);
  if(u){need(u.role==='owner','Bu raqam boshqa foydalanuvchiga tegishli.');db.prepare('UPDATE users SET pass=?,active=1,temp=0 WHERE id=?').run(h,u.id);db.prepare('DELETE FROM sessions WHERE user=?').run(u.id);return}
  const o=db.prepare("INSERT INTO orgs(name,status,created) VALUES('Horeca Black','active',?)").run(Date.now()).lastInsertRowid;
  db.prepare("INSERT INTO users(org,role,name,phone,pass) VALUES(?,'owner',?,?,?)").run(o,text(name)||'Administrator',ph,h);
}

function makeServer(db,{secure=false,proxy=false}={}){
  const q=s=>db.prepare(s);
  const hits=new Map();
  const over=(key,max,ms)=>{const n=Date.now(),l=(hits.get(key)||[]).filter(t=>n-t<ms);hits.set(key,l);return l.length>=max};
  const hit=key=>{const l=hits.get(key)||[];l.push(Date.now());hits.set(key,l)};
  const row=x=>({id:x.id,n:x.n,b:x.b,k:x.k,r:x.r,f:x.f,t:x.t,w:x.w,h:x.h,s:JSON.parse(x.s),g:JSON.parse(x.g),a:x.a,p:x.p});
  const owner=u=>need(u.role==='owner','Bu bo‘lim siz uchun yopiq.',403);
  const lead=u=>need(u.role==='owner'||u.role==='director','Bu bo‘lim siz uchun yopiq.',403);
  const counts=u=>u.role==='owner'?{orgs:q("SELECT count(*) c FROM orgs WHERE status='pending'").get().c,pend:q("SELECT count(*) c FROM records WHERE status='pending'").get().c}:null;
  const kick=id=>q('DELETE FROM sessions WHERE user=?').run(id);

  function clean(){
    const n=Date.now();q('DELETE FROM sessions WHERE till<?').run(n);
    // Rad etilgan va o'chirilgan yozuvlar bir kundan keyin bazadan butunlay o'chadi
    q("DELETE FROM records WHERE status IN('rejected','deleted') AND changed<?").run(n-DAY);
    for(const[k,l]of hits)if(!l.length||n-l.at(-1)>36e5)hits.delete(k);
  }
  const timer=setInterval(clean,36e5);timer.unref();clean();

  // Kirmasdan ishlaydigan so'rovlar
  const open={
    async apply(b,{ip}){
      need(!over('apply'+ip,5,36e5),'Juda ko‘p urinish. Birozdan keyin qayta urining.',429);
      const name=text(b.name),org=text(b.org),ph=phone(b.phone);
      need(name&&org,'Ism va restoran nomini kiriting.');need(ph,'Telefon raqami noto‘g‘ri.');need(goodPass(b.pass),'Parol kamida 8 ta belgidan iborat bo‘lsin.');
      hit('apply'+ip);const h=await hash(b.pass);
      need(!q('SELECT 1 FROM users WHERE phone=?').get(ph),'Bu raqam bilan ariza yuborilgan. Kirib ko‘ring.');
      const o=q("INSERT INTO orgs(name,status,created) VALUES(?,'pending',?)").run(org,Date.now()).lastInsertRowid;
      q("INSERT INTO users(org,role,name,phone,pass) VALUES(?,'director',?,?,?)").run(o,name,ph,h);
      return{};
    },
    async login(b,{ip,set}){
      const ph=phone(b.phone),k='login'+ph,ki='ip'+ip;
      need(!over(k,8,9e5)&&!over(ki,40,9e5),'Juda ko‘p urinish. Birozdan keyin qayta urining.',429);
      hit(k);hit(ki);
      const u=ph&&q('SELECT u.*,o.status FROM users u JOIN orgs o ON o.id=u.org WHERE phone=?').get(ph);
      const ok=await check(String(b.pass??'').slice(0,200),u?u.pass:DUMMY);
      need(u&&ok,'Telefon yoki parol noto‘g‘ri.',403);
      need(u.status!=='pending','Arizangiz hali ko‘rib chiqilmagan.',403);
      need(u.status!=='rejected','Arizangiz rad etilgan.',403);
      need(u.status==='active'&&u.active,'Siz uchun kirish yopilgan.',403);
      hits.delete(k);
      const tok=C.randomBytes(32).toString('base64url');q('INSERT INTO sessions VALUES(?,?,?)').run(sha(tok),u.id,Date.now()+SESSION);set(tok);
      return{};
    }
  };
  // Vaqtinchalik parol bilan ham ishlaydi
  const basic={
    logout(u,b,{set}){q('DELETE FROM sessions WHERE id=?').run(u.sid);set('');return{}},
    async password(u,b){
      need(!over('pw'+u.id,8,9e5),'Juda ko‘p urinish. Birozdan keyin qayta urining.',429);hit('pw'+u.id);
      need(await check(String(b.old??'').slice(0,200),u.pass),'Hozirgi parol noto‘g‘ri.');
      need(goodPass(b.pass),'Parol kamida 8 ta belgidan iborat bo‘lsin.');need(b.pass!==b.old,'Yangi parol eskisidan farq qilsin.');
      q('UPDATE users SET pass=?,temp=0 WHERE id=?').run(await hash(b.pass),u.id);q('DELETE FROM sessions WHERE user=? AND id<>?').run(u.id,u.sid);return{};
    }
  };
  const full={
    search(u,b){
      const n=text(b.name);need(n&&isDate(b.birth),'Ism va tug‘ilgan sanani to‘liq kiriting.');need(b.ok===true,'Avval nomzodning yozma roziligini oling.');
      need(n.split(/\s+/).length>1,'Ism va familiyani to‘liq kiriting.');
      need(!over('s'+u.id,40,36e5),'Bir soatda 40 tadan ko‘p tekshirib bo‘lmaydi.',429);hit('s'+u.id);
      const lim=new Date(today());lim.setUTCFullYear(lim.getUTCFullYear()-2);const edge=lim.toISOString().slice(0,10);
      const l=q("SELECT * FROM records WHERE nk=? AND b=? AND status='approved'").all(nameKey(n),b.birth).map(row);
      for(const x of l)if(x.t<edge)x.w=x.h=null; // 2 yildan oshgan sabab serverdan umuman chiqmaydi
      q('INSERT INTO log(who,place,n,ok,at) VALUES(?,?,?,?,?)').run(u.name,u.orgName,n,l.length?1:0,Date.now());
      return{list:l};
    },
    add(u,b){
      const n=text(b.n),k=u.role==='owner'?text(b.k):u.orgName; // rahbar faqat o'z restorani nomidan yozadi
      need(!over('a'+u.id,60,36e5),'Juda ko‘p urinish. Birozdan keyin qayta urining.',429);
      need(n.split(/\s+/).length>1,'Ism va familiyani to‘liq kiriting.');need(isDate(b.b)&&b.b<today(),'Tug‘ilgan sanani tekshiring.');
      need(k&&isDate(b.f)&&isDate(b.t),'Kafe nomi va ikkala sanani kiriting.');need(b.t>b.f,'Bo‘shagan sana boshlagan sanadan keyin bo‘lishi kerak.');need(b.t<=today(),'Bo‘shagan sana kelajakda bo‘lmasin.');need(b.b<b.f,'Ish sanasi tug‘ilgan sanadan oldin bo‘lib qoldi.');
      need(ROLES.includes(b.r),'Lavozimni tanlang.');need(Number.isInteger(b.w)&&b.w>=0&&b.w<N.reason,'Bo‘shash sababini tanlang.');need(Number.isInteger(b.h)&&b.h>=0&&b.h<N.again,'Qayta ishga olish bo‘yicha javobni tanlang.');
      need(b.ok===true,'Yozma roziliksiz yozuv yuborib bo‘lmaydi.');
      const p=b.p||null;need(!p||typeof p==='string'&&p.length<4e5&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(p),'Rasm mos kelmadi. Boshqa rasm tanlang.');
      hit('a'+u.id);
      q("INSERT INTO records(org,author,n,nk,b,k,r,f,t,w,h,s,g,p,status,changed) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,'pending',?)").run(u.org,u.id,n,nameKey(n),b.b,k,b.r,b.f,b.t,b.w,b.h,JSON.stringify(picks(b.s,N.skill)),JSON.stringify(picks(b.g,N.gain)),p,Date.now());
      return{};
    },
    team(u){lead(u);return{list:q('SELECT id,name,phone,role,active,temp FROM users WHERE org=? ORDER BY id').all(u.org)}},
    async teamAdd(u,b){
      lead(u);const name=text(b.name),ph=phone(b.phone);
      need(name,'Ismni kiriting.');need(ph,'Telefon raqami noto‘g‘ri.');need(['hr','manager'].includes(b.role),'Vazifasini tanlang.');
      need(!over('t'+u.id,30,36e5),'Juda ko‘p urinish. Birozdan keyin qayta urining.',429);hit('t'+u.id);
      const pass=tempPass(),h=await hash(pass);need(!q('SELECT 1 FROM users WHERE phone=?').get(ph),'Bu raqam allaqachon ro‘yxatda.');
      q('INSERT INTO users(org,role,name,phone,pass,temp) VALUES(?,?,?,?,?,1)').run(u.org,b.role,name,ph,h);return{pass};
    },
    async teamSet(u,b){
      lead(u);const m=q('SELECT id,role FROM users WHERE id=? AND org=?').get(Number(b.id)||0,u.org);
      need(m&&['hr','manager'].includes(m.role),'Bunday xodim topilmadi.',404);
      if(b.do==='reset'){const pass=tempPass();q('UPDATE users SET pass=?,temp=1 WHERE id=?').run(await hash(pass),m.id);kick(m.id);return{pass}}
      need(b.do==='close'||b.do==='open','Noto‘g‘ri so‘rov.');q('UPDATE users SET active=? WHERE id=?').run(b.do==='open'?1:0,m.id);if(b.do==='close')kick(m.id);return{};
    },
    orgs(u){owner(u);return{list:q("SELECT o.id,o.name,o.status,o.created,u.name person,u.phone,(SELECT count(*) FROM users x WHERE x.org=o.id AND x.active) people FROM orgs o JOIN users u ON u.org=o.id AND u.role='director' WHERE o.status<>'rejected' ORDER BY o.status='pending' DESC,o.id DESC").all()}},
    async orgSet(u,b){
      owner(u);const d=q("SELECT u.id,o.id org,o.status FROM orgs o JOIN users u ON u.org=o.id AND u.role='director' WHERE o.id=?").get(Number(b.id)||0);need(d,'Restoran topilmadi.',404);
      if(b.do==='reset'){need(d.status==='active','Noto‘g‘ri so‘rov.');const pass=tempPass();q('UPDATE users SET pass=?,temp=1 WHERE id=?').run(await hash(pass),d.id);kick(d.id);return{pass}}
      const to={approve:['pending','active'],reject:['pending','rejected'],close:['active','closed'],open:['closed','active'],undo:['rejected','pending']}[b.do];
      need(to&&d.status===to[0],'Noto‘g‘ri so‘rov.');q('UPDATE orgs SET status=? WHERE id=?').run(to[1],d.org);
      if(to[1]!=='active')q('DELETE FROM sessions WHERE user IN(SELECT id FROM users WHERE org=?)').run(d.org);return{};
    },
    pend(u){owner(u);return{list:q("SELECT r.*,a.name author_name FROM records r LEFT JOIN users a ON a.id=r.author WHERE status='pending' ORDER BY id DESC LIMIT 200").all().map(x=>({...row(x),by:x.author_name}))}},
    records(u,b){
      owner(u);const s=nameKey(text(b.q)),n=Math.min(Math.max(Number(b.n)||12,1),500);
      const l=q("SELECT * FROM records WHERE status='approved' ORDER BY id DESC").all().filter(x=>!s||nameKey(x.n+' '+x.k).includes(s)||s.split(' ').every(w=>nameKey(x.n+' '+x.k).includes(w)));
      return{total:l.length,list:l.slice(0,n).map(row)};
    },
    recordSet(u,b){
      owner(u);const x=q('SELECT id,status FROM records WHERE id=?').get(Number(b.id)||0);need(x,'Yozuv topilmadi.',404);
      const ok={pending:['approved','rejected'],approved:['deleted','pending'],rejected:['pending'],deleted:['approved']}[x.status];
      need(ok.includes(b.status),'Noto‘g‘ri so‘rov.');q('UPDATE records SET status=?,changed=? WHERE id=?').run(b.status,Date.now(),x.id);return{};
    },
    log(u){owner(u);return{list:q('SELECT who,place,n,ok,at FROM log ORDER BY id DESC LIMIT 200').all()}}
  };

  const PUB=path.join(__dirname,'public'),TYPE={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',png:'image/png',webmanifest:'application/manifest+json; charset=utf-8'};
  const files=new Set(fs.readdirSync(PUB));
  const HEAD={'x-content-type-options':'nosniff','x-frame-options':'DENY','referrer-policy':'no-referrer','x-robots-tag':'noindex, nofollow',
    'content-security-policy':"default-src 'none';script-src 'self';style-src 'unsafe-inline';font-src data:;img-src 'self' data:;connect-src 'self';manifest-src 'self';worker-src 'self';base-uri 'none';form-action 'none';frame-ancestors 'none'",
    ...(secure?{'strict-transport-security':'max-age=31536000'}:{})};

  const readBody=req=>new Promise((ok,no)=>{let n=0;const l=[];req.on('data',c=>{n+=c.length;if(n>6e5){no(new Bad(413,'Ma’lumot juda katta.'));req.destroy();return}l.push(c)});req.on('end',()=>{try{const x=JSON.parse(Buffer.concat(l).toString()||'{}');ok(x&&typeof x==='object'?x:{})}catch{no(new Bad(400,'Noto‘g‘ri so‘rov.'))}});req.on('error',no)});
  const COOKIE=secure?'__Host-hb':'hb';

  const srv=http.createServer(async(req,res)=>{
    const send=(code,x,h={})=>{const b=JSON.stringify(x);res.writeHead(code,{...HEAD,'content-type':'application/json; charset=utf-8','cache-control':'no-store',...h});res.end(b)};
    let cookie={};
    try{
      const url=new URL(req.url,'http://x').pathname;
      if(!url.startsWith('/api/')){
        const f=url==='/'?'index.html':url.slice(1);
        if(!['GET','HEAD'].includes(req.method)||!files.has(f)){res.writeHead(404,HEAD);return res.end()}
        res.writeHead(200,{...HEAD,'content-type':TYPE[f.split('.').pop()]||'application/octet-stream','cache-control':'no-cache'});return res.end(req.method==='HEAD'?'':fs.readFileSync(path.join(PUB,f)));
      }
      const act=url.slice(5);
      if(req.method!=='POST')throw new Bad(405,'Noto‘g‘ri so‘rov.');
      // Boshqa saytdan yuborilgan so'rovlar qabul qilinmaydi
      if(!/^application\/json/.test(req.headers['content-type']||''))throw new Bad(415,'Noto‘g‘ri so‘rov.');
      const from=req.headers.origin;if(from&&new URL(from).host!==req.headers.host)throw new Bad(403,'Noto‘g‘ri so‘rov.');
      const b=await readBody(req);
      const ip=proxy?String(req.headers['x-forwarded-for']||'').split(',').pop().trim()||req.socket.remoteAddress:req.socket.remoteAddress;
      const set=v=>{cookie={'set-cookie':`${COOKIE}=${v}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${v?SESSION/1000:0}${secure?'; Secure':''}`}};
      const has=(o,k)=>Object.hasOwn(o,k);
      if(has(open,act))return send(200,await open[act](b,{ip,set}),cookie);
      const tok=(req.headers.cookie||'').split(/;\s*/).find(c=>c.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
      const u=tok&&q("SELECT u.*,s.id sid,o.name orgName FROM sessions s JOIN users u ON u.id=s.user JOIN orgs o ON o.id=u.org WHERE s.id=? AND s.till>? AND u.active=1 AND o.status='active'").get(sha(tok),Date.now());
      if(act==='me')return send(200,{user:u?{name:u.name,role:u.role,org:u.orgName,temp:!!u.temp}:null,counts:u?counts(u):null});
      need(u,'Avval tizimga kiring.',401);
      if(has(basic,act))return send(200,await basic[act](u,b,{set}),cookie);
      need(has(full,act),'Noto‘g‘ri so‘rov.',404);need(!u.temp,'Avval parolni almashtiring.',403);
      send(200,await full[act](u,b));
    }catch(e){
      if(!(e instanceof Bad))console.error(e);
      if(!res.headersSent)send(e instanceof Bad?e.code:500,{error:e instanceof Bad?e.message:'Serverda xatolik. Qayta urinib ko‘ring.'});
    }
  });
  srv.on('close',()=>clearInterval(timer));
  return srv;
}
module.exports={openDb,makeServer,setOwner,nameKey,hash};

if(require.main===module)(async()=>{
  const db=openDb(process.env.DB||path.join(__dirname,'horeca.db'));
  if(process.argv[2]==='owner'){ // node server.js owner +998901234567 "Ism"  (parol so'raladi)
    const rl=require('node:readline').createInterface({input:process.stdin,output:process.stderr});
    rl.question('Yangi parol: ',async p=>{rl.close();try{await setOwner(db,{phone:process.argv[3],name:process.argv[4],pass:p});console.log('Tayyor')}catch(e){console.error(e.message);process.exitCode=1}});return;
  }
  if(process.env.DEMO==='1')await require('./demo.js')(db);
  const port=+process.env.PORT||8080,host=process.env.HOST||'127.0.0.1';
  makeServer(db,{secure:process.env.SECURE==='1',proxy:process.env.PROXY==='1'}).listen(port,host,()=>console.log(`http://${host}:${port}`));
})();
