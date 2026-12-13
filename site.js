// NWW site behaviours: mobile nav, scroll reveal, footer year
(function () {
  // Mobile nav toggle
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      links.classList.toggle('open');
    });
    // Mobile dropdown accordion
    document.querySelectorAll('.dropdown > a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (window.matchMedia('(max-width: 820px)').matches) {
          e.preventDefault();
          a.parentElement.classList.toggle('open');
        }
      });
    });
  }

  // Scroll reveal (armed only here, so no-JS visitors see everything)
  document.documentElement.classList.add('js-reveal');
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  // Footer year
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();

/* ---------- LLM-style streaming text ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const targets = document.querySelectorAll('[data-stream]');
  if (!targets.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting) { io.unobserve(e.target); streamText(e.target); }
    }
  }, { threshold: 0.4 });
  targets.forEach(el => io.observe(el));

  function streamText(el) {
    const finalHTML = el.innerHTML;
    // one token per character; tags & entities are emitted instantly so markup never breaks
    const tokens = finalHTML.match(/<[^>]*>|&[a-zA-Z]+;|&#\d+;|[\s\S]/g) || [];
    const speed = parseInt(el.dataset.streamSpeed, 10) || 16;
    let i = 0, out = '';
    el.style.minHeight = el.offsetHeight + 'px';   // reserve height, avoid layout jitter
    (function step() {
      while (i < tokens.length && tokens[i].length > 1) out += tokens[i++];
      if (i < tokens.length) out += tokens[i++];
      if (i < tokens.length) {
        el.innerHTML = out + '<span class="sc"></span>';
        setTimeout(step, speed);
      } else {
        el.innerHTML = finalHTML;
        el.style.minHeight = '';
      }
    })();
  }
});
