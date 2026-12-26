/* ==========================================================================
   Theme Management (Instant, Zero-Flicker Switch)
   ========================================================================== */
const root = document.documentElement;
const THEME_KEY = 'skm-portfolio-theme';
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const savedTheme = localStorage.getItem(THEME_KEY);
if (savedTheme === 'light' || savedTheme === 'dark') {
  root.setAttribute('data-theme', savedTheme);
} else if (window.matchMedia('(prefers-color-scheme: light)').matches) {
  root.setAttribute('data-theme', 'light');
}

const toggleTheme = () => {
  root.classList.add('no-theme-tr');
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  localStorage.setItem(THEME_KEY, next);
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('no-theme-tr')));
  showToast(`Switched to ${next} mode`);
};
document.getElementById('theme-toggle')?.addEventListener('click', toggleTheme);

/* ==========================================================================
   Toast Helper
   ========================================================================== */
const toastEl = document.getElementById('toast');
let toastTimer;
const showToast = (msg) => {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2500);
};

/* ==========================================================================
   Calm Unified Continuous Dot Stream Engine (Solid 2px Rails, Opaque Boxes)
   ========================================================================== */
const STREAM_OK = ['#10b981', '#60a5fa'];
const STREAM_WARN = ['#f87171', '#fbbf24'];

const streamDots = (pathD, dur, colors = STREAM_OK, r = 2.9, offsetPhase = 0) => {
  const n = colors.length;
  return colors
    .map((c, i) => {
      const negBegin = -(((i / n) + offsetPhase) * dur).toFixed(2);
      return `<circle r="${r}" fill="${c}" opacity="0.88"><animateMotion dur="${dur}s" begin="${negBegin}s" repeatCount="indefinite" path="${pathD}" /></circle>`;
    })
    .join('');
};

/* ==========================================================================
   Exploration Progress Tracker (14: 2 projects + 6 systems + 3 labs + 3 traces)
   ========================================================================== */
const explored = new Set();
const TOTAL_EXPLORE = 14;
const explorePill = document.getElementById('explore-pill');
const exploreBar = document.getElementById('explore-pill-bar');
const exploreText = document.getElementById('explore-pill-text');
let celebratedAll = false;

const markExplored = (key) => {
  if (!key || explored.has(key)) return;
  explored.add(key);
  const count = explored.size;
  explorePill?.classList.add('is-visible');
  if (exploreBar) exploreBar.style.width = `${Math.min((count / TOTAL_EXPLORE) * 100, 100)}%`;
  if (count >= TOTAL_EXPLORE) {
    if (exploreText) exploreText.textContent = 'Explored 14 / 14 — Say hi!';
    explorePill?.classList.add('is-complete');
    if (!celebratedAll) {
      celebratedAll = true;
      showToast('Explored everything — let’s connect!');
    }
  } else if (exploreText) {
    exploreText.textContent = `Explored ${count} / ${TOTAL_EXPLORE} interactions`;
  }
};

explorePill?.addEventListener('click', () => {
  if (explored.size >= TOTAL_EXPLORE) { jumpTo('#contact'); return; }
  const allKeys = [
    'bp:codelens', 'bp:ragstudio',
    'trace:sso', 'trace:dspm', 'trace:billing',
    'bp:dspm', 'bp:auth', 'bp:reseller', 'bp:migration', 'bp:billing', 'bp:async',
    'lab:nplus1', 'lab:locking', 'lab:async',
  ];
  const next = allKeys.find((k) => !explored.has(k));
  if (next) runKpiAction(next);
});

/* ==========================================================================
   Reusable Sliding Indicator Helper
   ========================================================================== */
const moveIndicator = (container, activeEl, indicatorEl) => {
  if (!container || !activeEl || !indicatorEl) return;
  const cRect = container.getBoundingClientRect();
  const aRect = activeEl.getBoundingClientRect();
  if (!aRect.width) return;
  indicatorEl.style.width = `${aRect.width}px`;
  indicatorEl.style.transform = `translateX(${aRect.left - cRect.left}px)`;
  indicatorEl.style.opacity = '1';
};

/* ==========================================================================
   Scroll Progress, Mobile Nav, Scroll Spy & Sliding Nav Glider
   ========================================================================== */
const progressBar = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
  if (!progressBar) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = `${max > 0 ? Math.min((window.scrollY / max) * 100, 100) : 0}%`;
}, { passive: true });

const menuToggle = document.getElementById('menu-toggle');
const primaryNav = document.getElementById('primary-nav');
const navGlider = document.getElementById('nav-glider');
const closeMenu = () => {
  primaryNav?.classList.remove('is-open');
  menuToggle?.setAttribute('aria-expanded', 'false');
};
menuToggle?.addEventListener('click', () => {
  const open = primaryNav.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
primaryNav?.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));

const navLinks = Array.from(document.querySelectorAll('.nav__link'));
const syncNavGlider = () => {
  const active = primaryNav?.querySelector('.nav__link.is-active');
  if (active && window.innerWidth > 760) moveIndicator(primaryNav, active, navGlider);
  else if (navGlider) navGlider.style.opacity = '0';
};

const spyTargets = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window && spyTargets.length) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute('id');
      navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`));
      syncNavGlider();
    });
  }, { rootMargin: '-32% 0px -56% 0px', threshold: 0 });
  spyTargets.forEach((el) => spy.observe(el));
}
navLinks.forEach((a) => a.addEventListener('mouseenter', () => {
  if (window.innerWidth > 760) moveIndicator(primaryNav, a, navGlider);
}));
primaryNav?.addEventListener('mouseleave', syncNavGlider);

/* ==========================================================================
   Spotlight Hover Tracking
   ========================================================================== */
document.querySelectorAll('.spotlight-card').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
});

/* ==========================================================================
   Interactive System Topology + End-to-End Request Tracer
   ========================================================================== */
const TOPO_DATA = {
  clients: {
    badge: 'Edge Traffic',
    title: '1M+ Users · 500+ Clients',
    desc: 'Enpass users (1M+), 5,000+ enterprise admins, 500+ B2B clients, and 10–20 corporate resellers.',
    metric: '1M+ users',
  },
  auth: {
    badge: 'Identity Layer',
    title: 'SSO, JWT & Passkey (WebAuthn)',
    desc: 'Implemented SSO (Okta, Azure AD, Google Workspace) & JWT for 5,000+ enterprise admins; Passkey (WebAuthn) login in Enpass Console.',
    metric: '5,000+ admins',
  },
  core: {
    badge: 'Core API',
    title: 'Django + DRF Platform (20+ Apps)',
    desc: 'Led zero-downtime Django 2.2 → 4.2 migration across 20+ apps and third-party libraries. Owned the $50K+ Reseller Console, auth, billing, and integrations.',
    metric: '0 downtime',
  },
  pg: {
    badge: 'Storage & Tuning',
    title: 'PostgreSQL Query Optimization',
    desc: 'Fixed N+1 queries and tuned APIs via bulk ops, PostgreSQL aggregations & composite indexes (EXPLAIN ANALYZE) — 4–10× fewer queries.',
    metric: '4–10× fewer queries',
  },
  celery: {
    badge: 'Async Queue',
    title: 'Celery, Redis & AWS SQS Workers',
    desc: 'Built Celery async workflows (periodic, retries), campaign commands, DB locking & atomic transactions for 1M+ users under concurrent load.',
    metric: '1M+ users',
  },
  dspm: {
    badge: 'Security Engine',
    title: 'Leegality DSPM Exposure Scorer',
    desc: 'Analyzes role and user permissions at schema, table, and column levels with async workers computing exposure and encryption gap scores in parallel.',
    metric: 'Parallel 3-tier',
  },
  crm: {
    badge: 'Billing & CRM',
    title: 'Paddle & CRM Syncs',
    desc: 'Integrated Paddle B2B billing and CRM syncs (Pipedrive, HubSpot, ChartMogul) across 500+ clients & 10,000+ financial records.',
    metric: '10,000+ records',
  },
};

const TRACES = {
  sso: {
    label: 'SSO & Passkey Flow',
    color: '#10b981',
    nodes: ['clients', 'auth', 'core', 'pg'],
    edges: ['e-clients-auth', 'e-auth-core', 'e-core-pg'],
    steps: ['Enterprise Admin', 'Okta / Azure / Google SSO', 'Passkey / JWT Verify', 'PostgreSQL Session', 'Authenticated'],
  },
  dspm: {
    label: 'DSPM Posture Scan',
    color: '#60a5fa',
    nodes: ['celery', 'pg', 'dspm'],
    edges: ['e-celery-pg', 'e-pg-dspm'],
    steps: ['Async Worker Trigger', 'Schema / Table / Column Grants', 'Parallel Exposure Scoring', 'Unified Posture Score'],
  },
  billing: {
    label: 'Paddle → CRM Sync',
    color: '#fbbf24',
    nodes: ['clients', 'core', 'celery', 'crm'],
    edges: ['e-clients-core', 'e-core-celery', 'e-celery-crm'],
    steps: ['Paddle Billing Event', 'Django API', 'Celery Async Queue', 'Pipedrive / HubSpot / ChartMogul'],
  },
};

const topoNodes = document.querySelectorAll('.topo-node');
const topoEdges = document.querySelectorAll('.topo-edge');
const traceLayer = document.getElementById('topo-trace-layer');
const traceStrip = document.getElementById('trace-strip');
const traceLabel = document.getElementById('trace-label');
const traceStepsEl = document.getElementById('trace-steps');
let traceTimers = [];

const clearTrace = () => {
  traceTimers.forEach(clearTimeout);
  traceTimers = [];
  topoNodes.forEach((n) => n.classList.remove('is-traced'));
  topoEdges.forEach((e) => e.classList.remove('is-traced'));
  if (traceLayer) traceLayer.innerHTML = '';
  document.querySelectorAll('.trace-btn').forEach((b) => b.classList.remove('is-running'));
};

const selectTopoNode = (id) => {
  const info = TOPO_DATA[id];
  if (!info) return;
  topoNodes.forEach((n) => n.classList.toggle('is-active', n.dataset.node === id));
  topoEdges.forEach((e) => e.classList.toggle('is-highlighted', e.dataset.from === id || e.dataset.to === id));
  document.getElementById('topo-badge').textContent = info.badge;
  document.getElementById('topo-title').textContent = info.title;
  document.getElementById('topo-desc').textContent = info.desc;
  document.getElementById('topo-metric').textContent = info.metric;
};
selectTopoNode('core');

topoNodes.forEach((n) => {
  const go = () => { clearTrace(); selectTopoNode(n.dataset.node); };
  n.addEventListener('click', go);
  n.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
  });
});

const runTrace = (key) => {
  const tr = TRACES[key];
  if (!tr || !traceStrip || !traceStepsEl) return;
  clearTrace();
  markExplored(`trace:${key}`);

  document.querySelector(`.trace-btn[data-trace="${key}"]`)?.classList.add('is-running');
  traceStrip.hidden = false;
  traceLabel.textContent = tr.label;
  traceStepsEl.innerHTML = tr.steps
    .map((s, i) => `<span class="trace-step" data-step="${i}">${i + 1}. ${s}</span>${i < tr.steps.length - 1 ? '<span class="trace-arrow" aria-hidden="true">→</span>' : ''}`)
    .join('');

  const stepEls = traceStepsEl.querySelectorAll('.trace-step');
  const stepDelay = prefersReduced ? 0 : 720;

  tr.nodes.forEach((nodeId, idx) => {
    traceTimers.push(setTimeout(() => {
      document.querySelector(`.topo-node[data-node="${nodeId}"]`)?.classList.add('is-traced');
      selectTopoNode(nodeId);

      if (tr.edges[idx]) {
        document.getElementById(tr.edges[idx])?.classList.add('is-traced');
        if (traceLayer && !prefersReduced) {
          const ns = 'http://www.w3.org/2000/svg';
          const c = document.createElementNS(ns, 'circle');
          c.setAttribute('r', '5');
          c.setAttribute('fill', tr.color);
          const am = document.createElementNS(ns, 'animateMotion');
          am.setAttribute('dur', '0.72s');
          am.setAttribute('fill', 'freeze');
          const mp = document.createElementNS(ns, 'mpath');
          mp.setAttributeNS('http://www.w3.org/1999/xlink', 'href', `#${tr.edges[idx]}`);
          mp.setAttribute('href', `#${tr.edges[idx]}`);
          am.appendChild(mp);
          c.appendChild(am);
          traceLayer.appendChild(c);
        }
      }

      stepEls.forEach((el, si) => {
        el.classList.toggle('is-done', si < idx);
        el.classList.toggle('is-current', si === idx);
      });
    }, idx * stepDelay));
  });

  traceTimers.push(setTimeout(() => {
    stepEls.forEach((el, si) => {
      el.classList.add('is-done');
      el.classList.toggle('is-current', si === stepEls.length - 1);
    });
    document.querySelector(`.trace-btn[data-trace="${key}"]`)?.classList.remove('is-running');
  }, tr.nodes.length * stepDelay + 120));
};

document.querySelectorAll('.trace-btn').forEach((btn) => {
  btn.addEventListener('click', () => runTrace(btn.dataset.trace));
});

/* ==========================================================================
   Unified Calm Mini-Flow Diagrams (Projects + 6 Production Systems)
   ========================================================================== */
const MINI_FLOWS = {
  codelens: {
    type: 'linear4',
    steps: [['tree-sitter', 'AST + graph'], ['BM25 + Vec', 'Hybrid RRF'], ['Q&A / Diff', '1–2 hop PR'], ['~83% Cut', '725 vs 4,334']],
  },
  ragstudio: {
    type: 'converge',
    sources: ['Docs (BM25+RRF)', 'SQLite SELECT', 'Web Fallback'],
    mid: ['8-Node LangGraph', '2-Tier Flash'],
    end: ['SSE Stream', '20.6s → 1.4s'],
  },
  dspm: {
    type: 'linear4',
    steps: [['Column', 'Permissions'], ['Table', 'Encryption gap'], ['Schema', 'Parallel jobs'], ['Posture', 'Per DB score']],
  },
  auth: {
    type: 'converge',
    sources: ['Okta', 'Azure AD', 'Google Workspace'],
    mid: ['SSO & Passkey', 'WebAuthn'],
    end: ['JWT Sessions', '5,000+ admins'],
  },
  reseller: {
    type: 'linear4',
    steps: [['Resellers', '10–20 partners'], ['Console', 'End-to-end'], ['Licenses', 'Corporate'], ['$50K+', 'Sub revenue']],
  },
  migration: {
    type: 'linear4',
    steps: [['Django 2.2', '20+ apps'], ['EXPLAIN', 'Bulk & indexes'], ['Refactor', '3rd-party libs'], ['Django 4.2', '0 downtime']],
  },
  billing: {
    type: 'linear4',
    steps: [['Paddle', 'B2B billing'], ['Sync Engine', '500+ clients'], ['CRM', 'Pipedrive/HubSpot'], ['ChartMogul', '10K+ records']],
  },
  async: {
    type: 'linear4',
    steps: [['Commands', 'Campaigns'], ['Celery', 'Periodic/retry'], ['DB Locking', 'Atomic tx'], ['1M+ Users', 'Concurrent']],
  },
};

const buildMiniFlowSvg = (spec) => {
  if (spec.type === 'converge') {
    const p1 = 'M 69 21 H 132 C 172 21, 172 54, 206 54 H 463';
    const p2 = 'M 69 54 H 463';
    const p3 = 'M 69 87 H 132 C 172 87, 172 54, 206 54 H 463';
    return `<svg viewBox="0 0 540 108" class="mini-svg">
      <path d="M132 21 C172 21, 172 54, 206 54 H392" class="md-line" />
      <path d="M132 54 H392" class="md-line" />
      <path d="M132 87 C172 87, 172 54, 206 54" class="md-line" />
      <path d="M350 54 H392" class="md-line md-line--accent" />
      <g>
        ${streamDots(p1, 6.2, ['#10b981'], 2.8, 0)}
        ${streamDots(p2, 5.8, ['#60a5fa'], 2.8, 0.35)}
        ${streamDots(p3, 6.4, ['#10b981'], 2.8, 0.68)}
      </g>
      <rect x="6" y="8" width="126" height="26" rx="6" class="md-box" />
      <text x="69" y="25" class="md-t2" text-anchor="middle">${spec.sources[0]}</text>
      <rect x="6" y="41" width="126" height="26" rx="6" class="md-box" />
      <text x="69" y="58" class="md-t2" text-anchor="middle">${spec.sources[1]}</text>
      <rect x="6" y="74" width="126" height="26" rx="6" class="md-box" />
      <text x="69" y="91" class="md-t2" text-anchor="middle">${spec.sources[2]}</text>
      <rect x="206" y="24" width="144" height="60" rx="10" class="md-box md-box--accent" />
      <text x="278" y="49" class="md-t1 md-t1--accent" text-anchor="middle">${spec.mid[0]}</text>
      <text x="278" y="66" class="md-t2" text-anchor="middle">${spec.mid[1]}</text>
      <rect x="392" y="24" width="142" height="60" rx="10" class="md-box" />
      <text x="463" y="49" class="md-t1" text-anchor="middle">${spec.end[0]}</text>
      <text x="463" y="66" class="md-t2" text-anchor="middle">${spec.end[1]}</text>
    </svg>`;
  }

  const xs = [6, 146, 286, 424];
  const ws = [108, 108, 108, 110];
  const route = 'M 60 54 H 479';
  const rails = [0, 1, 2]
    .map((i) => `<path d="M ${xs[i] + ws[i]} 54 H ${xs[i + 1]}" class="md-line ${i === 2 ? 'md-line--accent' : ''}" />`)
    .join('');
  const nodes = spec.steps
    .map((s, i) => {
      const last = i === 3;
      return `<rect x="${xs[i]}" y="${last ? 22 : 28}" width="${ws[i]}" height="${last ? 64 : 52}" rx="10" class="md-box ${last ? 'md-box--accent' : ''}" />
        <text x="${xs[i] + ws[i] / 2}" y="${last ? 49 : 50}" class="md-t1 ${last ? 'md-t1--accent' : ''}" text-anchor="middle">${s[0]}</text>
        <text x="${xs[i] + ws[i] / 2}" y="${last ? 67 : 66}" class="md-t2" text-anchor="middle">${s[1]}</text>`;
    })
    .join('');

  return `<svg viewBox="0 0 540 108" class="mini-svg">
    ${rails}
    <g>${streamDots(route, 6.0, STREAM_OK, 2.9)}</g>
    ${nodes}
  </svg>`;
};

document.querySelectorAll('[data-mini-flow]').forEach((el) => {
  const key = el.dataset.miniFlow;
  if (MINI_FLOWS[key]) el.innerHTML = buildMiniFlowSvg(MINI_FLOWS[key]);
});

/* ==========================================================================
   3-Scenario Interactive Performance Lab (Calm Solid-Rail Diagrams)
   ========================================================================== */
const buildFlowSvg = (scenario, mode) => {
  const isAfter = mode === 'after';

  if (scenario === 'nplus1') {
    if (!isAfter) {
      return `<svg viewBox="0 0 860 112" class="flow-lane__svg" role="img" aria-label="Illustrative N+1 query loop">
        <path d="M 129 48 H 731" class="fl-wire fl-wire--warn" />
        <path d="M 731 66 H 129" class="fl-wire fl-wire--warn" />
        <g>
          ${streamDots('M 129 48 H 731', 4.6, ['#f87171', '#fbbf24', '#f87171'], 3.2)}
          ${streamDots('M 731 66 H 129', 4.6, ['#fbbf24', '#f87171', '#fbbf24'], 3.2, 0.2)}
        </g>
        <rect x="28" y="24" width="202" height="64" rx="12" class="fl-box" />
        <text x="129" y="51" class="fl-title" text-anchor="middle">Django API View</text>
        <text x="129" y="69" class="fl-sub" text-anchor="middle">for org in orgs: (loop)</text>
        <rect x="630" y="24" width="202" height="64" rx="12" class="fl-box fl-box--warn" />
        <text x="731" y="51" class="fl-title" text-anchor="middle">PostgreSQL</text>
        <text x="731" y="69" class="fl-sub" text-anchor="middle">1 + 2N repeated round-trips</text>
        <text x="430" y="34" class="fl-badge-txt" fill="#f87171" text-anchor="middle">Repeated sequential queries per row → high latency</text>
      </svg>`;
    }
    return `<svg viewBox="0 0 860 112" class="flow-lane__svg" role="img" aria-label="Single aggregated query using composite indexes">
      <path d="M 129 48 H 731" class="fl-wire fl-wire--ok" />
      <path d="M 731 66 H 129" class="fl-wire fl-wire--ok" />
      <g>
        ${streamDots('M 129 48 H 731', 5.6, ['#10b981'], 3.4)}
        ${streamDots('M 731 66 H 129', 5.6, ['#60a5fa'], 3.4, 0.5)}
      </g>
      <rect x="28" y="24" width="202" height="64" rx="12" class="fl-box" />
      <text x="129" y="51" class="fl-title" text-anchor="middle">Django API View</text>
      <text x="129" y="69" class="fl-sub" text-anchor="middle">annotate() + bulk ops</text>
      <rect x="630" y="24" width="202" height="64" rx="12" class="fl-box fl-box--accent" />
      <text x="731" y="51" class="fl-title" text-anchor="middle">PostgreSQL (Indexed)</text>
      <text x="731" y="69" class="fl-sub" text-anchor="middle">Composite index · Aggregation</text>
      <text x="430" y="34" class="fl-badge-txt" fill="#10b981" text-anchor="middle">EXPLAIN ANALYZE verified · 4–10× fewer queries</text>
    </svg>`;
  }

  if (scenario === 'locking') {
    if (!isAfter) {
      return `<svg viewBox="0 0 860 112" class="flow-lane__svg" role="img" aria-label="Illustrative concurrent read-modify-write race condition">
        <path d="M 115 33 H 206 L 498 56 H 754" class="fl-wire fl-wire--warn" />
        <path d="M 115 79 H 206 L 498 56 H 754" class="fl-wire fl-wire--warn" />
        <g>
          ${streamDots('M 115 33 H 206 L 498 56 H 754', 5.0, ['#f87171'], 3.3)}
          ${streamDots('M 115 79 H 206 L 498 56 H 754', 5.0, ['#fbbf24'], 3.3, 0.08)}
        </g>
        <rect x="24" y="16" width="182" height="34" rx="8" class="fl-box" />
        <text x="115" y="37" class="fl-title" text-anchor="middle">Request A (reads 1)</text>
        <rect x="24" y="62" width="182" height="34" rx="8" class="fl-box" />
        <text x="115" y="83" class="fl-title" text-anchor="middle">Request B (reads 1)</text>
        <rect x="400" y="24" width="196" height="64" rx="12" class="fl-box fl-box--warn" />
        <text x="498" y="51" class="fl-title" text-anchor="middle">Shared DB Row</text>
        <text x="498" y="69" class="fl-sub" text-anchor="middle">No DB lock · race condition</text>
        <rect x="672" y="24" width="164" height="64" rx="12" class="fl-box fl-box--warn" />
        <text x="754" y="51" class="fl-title" text-anchor="middle">Overwritten State</text>
        <text x="754" y="69" class="fl-sub" text-anchor="middle">Inconsistent under load</text>
      </svg>`;
    }
    return `<svg viewBox="0 0 860 112" class="flow-lane__svg" role="img" aria-label="Atomic transaction with DB locking">
      <path d="M 115 33 H 206 L 498 56 H 754" class="fl-wire fl-wire--ok" />
      <path d="M 115 79 H 206 L 498 56 H 754" class="fl-wire" />
      <g>
        ${streamDots('M 115 33 H 206 L 498 56 H 754', 5.8, ['#10b981'], 3.3)}
        ${streamDots('M 115 79 H 206 L 498 56 H 754', 5.8, ['#60a5fa'], 3.2, 0.5)}
      </g>
      <rect x="24" y="16" width="182" height="34" rx="8" class="fl-box" />
      <text x="115" y="37" class="fl-title" text-anchor="middle">Request A (1st lock)</text>
      <rect x="24" y="62" width="182" height="34" rx="8" class="fl-box" />
      <text x="115" y="83" class="fl-title" text-anchor="middle">Request B (waits)</text>
      <rect x="388" y="24" width="220" height="64" rx="12" class="fl-box fl-box--accent" />
      <text x="498" y="51" class="fl-title" text-anchor="middle">atomic() + DB Locking</text>
      <text x="498" y="69" class="fl-sub" text-anchor="middle">select_for_update()</text>
      <rect x="672" y="24" width="164" height="64" rx="12" class="fl-box fl-box--accent" />
      <text x="754" y="51" class="fl-title" text-anchor="middle">Consistent State</text>
      <text x="754" y="69" class="fl-sub" text-anchor="middle">Safe under load</text>
    </svg>`;
  }

  if (!isAfter) {
    return `<svg viewBox="0 0 860 112" class="flow-lane__svg" role="img" aria-label="Illustrative blocking synchronous fan-out">
      <path d="M 110 56 H 754" class="fl-wire fl-wire--warn" />
      <g>${streamDots('M 110 56 H 754', 6.2, STREAM_WARN, 3.3)}</g>
      <rect x="24" y="24" width="172" height="64" rx="12" class="fl-box" />
      <text x="110" y="51" class="fl-title" text-anchor="middle">HTTP Request</text>
      <text x="110" y="69" class="fl-sub" text-anchor="middle">Client waiting...</text>
      <rect x="348" y="24" width="200" height="64" rx="12" class="fl-box fl-box--warn" />
      <text x="448" y="51" class="fl-title" text-anchor="middle">Blocked Worker</text>
      <text x="448" y="69" class="fl-sub" text-anchor="middle">Sending inline in request</text>
      <rect x="672" y="24" width="164" height="64" rx="12" class="fl-box fl-box--warn" />
      <text x="754" y="51" class="fl-title" text-anchor="middle">Timeout Risk</text>
      <text x="754" y="69" class="fl-sub" text-anchor="middle">No retries</text>
    </svg>`;
  }
  return `<svg viewBox="0 0 860 112" class="flow-lane__svg" role="img" aria-label="Celery async workflows with retries">
    <path d="M 105 56 H 672 L 777 31" class="fl-wire fl-wire--ok" />
    <path d="M 105 56 H 672 L 777 81" class="fl-wire fl-wire--ok" />
    <g>
      ${streamDots('M 105 56 H 672 L 777 31', 5.8, STREAM_OK, 3.2)}
      ${streamDots('M 105 56 H 672 L 777 81', 5.8, ['#60a5fa'], 3.2, 0.25)}
    </g>
    <rect x="24" y="24" width="162" height="64" rx="12" class="fl-box fl-box--accent" />
    <text x="105" y="51" class="fl-title" text-anchor="middle">Campaign Cmd</text>
    <text x="105" y="69" class="fl-sub" text-anchor="middle">Non-blocking trigger</text>
    <rect x="266" y="24" width="170" height="64" rx="12" class="fl-box" />
    <text x="351" y="51" class="fl-title" text-anchor="middle">Redis / SQS</text>
    <text x="351" y="69" class="fl-sub" text-anchor="middle">Task queue</text>
    <rect x="516" y="24" width="156" height="64" rx="12" class="fl-box fl-box--accent" />
    <text x="594" y="51" class="fl-title" text-anchor="middle">Celery Workers</text>
    <text x="594" y="69" class="fl-sub" text-anchor="middle">Periodic + retries</text>
    <rect x="716" y="14" width="122" height="34" rx="8" class="fl-box" />
    <text x="777" y="35" class="fl-title" text-anchor="middle">1M+ Users</text>
    <rect x="716" y="64" width="122" height="34" rx="8" class="fl-box" />
    <text x="777" y="85" class="fl-title" text-anchor="middle">Retry Safe</text>
  </svg>`;
};

const LAB_SCENARIOS = {
  nplus1: {
    note: 'EXPLAIN ANALYZE verified: 4–10× fewer queries (illustrative pattern)',
    before: {
      caption: 'views.py — illustrative N+1 loop',
      code: `<span class="tok-com"># Fires extra queries per organization row</span>
orgs = Organization.objects.<span class="tok-fn">all</span>()
payload = []
<span class="tok-kw">for</span> org <span class="tok-kw">in</span> orgs:
    users = org.members.<span class="tok-fn">filter</span>(is_active=<span class="tok-kw">True</span>).<span class="tok-fn">count</span>()
    seats = org.licenses.<span class="tok-fn">count</span>()
    payload.<span class="tok-fn">append</span>({<span class="tok-str">"org"</span>: org.name, <span class="tok-str">"users"</span>: users, <span class="tok-str">"seats"</span>: seats})`,
      stats: [
        { label: 'Query Pattern', val: '1 + 2N queries' },
        { label: 'Scan Plan', val: 'Repeated scans' },
        { label: 'Round-Trips', val: 'Linearly scaling' },
      ],
      bars: [
        { label: 'SELECT orgs', left: 0, width: 12, cls: 'warn' },
        { label: 'COUNT members #1', left: 12, width: 15, cls: 'warn' },
        { label: 'COUNT seats #1', left: 27, width: 14, cls: 'warn' },
        { label: 'COUNT members #2', left: 41, width: 15, cls: 'warn' },
        { label: 'COUNT seats #2', left: 56, width: 14, cls: 'warn' },
        { label: 'COUNT members #N', left: 70, width: 15, cls: 'warn' },
        { label: 'COUNT seats #N', left: 85, width: 15, cls: 'warn' },
      ],
      takeaway: 'Each organization row triggers separate DB round-trips, multiplying query count as B2B accounts scale.',
    },
    after: {
      caption: 'views.py — PostgreSQL aggregations + composite indexes',
      code: `<span class="tok-com"># Single pass using aggregations & composite indexes</span>
orgs = (
    Organization.objects
    .<span class="tok-fn">annotate</span>(
        users=<span class="tok-fn">Count</span>(
            <span class="tok-str">"members"</span>,
            filter=<span class="tok-fn">Q</span>(members__is_active=<span class="tok-kw">True</span>),
            distinct=<span class="tok-kw">True</span>,
        ),
        seats=<span class="tok-fn">Count</span>(<span class="tok-str">"licenses"</span>, distinct=<span class="tok-kw">True</span>),
    )
    .<span class="tok-fn">values</span>(<span class="tok-str">"name"</span>, <span class="tok-str">"users"</span>, <span class="tok-str">"seats"</span>)
)`,
      stats: [
        { label: 'Query Pattern', val: '1 aggregated query' },
        { label: 'Approach', val: 'Bulk + Indexes' },
        { label: 'Outcome', val: '4–10× fewer queries' },
      ],
      bars: [
        { label: 'Index Scan', left: 0, width: 18, cls: 'ok' },
        { label: 'Aggregation', left: 10, width: 22, cls: 'ok' },
        { label: 'Serialize JSON', left: 26, width: 10, cls: 'ok' },
      ],
      takeaway: 'Fixed N+1 queries and tuned APIs via bulk ops, PostgreSQL aggregations, and composite indexes — verified with EXPLAIN ANALYZE.',
    },
  },
  locking: {
    note: 'DB locking & atomic transactions under concurrent load (illustrative)',
    before: {
      caption: 'services.py — illustrative unsafe read-modify-write',
      code: `<span class="tok-com"># Two concurrent requests read seats_left = 1</span>
<span class="tok-kw">def</span> <span class="tok-fn">assign_seat</span>(org_id, user_id):
    pool = LicensePool.objects.<span class="tok-fn">get</span>(org_id=org_id)
    <span class="tok-kw">if</span> pool.seats_left &lt;= <span class="tok-num">0</span>:
        <span class="tok-kw">raise</span> ValueError(<span class="tok-str">"No seats left"</span>)
    pool.seats_left -= <span class="tok-num">1</span>
    pool.<span class="tok-fn">save</span>()  <span class="tok-com"># Concurrent overwrite risk</span>`,
      stats: [
        { label: 'Isolation', val: 'Unlocked read' },
        { label: 'Failure Mode', val: 'Race condition' },
        { label: 'Consistency', val: 'At risk' },
      ],
      bars: [
        { label: 'Req A: READ (1)', left: 0, width: 28, cls: 'warn' },
        { label: 'Req B: READ (1)', left: 10, width: 28, cls: 'warn' },
        { label: 'Req A: WRITE (0)', left: 28, width: 32, cls: 'warn' },
        { label: 'Req B: WRITE (0)', left: 38, width: 32, cls: 'warn' },
      ],
      takeaway: 'Without locking inside a transaction, two concurrent requests can read the same stale count and overwrite each other.',
    },
    after: {
      caption: 'services.py — DB locking + atomic transaction',
      code: `<span class="tok-com"># Lock row inside atomic transaction</span>
<span class="tok-kw">def</span> <span class="tok-fn">assign_seat</span>(org_id, user_id):
    <span class="tok-kw">with</span> transaction.<span class="tok-fn">atomic</span>():
        pool = (
            LicensePool.objects
            .<span class="tok-fn">select_for_update</span>()
            .<span class="tok-fn">get</span>(org_id=org_id)
        )
        <span class="tok-kw">if</span> pool.seats_left &lt;= <span class="tok-num">0</span>:
            <span class="tok-kw">raise</span> ValueError(<span class="tok-str">"No seats left"</span>)
        pool.seats_left -= <span class="tok-num">1</span>
        pool.<span class="tok-fn">save</span>(update_fields=[<span class="tok-str">"seats_left"</span>])`,
      stats: [
        { label: 'Isolation', val: 'DB row lock' },
        { label: 'Wrapper', val: 'atomic()' },
        { label: 'Consistency', val: 'Serialized' },
      ],
      bars: [
        { label: 'Req A: LOCK + Tx', left: 0, width: 34, cls: 'ok' },
        { label: 'Req B: waits lock', left: 10, width: 24, cls: 'ok' },
        { label: 'Req B: reads 0', left: 34, width: 20, cls: 'ok' },
      ],
      takeaway: 'Database-level locking and atomic transactions prevent race conditions for 1M+ users under concurrent load.',
    },
  },
  async: {
    note: 'Celery periodic workflows & retries for 1M+ users (illustrative)',
    before: {
      caption: 'views.py — illustrative blocking request loop',
      code: `<span class="tok-com"># Runs heavy batch synchronously in request</span>
<span class="tok-kw">def</span> <span class="tok-fn">trigger_campaign</span>(request):
    recipients = User.objects.<span class="tok-fn">filter</span>(subscribed=<span class="tok-kw">True</span>)
    <span class="tok-kw">for</span> user <span class="tok-kw">in</span> recipients:
        <span class="tok-fn">send_email</span>(user.email)
    <span class="tok-kw">return</span> <span class="tok-fn">Response</span>({<span class="tok-str">"status"</span>: <span class="tok-str">"sent"</span>})`,
      stats: [
        { label: 'HTTP Behavior', val: 'Blocks worker' },
        { label: 'Failure Mode', val: 'Timeout risk' },
        { label: 'Retries', val: 'None' },
      ],
      bars: [
        { label: 'HTTP worker busy', left: 0, width: 100, cls: 'warn' },
        { label: 'Batch 1', left: 8, width: 28, cls: 'warn' },
        { label: 'Batch 2', left: 36, width: 30, cls: 'warn' },
        { label: 'Transient error', left: 66, width: 34, cls: 'warn' },
      ],
      takeaway: 'Long-running synchronous work holds web workers open and fails without retry safety on transient errors.',
    },
    after: {
      caption: 'tasks.py — Celery async workflow with retries',
      code: `<span class="tok-com"># Periodic &amp; runtime tasks with retry logic</span>
@<span class="tok-fn">shared_task</span>(bind=<span class="tok-kw">True</span>, max_retries=<span class="tok-num">3</span>)
<span class="tok-kw">def</span> <span class="tok-fn">dispatch_campaign_chunk</span>(self, user_ids):
    <span class="tok-kw">try</span>:
        <span class="tok-fn">send_bulk_email</span>(user_ids)
    <span class="tok-kw">except</span> TransientError <span class="tok-kw">as</span> exc:
        <span class="tok-kw">raise</span> self.<span class="tok-fn">retry</span>(exc=exc, countdown=<span class="tok-num">60</span>)

dispatch_campaign_chunk.<span class="tok-fn">delay</span>(chunk)`,
      stats: [
        { label: 'Queue', val: 'Celery + Redis/SQS' },
        { label: 'Triggers', val: 'Periodic & cmds' },
        { label: 'Resilience', val: 'Retries' },
      ],
      bars: [
        { label: 'Enqueue job', left: 0, width: 14, cls: 'ok' },
        { label: 'Worker chunk #1', left: 16, width: 24, cls: 'ok' },
        { label: 'Worker chunk #2', left: 20, width: 24, cls: 'ok' },
        { label: 'Retry backoff', left: 44, width: 18, cls: 'ok' },
      ],
      takeaway: 'Celery async workflows (periodic, retries) and campaign commands reliably serve 1M+ users without blocking HTTP APIs.',
    },
  },
};

let currentScenario = 'nplus1';
let currentMode = 'before';
const labScenariosEl = document.getElementById('lab-scenarios');
const scenarioIndicator = document.getElementById('scenario-indicator');
const modeSwitchEl = document.getElementById('mode-switch');
const modeIndicator = document.getElementById('mode-indicator');
const labBody = document.getElementById('lab-body');
const labFlowLane = document.getElementById('lab-flow-lane');

const syncLabIndicators = () => {
  const activeSc = labScenariosEl?.querySelector('.scenario-tab.is-active');
  if (activeSc && window.innerWidth > 760) moveIndicator(labScenariosEl, activeSc, scenarioIndicator);
  const activeMd = modeSwitchEl?.querySelector('.mode-btn.is-active');
  if (activeMd) moveIndicator(modeSwitchEl, activeMd, modeIndicator);
};

const renderLab = (animate = true) => {
  const sc = LAB_SCENARIOS[currentScenario];
  const d = sc?.[currentMode];
  if (!sc || !d) return;

  document.querySelectorAll('.scenario-tab').forEach((t) => {
    const a = t.dataset.scenario === currentScenario;
    t.classList.toggle('is-active', a);
    t.setAttribute('aria-selected', String(a));
  });
  document.querySelectorAll('.mode-btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.mode === currentMode);
  });
  syncLabIndicators();

  const applyContent = () => {
    document.getElementById('lab-note').textContent = sc.note;
    if (labFlowLane) labFlowLane.innerHTML = buildFlowSvg(currentScenario, currentMode);
    document.getElementById('lab-caption').textContent = d.caption;
    document.querySelector('#lab-code-pre code').innerHTML = d.code;
    document.getElementById('lab-stats').innerHTML = d.stats
      .map((s) => `<div class="viz-stat"><span class="viz-stat__label">${s.label}</span><span class="viz-stat__val">${s.val}</span></div>`)
      .join('');
    document.getElementById('lab-waterfall').innerHTML = d.bars
      .map((b, i) => `<div class="wf-row"><span>${b.label}</span><div class="wf-track"><div class="wf-bar wf-bar--${b.cls}" style="left:${b.left}%;width:${b.width}%;animation-delay:${i * 0.08}s"></div></div></div>`)
      .join('');
    document.getElementById('lab-takeaway').textContent = d.takeaway;
  };

  if (animate && !prefersReduced && labBody) {
    labBody.classList.add('is-swapping');
    setTimeout(() => {
      applyContent();
      requestAnimationFrame(() => labBody.classList.remove('is-swapping'));
    }, 160);
  } else {
    applyContent();
  }
};

renderLab(false);
document.querySelectorAll('.scenario-tab').forEach((t) => t.addEventListener('click', () => {
  markExplored(`lab:${t.dataset.scenario}`);
  if (t.dataset.scenario === currentScenario) return;
  currentScenario = t.dataset.scenario;
  renderLab(true);
}));
document.querySelectorAll('.mode-btn').forEach((b) => b.addEventListener('click', () => {
  markExplored(`lab:${currentScenario}`);
  if (b.dataset.mode === currentMode) return;
  currentMode = b.dataset.mode;
  renderLab(true);
}));
document.getElementById('lab-replay')?.addEventListener('click', () => renderLab(true));

/* ==========================================================================
   Enpass Experience Filter (Exact 6 Resume Bullets)
   ========================================================================== */
const filterChips = document.querySelectorAll('.filter-chip');
const enpassItems = document.querySelectorAll('#enpass-list li');
const filterCountEl = document.getElementById('filter-count');

filterChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const f = chip.dataset.filter;
    filterChips.forEach((c) => c.classList.toggle('is-active', c === chip));
    let shown = 0;
    enpassItems.forEach((li) => {
      const match = f === 'all' || li.dataset.category === f;
      li.classList.toggle('is-hidden', !match);
      li.classList.remove('is-entering');
      if (match) {
        void li.offsetWidth;
        li.style.animationDelay = `${shown * 0.04}s`;
        li.classList.add('is-entering');
        shown++;
      }
    });
    if (filterCountEl) filterCountEl.textContent = `Showing ${shown} of ${enpassItems.length}`;
  });
});

/* ==========================================================================
   Tabbed Blueprint Drawer (2 Projects + 6 Production Systems — Exact Resume)
   ========================================================================== */
const makeSvgFlow = (steps) => {
  const w = 520;
  const h = steps.length > 4 ? 190 : 120;

  if (steps.length <= 4) {
    const bw = 112;
    const gap = (w - steps.length * bw) / (steps.length - 1 || 1);
    const connectors = steps
      .map((_, i) => i === 0 ? '' : `<path d="M ${i * (bw + gap) - gap} 60 H ${i * (bw + gap)}" class="md-line ${i === steps.length - 1 ? 'md-line--accent' : ''}" />`)
      .join('');
    const nodes = steps
      .map((s, i) => {
        const x = i * (bw + gap);
        const last = i === steps.length - 1;
        return `<rect x="${x}" y="30" width="${bw}" height="60" rx="10" class="md-box ${last ? 'md-box--accent' : ''}" />
          <text x="${x + bw / 2}" y="56" class="md-t1 ${last ? 'md-t1--accent' : ''}" text-anchor="middle">${s[0]}</text>
          <text x="${x + bw / 2}" y="72" class="md-t2" text-anchor="middle">${s[1]}</text>`;
      })
      .join('');
    const route = `M ${bw / 2} 60 H ${w - bw / 2}`;
    return `<svg viewBox="0 0 ${w} ${h}" class="mini-svg">
      ${connectors}
      <g>${streamDots(route, 5.8, STREAM_OK, 3.0)}</g>
      ${nodes}
    </svg>`;
  }

  const top = steps.slice(0, 3);
  const bot = steps.slice(3);
  const bw = 152;
  const gap = 32;
  const route = `M 76 44 H 444 V 142 H 76`;
  const drawNodes = (arr, y, reverse) => arr
    .map((s, idx) => {
      const col = reverse ? (2 - idx) : idx;
      const x = col * (bw + gap);
      const last = reverse && idx === arr.length - 1;
      return `<rect x="${x}" y="${y}" width="${bw}" height="60" rx="10" class="md-box ${last ? 'md-box--accent' : ''}" />
        <text x="${x + bw / 2}" y="${y + 26}" class="md-t1 ${last ? 'md-t1--accent' : ''}" text-anchor="middle">${s[0]}</text>
        <text x="${x + bw / 2}" y="${y + 42}" class="md-t2" text-anchor="middle">${s[1]}</text>`;
    })
    .join('');

  return `<svg viewBox="0 0 ${w} ${h}" class="mini-svg">
    <path d="M 152 44 H 184" class="md-line" />
    <path d="M 336 44 H 368" class="md-line" />
    <path d="M 444 74 V 112" class="md-line md-line--accent" />
    <path d="M 368 142 H 336" class="md-line md-line--accent" />
    <path d="M 184 142 H 152" class="md-line md-line--accent" />
    <g>${streamDots(route, 7.2, STREAM_OK, 3.1)}</g>
    ${drawNodes(top, 14, false)}
    ${drawNodes(bot, 112, true)}
  </svg>`;
};

const BLUEPRINTS = {
  codelens: {
    company: 'Project · Python · FastAPI · Vue 3',
    title: 'CodeLens AST — Codebase Q&A & PR Impact Reviewer',
    problem: 'Codebase Q&A and PR impact review built with AST parsing and cross-file dependency graphs instead of naive text chunking.',
    svg: makeSvgFlow([
      ['Ingest Pipeline', 'Py/JS/TS/TSX'],
      ['tree-sitter AST', 'SHA-256 index'],
      ['Call Graph', 'SQLite cross-file'],
      ['Hybrid Search', 'BM25 + Dense RRF'],
      ['Q&A / PR Diff', '1–2 hop radius'],
      ['Benchmark Lab', '~83% fewer tokens'],
    ]),
    decisions: [
      { title: 'Ingestion & hybrid retrieval', text: 'tree-sitter AST parsing and a SQLite cross-file call/import graph paired with identifier-split BM25 + dense vector hybrid search (RRF), SHA-256 incremental re-indexing, and regex secret redaction.' },
      { title: 'Grounded Q&A & sandboxed PR review', text: 'Grounded Q&A agent and sandboxed git diff PR reviewer with 1–2 hop blast radius, file:line citations, and unsafe pattern checks.' },
    ],
    highlights: [
      'Cut prompt context by ~83% (~725 vs. ~4,334 tokens) in the Benchmark Lab comparing naive chunking vs. AST + Graph.',
      'Combined SHA-256 incremental re-indexing with regex secret redaction across Python/JS/TS/TSX repositories.',
      'Added grounded file:line citations, 1–2 hop PR blast radius, and unsafe pattern checks.',
    ],
    tech: ['Python', 'FastAPI', 'Vue 3', 'tree-sitter', 'SQLite', 'BM25', 'RRF', 'NumPy', 'Git', 'pytest', 'OpenAI/Gemini Embeddings'],
  },
  ragstudio: {
    company: 'Project · Python · FastAPI · Vue 3',
    title: 'Multi-Source Corrective RAG Studio',
    problem: 'Multimodal RAG studio combining document retrieval, read-only SQLite Text-to-SQL, web fallback, streaming, and offline evaluation.',
    svg: makeSvgFlow([
      ['Multimodal Input', 'Gemini Vision'],
      ['8-Node Graph', 'LangGraph router'],
      ['Docs (BM25+RRF)', 'ChromaDB'],
      ['Text-to-SQL', 'SELECT-only+retry'],
      ['2-Tier Flash', '503/429 fallback'],
      ['SSE + Eval UI', '20.6s → 1.4s'],
    ]),
    decisions: [
      { title: '8-node LangGraph routing + safety', text: 'Routes between Docs (BM25 + RRF), read-only SQLite Text-to-SQL (SELECT-only + retry), and web fallback with prompt-injection delimiters.' },
      { title: 'Two-tier Gemini Flash routing', text: 'Added SSE node-level streaming, HTTP 503/429 fallback, and routed helper nodes to a lighter Flash model with an offline eval dashboard.' },
    ],
    highlights: [
      'Cut reranker latency 20.6s → 1.4s by routing helper nodes to a lighter Gemini Flash model.',
      'Cut grader latency 4.3s → 0.8s with offline evaluation dashboard tracking.',
      'Supported multimodal charts/tables via Gemini Vision and node-level SSE streaming.',
    ],
    tech: ['Python', 'FastAPI', 'Vue 3', 'LangGraph', 'Gemini API & Vision', 'ChromaDB', 'SQLite', 'BM25', 'RRF', 'SSE'],
  },
  dspm: {
    company: 'Leegality · SDE II',
    title: 'DSPM Access Exposure Engine',
    problem: 'Data Security Posture Management (DSPM) access exposure detection across fintech client databases at schema, table, and column levels.',
    svg: makeSvgFlow([
      ['Client DBs', 'Fintech metadata'],
      ['Permission Scan', 'Roles & users'],
      ['Column Score', 'Exposure + enc'],
      ['Table Score', 'In parallel'],
      ['Schema Roll-up', 'In parallel'],
      ['Posture Score', 'Per database'],
    ]),
    decisions: [
      { title: 'Multi-level permission analysis', text: 'Analyzes role and user permissions at the schema, table, and column levels to surface over-permissioned access.' },
      { title: 'Parallel async scoring workers', text: 'Computes access exposure and encryption gap scores in parallel across columns, tables, and schemas, aggregating into a unified posture score per database.' },
    ],
    highlights: [
      'Engineered access exposure detection across schema, table, and column levels for fintech client databases.',
      'Designed and built async background workers computing exposure and encryption gap scores in parallel.',
      'Aggregated scores into a unified posture score per database.',
    ],
    tech: ['Python', 'PostgreSQL', 'Async Background Workers', 'DSPM'],
  },
  auth: {
    company: 'Enpass Technologies · Backend Developer',
    title: 'SSO, JWT & Passkey (WebAuthn)',
    problem: 'Enterprise authentication flows and passwordless login for B2B admins in Enpass Console.',
    svg: makeSvgFlow([
      ['IdP Providers', 'Okta · Azure · Google'],
      ['SSO Protocols', 'SAML2 / OAuth 2.0'],
      ['Passkey Login', 'WebAuthn'],
      ['JWT Auth', '5,000+ admins'],
    ]),
    decisions: [
      { title: 'Enterprise SSO federation', text: 'Implemented SSO integration across Okta, Azure AD, and Google Workspace with JWT session handling.' },
      { title: 'Passkey (WebAuthn) support', text: 'Delivered Passkey (WebAuthn) login directly inside Enpass Console.' },
    ],
    highlights: [
      'Implemented SSO (Okta, Azure AD, Google Workspace) & JWT for 5,000+ enterprise admins.',
      'Delivered Passkey (WebAuthn) login in Enpass Console.',
    ],
    tech: ['SSO', 'SAML2', 'OAuth 2.0', 'WebAuthn / Passkey', 'JWT', 'Django', 'DRF'],
  },
  reseller: {
    company: 'Enpass Technologies · Backend Developer',
    title: 'Reseller Console',
    problem: 'End-to-end Reseller Console supporting corporate resellers distributing Enpass enterprise licenses.',
    svg: makeSvgFlow([
      ['Corporate Resellers', '10–20 partners'],
      ['Reseller Console', 'Designed end-to-end'],
      ['License Delivery', 'Enterprise B2B'],
      ['$50K+ Revenue', 'Direct impact'],
    ]),
    decisions: [
      { title: 'End-to-end ownership', text: 'Designed and led the Reseller Console end-to-end for 10–20 corporate resellers.' },
      { title: 'Direct business outcome', text: 'Enabled reseller-driven subscription sales directly contributing $50K+ in revenue.' },
    ],
    highlights: [
      'Designed and led the Reseller Console end-to-end for 10–20 corporate resellers.',
      'Directly drove $50K+ in subscription revenue.',
    ],
    tech: ['Python', 'Django', 'DRF', 'PostgreSQL', 'JWT'],
  },
  migration: {
    company: 'Enpass Technologies · Backend Developer',
    title: 'Django 2.2 → 4.2 & SQL Tuning',
    problem: 'Upgrading 20+ Django apps and third-party libraries safely while fixing N+1 queries and slow APIs.',
    svg: makeSvgFlow([
      ['Audit APIs', 'Silk & Toolbar'],
      ['EXPLAIN ANALYZE', 'Find N+1 queries'],
      ['Query Tuning', 'Bulk & indexes'],
      ['Django 2.2 → 4.2', '20+ apps'],
      ['Refactor APIs', '3rd-party libs'],
      ['Zero Downtime', '4–10× fewer SQL'],
    ]),
    decisions: [
      { title: 'Zero-downtime migration', text: 'Refactored deprecated APIs and breaking changes across 20+ Django apps and third-party libraries with zero downtime.' },
      { title: 'EXPLAIN ANALYZE-backed tuning', text: 'Fixed N+1 queries and tuned APIs via bulk ops, PostgreSQL aggregations, and composite indexes.' },
    ],
    highlights: [
      'Led zero-downtime Django 2.2 → 4.2 migration across 20+ apps and third-party libraries.',
      'Achieved 4–10× fewer queries via bulk ops, PostgreSQL aggregations, and composite indexes (EXPLAIN ANALYZE).',
    ],
    tech: ['Django 4.2', 'PostgreSQL', 'Django ORM', 'EXPLAIN ANALYZE', 'Silk', 'Django Debug Toolbar', 'Grafana', 'pytest'],
  },
  billing: {
    company: 'Enpass Technologies · Backend Developer',
    title: 'Paddle Billing & CRM Syncs',
    problem: 'Integrating automated B2B billing and keeping CRM and revenue systems synchronized across enterprise clients.',
    svg: makeSvgFlow([
      ['Paddle Billing', 'B2B gateway'],
      ['Sync Pipelines', '500+ clients'],
      ['CRM Platforms', 'Pipedrive · HubSpot'],
      ['ChartMogul', '10K+ records'],
    ]),
    decisions: [
      { title: 'Unified billing & CRM syncs', text: 'Integrated Paddle B2B billing alongside Pipedrive, HubSpot, and ChartMogul syncs.' },
      { title: 'Scale across financial records', text: 'Synchronized data across 500+ clients and 10,000+ financial records.' },
    ],
    highlights: [
      'Integrated Paddle B2B billing.',
      'Built CRM syncs (Pipedrive, HubSpot, ChartMogul) across 500+ clients & 10,000+ financial records.',
    ],
    tech: ['Paddle', 'Pipedrive', 'HubSpot', 'ChartMogul', 'Celery', 'PostgreSQL'],
  },
  async: {
    company: 'Enpass Technologies · Backend Developer',
    title: 'Celery Async, Campaigns & Locking',
    problem: 'Background job orchestration, campaign commands, and concurrent data consistency for 1M+ users.',
    svg: makeSvgFlow([
      ['Campaign Cmds', 'Periodic tasks'],
      ['Celery Workers', 'Retries'],
      ['DB Locking', 'Atomic tx'],
      ['1M+ Users', 'Concurrent load'],
    ]),
    decisions: [
      { title: 'Periodic workflows & retries', text: 'Built Celery async workflows including periodic tasks and retries alongside campaign commands.' },
      { title: 'Concurrency protection', text: 'Applied DB locking and atomic transactions for 1M+ users under concurrent load.' },
    ],
    highlights: [
      'Built Celery async workflows (periodic, retries) and campaign commands.',
      'Implemented DB locking & atomic transactions for 1M+ users under concurrent load.',
    ],
    tech: ['Celery', 'Redis', 'AWS SQS', 'PostgreSQL', 'Docker', 'AWS (S3, SQS, Fargate, EC2)'],
  },
};

const drawer = document.getElementById('system-drawer');
const drawerTabsWrap = document.getElementById('drawer-tabs');
const drawerTabIndicator = document.getElementById('drawer-tab-indicator');
const drawerTabs = document.querySelectorAll('.drawer-tab');
const drawerPanes = document.querySelectorAll('.drawer-pane');
let lastFocus = null;

const switchDrawerTab = (tab) => {
  drawerTabs.forEach((t) => {
    const a = t.dataset.dtab === tab;
    t.classList.toggle('is-active', a);
    t.setAttribute('aria-selected', String(a));
    if (a) requestAnimationFrame(() => moveIndicator(drawerTabsWrap, t, drawerTabIndicator));
  });
  drawerPanes.forEach((p) => { p.hidden = p.dataset.dpane !== tab; });
};
drawerTabs.forEach((t) => t.addEventListener('click', () => switchDrawerTab(t.dataset.dtab)));

const openBlueprint = (key) => {
  const bp = BLUEPRINTS[key];
  if (!bp || !drawer) return;
  markExplored(`bp:${key}`);
  lastFocus = document.activeElement;
  document.getElementById('drawer-company').textContent = bp.company;
  document.getElementById('drawer-title').textContent = bp.title;
  document.getElementById('drawer-problem').textContent = bp.problem;
  document.getElementById('drawer-svg').innerHTML = bp.svg;
  document.getElementById('drawer-decisions').innerHTML = bp.decisions
    .map((d) => `<div class="decision-item"><strong>${d.title}</strong><p>${d.text}</p></div>`)
    .join('');
  document.getElementById('drawer-highlights').innerHTML = bp.highlights.map((h) => `<li>${h}</li>`).join('');
  document.getElementById('drawer-tech').innerHTML = bp.tech.map((t) => `<span class="tag">${t}</span>`).join('');
  drawer.hidden = false;
  document.body.style.overflow = 'hidden';
  switchDrawerTab('overview');
  document.getElementById('drawer-close')?.focus();
};

const closeBlueprint = () => {
  if (!drawer || drawer.hidden) return;
  drawer.hidden = true;
  document.body.style.overflow = '';
  lastFocus?.focus();
};

document.querySelectorAll('[data-system]').forEach((c) => c.addEventListener('click', () => openBlueprint(c.dataset.system)));
document.querySelectorAll('[data-close-drawer]').forEach((el) => el.addEventListener('click', closeBlueprint));

/* ==========================================================================
   Clickable KPI Cards & Skill Tags Router
   ========================================================================== */
const jumpTo = (sel) => document.querySelector(sel)?.scrollIntoView({ behavior: 'smooth' });
const openLabScenario = (sc) => {
  currentScenario = sc;
  currentMode = 'after';
  markExplored(`lab:${sc}`);
  renderLab(true);
  jumpTo('#lab');
};

const runKpiAction = (spec) => {
  if (!spec) return;
  const [kind, target] = spec.split(':');
  if (kind === 'lab') openLabScenario(target);
  else if (kind === 'bp') openBlueprint(target);
  else if (kind === 'trace') {
    jumpTo('#top');
    setTimeout(() => runTrace(target), 350);
  }
};

document.querySelectorAll('[data-kpi-action]').forEach((el) => {
  el.addEventListener('click', () => runKpiAction(el.dataset.kpiAction));
});

/* ==========================================================================
   Interactive CLI Shell (100% Synced to Attached Resume)
   ========================================================================== */
const cliOutput = document.getElementById('cli-output');
const cliForm = document.getElementById('cli-form');
const cliInput = document.getElementById('cli-input');
const cmdHistory = [];
let historyIdx = -1;
let isTyping = false;

const CLI_RESPONSES = {
  help: `Available commands:
  whoami               — concise summary
  projects             — CodeLens AST & Multi-Source Corrective RAG Studio
  experience           — full timeline (flags: --leegality | --enpass)
  skills               — all 7 technical skill categories
  leetcode             — competitive programming stats
  education            — degree & CGPA
  contact              — email, phone, links & availability
  sudo hire shubham    — run readiness check
  clear                — clear terminal output`,
  whoami: `Shubham Kumar Mishra — Backend & GenAI Developer | Python, Django & PostgreSQL
Delhi, India | Open to Delhi NCR & Remote | shubham409.github.io
4+ years building B2B SaaS (Enpass 1M+ users, Leegality DSPM) + RAG apps with FastAPI & LangGraph.`,
  projects: `[1] CodeLens AST — Codebase Q&A & PR Impact Reviewer (Python · FastAPI · Vue 3)
  • tree-sitter AST + SQLite cross-file call/import graph + BM25/vector RRF + SHA-256 + secret redaction
  • Grounded Q&A, sandboxed git diff PR reviewer (1–2 hop blast radius, file:line citations)
  • Benchmark Lab: ~83% less prompt context (~725 vs. ~4,334 tokens)

[2] Multi-Source Corrective RAG Studio (Python · FastAPI · Vue 3)
  • Gemini Vision multimodal RAG + 8-node LangGraph (Docs BM25/RRF, SELECT-only SQLite, web fallback)
  • SSE streaming, two-tier Gemini Flash routing (HTTP 503/429 fallback), offline eval dashboard
  • Reranker latency 20.6s → 1.4s | Grader latency 4.3s → 0.8s`,
  experience: `[Jun 2026 – Aug 2026] SDE II | Leegality (Remote)
  • DSPM access exposure detection (schema, table, column) across fintech client DBs.
  • Parallel async background workers computing exposure & encryption gap posture scores.

[Feb 2022 – Apr 2026] Backend Developer | Enpass Technologies (Delhi, India)
  • Reseller Console end-to-end (10–20 corporate resellers, $50K+ revenue)
  • SSO (Okta, Azure AD, Google Workspace) & JWT (5,000+ admins); Passkey (WebAuthn) login
  • N+1 fixes via bulk ops, aggregations & composite indexes (EXPLAIN ANALYZE) — 4–10× fewer queries
  • Zero-downtime Django 2.2 → 4.2 migration (20+ apps & third-party libraries)
  • Paddle billing & CRM syncs (Pipedrive, HubSpot, ChartMogul): 500+ clients, 10,000+ records
  • Celery async workflows, campaign commands, DB locking & atomic transactions (1M+ users)`,
  'experience --leegality': `[Jun 2026 – Aug 2026] Software Development Engineer II | Leegality • Remote
  • Access exposure detection at schema, table, and column levels across fintech client databases.
  • Async background workers computing exposure & encryption gap scores in parallel into a posture score.`,
  'experience --enpass': `[Feb 2022 – Apr 2026] Backend Developer | Enpass Technologies • Delhi, India
  • Reseller Console end-to-end for 10–20 corporate resellers ($50K+ subscription revenue)
  • SSO (Okta, Azure AD, Google Workspace) & JWT for 5,000+ admins; Passkey (WebAuthn) login
  • Fixed N+1 queries via bulk ops, PostgreSQL aggregations & composite indexes — 4–10× fewer queries
  • Zero-downtime Django 2.2 → 4.2 migration across 20+ apps & third-party libraries
  • Paddle B2B billing + Pipedrive, HubSpot & ChartMogul (500+ clients, 10,000+ records)
  • Celery async workflows (periodic, retries), campaign commands, DB locking & atomic tx (1M+ users)`,
  skills: `Languages            : Python, SQL, Java, C++, JavaScript
Backend & Frameworks : Django, DRF, FastAPI, Celery, LangGraph, Vue 3 (Vite), SSE
GenAI & Retrieval    : RAG, Hybrid Search (BM25/RRF), tree-sitter AST, Code Graphs, Gemini API/Vision, Text-to-SQL, Prompt Hardening, RAG Eval
Databases & Storage  : PostgreSQL, SQLite, ChromaDB, Redis, Django ORM, Query Optimization (EXPLAIN ANALYZE)
Auth & Security      : SSO (Okta, Azure AD, Google Workspace), WebAuthn / Passkey, JWT, SAML2, OAuth 2.0
Cloud, DevOps & QA   : AWS (S3, SQS, Fargate, EC2), Docker, Docker Compose, Nginx, Gunicorn, Git, pytest, Grafana, Silk, Django Debug Toolbar
Integrations         : Paddle, Pipedrive, HubSpot, ChartMogul`,
  leetcode: `LeetCode: Rating 1600+ • 280+ problems solved — leetcode.com/u/shubham_409`,
  education: `B.Tech in Computer Science | CGPA: 9.3 / 10 (2018 – 2022)
Dr. Akhilesh Das Gupta Institute of Technology and Management, Delhi`,
  contact: `Email     : shubhamkmishra409@gmail.com
Phone     : +91 8810215362
Portfolio : shubham409.github.io
GitHub    : github.com/shubham409
LinkedIn  : linkedin.com/in/shubham409
Location  : Delhi, India | Open to Delhi NCR & Remote`,
  'sudo hire shubham': `[sudo] verified: ************
✔ B2B SaaS backend  : 4+ yrs · Enpass (1M+ users) & Leegality DSPM [OK]
✔ Query tuning      : 4–10× fewer queries (EXPLAIN ANALYZE) [OK]
✔ GenAI & RAG       : ~83% fewer tokens · reranker 20.6s → 1.4s [OK]
✔ LeetCode          : Rating 1600+ · 280+ solved [OK]
→ Reach out: shubhamkmishra409@gmail.com`,
};

const runCli = (raw) => {
  const cmd = raw.trim().toLowerCase();
  if (!cmd || !cliOutput) return;
  cmdHistory.unshift(raw.trim());
  historyIdx = -1;
  if (cmd === 'clear') { cliOutput.innerHTML = ''; return; }
  const echo = document.createElement('div');
  echo.className = 'cli-line cli-line--cmd';
  echo.textContent = `visitor@shubham409:~$ ${raw.trim()}`;
  cliOutput.appendChild(echo);

  const response = CLI_RESPONSES[cmd];
  if (!response) {
    const err = document.createElement('div');
    err.className = 'cli-line cli-line--err';
    err.textContent = `Command not found: "${raw.trim()}". Type "help" to list commands.`;
    cliOutput.appendChild(err);
    cliOutput.scrollTop = cliOutput.scrollHeight;
    return;
  }

  const out = document.createElement('div');
  out.className = 'cli-line';
  cliOutput.appendChild(out);

  if (prefersReduced) { out.textContent = response; cliOutput.scrollTop = cliOutput.scrollHeight; return; }
  response.split('\n').forEach((line, i) => {
    setTimeout(() => {
      out.textContent += (i === 0 ? '' : '\n') + line;
      cliOutput.scrollTop = cliOutput.scrollHeight;
    }, i * 48);
  });
};

const typeAndRunCli = (cmd) => {
  if (isTyping || !cliInput || prefersReduced) { runCli(cmd); return; }
  isTyping = true;
  cliInput.value = '';
  let idx = 0;
  const iv = setInterval(() => {
    cliInput.value += cmd[idx++];
    if (idx >= cmd.length) {
      clearInterval(iv);
      setTimeout(() => { runCli(cmd); cliInput.value = ''; isTyping = false; }, 85);
    }
  }, 24);
};

cliForm?.addEventListener('submit', (e) => { e.preventDefault(); runCli(cliInput.value); cliInput.value = ''; });
cliInput?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' && cmdHistory.length) { e.preventDefault(); historyIdx = Math.min(historyIdx + 1, cmdHistory.length - 1); cliInput.value = cmdHistory[historyIdx]; }
  else if (e.key === 'ArrowDown') { e.preventDefault(); historyIdx = Math.max(historyIdx - 1, -1); cliInput.value = historyIdx === -1 ? '' : cmdHistory[historyIdx]; }
});
document.querySelectorAll('.cli-chip').forEach((c) => c.addEventListener('click', () => {
  if (c.dataset.cmd === 'clear') runCli('clear');
  else typeAndRunCli(c.dataset.cmd);
}));

/* ==========================================================================
   Ctrl+K Command Palette (Synced to Resume Only)
   ========================================================================== */
const palette = document.getElementById('cmd-palette');
const paletteInput = document.getElementById('palette-input');
const paletteList = document.getElementById('palette-list');
let activePaletteIdx = 0;

const copyText = async (val, label) => {
  try { await navigator.clipboard.writeText(val); showToast(`Copied ${label}`); }
  catch { showToast(val); }
};

const ACTIONS = [
  { label: 'Project: CodeLens AST (~83% less context)', cat: 'Project', run: () => openBlueprint('codelens') },
  { label: 'Project: Multi-Source Corrective RAG Studio', cat: 'Project', run: () => openBlueprint('ragstudio') },
  { label: 'Jump to Featured Projects', cat: 'Jump', run: () => jumpTo('#projects') },
  { label: 'Simulate: SSO & Passkey Flow', cat: 'Trace', run: () => runKpiAction('trace:sso') },
  { label: 'Simulate: DSPM Posture Scan', cat: 'Trace', run: () => runKpiAction('trace:dspm') },
  { label: 'Simulate: Paddle → CRM Sync', cat: 'Trace', run: () => runKpiAction('trace:billing') },
  { label: 'Lab: N+1 Query Elimination', cat: 'Lab', run: () => openLabScenario('nplus1') },
  { label: 'Lab: DB Locking & Atomic Transactions', cat: 'Lab', run: () => openLabScenario('locking') },
  { label: 'Lab: Celery Async & Retries', cat: 'Lab', run: () => openLabScenario('async') },
  { label: 'System: DSPM Access Exposure Engine', cat: 'Drawer', run: () => openBlueprint('dspm') },
  { label: 'System: SSO, JWT & Passkey (WebAuthn)', cat: 'Drawer', run: () => openBlueprint('auth') },
  { label: 'System: Reseller Console ($50K+)', cat: 'Drawer', run: () => openBlueprint('reseller') },
  { label: 'System: Django 2.2 → 4.2 & SQL Tuning', cat: 'Drawer', run: () => openBlueprint('migration') },
  { label: 'System: Paddle Billing & CRM Syncs', cat: 'Drawer', run: () => openBlueprint('billing') },
  { label: 'System: Celery Async, Campaigns & Locking', cat: 'Drawer', run: () => openBlueprint('async') },
  { label: 'Jump to Experience Ledger', cat: 'Jump', run: () => jumpTo('#experience') },
  { label: 'Jump to Skills & Interactive CLI', cat: 'Jump', run: () => { jumpTo('#cli'); setTimeout(() => cliInput?.focus(), 400); } },
  { label: 'Jump to Contact', cat: 'Jump', run: () => jumpTo('#contact') },
  { label: 'Save Resume PDF (Print)', cat: 'Action', run: () => window.print() },
  { label: 'Copy Email (shubhamkmishra409@gmail.com)', cat: 'Action', run: () => copyText('shubhamkmishra409@gmail.com', 'email') },
  { label: 'Copy Phone (+91 8810215362)', cat: 'Action', run: () => copyText('+918810215362', 'phone') },
  { label: 'Toggle Light / Dark Theme', cat: 'Theme', run: toggleTheme },
  { label: 'Project: CodeLens AST (GitHub Repo)', cat: 'Link', run: () => window.open('https://github.com/shubham409/codelens-ast', '_blank', 'noopener') },
  { label: 'Project: Multi-Source Corrective RAG (GitHub Repo)', cat: 'Link', run: () => window.open('https://github.com/shubham409/multisource-corrective-rag', '_blank', 'noopener') },
  { label: 'Open GitHub (shubham409)', cat: 'Link', run: () => window.open('https://github.com/shubham409', '_blank', 'noopener') },
  { label: 'Open LinkedIn (shubham409)', cat: 'Link', run: () => window.open('https://linkedin.com/in/shubham409', '_blank', 'noopener') },
  { label: 'Open LeetCode (1600+ · 280+ solved)', cat: 'Link', run: () => window.open('https://leetcode.com/u/shubham_409', '_blank', 'noopener') },
];
let filtered = [...ACTIONS];

const renderPalette = () => {
  if (!paletteList) return;
  if (!filtered.length) { paletteList.innerHTML = `<li class="palette__empty">No matching actions</li>`; return; }
  paletteList.innerHTML = filtered
    .map((a, i) => `<li class="palette__item ${i === activePaletteIdx ? 'is-selected' : ''}" role="option" data-i="${i}"><span>${a.label}</span><span class="palette__cat">${a.cat}</span></li>`)
    .join('');
  paletteList.querySelectorAll('.palette__item').forEach((el) => {
    el.addEventListener('click', () => { const a = filtered[Number(el.dataset.i)]; closePalette(); a?.run(); });
  });
};
const openPalette = () => {
  if (!palette) return;
  palette.hidden = false; paletteInput.value = ''; filtered = [...ACTIONS]; activePaletteIdx = 0; renderPalette();
  document.body.style.overflow = 'hidden'; paletteInput.focus();
};
const closePalette = () => { if (!palette || palette.hidden) return; palette.hidden = true; document.body.style.overflow = ''; };

document.getElementById('cmd-trigger')?.addEventListener('click', openPalette);
document.querySelectorAll('[data-close-palette]').forEach((el) => el.addEventListener('click', closePalette));
paletteInput?.addEventListener('input', () => {
  const q = paletteInput.value.trim().toLowerCase();
  filtered = ACTIONS.filter((a) => `${a.label} ${a.cat}`.toLowerCase().includes(q));
  activePaletteIdx = 0; renderPalette();
});
paletteInput?.addEventListener('keydown', (e) => {
  if (!filtered.length) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); activePaletteIdx = (activePaletteIdx + 1) % filtered.length; renderPalette(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); activePaletteIdx = (activePaletteIdx - 1 + filtered.length) % filtered.length; renderPalette(); }
  else if (e.key === 'Enter') { e.preventDefault(); const a = filtered[activePaletteIdx]; closePalette(); a?.run(); }
});
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette?.hidden ? openPalette() : closePalette(); }
  else if (e.key === 'Escape') { closePalette(); closeBlueprint(); closeMenu(); }
});

/* ==========================================================================
   Copy Actions, Contact Form, Print Resume, Reveal & Count-Up
   ========================================================================== */
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    await copyText(btn.dataset.copy, btn.dataset.copy);
    const prev = btn.textContent; btn.textContent = 'Copied';
    setTimeout(() => { btn.textContent = prev; }, 1600);
  });
});

document.getElementById('print-resume-btn')?.addEventListener('click', () => {
  showToast('Opening print dialog — choose "Save as PDF"');
  setTimeout(() => window.print(), 220);
});

const getDraftMessage = () => {
  const name = document.getElementById('sender-name').value.trim();
  const email = document.getElementById('sender-email').value.trim();
  const subject = document.getElementById('sender-subject').value.trim();
  const message = document.getElementById('sender-message').value.trim();
  return { name, email, subject, message, body: `Hi Shubham,\n\n${message}\n\nBest,\n${name}${email ? ` (${email})` : ''}` };
};
document.getElementById('contact-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = getDraftMessage();
  showToast('Opening email client...');
  window.location.href = `mailto:shubhamkmishra409@gmail.com?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.body)}`;
});
document.getElementById('copy-draft-btn')?.addEventListener('click', () => {
  const d = getDraftMessage();
  if (!d.message) { showToast('Write a message first'); return; }
  copyText(`To: shubhamkmishra409@gmail.com\nSubject: ${d.subject || 'Hello Shubham'}\n\n${d.body}`, 'message draft');
});

const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const rev = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible'); obs.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
  revealEls.forEach((el) => rev.observe(el));
} else { revealEls.forEach((el) => el.classList.add('is-visible')); }

const counters = document.querySelectorAll('.kpi__value[data-count]');
if (!prefersReduced && 'IntersectionObserver' in window && counters.length) {
  const cObs = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      if (!Number.isFinite(target) || target <= 1) { obs.unobserve(el); return; }
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / 800, 1);
        el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * target).toLocaleString('en-US') + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick); obs.unobserve(el);
    });
  }, { threshold: 0.35 });
  counters.forEach((el) => cObs.observe(el));
}

window.addEventListener('resize', () => { syncNavGlider(); syncLabIndicators(); });
requestAnimationFrame(() => { syncNavGlider(); syncLabIndicators(); });

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
