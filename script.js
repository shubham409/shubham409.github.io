/* ==========================================================================
   Theme Management (Instant, Zero-Flicker Switch)
   ========================================================================== */
const root = document.documentElement;
const THEME_KEY = 'skm-portfolio-theme';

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
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2400);
};

/* ==========================================================================
   Scroll Progress, Mobile Nav & Scroll Spy
   ========================================================================== */
const progressBar = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
  if (!progressBar) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = `${max > 0 ? Math.min((window.scrollY / max) * 100, 100) : 0}%`;
}, { passive: true });

const menuToggle = document.getElementById('menu-toggle');
const primaryNav = document.getElementById('primary-nav');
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
const spyTargets = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window && spyTargets.length) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute('id');
      navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`));
    });
  }, { rootMargin: '-32% 0px -56% 0px', threshold: 0 });
  spyTargets.forEach((el) => spy.observe(el));
}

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
   Interactive System Topology Map
   ========================================================================== */
const TOPO_DATA = {
  clients: {
    badge: 'Edge Traffic',
    title: '1M+ Users · 500+ Enterprise Clients',
    desc: 'B2B SaaS consumers, enterprise admins, and 10–20 channel resellers interacting with Enpass licensing, campaigns, and APIs.',
    metric: '1M+ users',
  },
  auth: {
    badge: 'Identity Layer',
    title: 'Enterprise SSO, Passkey & JWT',
    desc: 'Okta, Azure AD, and Google Workspace SSO (SAML2 / OAuth 2.0), WebAuthn Passkeys, and JWT sessions built for B2B orgs.',
    metric: '5,000+ admins',
  },
  core: {
    badge: 'Core API',
    title: 'Django + DRF Platform (20+ Apps)',
    desc: 'Migrated 20+ Django apps from 2.2 to 4.2 with zero downtime. Built API contracts, the $50K+ Reseller Console, custom Admin tooling, and atomic transaction guards.',
    metric: '0 downtime',
  },
  pg: {
    badge: 'Storage & Tuning',
    title: 'PostgreSQL Query Optimization',
    desc: 'Eliminated N+1 queries with bulk ops, PostgreSQL aggregations, and composite indexes — verified via EXPLAIN ANALYZE plus row-level locking under load.',
    metric: '4–10× fewer queries',
  },
  celery: {
    badge: 'Async Queue',
    title: 'Celery, Redis & AWS SQS Workers',
    desc: 'Periodic tasks, runtime async jobs, retry logic, and automated campaign email workflows keeping heavy workloads resilient and off the request path.',
    metric: '1M+ reached',
  },
  dspm: {
    badge: 'Security Engine',
    title: 'Leegality DSPM Exposure Scorer',
    desc: 'Analyzes fintech database permissions from column → table → schema and runs background workers aggregating exposure & encryption gap posture scores.',
    metric: '3-tier scoring',
  },
  crm: {
    badge: 'Revenue Ops',
    title: 'Paddle Billing & CRM Pipelines',
    desc: 'Onboarded Paddle for automated B2B billing and synchronized enterprise customer data across Pipedrive, HubSpot, and ChartMogul.',
    metric: '10,000+ records',
  },
};

const topoNodes = document.querySelectorAll('.topo-node');
const topoEdges = document.querySelectorAll('.topo-edge');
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
  const go = () => selectTopoNode(n.dataset.node);
  n.addEventListener('click', go);
  n.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
  });
});

/* ==========================================================================
   3-Scenario Backend Performance Lab
   ========================================================================== */
const LAB_SCENARIOS = {
  nplus1: {
    note: 'Verified in production: 4–10× reduction in query count',
    before: {
      caption: 'views.py — illustrative N+1 query loop',
      code: `<span class="tok-com"># Fires 2 extra queries per organization row</span>
orgs = Organization.objects.<span class="tok-fn">all</span>()
payload = []
<span class="tok-kw">for</span> org <span class="tok-kw">in</span> orgs:
    users = org.members.<span class="tok-fn">filter</span>(is_active=<span class="tok-kw">True</span>).<span class="tok-fn">count</span>()
    seats = org.licenses.<span class="tok-fn">count</span>()
    payload.<span class="tok-fn">append</span>({<span class="tok-str">"org"</span>: org.name, <span class="tok-str">"users"</span>: users, <span class="tok-str">"seats"</span>: seats})`,
      stats: [
        { label: 'Query Pattern', val: '1 + 2N queries' },
        { label: 'Scan Plan', val: 'Seq Scan (repeated)' },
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
      takeaway: 'Every organization row triggers separate DB round-trips. Under enterprise load, latency climbs linearly and connection pools saturate.',
    },
    after: {
      caption: 'views.py — PostgreSQL aggregation + composite index',
      code: `<span class="tok-com"># Single pass using composite index & aggregation</span>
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
        { label: 'Scan Plan', val: 'Index Scan + HashAgg' },
        { label: 'Outcome', val: '4–10× fewer queries' },
      ],
      bars: [
        { label: 'Index Scan (org)', left: 0, width: 18, cls: 'ok' },
        { label: 'HashAggregate', left: 10, width: 22, cls: 'ok' },
        { label: 'Serialize JSON', left: 26, width: 10, cls: 'ok' },
        { label: 'Idle headroom', left: 36, width: 0, cls: 'ok' },
      ],
      takeaway: 'PostgreSQL resolves all counts in one pass via composite indexes. Verified with EXPLAIN ANALYZE, Silk, and Django Debug Toolbar.',
    },
  },
  locking: {
    note: 'Eliminates race conditions on concurrent license updates',
    before: {
      caption: 'services.py — unsafe read-modify-write race condition',
      code: `<span class="tok-com"># Two concurrent requests read seats_left = 1</span>
<span class="tok-kw">def</span> <span class="tok-fn">assign_license</span>(org_id, user_id):
    pool = LicensePool.objects.<span class="tok-fn">get</span>(org_id=org_id)
    <span class="tok-kw">if</span> pool.seats_left &lt;= <span class="tok-num">0</span>:
        <span class="tok-kw">raise</span> ValueError(<span class="tok-str">"No seats left"</span>)
    pool.seats_left -= <span class="tok-num">1</span>
    pool.<span class="tok-fn">save</span>()  <span class="tok-com"># Both overwrite → over-allocated!</span>`,
      stats: [
        { label: 'Isolation', val: 'Unsafe read' },
        { label: 'Outcome', val: 'Double allocation' },
        { label: 'Consistency', val: 'Broken under load' },
      ],
      bars: [
        { label: 'Req A: READ (1)', left: 0, width: 28, cls: 'warn' },
        { label: 'Req B: READ (1)', left: 10, width: 28, cls: 'warn' },
        { label: 'Req A: WRITE (0)', left: 28, width: 32, cls: 'warn' },
        { label: 'Req B: WRITE (0)', left: 38, width: 32, cls: 'warn' },
        { label: '2 users / 1 seat!', left: 70, width: 30, cls: 'warn' },
      ],
      takeaway: 'Both workers read stale state before either commits, allowing more corporate seats to be allocated than purchased.',
    },
    after: {
      caption: 'services.py — atomic transaction + row-level lock',
      code: `<span class="tok-com"># Row-level lock guarantees serialized state change</span>
<span class="tok-kw">def</span> <span class="tok-fn">assign_license</span>(org_id, user_id):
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
        { label: 'Isolation', val: 'SELECT FOR UPDATE' },
        { label: 'Outcome', val: 'Exact accounting' },
        { label: 'Consistency', val: '100% atomic' },
      ],
      bars: [
        { label: 'Req A: LOCK + Tx', left: 0, width: 34, cls: 'ok' },
        { label: 'Req B: waits lock', left: 10, width: 24, cls: 'ok' },
        { label: 'Req B: reads 0', left: 34, width: 20, cls: 'ok' },
        { label: 'Clean 409 reject', left: 54, width: 12, cls: 'ok' },
      ],
      takeaway: 'PostgreSQL locks only the target pool row inside an atomic block. Concurrent requests serialize cleanly with zero overselling.',
    },
  },
  async: {
    note: 'Used across periodic jobs & campaigns reaching 1M+ users',
    before: {
      caption: 'views.py — blocking synchronous fan-out',
      code: `<span class="tok-com"># Holds HTTP worker open while sending emails</span>
<span class="tok-kw">def</span> <span class="tok-fn">trigger_campaign</span>(request):
    recipients = User.objects.<span class="tok-fn">filter</span>(subscribed=<span class="tok-kw">True</span>)
    <span class="tok-kw">for</span> user <span class="tok-kw">in</span> recipients:
        <span class="tok-fn">send_email</span>(user.email)  <span class="tok-com"># Timeout risk</span>
    <span class="tok-kw">return</span> <span class="tok-fn">Response</span>({<span class="tok-str">"status"</span>: <span class="tok-str">"sent"</span>})`,
      stats: [
        { label: 'HTTP Behavior', val: 'Blocks worker' },
        { label: 'Failure Mode', val: '504 Gateway Timeout' },
        { label: 'Retry Safety', val: 'None' },
      ],
      bars: [
        { label: 'HTTP Request open', left: 0, width: 100, cls: 'warn' },
        { label: 'Batch 1 emails', left: 8, width: 28, cls: 'warn' },
        { label: 'Batch 2 emails', left: 36, width: 30, cls: 'warn' },
        { label: 'SMTP timeout drop', left: 66, width: 34, cls: 'warn' },
      ],
      takeaway: 'Synchronous loops tie up Gunicorn workers, drop partial batches on transient errors, and fail silently at 1M+ user scale.',
    },
    after: {
      caption: 'tasks.py — Celery + Redis/SQS with retry logic',
      code: `<span class="tok-com"># Non-blocking dispatch with chunked retries</span>
@<span class="tok-fn">shared_task</span>(bind=<span class="tok-kw">True</span>, max_retries=<span class="tok-num">3</span>)
<span class="tok-kw">def</span> <span class="tok-fn">dispatch_campaign_chunk</span>(self, user_ids):
    <span class="tok-kw">try</span>:
        <span class="tok-fn">send_bulk_email</span>(user_ids)
    <span class="tok-kw">except</span> TransientError <span class="tok-kw">as</span> exc:
        <span class="tok-kw">raise</span> self.<span class="tok-fn">retry</span>(exc=exc, countdown=<span class="tok-num">60</span>)

<span class="tok-com"># Endpoint returns 202 Accepted immediately</span>
dispatch_campaign_chunk.<span class="tok-fn">delay</span>(chunk)`,
      stats: [
        { label: 'HTTP Behavior', val: '202 Accepted' },
        { label: 'Broker', val: 'Redis / AWS SQS' },
        { label: 'Resilience', val: 'Automatic retries' },
      ],
      bars: [
        { label: 'HTTP 202 return', left: 0, width: 12, cls: 'ok' },
        { label: 'Worker chunk #1', left: 14, width: 24, cls: 'ok' },
        { label: 'Worker chunk #2', left: 18, width: 24, cls: 'ok' },
        { label: 'Retry w/ backoff', left: 42, width: 18, cls: 'ok' },
      ],
      takeaway: 'Management commands enqueue chunked jobs to Redis/SQS-backed Celery workers with automatic retries, keeping APIs snappy and reliable.',
    },
  },
};

let currentScenario = 'nplus1';
let currentMode = 'before';

const renderLab = () => {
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

  document.getElementById('lab-note').textContent = sc.note;
  document.getElementById('lab-caption').textContent = d.caption;
  document.querySelector('#lab-code-pre code').innerHTML = d.code;
  document.getElementById('lab-stats').innerHTML = d.stats
    .map((s) => `<div class="viz-stat"><span class="viz-stat__label">${s.label}</span><span class="viz-stat__val">${s.val}</span></div>`)
    .join('');
  document.getElementById('lab-waterfall').innerHTML = d.bars
    .map((b) => `<div class="wf-row"><span>${b.label}</span><div class="wf-track"><div class="wf-bar wf-bar--${b.cls}" style="left:${b.left}%;width:${b.width}%"></div></div></div>`)
    .join('');
  document.getElementById('lab-takeaway').textContent = d.takeaway;
};

renderLab();
document.querySelectorAll('.scenario-tab').forEach((t) => t.addEventListener('click', () => { currentScenario = t.dataset.scenario; renderLab(); }));
document.querySelectorAll('.mode-btn').forEach((b) => b.addEventListener('click', () => { currentMode = b.dataset.mode; renderLab(); }));

/* ==========================================================================
   Enpass Experience Filter
   ========================================================================== */
const filterChips = document.querySelectorAll('.filter-chip');
const enpassItems = document.querySelectorAll('#enpass-list li');
filterChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const f = chip.dataset.filter;
    filterChips.forEach((c) => c.classList.toggle('is-active', c === chip));
    enpassItems.forEach((li) => li.classList.toggle('is-hidden', f !== 'all' && li.dataset.category !== f));
  });
});

/* ==========================================================================
   Tabbed Blueprint Drawer with Bespoke SVG Diagrams for ALL 6 Systems
   ========================================================================== */
const makeSvgFlow = (steps) => {
  const w = 520;
  const h = steps.length > 4 ? 190 : 120;
  if (steps.length <= 4) {
    const bw = 112;
    const gap = (w - steps.length * bw) / (steps.length - 1 || 1);
    const items = steps.map((s, i) => {
      const x = i * (bw + gap);
      const isLast = i === steps.length - 1;
      return `
        ${i > 0 ? `<path d="M ${x - gap} 60 H ${x}" class="md-line ${isLast ? 'md-line--accent' : ''}" />` : ''}
        <rect x="${x}" y="30" width="${bw}" height="60" rx="10" class="md-box ${isLast ? 'md-box--accent' : ''}" />
        <text x="${x + bw / 2}" y="56" class="md-t1 ${isLast ? 'md-t1--accent' : ''}" text-anchor="middle">${s[0]}</text>
        <text x="${x + bw / 2}" y="72" class="md-t2" text-anchor="middle">${s[1]}</text>`;
    }).join('');
    return `<svg viewBox="0 0 ${w} ${h}" class="mini-svg">${items}</svg>`;
  }
  const top = steps.slice(0, 3);
  const bot = steps.slice(3);
  const drawRow = (arr, y, reverse) => arr.map((s, idx) => {
    const bw = 152;
    const gap = 32;
    const col = reverse ? (2 - idx) : idx;
    const x = col * (bw + gap);
    const isLast = reverse && idx === arr.length - 1;
    const connector = idx > 0
      ? (reverse
        ? `<path d="M ${x + bw} ${y + 30} H ${x + bw + gap}" class="md-line md-line--accent" />`
        : `<path d="M ${x - gap} ${y + 30} H ${x}" class="md-line" />`)
      : '';
    return `
      ${connector}
      <rect x="${x}" y="${y}" width="${bw}" height="60" rx="10" class="md-box ${isLast ? 'md-box--accent' : ''}" />
      <text x="${x + bw / 2}" y="${y + 26}" class="md-t1 ${isLast ? 'md-t1--accent' : ''}" text-anchor="middle">${s[0]}</text>
      <text x="${x + bw / 2}" y="${y + 42}" class="md-t2" text-anchor="middle">${s[1]}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${w} ${h}" class="mini-svg">
    ${drawRow(top, 14, false)}
    <path d="M 444 74 V 112" class="md-line md-line--accent" />
    ${drawRow(bot, 112, true)}
  </svg>`;
};

const BLUEPRINTS = {
  dspm: {
    company: 'Leegality · SDE II · Security',
    title: 'DSPM Access Exposure Engine',
    problem: 'Fintech clients needed clear visibility into over-permissioned database roles, users, and encryption gaps spanning nested schemas, tables, and columns.',
    svg: makeSvgFlow([
      ['DB Metadata', 'Roles & grants'],
      ['Analyzer', 'Over-privileged'],
      ['Column Score', 'Granular risk'],
      ['Table Score', 'Encryption gap'],
      ['Schema Roll-up', 'Aggregated'],
      ['Posture Score', 'Per database'],
    ]),
    decisions: [
      { title: 'Bottom-up scoring hierarchy', text: 'Computing scores from column → table → schema → database lets security teams pinpoint exact exposed fields instead of seeing a vague global alert.' },
      { title: 'Background worker aggregation', text: 'Running scoring and encryption gap roll-ups asynchronously isolates heavy metadata traversal from user-facing API latency.' },
    ],
    highlights: [
      'Built access exposure detection analyzing database permissions at schema, table, and column level across fintech clients.',
      'Surfaced over-permissioned roles and users for faster remediation.',
      'Engineered background workers aggregating access exposure and encryption gap scores into a unified posture score per database.',
    ],
    tech: ['Python', 'PostgreSQL', 'Background Workers', 'DSPM', 'Security Analytics'],
  },
  auth: {
    company: 'Enpass · Identity & Access',
    title: 'Enterprise SSO & Passkey Auth',
    problem: 'Enterprise B2B customers required standards-compliant identity federation and passwordless access controls capable of scaling cleanly across thousands of admin accounts.',
    svg: makeSvgFlow([
      ['IdP Providers', 'Okta · Azure · Google'],
      ['Protocol Verify', 'SAML2 / OAuth 2.0'],
      ['Passkey Check', 'WebAuthn'],
      ['JWT Sessions', '5,000+ admins'],
    ]),
    decisions: [
      { title: 'Unified auth contract across IdPs', text: 'Normalizing Okta, Azure AD, and Google Workspace identity payloads behind a consistent verification layer reduced provider-specific edge cases.' },
      { title: 'Passwordless WebAuthn + JWT sessions', text: 'Pairing Passkey (WebAuthn) support with JWT session management improved security posture while keeping enterprise admin logins fast and scalable.' },
    ],
    highlights: [
      'Implemented SSO for Okta, Azure AD, and Google Workspace.',
      'Delivered Passkey (WebAuthn) authentication and JWT-based session management.',
      'Secured access control for 5,000+ enterprise admins across B2B clients.',
    ],
    tech: ['SSO', 'SAML2', 'OAuth 2.0', 'WebAuthn / Passkey', 'JWT', 'Django', 'DRF'],
  },
  reseller: {
    company: 'Enpass · 0→1 Product',
    title: 'B2B Reseller Console',
    problem: 'Enpass needed a self-serve channel platform enabling regional resellers to onboard corporate clients and allocate enterprise licenses without manual engineering work.',
    svg: makeSvgFlow([
      ['Reseller API', '10–20 resellers'],
      ['RBAC Guard', 'Scoped org access'],
      ['Seat Allocator', 'Atomic locking'],
      ['Revenue Impact', '$50K+ enabled'],
    ]),
    decisions: [
      { title: 'API contracts & relational modeling first', text: 'Designed clear data models and API contracts up front so reseller provisioning, corporate client boundaries, and licensing workflows stayed clean as adoption grew.' },
      { title: 'Transactional seat integrity', text: 'Used atomic transactions and database-level locking so concurrent license assignments could never over-allocate paid seats.' },
    ],
    highlights: [
      'Designed and led end-to-end backend development of the Reseller Console.',
      'Enabled 10–20 resellers to distribute enterprise licenses to corporate clients.',
      'Directly contributed to $50K+ in subscription revenue through the reseller channel.',
    ],
    tech: ['Python', 'Django', 'DRF', 'PostgreSQL', 'JWT', 'REST APIs'],
  },
  migration: {
    company: 'Enpass · Infrastructure',
    title: 'Django 2.2 → 4.2 Migration',
    problem: 'A growing 20+ app Django 2.2 codebase accumulated deprecated APIs, aging third-party libraries, and N+1 bottlenecks straining PostgreSQL under enterprise load.',
    svg: makeSvgFlow([
      ['Audit', 'Silk & Toolbar'],
      ['EXPLAIN ANALYZE', 'Find N+1 hotspots'],
      ['DB Tuning', 'Composite indexes'],
      ['App Refactor', '20+ Django apps'],
      ['Unit Tests', 'Pytest coverage'],
      ['Django 4.2 Live', 'Zero downtime'],
    ]),
    decisions: [
      { title: 'Phased, zero-downtime upgrade', text: 'Resolved breaking changes and deprecated third-party dependencies systematically across 20+ apps with full test coverage so production never went down.' },
      { title: 'Measure before optimizing', text: 'Every slow endpoint was audited with EXPLAIN ANALYZE, Silk, and Django Debug Toolbar before adding composite indexes, bulk ops, and aggregations.' },
    ],
    highlights: [
      'Led Django 2.2 to 4.2 migration across 20+ Django apps with zero downtime.',
      'Eliminated N+1 queries achieving a 4–10× reduction in query count.',
      'Documented changes and ran structured KT sessions to keep the team aligned.',
    ],
    tech: ['Django 4.2', 'PostgreSQL', 'Django ORM', 'EXPLAIN ANALYZE', 'Silk', 'Grafana', 'Pytest'],
  },
  billing: {
    company: 'Enpass · Integrations',
    title: 'Billing & CRM Sync Pipeline',
    problem: 'Sales, marketing, and finance teams lacked unified, automated visibility across B2B subscription events, customer lifecycle state, and revenue metrics.',
    svg: makeSvgFlow([
      ['Paddle Billing', 'B2B subscriptions'],
      ['Webhook Sync', 'Data pipelines'],
      ['Core DB', 'Source of truth'],
      ['CRM Fan-Out', '500+ orgs'],
      ['ChartMogul', 'Revenue analytics'],
      ['Sales & Finance', '10K+ records'],
    ]),
    decisions: [
      { title: 'Internal DB as source of truth', text: 'Persisting validated billing and customer events internally before fanning out to Pipedrive, HubSpot, and ChartMogul protected data consistency.' },
      { title: 'Self-serve Admin tooling', text: 'Overhauled Django Admin with custom filters, column views, and CSV exports so sales and marketing teams could run ops without engineering tickets.' },
    ],
    highlights: [
      'Onboarded Paddle as the B2B payment gateway enabling automated billing workflows.',
      'Integrated Pipedrive, HubSpot, and ChartMogul across 500+ business clients.',
      'Synchronized 10,000+ financial records for actionable revenue visibility.',
    ],
    tech: ['Paddle', 'Pipedrive', 'HubSpot', 'ChartMogul', 'Celery', 'PostgreSQL'],
  },
  async: {
    company: 'Enpass · Concurrency',
    title: 'Async Workflows & Campaigns',
    problem: 'High-volume targeted email campaigns, periodic jobs, and concurrent state mutations required fault-tolerant background processing and strict data integrity.',
    svg: makeSvgFlow([
      ['Mgmt Commands', 'Campaign trigger'],
      ['Redis / SQS', 'Broker queue'],
      ['Celery Workers', 'Retry logic'],
      ['1M+ Users', 'Delivered safely'],
    ]),
    decisions: [
      { title: 'Retries & periodic orchestration', text: 'Isolating long-running workflows into Celery periodic tasks and runtime async jobs with retry logic prevented transient failures from impacting users.' },
      { title: 'Row-level locking for concurrency', text: 'Applied database-level locking and atomic transactions to eliminate race conditions under heavy concurrent traffic.' },
    ],
    highlights: [
      'Built Celery periodic tasks, runtime async functions, and retry logic for 1M+ users.',
      'Implemented database-level locking and atomic transactions for concurrency safety.',
      'Powered automated campaign email workflows reaching 1M+ users and 500+ business clients.',
    ],
    tech: ['Celery', 'Redis', 'AWS SQS', 'PostgreSQL', 'Docker', 'AWS Fargate'],
  },
};

const drawer = document.getElementById('system-drawer');
const drawerTabs = document.querySelectorAll('.drawer-tab');
const drawerPanes = document.querySelectorAll('.drawer-pane');
let lastFocus = null;

const switchDrawerTab = (tab) => {
  drawerTabs.forEach((t) => {
    const a = t.dataset.dtab === tab;
    t.classList.toggle('is-active', a);
    t.setAttribute('aria-selected', String(a));
  });
  drawerPanes.forEach((p) => { p.hidden = p.dataset.dpane !== tab; });
};
drawerTabs.forEach((t) => t.addEventListener('click', () => switchDrawerTab(t.dataset.dtab)));

const openBlueprint = (key) => {
  const bp = BLUEPRINTS[key];
  if (!bp || !drawer) return;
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
  switchDrawerTab('overview');
  drawer.hidden = false;
  document.body.style.overflow = 'hidden';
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
   Interactive CLI Shell
   ========================================================================== */
const cliOutput = document.getElementById('cli-output');
const cliForm = document.getElementById('cli-form');
const cliInput = document.getElementById('cli-input');
const cmdHistory = [];
let historyIdx = -1;

const CLI_RESPONSES = {
  help: `Available commands:
  whoami               — concise summary
  experience           — full timeline (flags: --leegality | --enpass)
  skills               — backend stack & tools
  cp                   — LeetCode & Codeforces stats
  education            — degree & CGPA
  contact              — email, phone, profiles
  sudo hire shubham    — run readiness check
  clear                — clear terminal output`,
  whoami: `Shubham Kumar Mishra — Backend Software Developer (Delhi, India)
4+ years building scalable B2B SaaS serving 1M+ users & 500+ enterprise clients.
Focus: Python, Django, DRF, PostgreSQL optimization, SSO/WebAuthn, billing/CRM, DSPM.`,
  experience: `[Jun 2026 – Aug 2026] SDE II @ Leegality (Remote)
  • DSPM access exposure detection (schema/table/column) & posture scoring workers.

[Feb 2022 – Apr 2026] Backend Developer @ Enpass Technologies (Delhi, India)
  • Reseller Console ($50K+ revenue), SSO/Passkey/JWT (5,000+ admins)
  • Paddle + Pipedrive/HubSpot/ChartMogul (500+ clients, 10,000+ records)
  • Django 2.2 → 4.2 (20+ apps, 0 downtime), EXPLAIN ANALYZE (4–10× fewer queries)
  • Celery workflows, DB locking, atomic transactions, campaigns (1M+ users)`,
  'experience --leegality': `[Jun 2026 – Aug 2026] SDE II @ Leegality (Remote)
  • Schema/table/column permission analysis for fintech DBs.
  • Background workers computing exposure & encryption gap posture scores.`,
  'experience --enpass': `[Feb 2022 – Apr 2026] Backend Developer @ Enpass Technologies (Delhi, India)
  • Reseller Console (10–20 resellers, $50K+ revenue)
  • SSO (Okta, Azure AD, Google Workspace), WebAuthn Passkey, JWT (5,000+ admins)
  • Paddle billing & Pipedrive / HubSpot / ChartMogul CRM sync
  • Django 2.2 → 4.2 (20+ apps, zero downtime) & N+1 optimization (4–10× fewer queries)
  • Celery async jobs, DB locking, atomic transactions, Django Admin overhaul`,
  skills: `Languages   : Python, Java, C++, JavaScript
Frameworks  : Django, Django REST Framework (DRF), Celery
Databases   : PostgreSQL, Redis, Django ORM, SQL Optimization
Security    : SSO (Okta/Azure AD/Google), WebAuthn/Passkey, JWT, SAML2, OAuth 2.0
Integrations: Paddle, Pipedrive, HubSpot, ChartMogul
Infra/Tools : Docker, Nginx, Gunicorn, AWS (S3, SQS, Fargate, EC2), Pytest, Silk, Grafana`,
  cp: `Competitive Programming (800+ problems solved):
  • LeetCode   : Rating 1600+ | 200+ solved — leetcode.com/u/shubham_409
  • Codeforces : Rating 1160  | 600+ solved — codeforces.com/profile/shubham_409`,
  education: `• B.Tech — Computer Science | CGPA: 9.1
  Dr. Akhilesh Das Gupta Institute of Technology and Management (2018–2022)
• 12th Standard — Govt. Sarvodaya Boys Sr. Sec. School (2016)`,
  contact: `Email    : shubhamkmishra409@gmail.com
Phone    : +91 8810215362
Location : Delhi, India
GitHub   : github.com/shubham409
LinkedIn : linkedin.com/in/shubham409`,
  'sudo hire shubham': `[sudo] verified: ************
✔ Production track record : 1M+ users, 500+ B2B orgs [OK]
✔ Query optimization      : 4–10× fewer DB queries [OK]
✔ Ownership mentality     : end-to-end shipper [OK]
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
  echo.textContent = `visitor@shubham.dev:~$ ${raw.trim()}`;
  cliOutput.appendChild(echo);
  const out = document.createElement('div');
  out.className = CLI_RESPONSES[cmd] ? 'cli-line' : 'cli-line cli-line--err';
  out.textContent = CLI_RESPONSES[cmd] || `Command not found: "${raw.trim()}". Type "help" to list commands.`;
  cliOutput.appendChild(out);
  cliOutput.scrollTop = cliOutput.scrollHeight;
};
cliForm?.addEventListener('submit', (e) => { e.preventDefault(); runCli(cliInput.value); cliInput.value = ''; });
cliInput?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' && cmdHistory.length) { e.preventDefault(); historyIdx = Math.min(historyIdx + 1, cmdHistory.length - 1); cliInput.value = cmdHistory[historyIdx]; }
  else if (e.key === 'ArrowDown') { e.preventDefault(); historyIdx = Math.max(historyIdx - 1, -1); cliInput.value = historyIdx === -1 ? '' : cmdHistory[historyIdx]; }
});
document.querySelectorAll('.cli-chip').forEach((c) => c.addEventListener('click', () => { runCli(c.dataset.cmd); cliInput?.focus(); }));

/* ==========================================================================
   Ctrl+K Command Palette
   ========================================================================== */
const palette = document.getElementById('cmd-palette');
const paletteInput = document.getElementById('palette-input');
const paletteList = document.getElementById('palette-list');
let activePaletteIdx = 0;

const copyText = async (val, label) => {
  try { await navigator.clipboard.writeText(val); showToast(`Copied ${label}`); }
  catch { showToast(val); }
};
const jumpTo = (sel) => document.querySelector(sel)?.scrollIntoView({ behavior: 'smooth' });
const openLabScenario = (sc) => { currentScenario = sc; currentMode = 'after'; renderLab(); jumpTo('#lab'); };

const ACTIONS = [
  { label: 'Case Studies & Architecture', cat: 'Jump', run: () => jumpTo('#architecture') },
  { label: 'Lab: N+1 Query Elimination', cat: 'Lab', run: () => openLabScenario('nplus1') },
  { label: 'Lab: Concurrent License Locking', cat: 'Lab', run: () => openLabScenario('locking') },
  { label: 'Lab: Async Campaign Queue', cat: 'Lab', run: () => openLabScenario('async') },
  { label: 'Career Ledger (Experience)', cat: 'Jump', run: () => jumpTo('#experience') },
  { label: 'Interactive Terminal (CLI)', cat: 'Jump', run: () => { jumpTo('#cli'); setTimeout(() => cliInput?.focus(), 400); } },
  { label: 'Contact Section', cat: 'Jump', run: () => jumpTo('#contact') },
  { label: 'Case Study: DSPM Access Exposure Engine', cat: 'Drawer', run: () => openBlueprint('dspm') },
  { label: 'Case Study: Enterprise SSO & Passkey Auth', cat: 'Drawer', run: () => openBlueprint('auth') },
  { label: 'Case Study: B2B Reseller Console', cat: 'Drawer', run: () => openBlueprint('reseller') },
  { label: 'Case Study: Django 2.2 → 4.2 Migration', cat: 'Drawer', run: () => openBlueprint('migration') },
  { label: 'Case Study: Billing & CRM Sync', cat: 'Drawer', run: () => openBlueprint('billing') },
  { label: 'Case Study: Async & Campaigns', cat: 'Drawer', run: () => openBlueprint('async') },
  { label: 'Save Clean Resume PDF', cat: 'Action', run: () => window.print() },
  { label: 'Copy Email (shubhamkmishra409@gmail.com)', cat: 'Action', run: () => copyText('shubhamkmishra409@gmail.com', 'email') },
  { label: 'Copy Phone (+91 8810215362)', cat: 'Action', run: () => copyText('+918810215362', 'phone') },
  { label: 'Toggle Light / Dark Theme', cat: 'Theme', run: toggleTheme },
  { label: 'Open GitHub', cat: 'Link', run: () => window.open('https://github.com/shubham409', '_blank', 'noopener') },
  { label: 'Open LinkedIn', cat: 'Link', run: () => window.open('https://linkedin.com/in/shubham409', '_blank', 'noopener') },
  { label: 'Open LeetCode', cat: 'Link', run: () => window.open('https://leetcode.com/u/shubham_409', '_blank', 'noopener') },
  { label: 'Open Codeforces', cat: 'Link', run: () => window.open('https://codeforces.com/profile/shubham_409', '_blank', 'noopener') },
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

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const counters = document.querySelectorAll('.kpi__value[data-count]');
if (!reduced && 'IntersectionObserver' in window && counters.length) {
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

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
