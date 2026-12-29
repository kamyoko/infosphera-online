const headers={'Cache-Control':'no-store','X-Frame-Options':'DENY'};
const reply=(status,data={})=>Response.json(data,{status,headers});
async function body(req){
  if(req.headers.get('Content-Type')!=='application/json') throw new Response(null,{status:415});
  const reader=req.body?.getReader();
  if(!reader) throw new SyntaxError();
  const decoder=new TextDecoder();
  let text='',size=0;
  while(true){
    const {value,done}=await reader.read();
    if(done) break;
    size+=value.length;
    if(size>8192) throw new Response(null,{status:413});
    text+=decoder.decode(value,{stream:true});
  }
  return JSON.parse(text+decoder.decode())||{};
}
async function handle(req,env){
  const url=new URL(req.url);
  const path=url.pathname;
  const root=url.origin+'/';
  if(req.method!=='GET' && req.headers.has('Origin') && req.headers.get('Origin')!==url.origin) return reply(403);
  if(path==='/api/requests' && req.method==='POST'){
    const {course,parent,phone,age,consent}=await body(req);
    if(!['code','robot','art'].includes(course)||typeof parent!=='string'||
      !/^[\p{L}][\p{L} ’'-]{1,79}$/u.test(parent.trim())||typeof phone!=='string'||
      !/^\+7\d{10}$/.test(phone)||!Number.isInteger(age)||age<6||age>15||consent!==true) return reply(422);
    const row=await env.DB.prepare('INSERT INTO requests(course,parent,phone,age,consent,demo) VALUES (?,?,?,?,1,?) RETURNING id')
      .bind(course,parent.trim(),phone,age,/^[a-f0-9]{32}$/.test(req.headers.get('X-Demo-Id'))?req.headers.get('X-Demo-Id'):null).first();
    return reply(201,{id:row.id});
  }
  if(path.startsWith('/api/admin')){
    if(!env.ADMIN_KEY || env.ADMIN_KEY.length<24) return reply(401);
    const enc=new TextEncoder();
    const actual=enc.encode(req.headers.get('Authorization')||'');
    const expected=enc.encode('Bearer '+env.ADMIN_KEY);
    const demo=req.headers.get('Authorization')==='Bearer DEMO-2026'?req.headers.get('X-Demo-Id'):null;
    const owner=actual.length===expected.length && crypto.subtle.timingSafeEqual(actual,expected);
    if(!owner && !/^[a-f0-9]{32}$/.test(demo)) return reply(401);
    if(req.method==='GET' && path==='/api/admin'){
      const rows=await env.DB.prepare('SELECT id,created,course,parent,phone,age,status,note,revision FROM requests WHERE (? IS NULL OR demo=?) ORDER BY id DESC').bind(demo,demo).all();
      return reply(200,rows.results);
    }
    const match=path.match(/^\/api\/admin\/(\d+)$/);
    if(!match||req.method!=='PATCH') return reply(404);
    const {status,note,revision}=await body(req);
    if(!['new','working','enrolled','closed'].includes(status)||typeof note!=='string'||note.length>1000||!Number.isSafeInteger(revision)) return reply(422);
    const result=await env.DB.prepare('UPDATE requests SET status=?,note=?,revision=revision+1 WHERE id=? AND revision=? AND (? IS NULL OR demo=?)')
      .bind(status,note.trim(),Number(match[1]),revision,demo,demo).run();
    return reply(result.meta.changes?200:409);
  }
  if(!['GET','HEAD'].includes(req.method)) return reply(404);
  if(path==='/robots.txt') return new Response('User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+root+'sitemap.xml\n');
  if(path==='/sitemap.xml') return new Response('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+root+'</loc></url></urlset>',{headers:{'Content-Type':'application/xml'}});
  const file=({'/':'index.html','/guide':'guide.html','/admin':'admin.html'})[path]||path.slice(1);
  if(!file.endsWith('.html')) return env.ASSETS.fetch(req);
  url.pathname='/'+file;
  const page=await env.ASSETS.fetch(url.href);
  if(!page.ok) return reply(404);
  return new Response((await page.text()).replaceAll('{{ROOT}}',root),{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
}
export default {async fetch(req,env){
  try{return await handle(req,env)}
  catch(e){return reply(e instanceof Response?e.status:e instanceof SyntaxError?400:500)}
}};
