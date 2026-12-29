import {randomBytes,timingSafeEqual} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';

export function setupAdmin(db,dir) {
  const file=join(dir,'admin-key.txt');
  let key;
  if(process.env.TEST_DB) key=process.env.TEST_KEY || randomBytes(32).toString('hex');
  else {
    try {writeFileSync(file,randomBytes(24).toString('base64url'),{flag:'wx',mode:0o600})}
    catch(e){if(e.code!=='EEXIST') throw e}
    key=readFileSync(file,'utf8').trim();
  }
  if(key.length<24) throw Error('Ключ администратора слишком короткий');
  const columns=db.prepare('PRAGMA table_info(requests)').all().map(row=>row.name);
  for(const [name,type] of Object.entries({status:"TEXT NOT NULL DEFAULT 'new'",note:"TEXT NOT NULL DEFAULT ''",revision:'INTEGER NOT NULL DEFAULT 0',demo:'TEXT'})){
    if(!columns.includes(name)) db.exec('ALTER TABLE requests ADD COLUMN '+name+' '+type);
  }
  const list=db.prepare('SELECT id,created,course,parent,phone,age,status,note,revision FROM requests WHERE (? IS NULL OR demo=?) ORDER BY id DESC');
  const update=db.prepare('UPDATE requests SET status=?,note=?,revision=revision+1 WHERE id=? AND revision=? AND (? IS NULL OR demo=?)');
  const expected=Buffer.from('Bearer '+key);
  return async (req,path,reply)=>{
    const auth=Buffer.from(req.headers.authorization||'');
    const demo=req.headers.authorization==='Bearer DEMO-2026'?req.headers['x-demo-id']:null;
    const owner=auth.length===expected.length && timingSafeEqual(auth,expected);
    if(!owner && !/^[a-f0-9]{32}$/.test(demo)) return reply(401);
    if(req.method==='GET' && path==='/api/admin') return reply(200,list.all(demo,demo));
    const match=path.match(/^\/api\/admin\/(\d+)$/);
    if(!match || req.method!=='PATCH') return reply(404);
    if(req.headers['content-type']!=='application/json') return reply(415);
    req.setEncoding('utf8');
    let body='';
    for await(const part of req){
      body+=part;
      if(body.length>8192) return reply(413);
    }
    const {status,note,revision}=JSON.parse(body)||{};
    if(!['new','working','enrolled','closed'].includes(status)||typeof note!=='string'||note.length>1000||!Number.isSafeInteger(revision)) return reply(422);
    const result=update.run(status,note.trim(),Number(match[1]),revision,demo,demo);
    return reply(result.changes?200:409);
  };
}
