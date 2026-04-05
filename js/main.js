/* ============================================================
   函館 海峡荘 — main.js
   ============================================================ */

(function () {
  'use strict';

  // ── 定数 ──────────────────────────────────────────────────
  const NAV        = document.getElementById('site-nav');
  const HAMBURGER  = document.getElementById('hamburger');
  const MOBILE_MENU= document.getElementById('mobile-menu');
  const HERO_BG    = document.getElementById('hero-bg');
  const ONSEN_BG   = document.getElementById('onsen-bg');
  const FADE_ELS   = document.querySelectorAll('.fade-in');
  const NAV_LINKS  = document.querySelectorAll('.nav__links a[href^="#"]');
  const SECTIONS   = document.querySelectorAll('section[id]');
  const FORM       = document.getElementById('reservation-form');

  let ticking = false;

  // ── 1. パララックス ────────────────────────────────────────
  function updateParallax() {
    const scrollY  = window.scrollY;
    const isDesktop = window.innerWidth > 768;

    if (isDesktop && HERO_BG) {
      HERO_BG.style.transform = `translateY(${scrollY * 0.38}px)`;
    }

    if (isDesktop && ONSEN_BG) {
      const section = ONSEN_BG.closest('.onsen');
      if (section) {
        const rect   = section.getBoundingClientRect();
        const offset = -rect.top * 0.28;
        ONSEN_BG.style.transform = `translateY(${offset}px)`;
      }
    }

    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }, { passive: true });

  // ── 2. ナビスクロール状態 ──────────────────────────────────
  function updateNavState() {
    if (window.scrollY > 80) {
      NAV.classList.add('site-nav--scrolled');
    } else {
      NAV.classList.remove('site-nav--scrolled');
    }
  }
  window.addEventListener('scroll', updateNavState, { passive: true });
  updateNavState();

  // ── 3. フェードイン (IntersectionObserver) ─────────────────
  if ('IntersectionObserver' in window) {
    const fadeObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            fadeObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    FADE_ELS.forEach(function (el) { fadeObserver.observe(el); });
  } else {
    // フォールバック: すべて表示
    FADE_ELS.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // ── 4. ハンバーガーメニュー ────────────────────────────────
  function toggleMobileMenu() {
    const isOpen = MOBILE_MENU.classList.toggle('is-open');
    HAMBURGER.classList.toggle('is-open');
    HAMBURGER.setAttribute('aria-expanded', isOpen);
    MOBILE_MENU.setAttribute('aria-hidden', !isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (HAMBURGER) {
    HAMBURGER.addEventListener('click', toggleMobileMenu);
  }

  MOBILE_MENU.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      if (MOBILE_MENU.classList.contains('is-open')) {
        toggleMobileMenu();
      }
    });
  });

  // ESCキーでメニューを閉じる
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && MOBILE_MENU.classList.contains('is-open')) {
      toggleMobileMenu();
    }
  });

  // ── 5. アクティブナビリンク ────────────────────────────────
  if ('IntersectionObserver' in window && NAV_LINKS.length) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            NAV_LINKS.forEach(function (link) {
              link.classList.toggle(
                'is-active',
                link.getAttribute('href') === '#' + id
              );
            });
          }
        });
      },
      { threshold: 0.35 }
    );
    SECTIONS.forEach(function (s) { sectionObserver.observe(s); });
  }

  // ── 6. スムーズスクロール ──────────────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const href   = anchor.getAttribute('href');
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const navH    = NAV ? NAV.offsetHeight : 0;
        const top     = target.getBoundingClientRect().top + window.scrollY - navH;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  // ── 7. ヒーロー入場アニメーション ─────────────────────────
  function animateHeroEntrance() {
    const heroEls = document.querySelectorAll(
      '.hero__label, .hero__inn-name, .hero__inn-name-ruby, .hero__tagline, .hero__divider, .btn--hero, .hero__scroll-cue'
    );
    heroEls.forEach(function (el, i) {
      el.style.opacity   = '0';
      el.style.transform = 'translateY(22px)';
      el.style.transition = 'opacity 1s ease ' + (0.35 + i * 0.17) + 's, transform 1s ease ' + (0.35 + i * 0.17) + 's';

      // rAF で確実に初期スタイルが適用されてから変化させる
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          el.style.opacity   = '1';
          el.style.transform = 'translateY(0)';
        });
      });
    });
  }

  // ── 8. フォームバリデーション ──────────────────────────────
  if (FORM) {
    FORM.addEventListener('submit', function (e) {
      e.preventDefault();

      // 前回のエラーをクリア
      FORM.querySelectorAll('.form__error').forEach(function (el) { el.remove(); });
      FORM.querySelectorAll('input, textarea').forEach(function (el) {
        el.style.borderColor = '';
      });

      let valid = true;

      const nameField  = FORM.querySelector('#name');
      const emailField = FORM.querySelector('#email');
      const checkin    = FORM.querySelector('#checkin');
      const checkout   = FORM.querySelector('#checkout');

      if (!nameField.value.trim()) {
        showFieldError(nameField, 'お名前をご入力ください');
        valid = false;
      }

      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(emailField.value.trim())) {
        showFieldError(emailField, '正しいメールアドレスをご入力ください');
        valid = false;
      }

      if (checkin.value && checkout.value && checkin.value >= checkout.value) {
        showFieldError(checkout, 'チェックアウト日はチェックイン日より後をご指定ください');
        valid = false;
      }

      if (valid) {
        showSuccess();
      }
    });
  }

  function showFieldError(field, message) {
    const err = document.createElement('p');
    err.className   = 'form__error';
    err.textContent = message;
    field.closest('.form__group').appendChild(err);
    field.style.borderColor = '#e06060';
  }

  function showSuccess() {
    if (!FORM) return;
    FORM.innerHTML = [
      '<div class="form__success">',
      '  <div class="form__success-icon">✦</div>',
      '  <h3>お問合せありがとうございます</h3>',
      '  <p>2営業日以内にご連絡いたします。<br>どうぞしばらくお待ちください。</p>',
      '</div>'
    ].join('');
  }

  // ── 9. リサイズ時にモバイルでパララックス無効化 ─────────────
  window.addEventListener('resize', function () {
    if (window.innerWidth <= 768) {
      if (HERO_BG)  HERO_BG.style.transform  = '';
      if (ONSEN_BG) ONSEN_BG.style.transform = '';
    }
  }, { passive: true });

  // ── 初期化 ────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', function () {
    animateHeroEntrance();
    updateParallax();
  });

  // DOMContentLoaded が既に発火済みの場合
  if (document.readyState === 'interactive' || document.readyState === 'complete') {
    animateHeroEntrance();
  }

})();
