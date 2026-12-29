const photos = document.querySelector('.photo');
const captions = ['Двое учеников с роботом и ноутбуком', 'Занятие в школе «Инфосфера»', 'Ученики компьютерной школы'];
let current = 0;
photos.querySelectorAll('button').forEach((button, index) => {
  button.onclick = () => {
    current = (current + (index ? 1 : -1) + captions.length) % captions.length;
    const image = photos.querySelector('img');
    image.src = 'images/main_banner' + (current ? current + 1 : '') + '.jpg';
    image.alt = captions[current];
    photos.querySelector('output').value = (current + 1) + ' / ' + captions.length;
  };
});

const modal = document.querySelector('dialog');
document.querySelectorAll('[data-teacher]').forEach(button => {
  button.onclick = () => {
    modal.querySelector('h2').textContent = button.closest('article').querySelector('h3').textContent;
    modal.querySelector('p').textContent = 'Занятия ведёт ' + button.dataset.teacher + '.';
    modal.showModal();
  };
});
