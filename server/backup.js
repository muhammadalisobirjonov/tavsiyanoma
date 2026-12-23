// Bazaning kunlik nusxasi, oxirgi 14 tasi saqlanadi
'use strict';
const fs=require('node:fs'),path=require('node:path'),{DatabaseSync}=require('node:sqlite');
const out=process.env.OUT,f=path.join(out,`horeca-${new Date().toISOString().slice(0,10)}.db`);
fs.rmSync(f,{force:true});
const db=new DatabaseSync(process.env.DB);db.prepare('VACUUM INTO ?').run(f);db.close();
const c=new DatabaseSync(f,{readOnly:true});if(c.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error('Zaxira buzilgan');c.close();
for(const x of fs.readdirSync(out).filter(x=>/^horeca-[\d-]+\.db$/.test(x)).sort().slice(0,-14))fs.rmSync(path.join(out,x));
console.log(f);
