function demoId(){
  const key='infosphera-demo-id';
  let id=localStorage.getItem(key);
  if(!id || !/^[a-f0-9]{32}$/.test(id)){
    id=crypto.randomUUID().replaceAll('-','');
    localStorage.setItem(key,id);
  }
  return id;
}
document.querySelectorAll('[data-copy]').forEach(button=>{
  button.onclick=async()=>{
    try{
      await navigator.clipboard.writeText('DEMO-2026');
      button.textContent='Скопировано ✓';
    }catch{button.textContent='Выделите ключ вручную'}
  };
});
