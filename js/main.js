/**
 * 부천코엔이비인후과의원 어지럼증 클리닉 - Interactive JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Header scroll effect & Top button
  const header = document.querySelector('.header');
  const topBtn = document.getElementById('topBtn');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const onHeaderScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 30);
    if (topBtn) topBtn.classList.toggle('visible', window.scrollY > window.innerHeight * 0.8);
  };
  window.addEventListener('scroll', onHeaderScroll, { passive: true });
  onHeaderScroll();

  if (topBtn) {
    topBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  // 2. Mobile Navigation Toggle
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (mobileToggle && mobileDrawer) {
    const setDrawer = (open) => {
      mobileToggle.classList.toggle('active', open);
      mobileToggle.setAttribute('aria-expanded', String(open));
      mobileDrawer.classList.toggle('open', open);
    };

    mobileToggle.addEventListener('click', () => {
      setDrawer(!mobileDrawer.classList.contains('open'));
    });

    // Close mobile drawer when clicking links
    mobileDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => setDrawer(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setDrawer(false);
    });
  }

  // 3. Interactive Self-Diagnosis Checklist
  const checkItems = document.querySelectorAll('.check-item');
  const resultCountBadge = document.getElementById('resultCount');
  const resultStatus = document.getElementById('resultStatus');
  const resultAdvice = document.getElementById('resultAdvice');

  const adviceMap = {
    none: {
      status: "자가진단 항목을 선택해보세요",
      advice: "평소 경험하셨던 어지럼증 및 동반 증상을 체크하시면 현재 상태에 적합한 전문의 권고사항을 안내해 드립니다."
    },
    low: {
      status: "초기 전정기관 이상 또는 일시적 피로 가능성",
      advice: "어지럼 증상이 간헐적이더라도 1주일 이상 지속되거나 특정 머리 위치에서 반복된다면 조기 이비인후과 진찰을 권장합니다."
    },
    mid: {
      status: "이석증 또는 전정신경염 의심 단계 (정밀검사 권장)",
      advice: "머리를 움직일 때 순간적인 핑 도는 증상이나 균형 감각 저하가 발생하고 있습니다. 비디오안진검사(VNG)를 통한 신속한 원인 파악 및 이석정복술/맞춤 치료가 필요합니다."
    },
    high: {
      status: "복합 전정질환 또는 메니에르병 고위험 단계 (신속 진료 요망)",
      advice: "반복되는 회전성 어지럼과 함께 이명, 난청, 귀 먹먹함(이충만감)이 동반되는 심각한 신호일 수 있습니다. 청력 손실을 방지하고 만성화를 막기 위해 즉시 정밀 이비인후과 진료를 권장합니다."
    }
  };

  const resultBox = document.getElementById('resultBox');
  const setLevel = (level) => { if (resultBox) resultBox.dataset.level = level; };

  function updateChecklistResult() {
    const checkedCount = document.querySelectorAll('.check-item.active').length;
    if (resultCountBadge) {
      resultCountBadge.textContent = checkedCount;
    }
    // 선택한 항목 수만큼 수평계가 기운다
    if (resultBox) resultBox.style.setProperty('--tilt', `${checkedCount * -3.5}deg`);

    if (checkedCount === 0) {
      resultStatus.textContent = adviceMap.none.status;
      resultAdvice.textContent = adviceMap.none.advice;
      setLevel('none');
    } else if (checkedCount <= 2) {
      resultStatus.textContent = adviceMap.low.status;
      resultAdvice.textContent = adviceMap.low.advice;
      setLevel('low');
    } else if (checkedCount <= 4) {
      resultStatus.textContent = adviceMap.mid.status;
      resultAdvice.textContent = adviceMap.mid.advice;
      setLevel('mid');
    } else {
      resultStatus.textContent = adviceMap.high.status;
      resultAdvice.textContent = adviceMap.high.advice;
      setLevel('high');
    }
  }

  checkItems.forEach(item => {
    const toggle = () => {
      const on = item.classList.toggle('active');
      item.setAttribute('aria-checked', String(on));
      updateChecklistResult();
    };
    item.addEventListener('click', toggle);
    item.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        toggle();
      }
    });
  });

  // 4. 제목: 낱말 단위로 나눠, 기울어 있다가 수평을 찾는 모션
  document.querySelectorAll('[data-settle]').forEach(el => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach(child => {
        if (child.nodeType === Node.ELEMENT_NODE) { walk(child); return; }
        if (child.nodeType !== Node.TEXT_NODE || !child.textContent.trim()) return;
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (!part.trim()) { frag.append(' '); return; }
          const w = document.createElement('span');
          w.className = 'w';
          w.style.setProperty('--i', i++);
          w.textContent = part;
          frag.append(w);
        });
        child.replaceWith(frag);
      });
    };
    walk(el);
  });

  // 5. 화면에 들어올 때 한 번만 재생
  const revealElems = document.querySelectorAll('[data-settle], [data-rise], [data-line]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });
    revealElems.forEach(el => observer.observe(el));
  } else {
    revealElems.forEach(el => el.classList.add('in-view'));
  }

  // 6. 질환 글을 읽는 위치에 따라 속귀 그림의 강조 부위 전환
  const diseaseEar = document.getElementById('diseaseEar');
  const diseaseBlocks = [...document.querySelectorAll('.disease[data-part]')];
  const navLinks = [...document.querySelectorAll('.nav-links .nav-link[href^="#"]')];
  if ('IntersectionObserver' in window) {
    const focusObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && window.setEarFocus) window.setEarFocus(diseaseEar, entry.target.dataset.part);
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    diseaseBlocks.forEach(b => focusObserver.observe(b));

    // 현재 보고 있는 메뉴 표시
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const link = navLinks.find(l => l.getAttribute('href') === `#${entry.target.id}`);
        if (link) link.classList.toggle('active', entry.isIntersecting);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(l => navObserver.observe(document.querySelector(l.getAttribute('href'))));
  }

  // 7. 안진 파형: 왼쪽의 큰 흔들림이 오른쪽으로 갈수록 잦아들어 수평이 된다
  const trace = document.getElementById('trace');
  const live = trace && trace.querySelector('.trace-live');
  if (trace) {
    let d = 'M0 100';
    const beats = 34;
    for (let b = 0; b < beats; b++) {
      const x0 = (b / beats) * 1440;
      const step = 1440 / beats;
      const amp = 84 * Math.pow(1 - b / beats, 1.5) * (0.82 + 0.18 * Math.sin(b * 2.3));
      // 느린 성분(서서히 상승) → 빠른 성분(급격한 복귀)
      d += ` L${(x0 + step * 0.1).toFixed(1)} ${(100 + amp).toFixed(1)}`;
      d += ` Q${(x0 + step * 0.5).toFixed(1)} ${(100 - amp * 0.1).toFixed(1)} ${(x0 + step * 0.92).toFixed(1)} ${(100 - amp).toFixed(1)}`;
    }
    d += ' L1440 100 L1600 100';
    trace.querySelectorAll('path').forEach(p => p.setAttribute('d', d));
  }

  // 8. 스크롤 연동: 파형 그리기 (사진의 스크롤 연동은 CSS view-timeline이 맡는다)
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const vh = window.innerHeight;
    if (live) {
      const r = trace.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.95 - r.top) / (vh * 0.75)));
      live.style.setProperty('--rest', `${reduceMotion ? 0 : ((1 - p) * 100).toFixed(1)}%`);
    }
  };
  const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  onScroll();
});
