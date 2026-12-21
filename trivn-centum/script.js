/* ==========================================================================
   트리븐 센텀 — script
   --------------------------------------------------------------------------
   ▶ 운영 시 바꿀 곳은 아래 SITE_CONFIG 하나입니다.
   ========================================================================== */

const SITE_CONFIG = {
  /* 대표 전화 (표시·링크 모두 이 번호 사용) */
  phone: '1668-0123',

  /* ── 관심고객 등록 접수 설정 ──────────────────────────────────────────
     비어 있으면 온라인 전송 없이 '문자/전화로 등록' 안내 창이 뜹니다.
     아래 중 하나를 넣으면 실제 접수가 됩니다.
       · Formspree                : 'https://formspree.io/f/XXXXXXXX'
       · Google Apps Script 웹앱  : 'https://script.google.com/macros/s/.../exec'
       · 자체 API                 : POST(JSON)를 받을 수 있는 주소
     ※ Google Apps Script는 CORS 때문에 formMethod 를 'no-cors' 로 바꿔야 할 수 있습니다. */
  formEndpoint: 'https://script.google.com/macros/s/AKfycbynYU3Rcer7QPl0mOo_1EdIWhOgmPrDYRs79YmLmOr589hk4gwbD99a5b91Zh_8oMRmEA/exec',
  formMethod: 'no-cors',              // 'POST' | 'no-cors'
  formContentType: 'application/json',
  formTimeoutMs: 12000,

  /* 접수 결과 문구 */
  successTitle: '관심고객 등록이 접수되었습니다',
  successText: '담당자가 확인 후 기재하신 연락처로 연락드리겠습니다. 급하신 경우 대표문의 1668-0123으로 전화 주세요.',
  manualTitle: '관심고객 등록 안내',
  manualText: '아직 온라인 접수처가 연결되지 않아 자동으로 전송되지 않았습니다. 아래 ‘문자로 보내기’를 눌러 작성하신 내용을 보내주시거나, 대표번호 1668-0123으로 전화 주시면 바로 상담해 드립니다.',

  /* 사이트 이름 (문자 본문 등에 사용) */
  siteLabel: '트리븐 센텀',

  /* 첫 방문 이벤트 팝업 (하루 한 번) */
  popupStorageKey: 'trivn-centum-popup-date'
};

/* ==========================================================================
   여기부터는 수정 없이 동작합니다.
   ========================================================================== */
(function () {
  'use strict';

  const $  = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 0. 공통 유틸 ─────────────────────────────────────── */
  function todayKey() {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + mm + '-' + dd;
  }
  const storageGet = key => { try { return window.localStorage.getItem(key); } catch (e) { return null; } };
  const storageSet = (key, val) => { try { window.localStorage.setItem(key, val); } catch (e) {} };

  /* ── 1. 설정값 반영 ─────────────────────────────────── */
  function applyConfig() {
    const tel = 'tel:' + SITE_CONFIG.phone.replace(/[^0-9+]/g, '');
    $$('a[href^="tel:"]').forEach(a => { a.href = tel; });
  }

  /* ── 2. 헤더 스크롤 상태 + 진행바 ───────────────────── */
  function initHeader() {
    const hdr = $('#hdr');
    const bar = $('#progress');
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      if (hdr) hdr.classList.toggle('is-stuck', y > 40);
      if (bar) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
      }
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ── 3. 모바일 메뉴 ─────────────────────────────────── */
  function initMenu() {
    const burger = $('#burger');
    const nav = $('#nav');
    if (!burger || !nav) return;

    const close = () => {
      nav.classList.remove('is-open');
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', '메뉴 열기');
      document.body.classList.remove('menu-open');
    };
    const open = () => {
      nav.classList.add('is-open');
      burger.classList.add('is-open');
      burger.setAttribute('aria-expanded', 'true');
      burger.setAttribute('aria-label', '메뉴 닫기');
      document.body.classList.add('menu-open');
    };

    burger.addEventListener('click', () => {
      nav.classList.contains('is-open') ? close() : open();
    });
    nav.addEventListener('click', e => {
      if (e.target.closest('a') || e.target.closest('button')) close();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') close();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1180) close();
    });
  }

  /* ── 4. 현재 섹션 표시(스크롤 스파이) ───────────────── */
  function initSpy() {
    const links = $$('.nav__list a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;

    const map = new Map();
    links.forEach(a => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) map.set(target, a);
    });

    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        links.forEach(a => a.classList.remove('is-current'));
        const link = map.get(entry.target);
        if (link) link.classList.add('is-current');
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

    map.forEach((_, section) => io.observe(section));
  }

  /* ── 5. 탭 (평면안내 · 타입 선택) ───────────────────── */
  function initTabs() {
    $$('[data-tabs]').forEach(group => {
      const tabs = $$('[role="tab"]', group).filter(t => t.closest('[data-tabs]') === group);
      if (!tabs.length) return;

      const activate = tab => {
        tabs.forEach(t => {
          const on = t === tab;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          t.tabIndex = on ? 0 : -1;
          const panel = document.getElementById(t.getAttribute('aria-controls'));
          if (panel) {
            panel.classList.toggle('is-active', on);
            panel.hidden = !on;
          }
        });
      };

      tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => activate(tab));
        tab.addEventListener('keydown', e => {
          let next = null;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = tabs[(i + 1) % tabs.length];
          if (e.key === 'ArrowLeft' || e.key === 'ArrowUp')   next = tabs[(i - 1 + tabs.length) % tabs.length];
          if (e.key === 'Home') next = tabs[0];
          if (e.key === 'End')  next = tabs[tabs.length - 1];
          if (next) {
            e.preventDefault();
            activate(next);
            next.focus();
          }
        });
      });
    });
  }

  /* ── 6. 프리미엄 슬라이더 ───────────────────────────── */
  function initSlider() {
    const root = $('#premiumSlider');
    if (!root) return;

    const slides = $$('.slide', root);
    const dots = $$('.slider__dot', root);
    const now = $('#slideNow');
    const prev = $('.slider__btn--prev', root);
    const next = $('.slider__btn--next', root);
    const track = $('.slider__track', root);
    if (!slides.length) return;

    let index = 0;
    let timer = null;
    const DURATION = 6500;

    const render = i => {
      index = (i + slides.length) % slides.length;
      slides.forEach((s, k) => {
        const on = k === index;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      dots.forEach((d, k) => {
        const on = k === index;
        d.classList.toggle('is-active', on);
        d.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      if (now) now.textContent = String(index + 1).padStart(2, '0');
    };

    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
    const start = () => {
      if (reduceMotion) return;
      stop();
      timer = setInterval(() => render(index + 1), DURATION);
    };

    if (prev) prev.addEventListener('click', () => { render(index - 1); start(); });
    if (next) next.addEventListener('click', () => { render(index + 1); start(); });
    dots.forEach((d, k) => d.addEventListener('click', () => { render(k); start(); }));

    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', start);
    root.addEventListener('focusin', stop);
    root.addEventListener('focusout', start);
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });

    root.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { render(index - 1); start(); }
      if (e.key === 'ArrowRight') { render(index + 1); start(); }
    });

    /* 터치 스와이프 */
    let startX = null;
    let startY = null;
    track.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') return;
      startX = e.clientX; startY = e.clientY;
    }, { passive: true });
    track.addEventListener('pointerup', e => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      startX = null;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
        render(index + (dx < 0 ? 1 : -1));
        start();
      }
    }, { passive: true });

    render(0);
    start();
  }

  /* ── 7. 모달 스택 (등록폼 · 결과 · 팝업 · 라이트박스 · 개인정보) ── */
  const modalCtrl = (() => {
    const stack = [];
    const openers = new Map();

    function focusables(el) {
      return $$('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])', el)
        .filter(n => !n.disabled && n.offsetParent !== null);
    }

    function open(id, opener) {
      const m = document.getElementById(id);
      if (!m || stack.includes(id)) return;
      stack.push(id);
      m.classList.add('is-open');
      m.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
      if (opener) openers.set(id, opener);
      const first = focusables(m)[0];
      if (first) first.focus({ preventScroll: true });
    }

    function close(id) {
      const key = id || stack[stack.length - 1];
      if (!key) return;
      const i = stack.indexOf(key);
      const m = document.getElementById(key);
      if (m) {
        m.classList.remove('is-open');
        m.setAttribute('aria-hidden', 'true');
      }
      if (i > -1) stack.splice(i, 1);

      /* 이벤트 팝업 '오늘 하루 보지 않기' */
      if (key === 'entryPopup') {
        const hide = $('#popupHideToday');
        if (hide && hide.checked) storageSet(SITE_CONFIG.popupStorageKey, todayKey());
        if (m) m.querySelectorAll('video, iframe').forEach(() => {});
      }
      if (!stack.length) document.body.classList.remove('is-locked');
      const opener = openers.get(key);
      openers.delete(key);
      if (opener && typeof opener.focus === 'function' && document.contains(opener)) {
        opener.focus({ preventScroll: true });
      } else if (stack.length) {
        const topEl = document.getElementById(stack[stack.length - 1]);
        const f = topEl && focusables(topEl)[0];
        if (f) f.focus({ preventScroll: true });
      }
    }

    document.addEventListener('click', e => {
      const opener = e.target.closest('[data-open]');
      if (opener) {
        e.preventDefault();
        const targetId = opener.dataset.open;
        /* 이벤트 팝업에서 등록/예약으로 넘어갈 때는 팝업을 먼저 닫는다 */
        if (targetId === 'consultModal' && stack.includes('entryPopup')) close('entryPopup');
        open(targetId, opener);

        if (targetId === 'consultModal') {
          const via = opener.dataset.via;
          const dateEl = $('#f-date');
          if (dateEl) {
            const d = new Date();
            const pad = n => String(n).padStart(2, '0');
            dateEl.min = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
          }
          if (via === 'visit') {
            setTimeout(() => { const f = $('#f-date'); if (f) f.focus({ preventScroll: true }); }, 80);
          }
        }
        return;
      }

      const closer = e.target.closest('[data-close]');
      if (closer) {
        e.preventDefault();
        const m = closer.closest('.modal');
        if (m) close(m.id);
        return;
      }

      const zoomBtn = e.target.closest('[data-zoom]');
      if (zoomBtn) {
        e.preventDefault();
        const img = $('#lightboxImg');
        const title = $('#lightbox-title');
        const label = zoomBtn.dataset.zoomTitle || '확대 보기';
        if (img) {
          img.src = zoomBtn.dataset.zoom;
          img.alt = label + ' 확대 이미지';
        }
        if (title) title.textContent = label;
        open('lightbox', zoomBtn);
      }
    });

    /* 배경 클릭으로 닫기 */
    $$('.modal').forEach(m => {
      m.addEventListener('mousedown', e => {
        if (e.target === m && stack[stack.length - 1] === m.id) close(m.id);
      });
    });

    document.addEventListener('keydown', e => {
      if (!stack.length) return;
      const topId = stack[stack.length - 1];
      const topEl = document.getElementById(topId);
      if (e.key === 'Escape') { e.preventDefault(); close(topId); return; }
      if (e.key === 'Tab' && topEl) {
        const items = focusables(topEl);
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    return { open, close, stack };
  })();

  /* ── 8. 첫 방문 이벤트 팝업 ─────────────────────────── */
  function initEntryPopup() {
    const popup = $('#entryPopup');
    if (!popup) return;
    if (storageGet(SITE_CONFIG.popupStorageKey) === todayKey()) return;
    window.setTimeout(() => {
      if (!modalCtrl.stack.length && !document.body.classList.contains('menu-open')) {
        modalCtrl.open('entryPopup');
      }
    }, 900);
  }

  /* ── 9. 관심고객 등록 폼 ────────────────────────────── */
  function initForm() {
    const form = $('#consultForm');
    if (!form) return;

    const status = $('#formStatus');
    const submitBtn = $('#submitBtn');
    const nameEl = $('#f-name');
    const phoneEl = $('#f-phone');
    const dateEl = $('#f-date');
    const agreeEl = $('#f-agree');
    if (!nameEl || !phoneEl || !agreeEl) return;

    /* 휴대전화 자동 하이픈 */
    phoneEl.addEventListener('input', () => {
      const digits = phoneEl.value.replace(/\D/g, '').slice(0, 11);
      let out = digits;
      if (digits.length > 3 && digits.length <= 7) {
        out = digits.replace(/(\d{3})(\d+)/, '$1-$2');
      } else if (digits.length > 7) {
        out = digits.replace(/(\d{3})(\d{3,4})(\d+)/, '$1-$2-$3');
      }
      phoneEl.value = out;
    });

    const setError = (el, message) => {
      const row = el.closest('.cform__row, .cform__consent');
      const box = form.querySelector('[data-error-for="' + el.id + '"]');
      if (message) {
        if (row) row.classList.add('is-invalid');
        if (box) box.textContent = message;
      } else {
        if (row) row.classList.remove('is-invalid');
        if (box) box.textContent = '';
      }
    };

    const validate = () => {
      let ok = true;
      let firstBad = null;

      if (nameEl.value.trim().length < 2) {
        setError(nameEl, '성함을 2자 이상 입력해 주세요.'); ok = false; firstBad = firstBad || nameEl;
      } else setError(nameEl, '');

      const digits = phoneEl.value.replace(/\D/g, '');
      if (!/^01[016789]\d{7,8}$/.test(digits)) {
        setError(phoneEl, '휴대전화번호를 정확히 입력해 주세요. (예: 010-1234-5678)');
        ok = false; firstBad = firstBad || phoneEl;
      } else setError(phoneEl, '');

      if (!agreeEl.checked) {
        setError(agreeEl, '개인정보 수집·이용에 동의해 주세요.');
        ok = false; firstBad = firstBad || agreeEl;
      } else setError(agreeEl, '');

      if (firstBad) firstBad.focus({ preventScroll: false });
      return ok;
    };

    nameEl.addEventListener('input', () => { if (nameEl.value.trim().length >= 2) setError(nameEl, ''); });
    phoneEl.addEventListener('input', () => {
      if (/^01[016789]\d{7,8}$/.test(phoneEl.value.replace(/\D/g, ''))) setError(phoneEl, '');
    });
    agreeEl.addEventListener('change', () => { if (agreeEl.checked) setError(agreeEl, ''); });

    const collect = () => ({
      name: nameEl.value.trim(),
      phone: phoneEl.value.trim(),
      type: ($('#f-type') && $('#f-type').value) || '상담 후 결정',
      visitDate: (dateEl && dateEl.value) || '',
      memo: ($('#f-memo') ? $('#f-memo').value.trim() : ''),
      agree: 'Y',
      agreeMarketing: ($('#f-agree2') && $('#f-agree2').checked) ? 'Y' : 'N',
      page: location.href,
      submittedAt: new Date().toISOString()
    });

    const buildSmsHref = data => {
      const body = [
        '[' + SITE_CONFIG.siteLabel + ' 관심고객 등록]',
        '성함: ' + data.name,
        '연락처: ' + data.phone,
        '관심 타입: ' + data.type,
        data.visitDate ? '방문·상담 희망일: ' + data.visitDate : '',
        data.memo ? '문의: ' + data.memo : ''
      ].filter(Boolean).join('\n');
      return 'sms:' + SITE_CONFIG.phone.replace(/\D/g, '') + '?&body=' + encodeURIComponent(body);
    };

    const showResult = (kind, data) => {
      const icon = $('#resultIcon');
      const title = $('#result-title');
      const text = $('#resultText');
      const foot = $('#result .modal__foot');
      let smsBtn = $('#smsBtn');

      const CHECK = '<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>';
      const INFO  = '<svg viewBox="0 0 24 24"><path d="M12 8v5"/><path d="M12 17h.01"/></svg>';

      if (kind === 'success') {
        if (icon) { icon.classList.remove('is-warn'); icon.innerHTML = CHECK; }
        if (title) title.textContent = SITE_CONFIG.successTitle;
        if (text) text.textContent = SITE_CONFIG.successText;
        if (smsBtn) smsBtn.hidden = true;
      } else {
        if (icon) { icon.classList.add('is-warn'); icon.innerHTML = INFO; }
        if (title) title.textContent = kind === 'manual' ? SITE_CONFIG.manualTitle : '전송이 완료되지 않았습니다';
        if (text) text.textContent = kind === 'manual'
          ? SITE_CONFIG.manualText
          : '작성하신 내용을 문자로 보내시거나, ' + SITE_CONFIG.phone + '으로 전화 주시면 바로 상담해 드립니다.';
        if (!smsBtn && foot) {
          smsBtn = document.createElement('a');
          smsBtn.id = 'smsBtn';
          smsBtn.className = 'btn btn--gold btn--lg';
          smsBtn.textContent = '문자로 보내기';
          foot.insertBefore(smsBtn, foot.firstChild);
        }
        if (smsBtn) {
          smsBtn.href = buildSmsHref(data);
          smsBtn.hidden = false;
        }
      }
      modalCtrl.open('result');
    };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (status) status.textContent = '';
      if (!validate()) {
        if (status) status.textContent = '입력하지 않았거나 잘못 입력된 항목이 있습니다.';
        return;
      }

      const payload = collect();
      const endpoint = (SITE_CONFIG.formEndpoint || '').trim();

      if (!endpoint) {
        if (status) status.textContent = '온라인 접수처가 연결되지 않아 자동 전송되지 않았습니다. 문자 또는 전화로 등록해 주세요.';
        showResult('manual', payload);
        return;
      }

      form.classList.add('is-sending');
      const label = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) submitBtn.textContent = '접수 중…';

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), SITE_CONFIG.formTimeoutMs);

      try {
        const isNoCors = SITE_CONFIG.formMethod === 'no-cors';
        const res = await fetch(endpoint, {
          method: isNoCors ? 'POST' : SITE_CONFIG.formMethod,
          mode: isNoCors ? 'no-cors' : 'cors',
          headers: isNoCors
            ? { 'Content-Type': 'text/plain;charset=UTF-8' }
            : (SITE_CONFIG.formContentType === 'application/json'
              ? { 'Content-Type': 'application/json', Accept: 'application/json' }
              : { 'Content-Type': 'application/x-www-form-urlencoded' }),
          body: (isNoCors || SITE_CONFIG.formContentType === 'application/json')
            ? JSON.stringify(payload)
            : new URLSearchParams(payload).toString(),
          signal: controller.signal
        });

        if (SITE_CONFIG.formMethod !== 'no-cors' && !res.ok) throw new Error('HTTP ' + res.status);
        showResult('success', payload);
        form.reset();
        $$('.is-invalid', form).forEach(el => el.classList.remove('is-invalid'));
      } catch (err) {
        if (status) status.textContent = '접수 중 문제가 발생했습니다. ' + SITE_CONFIG.phone + '으로 전화 주시면 바로 상담해 드립니다.';
        showResult('error', payload);
      } finally {
        clearTimeout(timer);
        form.classList.remove('is-sending');
        if (submitBtn) submitBtn.textContent = label || '관심고객 등록하기';
      }
    });
  }

  /* ── 10. 등장 애니메이션 ────────────────────────────── */
  function initReveal() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    const sel = [
      '.sec__head', '.cal__item', '.event', '.ov__facts', '.ov__fig', '.ov__card', '.ov__table-wrap',
      '.plan__fig', '.feats__item', '.plan__map', '.land__fig', '.land__high', '.themes__item', '.designer',
      '.land__ground-col', '.comm__hero', '.comm__intro', '.gallery__item', '.tabs__bar', '.types__bar',
      '.types__panel.is-active', '.specs__card', '.sys__card', '.loc__map', '.loc__card', '.c2__head',
      '.c2__stats', '.c2__fig', '.c2__steps', '.c2__box', '.slider', '.contact__card', '.cta'
    ].join(',');
    const targets = $$(sel);
    targets.forEach(el => el.classList.add('reveal'));

    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        obs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });

    targets.forEach((el, i) => {
      el.style.transitionDelay = Math.min(i % 4, 3) * 60 + 'ms';
      io.observe(el);
    });
  }

  /* ── 실행 ───────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', () => {
    applyConfig();
    initHeader();
    initMenu();
    initSpy();
    initTabs();
    initSlider();
    initForm();
    initReveal();
    initEntryPopup();
  });
})();
