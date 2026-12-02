/* ЛР №10: Swiper, Fancybox, Typed.js через CDN.
   ЛР №12 (оптимізація): бібліотеки не блокують перше відображення сторінки.
   Swiper і Fancybox підвантажуються, коли їхня секція наближається до екрана,
   Typed.js — після повного завантаження сторінки. */
(function () {
  'use strict';

  var CDN = 'https://cdn.jsdelivr.net/npm/';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var loaded = {};

  /* Підключає <script> або <link> один раз і повертає Promise */
  function load(url) {
    if (loaded[url]) return loaded[url];
    loaded[url] = new Promise(function (resolve, reject) {
      var isCss = /\.css$/.test(url);
      var el = document.createElement(isCss ? 'link' : 'script');
      if (isCss) { el.rel = 'stylesheet'; el.href = url; }
      else { el.src = url; el.async = true; }
      el.onload = resolve;
      el.onerror = function () { reject(new Error('Не вдалося завантажити ' + url)); };
      document.head.appendChild(el);
    });
    return loaded[url];
  }

  /* Викликає callback, коли елемент за 400px від області перегляду */
  function whenNear(selector, callback) {
    var el = document.querySelector(selector);
    if (!el) return;
    if (!('IntersectionObserver' in window)) { callback(); return; }
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) {
        io.disconnect();
        callback();
      }
    }, { rootMargin: '400px 0px' });
    io.observe(el);
  }

  /* --- Swiper: слайдер відгуків --- */
  function initSwiper() {
    Promise.all([
      load(CDN + 'swiper@11/swiper-bundle.min.css'),
      load(CDN + 'swiper@11/swiper-bundle.min.js')
    ]).then(function () {
      new Swiper('.reviews-swiper', {
        loop: true,
        speed: 600,                          /* тривалість анімації переходу, мс */
        spaceBetween: 24,
        autoplay: reduceMotion ? false : {
          delay: 4000,                       /* пауза між автоперемиканнями, мс */
          disableOnInteraction: false,
          pauseOnMouseEnter: true
        },
        pagination: { el: '.reviews-swiper .swiper-pagination', clickable: true },
        navigation: {
          nextEl: '.reviews-swiper .swiper-button-next',
          prevEl: '.reviews-swiper .swiper-button-prev'
        },
        a11y: {
          prevSlideMessage: 'Попередній відгук',
          nextSlideMessage: 'Наступний відгук',
          paginationBulletMessage: 'Перейти до відгуку {{index}}'
        },
        /* Адаптивність: ключ — мінімальна ширина вікна (px) */
        slidesPerView: 1,
        breakpoints: {
          640:  { slidesPerView: 2 },
          1024: { slidesPerView: 3 }
        }
      });
    }).catch(function (err) { console.warn(err.message); });
  }

  /* --- Fancybox: галерея напрямків (група data-fancybox="directions") --- */
  function initFancybox() {
    Promise.all([
      load(CDN + '@fancyapps/ui@5.0/dist/fancybox/fancybox.css'),
      load(CDN + '@fancyapps/ui@5.0/dist/fancybox/fancybox.umd.js')
    ]).then(function () {
      Fancybox.bind('[data-fancybox="directions"]', {
        Thumbs: { type: 'classic' },
        Images: { zoom: true },
        Toolbar: {
          display: {
            left: ['infobar'],
            middle: [],
            right: ['zoomIn', 'zoomOut', 'slideshow', 'fullscreen', 'close']
          }
        }
      });
    }).catch(function (err) { console.warn(err.message); });
  }

  /* --- Typed.js: ефект друку в Hero. Статичне слово видно одразу,
         анімація стартує після завантаження сторінки --- */
  function initTyped() {
    var typedEl = document.getElementById('typed');
    if (!typedEl || reduceMotion) return;
    load(CDN + 'typed.js@2.1.0/dist/typed.umd.js').then(function () {
      new Typed('#typed', {
        strings: ['математики', 'англійської мови', 'програмування', 'підготовки до НМТ'],
        typeSpeed: 60,
        backSpeed: 35,
        backDelay: 1600,
        startDelay: 1600,
        loop: true
      });
    }).catch(function (err) { console.warn(err.message); });
  }

  /* --- ЛР №12: фасади iframe. Сторонній вміст (YouTube, Google Maps) вантажиться лише
         після кліку, тому під час завантаження сторінки немає сторонніх cookie й скриптів --- */
  function initFacades() {
    document.querySelectorAll('.embed-facade').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var frame = document.getElementById(btn.dataset.embedTarget);
        if (!frame || !frame.dataset.src) return;
        frame.src = frame.dataset.src;
        frame.removeAttribute('data-src');
        btn.remove();
        frame.focus();
      });
    });
  }

  function start() {
    initFacades();
    whenNear('#reviews', initSwiper);
    whenNear('#gallery', initFancybox);
    if (document.readyState === 'complete') setTimeout(initTyped, 1500);
    else window.addEventListener('load', function () { setTimeout(initTyped, 1500); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
