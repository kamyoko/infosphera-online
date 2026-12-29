const photos = document.querySelector('.photo');
const captions = ['Двое учеников с роботом и ноутбуком', 'Занятие в школе «Инфосфера»', 'Ученики компьютерной школы'];
let current = 0;
photos.querySelectorAll('button').forEach((button, index) => {
  button.onclick = () => {
    current = (current + (index ? 1 : -1) + captions.length) % captions.length;
    const image = photos.querySelector('img');
    image.src = 'images/main_banner' + (current ? current + 1 : '') + '.webp';
    image.alt = captions[current];
    photos.querySelector('output').value = (current + 1) + ' / ' + captions.length;
  };
});


const programs = {
  code: ['Рисуем фигуры командами Small Basic и меняем их цвет.', 'Сохраняем счёт в переменной и проверяем ответы с помощью условий.', 'Добавляем цикл, чтобы игрок мог попробовать ещё раз.', 'Игра «Угадай число» с подсказками и счётчиком попыток.'],
  robot: ['Разбираемся, как моторы приводят колёса в движение.', 'Задаём маршрут и проверяем, как скорость влияет на повороты.', 'Подключаем датчик расстояния и учим робота тормозить.', 'Робот, который останавливается перед препятствием.'],
  art: ['Собираем силуэт персонажа из простых фигур.', 'Рисуем фон и персонажа на разных слоях.', 'Меняем позу от кадра к кадру и настраиваем скорость движения.', 'Короткая зацикленная анимация с собственным персонажем.']
};
const lessons = {
  code: ['Для тех, кто хочет придумать правила игры и проверить, как компьютер их выполняет.', 'Проверяем крайние случаи. Что будет, если игрок сразу угадает число или введёт ноль?', 'Small Basic и компьютер с клавиатурой.'],
  robot: ['Для любителей конструкторов, которым интересно, как модель реагирует на препятствия.', 'Меняем положение стены и сравниваем торможение по таймеру и по сигналу датчика.', 'Конструктор с моторами и датчиком расстояния. Совместимость набора уточните в школе.'],
  art: ['Для тех, кто любит рисовать и хочет оживить своего героя. Начать можно с нескольких пикселей.', 'Соединяем последний кадр с первым, убираем рывок и сохраняем результат в GIF.', 'Компьютер с графическим редактором и мышь или планшет.']
};
const modal = document.querySelector('dialog');
const form = document.querySelector('#request');
const {course,phone,parent:adult,age,consent} = form.elements;
const statusLine = form.querySelector('output');
const receipt=document.querySelector('#receipt');
function restoreForm(){
  receipt.hidden=true;
  form.hidden=false;
}
receipt.querySelector('button').onclick=()=>{
  restoreForm();
  course.focus();
};
function choose(key) {
  restoreForm();
  course.value = key;
  statusLine.textContent = '';
  document.querySelector('#signup').scrollIntoView();
  adult.focus({preventScroll:true});
}
document.querySelectorAll('[data-teacher]').forEach((button,index)=>{
  const key = course.options[index+1].value;
  const program = programs[key]; button.dataset.key=key;
  button.nextElementSibling.onclick = ()=>choose(key);
  button.onclick = ()=>{
    modal.querySelector('h2').textContent = button.closest('article').querySelector('h3').textContent;
    modal.querySelector('#mentor').textContent = button.dataset.teacher;
    modal.querySelector('#audience').textContent=lessons[key][0];
    modal.querySelector('#gear').textContent='Что понадобится. '+lessons[key][2];
    modal.querySelector('ol').replaceChildren(...program.slice(0,3).concat(lessons[key][1]).map(text=>{
      const li=document.createElement('li');
      li.textContent=text;
      return li;
    }));
    modal.querySelector('#project').textContent=program[3];
    modal.querySelector('a').onclick = event=>{
      event.preventDefault();
      modal.close();
      choose(key);
    };
    modal.showModal(); modal.scrollTop=0;
  };
});
form.oninput = event=>{
  event.target.setCustomValidity('');
  statusLine.textContent='';
};
form.onsubmit = async event=>{
  event.preventDefault();
  const digits=phone.value.replace(/\D/g,'');
  if(!/^[\p{L}][\p{L} ’'-]{1,79}$/u.test(adult.value.trim())) adult.setCustomValidity('Введите имя буквами.');
  if(!/^\+?[\d ()-]+$/.test(phone.value.trim()) || !/^[78]\d{10}$/.test(digits)) phone.setCustomValidity('Введите 11 цифр, начиная с 7 или 8.');
  if(!form.reportValidity()) return;
  const data={course:course.value,parent:adult.value.trim(),age:age.valueAsNumber,phone:'+7'+digits.slice(1),consent:consent.checked};
  const controls=Array.from(form.elements).filter(el=>el.tagName!=='OUTPUT');
  controls.forEach(el=>el.disabled=true);
  statusLine.textContent='Сохраняем…';
  try {
    const response=await fetch('/api/requests',{method:'POST',headers:{'Content-Type':'application/json','X-Demo-Id':demoId()},body:JSON.stringify(data),signal:AbortSignal.timeout(10000)});
    if(response.status!==201) throw Error();
    const {id}=await response.json();
    if(!Number.isInteger(id)) throw Error();
    form.reset();
    statusLine.textContent='';
    receipt.querySelector('p').textContent='№'+id+' · '+Array.from(course.options).find(o=>o.value===data.course).text;
    form.hidden=true;
    receipt.hidden=false;
    receipt.focus({preventScroll:true});
    receipt.scrollIntoView({block:'center'});
  } catch {
    statusLine.textContent='Не удалось подтвердить запись. Проверьте подключение к серверу и попробуйте ещё раз.';
  } finally {controls.forEach(el=>el.disabled=false)}
};
