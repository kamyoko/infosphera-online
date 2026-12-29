const $=selector=>document.querySelector(selector);
const courses={code:'Программирование',robot:'Робототехника',art:'Графика и анимация'};
const states={new:'Новая',working:'В работе',enrolled:'Зачислен',closed:'Закрыта'};
function options(select,items){
  for(const [value,title] of Object.entries(items)) select.add(new Option(title,value));
}
options($('#course'),courses);
options($('#state'),states);
let token='',rows=[];
function logout(){
  token='';
  rows=[];
  $('#list').replaceChildren();
  $('#login').reset();
  $('#search').value=$('#course').value=$('#state').value='';
  $('#panel').hidden=$('#exit').hidden=true;
  $('#login').hidden=false;
  $('output').textContent='';
}
$('#exit').onclick=logout;
window.addEventListener('pagehide',logout);
async function api(path='',data){
  const res=await fetch('/api/admin'+path,{
    method:data?'PATCH':'GET',headers:{Authorization:'Bearer '+token,...(token==='DEMO-2026'?{'X-Demo-Id':demoId()}:{}),'Content-Type':'application/json'},
    body:JSON.stringify(data),signal:AbortSignal.timeout(10000)
  });
  if(res.status===401) throw Error('Проверьте ключ администратора.');
  if(res.status===409) throw Error('Заявка уже изменена. Скопируйте заметку и обновите список.');
  if(!res.ok) throw Error('Ошибка сервера. Попробуйте ещё раз.');
  return res.json();
}
function filter(){
  const query=$('#search').value.trim().toLowerCase();
  const digits=query.replace(/\D/g,'');
  let visible=0;
  for(const r of rows){
    const found=r.parent.toLowerCase().includes(query)||String(r.id)===query.replace(/^№/,'')||
      (digits && r.phone.includes(digits.replace(/^8(?=\d{10}$)/,'7')));
    r.el.hidden=!(found && (!$('#course').value||$('#course').value===r.course) &&
      (!$('#state').value||$('#state').value===r.status));
    if(!r.el.hidden) visible++;
  }
  $('#count').textContent=rows.length?'Показано '+visible+' из '+rows.length+' · Новых '+rows.filter(r=>r.status==='new').length:'Пока нет заявок';
}
$('.filters').oninput=filter;
function render(r){
  const el=r.el=$('template').content.firstElementChild.cloneNode(true);
  const find=s=>el.querySelector(s);
  find('b').textContent='№'+r.id+' · '+r.parent;
  find('span').textContent=courses[r.course];
  find('time').textContent=new Date(r.created.replace(' ','T')+'Z').toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'});
  find('a').textContent=r.phone;
  find('a').href='tel:'+r.phone;
  find('p').textContent='Возраст ребёнка — '+r.age;
  options(find('select'),states);
  find('select').value=r.status;
  find('textarea').value=r.note;
  function badge(){
    el.dataset.status=r.status;
    find('strong').textContent=states[r.status];
  }
  badge();
  find('form').oninput=()=>find('small').textContent='Есть несохранённые изменения';
  find('form').onsubmit=async event=>{
    event.preventDefault();
    const status=find('select').value,note=find('textarea').value.trim();
    const controls=Array.from(event.target.elements);
    controls.forEach(c=>c.disabled=true);
    try{
      await api('/'+r.id,{status,note,revision:r.revision});
      Object.assign(r,{status,note,revision:r.revision+1});
      badge();
      find('small').textContent='Сохранено';
      filter();
    }catch(error){find('small').textContent=error.message}
    finally{controls.forEach(c=>c.disabled=false)}
  };
  return el;
}
async function load(){
  const current=token;
  $('output').textContent='Загружаем заявки…';
  try{
    const data=await api();
    if(token!==current) return;
    rows=data;
    $('#list').replaceChildren(...rows.map(render));
    filter();
    $('#login').hidden=true;
    $('#login').reset();
    $('#panel').hidden=$('#exit').hidden=false;
    $('output').textContent='';
  }catch(error){$('output').textContent=error.message}
}
$('#login').onsubmit=e=>{
  e.preventDefault();
  token=$('#login input').value.trim();
  load();
};
$('#refresh').onclick=()=>{
  if(rows.some(r=>r.el.querySelector('textarea').value.trim()!==r.note||r.el.querySelector('select').value!==r.status)
    && !confirm('Обновить список и сбросить несохранённые изменения?')) return;
  load();
};
document.querySelector('#demoLogin').onclick=()=>{
  document.querySelector('#login input').value='DEMO-2026';
  document.querySelector('#login').requestSubmit();
};
