/**
 * 속귀(내이) 평형기관 선묘 모션그래픽
 * 세반고리관 · 전정 · 달팽이관 · 전정신경을 가는 단면선으로 그린다.
 *
 * <canvas data-ear="all | bppv | vestibular | meniere">
 *   bppv       : 후반고리관과 떠다니는 이석을 강조
 *   vestibular : 전정신경을 강조
 *   meniere    : 달팽이관·전정의 내림프 수종(부풀어 오름)을 강조
 *
 * 어지럼증 환자가 보는 페이지이므로 회전하지 않고 아주 작은 각도로만 움직이며,
 * '동작 줄이기' 설정에서는 정지 화면으로 그린다.
 */
(() => {
  const TAU = Math.PI * 2;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const INK = [38, 58, 62];
  const GREEN = [84, 146, 46];
  const TEAL = [14, 138, 152];
  const AMBER = [222, 124, 22];

  const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
  const norm = (v) => { const l = Math.hypot(...v); return v.map((n) => n / l); };
  const bump = (a, c, w) => { const d = Math.atan2(Math.sin(a - c), Math.cos(a - c)) / w; return Math.exp(-d * d); };

  /* ---- 형상 ------------------------------------------------------------ */
  // 단면 고리 하나 = { c: 중심, n: 법선1, b: 법선2, r: 반지름 }
  function canal(center, u, v, R, ampulla, count) {
    const rings = [];
    const b = norm([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU;
      const n = add(u.map((k) => k * Math.cos(a)), v, Math.sin(a));
      rings.push({ c: add(center, n, R), n, b, r: 0.058 + 0.075 * bump(a, ampulla, 0.26) });
    }
    return rings;
  }

  const S = Math.SQRT1_2;
  const UP = [0, 1, 0];
  const dPost = [S, 0, -S];
  const dAnt = [S, 0, S];
  const tilt = 0.3;
  const latU = [Math.cos(tilt), Math.sin(tilt), 0];

  const posterior = { center: add([0.02, 0.6, 0], dPost, 0.6), u: dPost, v: UP, R: 0.6 };

  const PARTS = {
    posterior: { color: GREEN, rings: canal(posterior.center, dPost, UP, 0.6, -1.9, 104) },
    anterior: { color: TEAL, rings: canal(add([0.02, 0.66, 0], dAnt, 0.62), dAnt, UP, 0.62, -1.7, 108) },
    lateral: { color: AMBER, rings: canal(add([0.06, 0.16, 0.02], latU, 0.5), latU, [0, 0, 1], 0.5, 2.5, 90) },
    vestibule: { color: INK, rings: [] },
    cochlea: { color: INK, rings: [] },
  };

  for (let i = 1; i < 26; i++) {
    const a = (i / 26) * Math.PI;
    PARTS.vestibule.rings.push({ c: [0.06 - Math.cos(a) * 0.36, -0.03 - Math.cos(a) * -0.07, 0.02], n: [0, 1, 0], b: [0, 0, 1], r: Math.sin(a) * 0.235 });
  }

  const cAxis = norm([-0.35, -0.12, 0.93]);
  const cU = norm([1, 0, 0.376]);
  const cV = norm([cAxis[1] * cU[2] - cAxis[2] * cU[1], cAxis[2] * cU[0] - cAxis[0] * cU[2], cAxis[0] * cU[1] - cAxis[1] * cU[0]]);
  const COCH = 190;
  for (let i = 0; i < COCH; i++) {
    const t = i / (COCH - 1);
    const a = 0.75 - t * TAU * 2.55;
    const R = 0.44 * Math.pow(1 - t, 0.8) + 0.035;
    const n = add(cU.map((k) => k * Math.cos(a)), cV, Math.sin(a));
    PARTS.cochlea.rings.push({ c: add(add([-0.62, -0.5, 0.12], n, R), cAxis, t * 0.3), n, b: cAxis, r: 0.115 * (1 - t) + 0.028 });
  }

  // 전정신경 다발
  const NERVES = Array.from({ length: 17 }, (_, i) => {
    const k = (i / 16) * 2 - 1;
    return {
      p0: [0.02 + k * 0.2, 0.06 + Math.abs(k) * 0.05, -0.12],
      p1: [-0.35 + k * 0.12, 0.42 + k * 0.1, -0.35],
      p2: [-0.75, 0.3 + k * 0.1, -0.5],
      p3: [-1.35, 0.62 + k * 0.085, -0.6],
      phase: i * 1.7,
    };
  });
  const bez = (n, t) => {
    const m = 1 - t, a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, d = t * t * t;
    return [0, 1, 2].map((i) => n.p0[i] * a + n.p1[i] * b + n.p2[i] * c + n.p3[i] * d);
  };

  // 이석
  const OTO = Array.from({ length: 30 }, (_, i) => ({
    off: ((i * 0.618) % 1 - 0.5) * 1.1,
    rad: ((i * 0.37) % 1 - 0.5) * 0.07,
    side: ((i * 0.73) % 1 - 0.5) * 0.07,
    size: 1.3 + ((i * 0.51) % 1) * 1.9,
    phase: i * 0.9,
  }));

  /* ---- 강조 상태 -------------------------------------------------------- */
  // [진하기, 고유색 비율]
  const FOCUS = {
    all: { posterior: [0.8, 1], anterior: [0.8, 1], lateral: [0.85, 1], vestibule: [0.5, 0], cochlea: [0.5, 0], nerve: 0.22, oto: 0.9, swell: 0, hydrops: 0 },
    bppv: { posterior: [1, 1], anterior: [0.26, 0], lateral: [0.26, 0], vestibule: [0.26, 0], cochlea: [0.2, 0], nerve: 0.1, oto: 1, swell: 0, hydrops: 0 },
    vestibular: { posterior: [0.26, 0], anterior: [0.26, 0], lateral: [0.26, 0], vestibule: [0.34, 0], cochlea: [0.2, 0], nerve: 1, oto: 0, swell: 0, hydrops: 0 },
    meniere: { posterior: [0.26, 0], anterior: [0.26, 0], lateral: [0.26, 0], vestibule: [0.8, 1], cochlea: [0.95, 1], nerve: 0.1, oto: 0, swell: 1, hydrops: 1 },
  };
  const flat = (f) => ['posterior', 'anterior', 'lateral', 'vestibule', 'cochlea'].flatMap((k) => f[k]).concat(f.nerve, f.oto, f.swell, f.hydrops);

  const SEG = 22;
  const COS = Array.from({ length: SEG + 1 }, (_, i) => Math.cos((i / SEG) * TAU));
  const SIN = Array.from({ length: SEG + 1 }, (_, i) => Math.sin((i / SEG) * TAU));

  class Ear {
    constructor(canvas) {
      this.canvas = canvas;
      // 가는 선 수백 개는 GPU 경로보다 CPU 래스터가 일정하게 빠르다 (스크롤 끊김 방지)
      this.ctx = canvas.getContext('2d', { willReadFrequently: true });
      this.state = flat(FOCUS[canvas.dataset.ear] || FOCUS.all);
      this.target = this.state.slice();
      this.born = null;
      this.visible = false;
    }

    // 처음 그려지는 중이거나 강조 부위가 바뀌는 중
    busy(now) {
      return this.born === null || now - this.born < 3000 || this.state.some((v, i) => Math.abs(v - this.target[i]) > 0.02);
    }

    focus(name) { if (FOCUS[name]) this.target = flat(FOCUS[name]); }

    resize() {
      const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
        this.canvas.width = Math.round(w * dpr);
        this.canvas.height = Math.round(h * dpr);
      }
      this.w = w; this.h = h; this.dpr = dpr;
    }

    draw(now, still) {
      this.resize();
      if (!this.w || !this.h) return;
      if (this.born === null) this.born = now;
      const t = still ? 0 : now / 1000;
      const age = still ? 99 : (now - this.born) / 1000;
      const s = this.state;
      for (let i = 0; i < s.length; i++) s[i] += (this.target[i] - s[i]) * (still ? 1 : 0.07);

      // 처음엔 기울어 있다가 스스로 수평을 찾는다 (감쇠 진동)
      const settle = Math.exp(-age * 1.1) * Math.cos(age * 2.6) * 0.5;
      const yaw = -0.42 + Math.sin(t * 0.33) * 0.13;
      const pitch = 0.2 + Math.sin(t * 0.27 + 1) * 0.045;
      const roll = settle + Math.sin(t * 0.41) * 0.02;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
      const scale = Math.min(this.w / 2.8, this.h / 2.4);
      const ox = this.w * 0.5 + scale * 0.02, oy = this.h * 0.5 + scale * 0.2;

      const project = (x, y, z) => {
        const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
        const y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
        const f = 1 + z2 * 0.1;
        return [ox + (x1 * cr - y1 * sr) * scale * f, oy - (x1 * sr + y1 * cr) * scale * f, z2];
      };

      const ctx = this.ctx;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.w, this.h);
      ctx.lineWidth = Math.max(0.7, Math.min(1.05, scale / 260));
      const grow = still ? 1 : Math.min(1, age / 2.2);
      const ease = 1 - Math.pow(1 - grow, 3);

      // 전정신경
      if (s[10] > 0.02) {
        const a = s[10];
        // 뇌 쪽으로 갈수록 옅어지게
        const e0 = project(...NERVES[8].p0), e1 = project(...NERVES[8].p3);
        const fade = ctx.createLinearGradient(e0[0], e0[1], e1[0], e1[1]);
        fade.addColorStop(0, `rgba(${TEAL},${0.85 * a})`);
        fade.addColorStop(0.55, `rgba(${TEAL},${0.7 * a})`);
        fade.addColorStop(1, `rgba(${TEAL},0)`);
        NERVES.forEach((n) => {
          ctx.beginPath();
          for (let i = 0; i <= 30 * ease; i++) {
            const k = i / 30, p = bez(n, k);
            const wob = Math.sin(k * 9 + n.phase + t * 0.8) * 0.014 * k;
            const q = project(p[0], p[1] + wob, p[2]);
            i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
          }
          ctx.strokeStyle = fade;
          ctx.stroke();
          if (a > 0.4) {
            // 뇌로 향하는 신호
            const k = still ? (n.phase % 1) : (t * 0.16 + n.phase * 0.37) % 1;
            const p = bez(n, k), q = project(p[0], p[1], p[2]);
            ctx.beginPath();
            ctx.arc(q[0], q[1], 2.3, 0, TAU);
            ctx.fillStyle = `rgba(${TEAL},${Math.sin(k * Math.PI) * (a - 0.4) * 1.6})`;
            ctx.fill();
          }
        });
      }

      // 관 구조
      Object.entries(PARTS).forEach(([name, part], pi) => {
        const alpha = s[pi * 2], tint = s[pi * 2 + 1];
        const own = part.color === INK ? AMBER : part.color;
        const col = INK.map((v, i) => Math.round(v + (own[i] - v) * tint));
        const swells = name === 'cochlea' || name === 'vestibule';
        const swell = swells ? 1 + s[12] * (0.2 + 0.14 * Math.sin(t * 0.9)) : 1;
        const last = part.rings.length * ease;
        for (let i = 0; i < last; i++) {
          const g = part.rings[i], r = g.r * swell;
          const depth = project(g.c[0], g.c[1], g.c[2])[2];
          ctx.beginPath();
          for (let j = 0; j <= SEG; j++) {
            const a = COS[j] * r, b = SIN[j] * r;
            const q = project(g.c[0] + g.n[0] * a + g.b[0] * b, g.c[1] + g.n[1] * a + g.b[1] * b, g.c[2] + g.n[2] * a + g.b[2] * b);
            j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
          }
          ctx.strokeStyle = `rgba(${col},${alpha * Math.max(0.2, Math.min(0.85, 0.5 + depth * 0.42))})`;
          ctx.stroke();
        }
      });

      // 이석: 관 아래쪽에 모여 천천히 흔들린다
      if (s[11] > 0.02) {
        const sway = still ? 0 : Math.sin(t * 0.5) * 0.35;
        OTO.forEach((o) => {
          const a = -Math.PI / 2 + 0.45 + o.off + sway + (still ? 0 : Math.sin(t * 0.7 + o.phase) * 0.06);
          const n = add(posterior.u.map((k) => k * Math.cos(a)), posterior.v, Math.sin(a));
          const p = add(posterior.center, n, posterior.R + o.rad);
          const q = project(p[0] + S * o.side, p[1], p[2] + S * o.side);
          ctx.beginPath();
          ctx.arc(q[0], q[1], o.size * Math.max(0.7, scale / 230), 0, TAU);
          ctx.fillStyle = `rgba(48,96,20,${s[11] * ease})`;
          ctx.fill();
        });
      }
    }
  }

  const ears = [...document.querySelectorAll('canvas[data-ear]')].map((c) => new Ear(c));
  let raf = 0, lastT = 0, clock = 0, scrolledAt = -1e9;
  window.addEventListener('scroll', () => { scrolledAt = performance.now(); }, { passive: true });

  function loop(now) {
    raf = 0;
    const live = ears.filter((e) => e.visible && e.canvas.offsetParent !== null);
    if (reduce.matches) { live.forEach((e) => e.draw(now, true)); return; }
    if (now - lastT > 30) { // 약 30fps
      // 스크롤 중에는 잔잔한 흔들림을 잠시 쉬어 스크롤에 자원을 양보하고, 멈춘 자세에서 그대로 이어간다
      const scrolling = now - scrolledAt < 140;
      const due = live.filter((e) => !scrolling || e.busy(clock));
      if (due.length) clock += Math.min(now - lastT, 50);
      lastT = now;
      due.forEach((e) => e.draw(clock, false));
    }
    if (live.length) raf = requestAnimationFrame(loop);
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { ears.find((e) => e.canvas === en.target).visible = en.isIntersecting; });
    wake();
  }, { rootMargin: '10% 0px' });
  ears.forEach((e) => io.observe(e.canvas));
  window.addEventListener('resize', wake);
  reduce.addEventListener('change', wake);

  window.setEarFocus = (canvas, name) => {
    const e = ears.find((x) => x.canvas === canvas);
    if (e) { e.focus(name); wake(); }
  };
})();
