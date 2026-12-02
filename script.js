(function () {
  'use strict';

  // 1. Preloader
  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      document.documentElement.classList.remove('is-loading');
      document.documentElement.classList.add('motion-ready');
    }, 350);
  });

  // 2. Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3500);
  }

  // 3. Scroll Reveal
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 4. Mobile Navigation
  const navToggle = document.getElementById('nav-toggle');
  const mainNav = document.getElementById('main-nav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const open = mainNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 5. Bilingual Switcher (VI / EN)
  const langButtons = document.querySelectorAll('.lang-btn');
  function applyLanguage(lang) {
    const dict = (window.WEDDING_I18N && window.WEDDING_I18N[lang]) || {};
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        el.innerHTML = dict[key];
      }
    });
    langButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.lang === lang);
    });
  }

  langButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLanguage(btn.dataset.lang);
    });
  });

  // 6. Live Countdown to 15/05/2027 17:30 GMT+7
  const targetDate = new Date('2027-05-15T17:30:00+07:00').getTime();
  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMins = document.getElementById('cd-mins');
  const cdSecs = document.getElementById('cd-secs');

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, targetDate - now);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    if (cdDays) cdDays.textContent = String(days).padStart(2, '0');
    if (cdHours) cdHours.textContent = String(hours).padStart(2, '0');
    if (cdMins) cdMins.textContent = String(mins).padStart(2, '0');
    if (cdSecs) cdSecs.textContent = String(secs).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 7. Gallery Lightbox
  const galleryTiles = Array.from(document.querySelectorAll('.gallery-tile'));
  const lightbox = document.getElementById('lightbox');
  const lbContent = document.getElementById('lb-content');
  const lbCaption = document.getElementById('lb-caption');
  const lbCounter = document.getElementById('lb-counter');
  let activeIndex = 0;

  function renderLightbox(index) {
    if (!galleryTiles.length) return;
    activeIndex = (index + galleryTiles.length) % galleryTiles.length;
    const tile = galleryTiles[activeIndex];
    lbContent.innerHTML = tile.innerHTML;
    lbCaption.textContent = tile.dataset.caption || '';
    lbCounter.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(galleryTiles.length).padStart(2, '0')}`;
  }

  function openLightbox(index) {
    renderLightbox(index);
    lightbox.hidden = false;
  }

  function closeLightbox() {
    lightbox.hidden = true;
  }

  galleryTiles.forEach((tile, idx) => {
    tile.addEventListener('click', () => openLightbox(idx));
  });

  document.getElementById('lb-close')?.addEventListener('click', closeLightbox);
  document.getElementById('lb-prev')?.addEventListener('click', () => renderLightbox(activeIndex - 1));
  document.getElementById('lb-next')?.addEventListener('click', () => renderLightbox(activeIndex + 1));
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.hidden) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') renderLightbox(activeIndex - 1);
      if (e.key === 'ArrowRight') renderLightbox(activeIndex + 1);
    }
  });

  // 8. Save Date (.ics Calendar File)
  document.getElementById('save-date')?.addEventListener('click', () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//QuanNamWedding//Demo//VI',
      'BEGIN:VEVENT',
      'DTSTART:20270515T103000Z',
      'DTEND:20270515T143000Z',
      'SUMMARY:Lễ cưới Minh Quân & Tấn Nam',
      'LOCATION:Thảo Điền Garden Villa, 18 Xuân Thủy, TP. Thủ Đức, TP.HCM',
      'DESCRIPTION:Trân trọng kính mời bạn đến chung vui cùng Minh Quân & Tấn Nam.',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Minh-Quan-Tan-Nam-15-05-2027.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Đã tải tệp lịch (.ics) để bạn lưu ngày hẹn!');
  });

  // 9. Modals (Map & Credits)
  function bindModal(triggerId, modalId) {
    const trigger = document.getElementById(triggerId);
    const modal = document.getElementById(modalId);
    if (!trigger || !modal) return;
    trigger.addEventListener('click', () => {
      modal.hidden = false;
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.hidden = true;
    });
  }
  bindModal('open-map-modal', 'map-dialog');
  bindModal('open-credits', 'credits-dialog');
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.closeModal);
      if (target) target.hidden = true;
    });
  });

  // 10. RSVP Form (Client-side Demo Only)
  const rsvpForm = document.getElementById('rsvp-form');
  const guestCountGroup = document.getElementById('guest-count-group');
  const guestCountSelect = document.getElementById('guest-count');
  const rsvpSuccess = document.getElementById('rsvp-success');
  const rsvpSummary = document.getElementById('rsvp-success-summary');

  document.querySelectorAll('input[name="attendance"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      const attending = radio.value === 'yes' && radio.checked;
      guestCountGroup.hidden = !attending;
      guestCountSelect.disabled = !attending;
    });
  });

  rsvpForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('guest-name').value.trim();
    const side = rsvpForm.querySelector('input[name="side"]:checked')?.value;
    const attendance = rsvpForm.querySelector('input[name="attendance"]:checked')?.value;
    const guests = guestCountSelect.value;

    if (!name || !side) {
      showToast('Vui lòng điền họ tên và chọn khách nhà gái / nhà trai.');
      return;
    }

    const sideLabel = side === 'bride' ? 'nhà gái' : 'nhà trai';
    const statusText =
      attendance === 'yes'
        ? `hẹn gặp ${name} (${guests} khách ${sideLabel}) vào ngày 15.05.2027!`
        : `đã ghi nhận phản hồi của ${name} (khách ${sideLabel}). Cảm ơn bạn đã gửi lời chúc!`;

    rsvpForm.hidden = true;
    rsvpSummary.textContent = `[Bản demo offline] ${statusText}`;
    rsvpSuccess.hidden = false;
    showToast('Đã ghi nhận xác nhận (chế độ demo offline)!');
  });

  document.getElementById('rsvp-reset')?.addEventListener('click', () => {
    rsvpForm.reset();
    guestCountGroup.hidden = false;
    guestCountSelect.disabled = false;
    rsvpSuccess.hidden = true;
    rsvpForm.hidden = false;
  });

  // 11. QR Save Demo
  document.querySelectorAll('.qr-save-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      showToast(`Đây là mã QR minh họa của ${btn.dataset.owner}. Khi làm thật chỉ cần thay bằng ảnh VietQR của bạn.`);
    });
  });

  // 12. Offline Ambient Music Box (Web Audio API)
  const musicBtn = document.getElementById('music-toggle');
  const musicStatus = document.getElementById('music-status');
  let audioCtx = null;
  let musicTimer = null;
  let isPlaying = false;
  const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46];
  let noteStep = 0;

  function playNote(freq) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.05, audioCtx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.4);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 1.45);
  }

  musicBtn?.addEventListener('click', () => {
    if (!isPlaying) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        showToast('Trình duyệt không hỗ trợ Web Audio.');
        return;
      }
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      isPlaying = true;
      musicBtn.classList.add('is-playing');
      musicBtn.setAttribute('aria-pressed', 'true');
      musicStatus.textContent = 'Đang phát · chạm để tắt';
      playNote(notes[noteStep++ % notes.length]);
      musicTimer = setInterval(() => {
        playNote(notes[noteStep++ % notes.length]);
      }, 750);
    } else {
      isPlaying = false;
      clearInterval(musicTimer);
      musicBtn.classList.remove('is-playing');
      musicBtn.setAttribute('aria-pressed', 'false');
      musicStatus.textContent = 'Đã tạm dừng · chạm để bật';
    }
  });
})();
