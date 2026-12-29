import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {once} from 'node:events';
const key=randomUUID();
const server=spawn(process.execPath,['server/server.mjs'],{env:{...process.env,PORT:'15174',SITE_URL:'https://school.example',TEST_DB:'1',TEST_KEY:key},stdio:['ignore','pipe','inherit']});
try {
  await once(server.stdout,'data');
  async function check(path,status,data,auth=true){
    const headers={'Content-Type':'application/json'};
    if(auth) headers.Authorization='Bearer '+key;
    const r=await fetch('http://127.0.0.1:15174/'+path,{method:data?path==='api/requests'?'POST':'PATCH':'GET',headers,body:JSON.stringify(data)});
    assert.equal(r.status,status,path);
    if(r.ok && path.startsWith('api/')) return r.json();
  }
  for(const path of ['','guide','admin','js/demo.js','js/dismiss.js','js/studio.js','js/admin.js','css/admin.css','js/school.js','css/school.css']) await check(path,200);
  for(const path of ['admin-key.txt','requests.sqlite','server/server.mjs']) await check(path,404);
  const get=(file,headers={})=>fetch('http://127.0.0.1:15174/'+file,{headers});
  const page=await get('',{'accept-encoding':'gzip'});
  assert.equal(page.headers.get('content-encoding'),'gzip');
  const html=await page.text();
  assert.ok(html.includes('rel="canonical" href="https://school.example/"'));
  assert.ok(!html.includes('{{ROOT}}'));
  assert.equal(JSON.parse(html.split('application/ld+json">')[1].split('</script>')[0]).url,'https://school.example/');
  for (const [,file] of html.matchAll(/src="([^"]+)"/g)) await check(file,200);
  for (const [,id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes('id="'+id+'"'));
  await check('favicon.svg',200);
  await check('images/main_banner3.webp',200);
  assert.ok((await (await get('robots.txt')).text()).includes('https://school.example/sitemap.xml'));
  assert.ok((await (await get('sitemap.xml')).text()).includes('<loc>https://school.example/</loc>'));
  const asset=await get('css/school.css');
  assert.equal((await get('css/school.css',{'If-None-Match':asset.headers.get('etag')})).status,304);
  assert.equal((await get('admin')).headers.get('cache-control'),'no-store');
  assert.equal((await get('api/admin')).headers.get('cache-control'),'no-store');
  const a='api/admin',p='api/requests';
  const form={parent:'Тест',age:9,course:'code',phone:'+70000000000',consent:true};
  for(const age of [5,16]) await check(p,422,{...form,age});
  await check(p,422,{...form,consent:false});
  for(const course of ['code','robot','art']) await check(p,201,{...form,course},false);
  await check(a,401,undefined,false);
  const data=await check(a,200);
  assert.equal(data.length,3);
  assert.equal(data[0].status,'new');
  const edit={status:'working',note:'Перезвонить',revision:0};
  await check(a+'/1',401,edit,false);
  await check(a+'/1',422,{...edit,status:'invalid'});
  await check(a+'/1',200,edit);
  await check(a+'/1',409,edit);
  const saved=(await check(a,200)).find(r=>r.id===1);
  assert.equal(saved.note,edit.note);
  assert.equal(saved.status,edit.status);
  const first=randomUUID().replaceAll('-',''),second=randomUUID().replaceAll('-','');
  async function demoCall(id,path,status,data){
    const headers={'Content-Type':'application/json','Authorization':'Bearer DEMO-2026','X-Demo-Id':id};
    const res=await fetch('http://127.0.0.1:15174/'+path,{method:data?path===p?'POST':'PATCH':'GET',headers,body:JSON.stringify(data)});
    assert.equal(res.status,status);
    return res.json();
  }
  await demoCall('',a,401);
  const own=await demoCall(first,p,201,form);
  assert.deepEqual((await demoCall(first,a,200)).map(r=>r.id),[own.id]);
  assert.deepEqual(await demoCall(second,a,200),[]);
  await demoCall(second,a+'/'+own.id,409,edit);
  await demoCall(first,a+'/'+own.id,200,edit);
  assert.equal((await demoCall(first,a,200))[0].note,edit.note);
  assert.equal((await check(a,200)).length,4);
  console.log('OK');
} finally {server.kill()}
