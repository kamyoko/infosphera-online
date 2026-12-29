import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {once} from 'node:events';
const key=randomUUID();
const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'15174',TEST_DB:'1',TEST_KEY:key},stdio:['ignore','pipe','inherit']});
try {
  await once(server.stdout,'data');
  async function check(path,status,data,auth=true){
    const headers={'Content-Type':'application/json'};
    if(auth) headers.Authorization='Bearer '+key;
    const r=await fetch('http://127.0.0.1:15174/'+path,{method:data?path==='api/requests'?'POST':'PATCH':'GET',headers,body:JSON.stringify(data)});
    assert.equal(r.status,status,path);
    if(r.ok && path.startsWith('api/')) return r.json();
  }
  for(const path of ['','admin','js/dismiss.js','js/studio.js','js/admin.js','css/admin.css','js/school.js','css/school.css']) await check(path,200);
  for(const path of ['admin-key.txt','requests.sqlite','server.mjs']) await check(path,404);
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
  console.log('OK');
} finally {server.kill()}
