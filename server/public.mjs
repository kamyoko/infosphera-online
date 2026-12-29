import {readFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';

const types={html:'text/html',css:'text/css',js:'text/javascript',webp:'image/webp',jpg:'image/jpeg',svg:'image/svg+xml',txt:'text/plain',xml:'application/xml'};
const cache=new Map();
export function publicFiles(origin){
  const base=new URL(origin);
  if(!['http:','https:'].includes(base.protocol)||base.href!==base.origin+'/') throw Error('SITE_URL должен содержать только адрес сайта');
  const root=base.href;
  return async function serve(req,res,path,reply){
    if(!['GET','HEAD'].includes(req.method)) return reply(404);
    const file=path==='/guide'?'guide.html':path==='/admin'?'admin.html':path==='/'?'index.html':path.slice(1);
    if(!/^(guide\.html|admin\.html|index\.html|robots\.txt|sitemap\.xml|favicon\.svg|images\/main_banner[23]?\.webp|teachers\/[a-z]+-min\.jpg|css\/(school|admin)\.css|js\/(school|studio|admin|demo|dismiss)\.js)$/.test(file)) return reply(404);
    const ext=file.split('.').pop();
    const image=types[ext].startsWith('image/');
    let data;
    if(file==='robots.txt') data=Buffer.from('User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+root+'sitemap.xml\n');
    else if(file==='sitemap.xml') data=Buffer.from('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+root+'</loc></url></urlset>');
    else {
      data=await readFile(new URL('../public/'+file,import.meta.url));
      if(file==='index.html') data=Buffer.from(data.toString().replaceAll('{{ROOT}}',root));
    }
    const gzip=!image && data.length>800 && /\bgzip\b(?!\s*;\s*q=0(?:\.0*)?(?:,|$))/.test(req.headers['accept-encoding']||'');
    const hash=createHash('sha256').update(data).digest('hex');
    const tag='"'+hash+(gzip?'-gzip':'')+'"';
    res.setHeader('Vary','Accept-Encoding');
    res.setHeader('ETag',tag);
    if(file==='admin.html'||file==='guide.html') res.setHeader('X-Robots-Tag','noindex, nofollow');
    else res.setHeader('Cache-Control',image?'public, max-age=86400':'no-cache');
    if(req.headers['if-none-match']===tag) return res.writeHead(304).end();
    if(gzip){
      if(cache.get(file)?.hash!==hash) cache.set(file,{hash,bytes:gzipSync(data)});
      data=cache.get(file).bytes;
      res.setHeader('Content-Encoding','gzip');
    }
    res.writeHead(200,{'Content-Type':types[ext]+(image?'':'; charset=utf-8'),'Content-Length':data.length});
    res.end(req.method==='HEAD'?undefined:data);
  };
}
