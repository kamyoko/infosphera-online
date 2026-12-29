import {setupAdmin} from './admin.mjs';
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFile} from 'node:fs/promises';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {homedir} from 'node:os';

const dir = join(homedir(), '.infosphera');
if (!process.env.TEST_DB) mkdirSync(dir, {recursive:true, mode:0o700});
const db = new DatabaseSync(process.env.TEST_DB ? ':memory:' : join(dir,'requests.sqlite'));
db.exec(`CREATE TABLE IF NOT EXISTS requests (
  id INTEGER PRIMARY KEY, created TEXT DEFAULT CURRENT_TIMESTAMP,
  course TEXT NOT NULL, parent TEXT NOT NULL, phone TEXT NOT NULL,
  age INTEGER NOT NULL, consent INTEGER NOT NULL)`);
const admin=setupAdmin(db,dir);
const insert = db.prepare('INSERT INTO requests(course,parent,phone,age,consent) VALUES (?,?,?,?,1)');
const types = {html:'text/html',css:'text/css',js:'text/javascript',jpg:'image/jpeg',png:'image/png'};
const port = Number(process.env.PORT || 5174);
createServer(async (req,res)=>{
  const reply = (code,data={})=>res.writeHead(code,{'Content-Type':'application/json'}).end(JSON.stringify(data));
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Cache-Control','no-store');
  try {
    const path = req.url.split('?')[0];
    if (path === '/api/requests' && req.method === 'POST') {
      if (req.headers.origin && !['http://127.0.0.1:'+port,'http://localhost:'+port].includes(req.headers.origin)) return reply(403);
      if (req.headers['content-type'] !== 'application/json') return reply(415);
      let body='';
      req.setEncoding('utf8');
      for await (const chunk of req) {
        body+=chunk;
        if(body.length>2048) return reply(413);
      }
      const {course,parent,phone,age,consent}=JSON.parse(body) || {};
      if (!['code','robot','art'].includes(course) || typeof parent!=='string' ||
          !/^[\p{L}][\p{L} ’'-]{1,79}$/u.test(parent.trim()) ||
          typeof phone!=='string' || !/^\+7\d{10}$/.test(phone) ||
          !Number.isInteger(age) || age<6 || age>15 || consent!==true) return reply(422);
      const result=insert.run(course,parent.trim(),phone,age);
      return reply(201,{id:result.lastInsertRowid});
    }
    if(path.startsWith('/api/admin')) return await admin(req,path,reply);
    const file=path==='/admin'?'admin.html':path==='/'?'index.html':path.slice(1);
    if(req.method!=='GET'||! /^(admin\.html|index\.html|(?:images|teachers|css|js)\/[\w.-]+\.(jpg|png|css|js))$/.test(file)) return reply(404);
    const data=await readFile(new URL(file,import.meta.url));
    res.writeHead(200,{'Content-Type':types[file.split('.').pop()]}).end(data);
  } catch(e) {reply(e instanceof SyntaxError ? 400 : e.code==='ENOENT'?404:500)}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port));

