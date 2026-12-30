'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const burger = $('.burger');
function menu(open) {
  burger.setAttribute('aria-expanded', open);
  $('#menu').classList.toggle('open', open);
}
burger.onclick = () => menu(!$('#menu').classList.contains('open'));
document.addEventListener('click', event => {
  if (!burger.contains(event.target)) menu(false);
});
function currentLink() {
  for (const link of all('nav a')) {
    if (link.hash === (location.hash || '#about')) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
currentLink();
window.addEventListener('hashchange', currentLink);

const scenes = [
  {
    title: 'На причале', alt: 'Лодка на озере',
    text: [
      'Лодка ждала меня на старом месте. За двадцать лет у причала сменились все доски, а на её борту по-прежнему белела косая полоса. Это я в двенадцать лет не вписался в поворот у скалы.',
      'Я ступил на мокрую скамью. В ногах что-то хрустнуло. Под фонарём лежал конверт, и на нём моим детским почерком было выведено одно слово. «Папе».'
    ],
    lines: ['Лодка ждала меня на старом месте.', 'Я ступил на мокрую скамью.', 'Под фонарём лежал конверт.']
  },
  {
    title: 'Письмо', alt: 'Запечатанный конверт рядом с фонарём',
    text: [
      'Бумага успела отсыреть. Я осторожно поддел ногтем сургуч и развернул листок. В клеточку, из тетради по математике. На полях ещё виднелись мачты недорисованного корабля.',
      '«Папа, если ты всё-таки приедешь, зажги в доме свет. Я увижу с нашего берега и сразу приплыву». Даты не было. Я и так помнил, в какой день написал это письмо.'
    ],
    lines: ['Бумага успела отсыреть.', '«Если ты всё-таки приедешь…', '…зажги в доме свет».']
  },
  {
    title: 'Свет в окне', alt: 'Дом на другом берегу и человек у воды',
    text: [
      'Когда я поднял голову, в доме на том берегу горел свет. На миг кто-то заслонил его плечом. Потом открылась дверь, и на воду легла вторая золотая дорожка.',
      'Я отвязал лодку. Вёсла оказались коротки, колени мешали грести. Смешно, за все эти годы я так и не подумал, что вырос из отцовской лодки.'
    ],
    lines: ['На том берегу горел свет.', 'Потом открылась дверь.', 'Я отвязал лодку.']
  }
];
const books = [
  ['Тихая вода', 'Спустя двадцать лет сын возвращается к озеру. В старой лодке его ждёт письмо, которое он сам написал в детстве.', 349],
  ['Дом в лесу', 'Лесник оставил внучке дом и тетрадь с записями о каждой зиме. Только один год в ней пропущен.', 299],
  ['Край света', 'На последней вахте смотритель маяка ловит в эфире голос с корабля, исчезнувшего у этих скал много лет назад.', 399]
];
const order = $('#order');
const dialog = $('dialog');
let selectedBook;
books.forEach(([title, description, price], index) => {
  const item = document.createElement('article');
  item.className = 'book';
  item.innerHTML = `<div class="cover" style="--position:${index * 50}%" aria-hidden="true">
    <span>Сергей Матросов</span><strong>${title}</strong></div>
    <h3>${title}</h3><p>${description}</p>
    <div class="buy"><span>${price} ₽</span><button class="btn" aria-label="Купить «${title}»">Купить</button></div>`;
  $('button', item).onclick = () => {
    selectedBook = title;
    order.reset();
    order.hidden = false;
    $('#confirmation').hidden = true;
    $('#order-title').textContent = 'Оформление заказа';
    $('.summary strong').textContent = title;
    $('.summary span').textContent = price + ' ₽';
    dialog.showModal();
  };
  $('.catalog').append(item);
});
dialog.onclick = e => {
  if (e.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
  }
};
$('.close').onclick = $('#confirmation button').onclick = () => dialog.close();
order.onsubmit = e => {
  e.preventDefault();
  order.hidden = true;
  $('#order-title').textContent = 'Демозаказ оформлен';
  $('#confirmation p').textContent = `«${selectedBook}», ${order.elements.format.value}. В прототипе деньги не списываются и книга не отправляется.`;
  $('#confirmation').hidden = false;
  $('#confirmation button').focus();
};
const question = $('#question');
const message = $('textarea');
message.oninput = () => message.setCustomValidity(message.value.trim() ? '' : 'Введите вопрос');
question.onsubmit = e => {
  e.preventDefault();
  $('.note', question).textContent = 'Форма заполнена верно. В демоверсии вопрос остаётся на этой странице.';
};
question.oninput = () => $('.note', question).textContent = '';

const trailer = $('#trailer video');
const scene = $('#scene video');
const start = $('.start');
const scrubber = $('#trailer input');
const tabs = all('.tabs button');
const captions = $('.caption');
const subtitles = $('.subtitles');
let sceneIndex = 0;
function updateCaption() {
  captions.textContent = scenes[sceneIndex].lines[Math.min(2, Math.floor(scene.currentTime / 5))];
}
function chooseScene(index, play = true) {
  sceneIndex = index;
  const data = scenes[index];
  tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', i === index));
  const chapter = $('#chapter');
  chapter.innerHTML = `<small>Тихая вода — Глава 1</small><h3>${data.title}</h3>` +
    data.text.map(t => '<p>' + t + '</p>').join('');
  chapter.getAnimations().forEach(animation => {animation.currentTime = 0});
  if (play) {
    scene.poster = 'assets/scene' + (index + 1) + '.webp';
    scene.src = 'assets/scene' + (index + 1) + '.mp4';
    scene.setAttribute('aria-label', data.alt);
    playVideo(scene);
  }
  updateCaption();
}
chooseScene(0, false);
tabs.forEach((tab, i) => tab.onclick = () => chooseScene(i));
subtitles.onclick = () => {
  captions.hidden = !captions.hidden;
  subtitles.setAttribute('aria-pressed', !captions.hidden);
};
scene.ontimeupdate = updateCaption;
function icon(button, name, label) {
  $('use', button).setAttribute('href', '#' + name);
  button.setAttribute('aria-label', label);
  button.title = label;
}
function playVideo(video) {
  (video === scene ? trailer : scene).pause();
  video.play().catch(error => {
    if (error.name === 'AbortError') return;
    if (error.name === 'NotAllowedError' && !video.muted) {
      video.muted = true;
      playVideo(video);
    } else {
      video.controls = true;
    }
  });
}
function expanded() {
  return document.fullscreenElement || $('.enlarged');
}
function updateFull() {
  all('.player').forEach(player => {
    const full = expanded() === player;
    icon($('.fullscreen',player), full ? 'shrink' : 'expand', full ? 'Свернуть' : 'Во весь экран');
  });
}
document.onfullscreenchange = updateFull;
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    menu(false);
    $('.enlarged')?.classList.remove('enlarged');
    updateFull();
  }
});
all('.player').forEach(player => {
  const video = $('video', player);
  const play = $('.play', player);
  const sound = $('.sound', player);
  const full = $('.fullscreen', player);
  const updatePlay = () => {
    icon(play, video.paused ? 'play' : 'pause', video.paused ? 'Воспроизвести' : 'Пауза');
    if (video === trailer) {
      start.hidden = !video.paused;
      const label = video.ended ? 'Смотреть снова' : video.currentTime ? 'Продолжить' : 'Смотреть трейлер';
      $('.start-text').textContent = label;
      start.setAttribute('aria-label', label);
    }
  };
  const updateSound = () => {
    const label = (video.muted ? 'Включить ' : 'Выключить ') + (video === scene ? 'звуки озера' : 'звук');
    icon(sound, video.muted ? 'mute' : 'vol', label);
  };
  video.onvolumechange = updateSound;
  video.onplay = video.onpause = video.onended = updatePlay;
  play.onclick = video.onclick = () => video.paused ? playVideo(video) : video.pause();
  sound.onclick = () => {
    video.muted = !video.muted;
    if (video.paused && !video.muted) playVideo(video);
  };
  full.onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (player.classList.contains('enlarged')) player.classList.remove('enlarged');
    else {
      try { await player.requestFullscreen(); }
      catch { player.classList.add('enlarged'); }
    }
    updateFull();
  };
  updateSound();
  updatePlay();
});
start.onclick = () => playVideo(trailer);
const lines = ['На озере уже смеркалось.', 'У причала меня ждала лодка.', 'А в ней — письмо из детства.', 'На том берегу зажёгся свет.', 'Тихая вода'];
function progress() {
  const t = trailer.currentTime;
  scrubber.value = t;
  scrubber.style.setProperty('--played', (100 * t / 30) + '%');
  $('.time span').textContent = '0:' + String(Math.floor(t)).padStart(2, '0');
  const label = $('.film-text');
  label.textContent = trailer.paused ? '' : (lines[Math.floor(t / 6)] || '');
  label.style.opacity = Math.max(0, Math.min(1, (t % 6 - .5) * 1.5, (5.8 - t % 6) * 1.6));
}
trailer.addEventListener('timeupdate', progress);
trailer.addEventListener('pause', progress);
scrubber.oninput = () => {
  if (trailer.readyState === 0) trailer.preload = 'auto';
  trailer.currentTime = Number(scrubber.value);
  if (trailer.paused && trailer.currentTime) {
    $('.start-text').textContent = 'Продолжить';
    start.setAttribute('aria-label', 'Продолжить');
  }
  progress();
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('entered');
      reveal.unobserve(entry.target);
    }
  }, {rootMargin:'0px 0px 40px'});
  all('.block').forEach(block => {
    block.classList.add('reveal');
    reveal.observe(block);
  });
  let first = true;
  const watch = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting && !expanded()) entry.target.pause();
      if (entry.target === scene && entry.intersectionRatio >= .4 && first && !reduced) {
        first = false;
        if (trailer.paused && scene.paused && scene.muted) playVideo(scene);
      }
    }
  }, {threshold:[0,.4]});
  watch.observe(scene);
  watch.observe(trailer);
}
