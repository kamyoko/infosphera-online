const find = s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let selected='code';
document.querySelectorAll('[data-demo]').forEach(button=>{
  button.onclick=()=>{
    selected=button.dataset.demo;
    document.querySelectorAll('[data-demo]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    document.querySelectorAll('.demo').forEach(panel=>panel.hidden=panel.id!==selected);
  };
});
find('#demoCourse').onclick=()=>find('[data-key="'+selected+'"]').click();

const guess=find('#guess input');
const randomNumber=()=>1+Math.floor(Math.random()*20);
let secret=randomNumber(),tries=0;
find('#guess').onsubmit=e=>{
  e.preventDefault();
  const result=find('#code output');
  if(guess.disabled){
    secret=randomNumber();
    tries=0;
    guess.disabled=false;
    guess.value='';
    result.textContent='';
    find('#digits').textContent='?';
    find('#guess button').textContent='Проверить';
    guess.focus();
    return;
  }
  tries++;
  const n=guess.valueAsNumber;
  find('#digits').textContent=n;
  if(n===secret){
    result.textContent='Угадали! Попыток — '+tries;
    guess.disabled=true;
    find('#guess button').textContent='Ещё раз';
  } else {
    result.textContent=(n<secret?'Загаданное число больше.':'Загаданное число меньше.')+' Попыток — '+tries;
    guess.select();
  }
};
const distance=find('#robot input');
const bot=find('.bot');
distance.oninput=()=>{
  bot.getAnimations().forEach(a=>a.cancel());
  find('#robot output').value=distance.value+' см';
  find('#robot small').textContent='';
  bot.style.left='0';
};
find('#robot button').onclick=()=>{
  const position=(100-distance.value)+'%';
  bot.getAnimations().forEach(a=>a.cancel());
  bot.style.left=position;
  if(!reduced.matches) bot.animate([{left:'0%'},{left:position}],{duration:900,easing:'ease-out'});
  find('#robot small').textContent='До стены осталось '+distance.value+' см.';
};
const fps=find('#art input');
fps.oninput=()=>find('#art output').value=fps.value;
find('#art button').onclick=()=>{
  const cat=find('#art svg');
  cat.getAnimations().forEach(a=>a.cancel());
  const frames=fps.valueAsNumber;
  const poses=Array.from({length:frames+1},(_,i)=>{
    const t=i/frames;
    return {transform:'translateY('+(-240*t*(1-t))+'px)',easing:'steps(1,end)'};
  });
  cat.animate(poses,{duration:1000});
};
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting) continue;
    observer.unobserve(entry.target);
    if(!reduced.matches) entry.target.animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],
      {duration:420,easing:'ease-out',delay:Number(entry.target.dataset.delay||0),fill:'backwards'});
  }
});
document.querySelectorAll('#about, #works figure, .studio, .grid article, .team>div').forEach(el=>{
  if(el.matches('.grid article,.team>div') && innerWidth>970)
    el.dataset.delay=100*Array.from(el.parentElement.children).indexOf(el);
  observer.observe(el);
});
find('.photo img').addEventListener('load',e=>{
  if(!reduced.matches) e.target.animate([{opacity:.55},{opacity:1}],{duration:350});
});

