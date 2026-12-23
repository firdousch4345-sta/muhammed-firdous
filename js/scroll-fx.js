/* ==========================================================
   Scroll animations (GSAP ScrollTrigger)
   Each section gets its own style of entrance so the page feels
   varied as you scroll. Headings are left alone on purpose: the
   bird lands on them (see bird.js).
   ========================================================== */
(function () {
  'use strict';
  if (!window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);

  var q = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // These elements are animated here, so drop the simple fade-in class
  function own(list) {
    list.forEach(function (el) { el.classList.remove('reveal'); });
    return list;
  }

  function enter(trigger, start) {
    return { trigger: trigger, start: start || 'top 82%', toggleActions: 'play none none reverse' };
  }

  /* 1. Scroll progress bar along the top */
  var bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  gsap.fromTo(bar, { scaleX: 0 }, {
    scaleX: 1, ease: 'none',
    scrollTrigger: { trigger: document.body, start: 0, end: 'max', scrub: 0.3 }
  });

  /* 2. About: photo unveils from the bottom while the picture drifts inside it */
  var aboutPhoto = document.querySelector('.about-photo');
  if (aboutPhoto) {
    own([aboutPhoto]);
    var aboutImg = aboutPhoto.querySelector('img');
    gsap.fromTo(aboutPhoto, { clipPath: 'inset(100% 0% 0% 0%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power3.inOut',
      scrollTrigger: enter(aboutPhoto, 'top 80%')
    });
    gsap.fromTo(aboutImg, { scale: 1.25, yPercent: -7 }, {
      scale: 1.05, yPercent: 7, ease: 'none',
      scrollTrigger: { trigger: aboutPhoto, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  }

  /* 3. Education: the line draws down, entries slide in, emblem spins in */
  var timeline = document.querySelector('.timeline');
  if (timeline) {
    gsap.set(timeline, { '--line': 0 });
    gsap.to(timeline, {
      '--line': 1, ease: 'none',
      scrollTrigger: { trigger: timeline, start: 'top 75%', end: 'bottom 65%', scrub: true }
    });
    var items = own(q('.timeline-item'));
    gsap.from(items, {
      x: -60, opacity: 0, duration: 0.8, stagger: 0.18, ease: 'power3.out',
      scrollTrigger: enter(timeline, 'top 78%')
    });
  }
  var emblem = document.querySelector('.edu-emblem');
  if (emblem) {
    own([emblem.parentElement]);
    gsap.from(emblem.parentElement, {
      scale: 0.4, rotation: -140, opacity: 0, duration: 1.3, ease: 'back.out(1.5)',
      scrollTrigger: enter(emblem, 'top 85%')
    });
  }

  /* 4. Skills: cards pop up in a wave */
  var skillCards = own(q('.skill-card'));
  if (skillCards.length) {
    gsap.from(skillCards, {
      y: 70, scale: 0.85, rotation: function (i) { return i % 2 ? 5 : -5; }, opacity: 0,
      duration: 0.8, stagger: { each: 0.09, from: 'start' }, ease: 'back.out(1.6)',
      scrollTrigger: enter('.skill-grid, #skills .row, #skills', 'top 75%')
    });
  }

  /* 5. Experience: cards slide in from opposite sides */
  var expCols = own(q('#experience .col-md-6'));
  expCols.forEach(function (col, i) {
    gsap.from(col, {
      x: i % 2 ? 120 : -120, opacity: 0, duration: 1, ease: 'power3.out',
      scrollTrigger: enter(col, 'top 85%')
    });
  });

  /* 6. Projects: cards rise and settle, pictures drift as you pass */
  var projCols = own(q('#projects .row > div'));
  if (projCols.length) {
    gsap.from(projCols, {
      y: 80, scale: 0.88, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
      scrollTrigger: enter('#projects .row', 'top 82%')
    });
    q('#projects .project-media img').forEach(function (img) {
      gsap.fromTo(img, { yPercent: -5 }, {
        yPercent: 5, ease: 'none',
        scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }

  /* 7. Certificates: cards flip up in 3D */
  var certCols = own(q('#certifications .row > div'));
  if (certCols.length) {
    gsap.set('#certifications .row', { perspective: 900 });
    gsap.from(certCols, {
      rotationX: -75, y: 40, opacity: 0, transformOrigin: '50% 100%',
      duration: 0.9, stagger: 0.12, ease: 'power3.out',
      scrollTrigger: enter('#certifications .row', 'top 82%')
    });
  }

  /* 8. Resume: buttons bounce in */
  var resumeBtns = q('#resume .btn');
  if (resumeBtns.length) {
    gsap.from(resumeBtns, {
      y: 40, scale: 0.7, opacity: 0, duration: 0.7, stagger: 0.15, ease: 'back.out(2)',
      scrollTrigger: enter('#resume', 'top 65%')
    });
  }

  /* 9. Contact: details slide from the left, the form from the right */
  var contactRows = q('#contact .contact-list li, #contact .social-link');
  if (contactRows.length) {
    gsap.from(contactRows, {
      x: -40, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power2.out',
      scrollTrigger: enter('#contact', 'top 60%')
    });
  }
  var form = document.querySelector('.contact-form');
  if (form) {
    own([form.parentElement]);
    gsap.from(form, {
      x: 90, opacity: 0, duration: 0.9, ease: 'power3.out',
      scrollTrigger: enter('#contact', 'top 60%')
    });
  }

  /* 10. Footer links ease in */
  var footer = q('.footer-inner > *');
  if (footer.length) {
    gsap.from(footer, {
      y: 20, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out',
      scrollTrigger: enter('.site-footer', 'top 95%')
    });
  }

  window.addEventListener('load', function () { window.ScrollTrigger.refresh(); });
})();
