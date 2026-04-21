(function () {
  window.__app = window.__app || {};
  var app = window.__app;

  function debounce(fn, ms) {
    var t;
    return function () {
      clearTimeout(t);
      t = setTimeout(fn, ms);
    };
  }

  function throttle(fn, ms) {
    var last = 0;
    return function () {
      var now = Date.now();
      if (now - last >= ms) {
        last = now;
        fn.apply(this, arguments);
      }
    };
  }

  function initAOS() {
    if (app.aosInit) return;
    app.aosInit = true;
    if (!window.AOS) return;
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) {
      AOS.init({
        once: false,
        duration: 600,
        easing: 'ease-out',
        offset: 120,
        mirror: false,
        disable: function () {
          return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        }
      });
    }
    document.querySelectorAll('[data-aos][data-avoid-layout="true"]').forEach(function (el) {
      el.removeAttribute('data-aos');
    });
    app.refreshAOS = function () {
      try {
        if (window.AOS) AOS.refresh();
      } catch (e) {}
    };
  }

  app.refreshAOS = function () {
    try {
      if (window.AOS) AOS.refresh();
    } catch (e) {}
  };

  function initNav() {
    if (app.navInit) return;
    app.navInit = true;

    var toggle = document.querySelector('.c-nav__toggle');
    var nav = document.querySelector('.c-nav#main-nav');
    var body = document.body;

    if (!toggle || !nav) return;

    function closeNav() {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      body.classList.remove('u-no-scroll');
    }

    function openNav() {
      nav.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      body.classList.add('u-no-scroll');
    }

    function trapFocus(e) {
      if (!nav.classList.contains('is-open')) return;
      var focusable = nav.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    }

    toggle.addEventListener('click', function () {
      if (nav.classList.contains('is-open')) {
        closeNav();
      } else {
        openNav();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
      trapFocus(e);
    });

    document.addEventListener('click', function (e) {
      if (
        nav.classList.contains('is-open') &&
        !nav.contains(e.target) &&
        !toggle.contains(e.target)
      ) {
        closeNav();
      }
    });

    nav.querySelectorAll('.c-nav__link').forEach(function (link) {
      link.addEventListener('click', function () {
        closeNav();
      });
    });

    window.addEventListener(
      'resize',
      debounce(function () {
        if (window.innerWidth >= 1024) {
          closeNav();
        }
      }, 150)
    );
  }

  function initAnchors() {
    if (app.anchorInit) return;
    app.anchorInit = true;

    var headerEl = document.querySelector('.l-header');

    function getHeaderH() {
      return headerEl ? headerEl.getBoundingClientRect().height : 80;
    }

    var path = window.location.pathname;
    var isHome =
      path === '/' ||
      path === '/index.html' ||
      path.indexOf('index.html') !== -1;

    if (!isHome) {
      document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        var href = a.getAttribute('href');
        if (href && href.length > 1 && href !== '#!') {
          a.setAttribute('href', '/#' + href.slice(1));
        }
      });
      return;
    }

    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      var href = a.getAttribute('href');
      if (!href || href === '#' || href === '#!') return;
      a.addEventListener('click', function (e) {
        var target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          var top =
            target.getBoundingClientRect().top +
            window.pageYOffset -
            getHeaderH() -
            8;
          window.scrollTo({ top: top, behavior: 'smooth' });
        }
      });
    });
  }

  function initActiveNav() {
    if (app.activeNavInit) return;
    app.activeNavInit = true;

    var path = window.location.pathname;

    document.querySelectorAll('.c-nav__link').forEach(function (link) {
      link.removeAttribute('aria-current');
      var href = link.getAttribute('href');
      if (!href) return;
      var linkPath = href.split('#')[0].split('?')[0];
      var isHome =
        path === '/' ||
        path === '/index.html' ||
        path.indexOf('index.html') !== -1;
      var linkIsHome = linkPath === '/' || linkPath === '' || linkPath === '/index.html';

      if (
        linkPath === path ||
        (isHome && linkIsHome)
      ) {
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  function initImages() {
    if (app.imgInit) return;
    app.imgInit = true;

    document.querySelectorAll('img').forEach(function (img) {
      var isLogo =
        img.closest('.c-logo') || img.classList.contains('c-logo__img');
      var isCritical = img.hasAttribute('data-critical');

      if (!isLogo && !isCritical && !img.getAttribute('loading')) {
        img.setAttribute('loading', 'lazy');
      }

      if (!img.classList.contains('img-fluid')) {
        img.classList.add('img-fluid');
      }

      img.addEventListener('error', function onImgError() {
        img.removeEventListener('error', onImgError);
        var isLogoImg =
          img.closest('.c-logo') || img.classList.contains('c-logo__img');
        var w = img.getAttribute('width') || 400;
        var h = img.getAttribute('height') || 300;
        var svg =
          '<svg xmlns="http://www.w3.org/2000/svg" width="' +
          w +
          '" height="' +
          h +
          '" viewBox="0 0 ' +
          w +
          ' ' +
          h +
          '">' +
          '<rect width="' +
          w +
          '" height="' +
          h +
          '" fill="#e8e6df"/>' +
          '<text x="50%" y="50%" font-family="sans-serif" font-size="14" fill="#8a8578" text-anchor="middle" dy=".3em">Bild nicht verfügbar</text>' +
          '</svg>';
        try {
          var blob = new Blob([svg], { type: 'image/svg+xml' });
          img.src = URL.createObjectURL(blob);
        } catch (e) {
          img.src =
            'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        }
        img.style.objectFit = 'contain';
        if (isLogoImg) img.style.maxHeight = '40px';
      });
    });
  }

  function initForms() {
    if (app.formInit) return;
    app.formInit = true;

    var toastContainer = document.getElementById('app-toast-container');
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.id = 'app-toast-container';
      toastContainer.setAttribute(
        'style',
        'position:fixed;top:1rem;right:1rem;z-index:9999;display:flex;flex-direction:column;gap:0.5rem;max-width:320px;pointer-events:none'
      );
      document.body.appendChild(toastContainer);
    }

    app.notify = function (message, type) {
      var bg =
        type === 'error'
          ? '#c0392b'
          : type === 'success'
          ? '#1a6b3c'
          : '#1a1a2e';
      var toast = document.createElement('div');
      toast.setAttribute(
        'style',
        'background:' +
          bg +
          ';color:#fff;padding:1rem 1.25rem;border-radius:8px;' +
          'box-shadow:0 4px 16px rgba(0,0,0,0.2);font-size:0.9rem;' +
          'opacity:0;transform:translateX(100%);transition:all 250ms ease;pointer-events:auto'
      );
      toast.setAttribute('role', 'alert');
      toast.setAttribute('aria-live', 'assertive');
      toast.textContent = message;
      toastContainer.appendChild(toast);

      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          toast.style.opacity = '1';
          toast.style.transform = 'translateX(0)';
        });
      });

      setTimeout(function () {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(function () {
          if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 300);
      }, 5000);
    };

    document.querySelectorAll('form.needs-validation').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        if (!form.checkValidity()) {
          e.preventDefault();
          e.stopPropagation();
          form.classList.add('was-validated');
          app.notify('Bitte füllen Sie alle Pflichtfelder aus.', 'error');
          return;
        }
        e.preventDefault();
        form.classList.add('was-validated');

        var btn = form.querySelector('[type="submit"]');
        var originalText = btn ? btn.innerHTML : '';
        if (btn) {
          btn.disabled = true;
          btn.innerHTML =
            '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Wird gesendet...';
        }

        var data = {};
        new FormData(form).forEach(function (val, key) {
          data[key] = val;
        });

        fetch('process.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })
          .then(function (r) {
            if (r.ok) {
              app.notify('Nachricht erfolgreich gesendet!', 'success');
              form.reset();
              form.classList.remove('was-validated');
              if (btn) {
                btn.disabled = false;
                btn.innerHTML = originalText;
              }
            } else {
              throw new Error('Server error');
            }
          })
          .catch(function () {
            app.notify(
              'Ein Fehler ist aufgetreten. Bitte versuchen Sie es später erneut.',
              'error'
            );
            if (btn) {
              btn.disabled = false;
              btn.innerHTML = originalText;
            }
          });
      });
    });
  }

  function initAnime() {
    if (app.animeInit) return;
    app.animeInit = true;

    if (!window.anime) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var targets = '.card, .c-benefit-card, .c-button--primary, .c-button--gold, .c-button--success';
    document.querySelectorAll(targets).forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        anime({
          targets: el,
          scale: 1.02,
          duration: 200,
          easing: 'easeOutQuad'
        });
      });
      el.addEventListener('mouseleave', function () {
        anime({
          targets: el,
          scale: 1,
          duration: 200,
          easing: 'easeOutQuad'
        });
      });
    });
  }

  function initMobileGaps() {
    if (app.mobileGapInit) return;
    app.mobileGapInit = true;

    function applyMobileGaps() {
      var isMobile = window.innerWidth < 576;
      document.querySelectorAll('.d-flex').forEach(function (el) {
        var classes = Array.from(el.classList);
        var hasGap = classes.some(function (c) {
          return c.startsWith('gap-') || c.startsWith('g-');
        });
        if (!hasGap) {
          if (isMobile && el.children.length > 1) {
            el.classList.add('gap-3');
          } else {
            el.classList.remove('gap-3');
          }
        }
      });
    }

    applyMobileGaps();
    window.addEventListener('resize', debounce(applyMobileGaps, 200));
  }

  function initFooterYear() {
    var el = document.getElementById('footer-year');
    if (el) el.textContent = new Date().getFullYear();
  }

  app.init = function () {
    initAOS();
    initNav();
    initAnchors();
    initActiveNav();
    initImages();
    initForms();
    initAnime();
    initMobileGaps();
    initFooterYear();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      app.init();
    });
  } else {
    app.init();
  }
})();