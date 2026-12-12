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
      advice: "머리를 움직일 때 순간적인 핑 도는 증상이나 균형 감각 저하가 발생하고 있습니다. 비디오안진검사(VOG)를 통한 신속한 원인 파악 및 이석정복술/맞춤 치료가 필요합니다."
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

  // 4. Disease Details Modal
  const diseaseData = {
    bppv: {
      title: "이석증 (양성돌발성체위현훈, BPPV)",
      badge: "가장 흔한 어지럼증 원인",
      content: `
        <h4>1. 질환 정의 및 발생 원인</h4>
        <p>귓속 내이(속귀)의 전정기관에 정상적으로 위치해야 할 미세한 칼슘 탄산염 덩어리(이석, Otolith)가 노화, 외상, 피로, 스트레스, 골밀도 저하 등으로 인해 떨어져 나와 회전 감각을 담당하는 '세반고리관' 안으로 흘러 들어가 신경을 자극하면서 발생하는 질환입니다.</p>
        
        <h4>2. 대표적인 특징 및 증상</h4>
        <p>• <strong>특정 자세 변화 시 유발</strong>: 아침에 일어날 때, 고개를 돌릴 때, 눕거나 돌아누울 때 천장이 빙글빙글 도는 극심한 회전성 어지럼</p>
        <p>• <strong>짧은 지속 시간</strong>: 머리를 가만히 두면 대개 수초~1분 이내에 서서히 잦아듦</p>
        <p>• <strong>동반 증상</strong>: 심한 구역감(메스꺼움), 구토, 식은땀 등 자율신경계 반응 (단, 이명이나 청력 저하는 동반되지 않음)</p>

        <h4>3. 부천코엔이비인후과의원의 정밀 진단 및 치료법</h4>
        <p>• <strong>디지털 비디오 안진검사(VOG)</strong>: 어지럼 유발 안진(눈동자 떨림) 방향과 각도를 면밀히 분석하여 3개의 반고리관 중 어느 반고리관에 이석이 위치하는지(후반고리관/수평반고리관/상반고리관) 정확하게 진단합니다.</p>
        <p>• <strong>이석정복술(체위교정치료)</strong>: 에플리(Epley), 바비큐(Barbecue) 등의 정밀 수기 요법을 통해 이석을 원래 위치로 안전하게 되돌려놓으며, 2~3회의 치료만으로도 90% 호전을 기대할 수 있습니다.</p>
      `
    },
    vestibular: {
      title: "전정신경염 (Vestibular Neuritis)",
      badge: "극심한 급성 회전성 어지럼",
      content: `
        <h4>1. 질환 정의 및 발생 원인</h4>
        <p>귀 안쪽 평형 감각 정보를 뇌로 전달하는 신경인 '전정신경'에 바이러스 감염(감기나 호흡기 질환 후 호발)이나 혈액순환 장애 등으로 인해 급성 염증이 발생하여 한쪽 전정기관의 기능이 급격히 저하되는 질환입니다.</p>
        
        <h4>2. 대표적인 특징 및 증상</h4>
        <p>• <strong>수일간 지속되는 강한 어지럼</strong>: 자세와 상관없이 가만히 있어도 며칠 동안 주변 세상이 심하게 돕니다.</p>
        <p>• <strong>보행 장애 및 쏠림 현상</strong>: 똑바로 걷지 못하고 병변이 발생한 쪽으로 몸이 심하게 기웁니다.</p>
        <p>• <strong>심한 구토</strong>: 초기 2~3일간은 앉거나 일어서기 힘들 정도로 어지러움과 구토가 동반됩니다. (청력 저하는 거의 없음)</p>

        <h4>3. 부천코엔이비인후과의원의 정밀 진단 및 치료법</h4>
        <p>• <strong>급성기 진정 치료</strong>: 발병 초기 극심한 어지럼증과 오심을 완화하기 위해 전정억제제와 항염증제(스테로이드)를 적절히 처방하여 신경 손상을 최소화합니다.</p>
        <p>• <strong>단계별 맞춤 전정재활치료</strong>: 급성기(2~3일)가 지나면 뇌의 보상 기전(Vestibular Compensation)을 촉진하는 단계별 전정재활운동을 통해 잔여 어지럼증을 빠르고 안전하게 회복시킵니다.</p>
      `
    },
    meniere: {
      title: "메니에르병 (Meniere's Disease)",
      badge: "청력저하·이명 동반 복합 질환",
      content: `
        <h4>1. 질환 정의 및 발생 원인</h4>
        <p>속귀(내이)의 달팽이관과 전정기관 속을 순환하는 '내림프액'의 생성이 과다해지거나 흡수에 장애가 생겨 압력이 비정상적으로 높아지는 '내림프 수종'에 의해 발생합니다. 유전적 요인, 자가면역, 과로, 스트레스, 염분 과다 섭취 등이 주된 유발 인자입니다.</p>
        
        <h4>2. 4대 핵심 증상 (반드시 감별 필요)</h4>
        <p>• <strong>반복적인 회전성 어지럼 발작</strong>: 20분~수 시간 동안 심한 어지럼증이 지속됨</p>
        <p>• <strong>변동성 난청</strong>: 특히 저음역대 청력이 떨어졌다가 회복되기를 반복함</p>
        <p>• <strong>이명(귀울림)</strong>: '웅-' 또는 '삐-' 하는 소리가 어지럼 발작 전후로 심해짐</p>
        <p>• <strong>이충만감(귀 먹먹함)</strong>: 귀에 물이 찬 듯 꽉 막힌 느낌이 듦</p>

        <h4>3. 부천코엔이비인후과의원의 정밀 진단 및 치료법</h4>
        <p>• <strong>방음부스 정밀 순음청력검사 & GSI 39 Auto Tymp 이관기능검사</strong>: 저음역대 감각신경성 난청 여부와 이관 압력 상태를 정밀 추적합니다.</p>
        <p>• <strong>장기적 관리 & 약물 치료</strong>: 이뇨제, 혈관확장제, 전정안정제를 통한 내림프압 강하 및 저염식 식이요법, 스트레스 조절 생활 가이드를 1:1로 지도합니다.</p>
      `
    }
  };

  const diseaseModal = document.getElementById('diseaseModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalCloseFooter = document.getElementById('modalCloseFooter');

  let lastFocus = null;

  function openDiseaseModal(key) {
    const data = diseaseData[key];
    if (!data || !diseaseModal) return;

    modalTitle.innerHTML = `${data.title} <span class="modal-badge">${data.badge}</span>`;
    modalBody.innerHTML = data.content;
    modalBody.scrollTop = 0;
    diseaseModal.dataset.part = key;
    lastFocus = document.activeElement;
    diseaseModal.classList.add('active');
    modalCloseBtn.focus();
    document.body.style.overflow = 'hidden';
  }

  function closeDiseaseModal() {
    if (diseaseModal && diseaseModal.classList.contains('active')) {
      diseaseModal.classList.remove('active');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    }
  }

  document.querySelectorAll('[data-disease]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const diseaseKey = btn.getAttribute('data-disease');
      openDiseaseModal(diseaseKey);
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeDiseaseModal);
  if (modalCloseFooter) modalCloseFooter.addEventListener('click', closeDiseaseModal);
  if (diseaseModal) {
    diseaseModal.addEventListener('click', (e) => {
      if (e.target === diseaseModal) closeDiseaseModal();
    });
    document.addEventListener('keydown', (e) => {
      if (!diseaseModal.classList.contains('active')) return;
      if (e.key === 'Escape') closeDiseaseModal();
      if (e.key === 'Tab') {
        const f = [...diseaseModal.querySelectorAll('button, a[href], [tabindex="0"]')];
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  // 5. 제목: 낱말 단위로 나눠, 기울어 있다가 수평을 찾는 모션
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

  // 6. 화면에 들어올 때 한 번만 재생
  const revealElems = document.querySelectorAll('[data-settle], [data-rise], [data-frame], [data-line]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealElems.forEach(el => observer.observe(el));
  } else {
    revealElems.forEach(el => el.classList.add('in-view'));
  }

  // 7. 질환 글을 읽는 위치에 따라 속귀 그림의 강조 부위 전환
  const diseaseEar = document.getElementById('diseaseEar');
  const diseaseBlocks = [...document.querySelectorAll('.disease[data-part]')];
  const navLinks = [...document.querySelectorAll('.nav-links .nav-link')];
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

  // 8. 안진 파형: 왼쪽의 큰 흔들림이 오른쪽으로 갈수록 잦아들어 수평이 된다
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

  // 9. 스크롤 연동: 파형 그리기 + 사진의 아주 작은 이동
  const photos = [...document.querySelectorAll('[data-frame] img')];
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const vh = window.innerHeight;
    if (live) {
      const r = trace.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.95 - r.top) / (vh * 0.75)));
      live.style.setProperty('--rest', `${reduceMotion ? 0 : ((1 - p) * 100).toFixed(1)}%`);
    }
    if (!reduceMotion) {
      photos.forEach(img => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < -50 || r.top > vh + 50) return;
        const k = (r.top + r.height / 2 - vh / 2) / vh;
        img.style.setProperty('--shift', `${(k * -2.4).toFixed(2)}%`);
      });
    }
  };
  const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  onScroll();
});
