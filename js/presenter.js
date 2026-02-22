(function () {
  'use strict';

  // ============================================
  // 초기화
  // ============================================

  const slides = Array.from(document.querySelectorAll('.slide'));
  const totalSlides = slides.length;
  let currentSlide = 0;
  let navHideTimer = null;

  const counter = document.getElementById('slideCounter');
  const progressFill = document.getElementById('progressFill');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const navControls = document.getElementById('navControls');
  const presentation = document.getElementById('presentation');

  // ============================================
  // 뷰포트 스케일링 (16:9 유지)
  // ============================================

  function scalePresentation() {
    const slideW = 1280;
    const slideH = 720;
    const winW = window.innerWidth;
    const winH = window.innerHeight;
    const scale = Math.min(winW / slideW, winH / slideH);
    presentation.style.transform = `scale(${scale})`;
  }

  window.addEventListener('resize', scalePresentation);
  scalePresentation();

  // ============================================
  // 슬라이드 전환
  // ============================================

  function showSlide(index) {
    if (index < 0 || index >= totalSlides) return;

    slides[currentSlide].classList.remove('active');
    currentSlide = index;
    slides[currentSlide].classList.add('active');

    // UI 업데이트
    if (counter) counter.textContent = `${currentSlide + 1} / ${totalSlides}`;
    if (progressFill) progressFill.style.width = `${((currentSlide + 1) / totalSlides) * 100}%`;
    if (prevBtn) prevBtn.disabled = currentSlide === 0;
    if (nextBtn) nextBtn.disabled = currentSlide === totalSlides - 1;

    // URL 해시 업데이트
    history.replaceState(null, '', `#slide-${currentSlide + 1}`);
  }

  function next() {
    if (currentSlide < totalSlides - 1) showSlide(currentSlide + 1);
  }

  function prev() {
    if (currentSlide > 0) showSlide(currentSlide - 1);
  }

  // ============================================
  // 네비게이션 자동 숨김
  // ============================================

  function showNav() {
    if (!navControls) return;
    navControls.classList.remove('hidden');
    clearTimeout(navHideTimer);
    navHideTimer = setTimeout(() => {
      navControls.classList.add('hidden');
    }, 3000);
  }

  document.addEventListener('mousemove', showNav);
  document.addEventListener('keydown', showNav);

  // ============================================
  // 키보드 내비게이션
  // ============================================

  document.addEventListener('keydown', function (e) {
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
      case ' ':
        e.preventDefault();
        next();
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
      case 'Backspace':
        e.preventDefault();
        prev();
        break;
      case 'Home':
        e.preventDefault();
        showSlide(0);
        break;
      case 'End':
        e.preventDefault();
        showSlide(totalSlides - 1);
        break;
      case 'f':
      case 'F':
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen();
        }
        break;
      case 'Escape':
        if (document.fullscreenElement) {
          document.exitFullscreen();
        }
        break;
    }
  });

  // ============================================
  // 버튼 클릭
  // ============================================

  if (prevBtn) prevBtn.addEventListener('click', prev);
  if (nextBtn) nextBtn.addEventListener('click', next);

  // ============================================
  // 터치 스와이프
  // ============================================

  let touchStartX = 0;
  let touchStartY = 0;

  document.addEventListener('touchstart', function (e) {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchend', function (e) {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
      if (dx < 0) next();
      else prev();
    }
  }, { passive: true });

  // ============================================
  // 초기 슬라이드 (URL 해시 기반)
  // ============================================

  const hash = parseInt(location.hash.replace('#slide-', ''), 10);
  const initSlide = (hash >= 1 && hash <= totalSlides) ? hash - 1 : 0;
  showSlide(initSlide);

  // 키보드 힌트 자동 제거
  setTimeout(function () {
    const hint = document.querySelector('.keyboard-hint');
    if (hint) hint.remove();
  }, 5500);

})();
