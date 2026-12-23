(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var nav = document.querySelector('.main-nav');
  var navMenu = document.getElementById('navMenu');
  var links = document.querySelectorAll('.main-nav .nav-link');

  // Header shadow once the page scrolls
  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 20);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Close the mobile menu after choosing a link
  links.forEach(function (link) {
    link.addEventListener('click', function () {
      if (navMenu && navMenu.classList.contains('show') && window.bootstrap) {
        window.bootstrap.Collapse.getOrCreateInstance(navMenu).hide();
      }
    });
  });

  // Highlight the nav link of the section in view
  if ('IntersectionObserver' in window) {
    var sections = document.querySelectorAll('main section[id]');
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (l) {
            l.classList.toggle('active', l.getAttribute('href') === '#' + entry.target.id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });

    // Scroll reveal
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { revealObserver.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Project links: keep placeholder "#" links from jumping to the top
  // Placeholder "#" project links open a large preview instead; add a real URL in index.html to link out
  document.querySelectorAll('.project-card').forEach(function (card) {
    card.addEventListener('click', function (e) {
      if (card.getAttribute('href') !== '#') return;
      e.preventDefault();
      var modalEl = document.getElementById('certModal');
      if (!modalEl || !window.bootstrap) return;
      var img = card.querySelector('img');
      document.getElementById('certModalImg').src = img.getAttribute('src');
      document.getElementById('certModalImg').alt = card.getAttribute('data-title') + ' project';
      document.getElementById('certModalTitle').textContent = card.getAttribute('data-title');
      window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
    });
  });

  // Certificate preview modal
  var certModalEl = document.getElementById('certModal');
  if (certModalEl && window.bootstrap) {
    var certModal = window.bootstrap.Modal.getOrCreateInstance(certModalEl);
    var modalImg = document.getElementById('certModalImg');
    var modalTitle = document.getElementById('certModalTitle');
    document.querySelectorAll('.cert-card').forEach(function (btn) {
      btn.addEventListener('click', function () {
        modalImg.src = btn.getAttribute('data-img');
        modalImg.alt = btn.getAttribute('data-title') + ' certificate';
        modalTitle.textContent = btn.getAttribute('data-title');
        certModal.show();
      });
    });
  }

  // Contact form: opens the visitor's email app with the message filled in
  var form = document.getElementById('contactForm');
  var note = document.getElementById('formNote');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('cName');
      var email = document.getElementById('cEmail');
      var message = document.getElementById('cMessage');
      var valid = true;

      [name, email, message].forEach(function (f) {
        var ok = f.value.trim() !== '' && (f !== email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
        f.classList.toggle('is-invalid', !ok);
        if (!ok) valid = false;
      });

      if (!valid) {
        note.textContent = 'Please fill in your name, a valid email and a message.';
        return;
      }

      var subject = 'Portfolio enquiry from ' + name.value.trim();
      var body = message.value.trim() + '\n\nFrom: ' + name.value.trim() + ' (' + email.value.trim() + ')';
      window.location.href = 'mailto:chfirdous266@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      note.textContent = 'Opening your email app. If nothing opens, write to chfirdous266@gmail.com.';
      form.reset();
    });
  }

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
