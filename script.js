/* ==========================================================================
   Theme Management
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
  showToast(`Switched to ${next} theme`);
};

document.getElementById('theme-toggle')?.addEventListener('click', toggleTheme);

/* ==========================================================================
   Toast Notification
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
   Scroll Progress Hairline + Mobile Menu + Scroll Spy
   ========================================================================== */
const progressBar = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
  if (!progressBar) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const pct = max > 0 ? Math.min((window.scrollY / max) * 100, 100) : 0;
  progressBar.style.width = `${pct}%`;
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
  }, { rootMargin: '-32% 0px -58% 0px', threshold: 0 });
  spyTargets.forEach((el) => spy.observe(el));
}

/* ==========================================================================
   Spotlight Hover Tracking
   ========================================================================== */
document.querySelectorAll('.spotlight-card').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
  });
});

/* ==========================================================================
   Interactive System Topology Map
   ========================================================================== */
const TOPO_DATA = {
  clients: {
    badge: 'EDGE TRAFFIC',
    title: '1M+ Users · 500+ Enterprise Clients',
    desc: 'B2B SaaS consumers, corporate admins, and 10–20 channel resellers interacting with Enpass licensing, campaign emails, and API workflows.',
    metric: '1M+ users',
  },
  auth: {
    badge: 'IDENTITY LAYER',
    title: 'Enterprise SSO, Passkey & JWT',
    desc: 'Implemented Okta, Azure AD, and Google Workspace SSO (SAML2 / OAuth 2.0), WebAuthn Passkeys, and JWT session management across enterprise organizations.',
    metric: '5,000+ admins',
  },
  core: {
    badge: 'CORE API',
    title: 'Django + DRF Platform (20+ Apps)',
    desc: 'Migrated 20+ Django apps from 2.2 to 4.2 with zero downtime. Built API contracts, the $50K+ Reseller Console, custom Admin tooling, and atomic transaction guards.',
    metric: '0 downtime',
  },
  pg: {
    badge: 'STORAGE & TUNING',
    title: 'PostgreSQL Query Optimization',
    desc: 'Eliminated N+1 queries using bulk operations, PostgreSQL aggregations, and composite indexes — verified with EXPLAIN ANALYZE plus row-level locking under load.',
    metric: '4–10× fewer queries',
  },
  celery: {
    badge: 'ASYNC QUEUE',
    title: 'Celery, Redis & AWS SQS Workers',
    desc: 'Built periodic tasks, runtime async jobs, retry logic, and automated campaign email workflows keeping heavy workloads resilient and off the request path.',
    metric: '1M+ reached',
  },
  dspm: {
    badge: 'SECURITY ENGINE',
    title: 'Leegality DSPM Exposure Scorer',
    desc: 'Analyzes fintech database permissions from column → table → schema and runs background workers to aggregate access exposure & encryption gap posture scores.',
    metric: '3-tier scoring',
  },
  crm: {
    badge: 'REVENUE OPS',
    title: 'Paddle Billing & CRM Pipelines',
    desc: 'Onboarded Paddle for automated B2B billing and synchronized enterprise customer data across Pipedrive, HubSpot, and ChartMogul.',
    metric: '10,000+ records',
  },
};

const topoNodes = document.querySelectorAll('.topo-node');
const topoEdges = document.querySelectorAll('.topo-edge');
const topoBadge = document.getElementById('topo-badge');
const topoTitle = document.getElementById('topo-title');
const topoDesc = document.getElementById('topo-desc');
const topoMetric = document.getElementById('topo-metric');

const selectTopoNode = (id) => {
  const info = TOPO_DATA[id];
  if (!info) return;

  topoNodes.forEach((n) => n.classList.toggle('is-active', n.dataset.node === id));
  topoEdges.forEach((edge) => {
    const connected = edge.dataset.from === id || edge.dataset.to === id;
    edge.classList.toggle('is-highlighted', connected);
  });

  topoBadge.textContent = info.badge;
  topoTitle.textContent = info.title;
  topoDesc.textContent = info.desc;
  topoMetric.textContent = info.metric;
};

selectTopoNode('core');

topoNodes.forEach((node) => {
  const activate = () => selectTopoNode(node.dataset.node);
  node.addEventListener('click', activate);
  node.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      activate();
    }
  });
});

/* ==========================================================================
   Interactive EXPLAIN ANALYZE Query Lab
   ========================================================================== */
const SQL_MODES = {
  before: {
    caption: 'views.py — illustrative N+1 query pattern inside loop',
    code: `<span class="tok-com"># Unoptimized: fires extra DB queries per org row</span>
orgs = Organization.objects.<span class="tok-fn">all</span>()

payload = []
<span class="tok-kw">for</span> org <span class="tok-kw">in</span> orgs:
    <span class="tok-com"># Query #1 per org (active members)</span>
    users = org.members.<span class="tok-fn">filter</span>(is_active=<span class="tok-kw">True</span>).<span class="tok-fn">count</span>()
    <span class="tok-com"># Query #2 per org (license seats)</span>
    seats = org.licenses.<span class="tok-fn">count</span>()
    payload.<span class="tok-fn">append</span>({
        <span class="tok-str">"org"</span>: org.name,
        <span class="tok-str">"users"</span>: users,
        <span class="tok-str">"seats"</span>: seats,
    })`,
    queries: '1 + 2N queries',
    plan: 'Seq Scan (repeated)',
    trips: 'High DB churn',
    takeaway:
      'Every organization row triggers separate round-trips for members and licenses. Latency multiplies linearly with client count.',
    bars: [
      { label: 'SELECT orgs', left: 0, width: 12, cls: 'warn' },
      { label: 'COUNT members #1', left: 12, width: 14, cls: 'warn' },
      { label: 'COUNT seats #1', left: 26, width: 13, cls: 'warn' },
      { label: 'COUNT members #2', left: 39, width: 14, cls: 'warn' },
      { label: 'COUNT seats #2', left: 53, width: 13, cls: 'warn' },
      { label: 'COUNT members #N', left: 66, width: 16, cls: 'warn' },
      { label: 'COUNT seats #N', left: 82, width: 18, cls: 'warn' },
    ],
  },
  after: {
    caption: 'views.py — PostgreSQL aggregation + composite index',
    code: `<span class="tok-com"># Optimized: single aggregated query + composite index</span>
<span class="tok-com"># Verified with EXPLAIN ANALYZE (4–10× fewer queries)</span>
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
)

<span class="tok-com"># Writes: transaction.atomic() + select_for_update()</span>`,
    queries: '1 aggregated query',
    plan: 'Index Scan + HashAgg',
    trips: 'Single round-trip',
    takeaway:
      'PostgreSQL resolves counts in one pass using composite indexes. In production, bulk ops & aggregations delivered a 4–10× reduction in query count.',
    bars: [
      { label: 'Index Scan (org)', left: 0, width: 18, cls: 'ok' },
      { label: 'HashAggregate', left: 10, width: 22, cls: 'ok' },
      { label: 'Serialize JSON', left: 26, width: 10, cls: 'ok' },
      { label: 'DB idle headroom', left: 36, width: 0, cls: 'ok' },
    ],
  },
};

const sqlButtons = document.querySelectorAll('.sql-switch__btn');
const sqlCaption = document.getElementById('sql-caption');
const sqlCodeBlock = document.querySelector('#sql-code-block code');
const vizQueries = document.getElementById('viz-queries');
const vizPlan = document.getElementById('viz-plan');
const vizTrips = document.getElementById('viz-trips');
const vizTakeaway = document.getElementById('viz-takeaway');
const waterfallEl = document.getElementById('sql-waterfall');

const renderSqlMode = (mode) => {
  const data = SQL_MODES[mode];
  if (!data || !sqlCodeBlock || !waterfallEl) return;

  sqlButtons.forEach((btn) => {
    const active = btn.dataset.sqlMode === mode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  sqlCaption.textContent = data.caption;
  sqlCodeBlock.innerHTML = data.code;
  vizQueries.textContent = data.queries;
  vizPlan.textContent = data.plan;
  vizTrips.textContent = data.trips;
  vizTakeaway.textContent = data.takeaway;

  waterfallEl.innerHTML = data.bars
    .map(
      (b) => `
      <div class="wf-row">
        <span>${b.label}</span>
        <div class="wf-track">
          <div class="wf-bar wf-bar--${b.cls}" style="left:${b.left}%;width:${b.width}%"></div>
        </div>
      </div>`
    )
    .join('');
};

renderSqlMode('before');
sqlButtons.forEach((btn) => btn.addEventListener('click', () => renderSqlMode(btn.dataset.sqlMode)));

/* ==========================================================================
   Enpass Career Ledger Filter
   ========================================================================== */
const filterChips = document.querySelectorAll('.filter-chip');
const enpassItems = document.querySelectorAll('#enpass-list li');

filterChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const filter = chip.dataset.filter;
    filterChips.forEach((c) => c.classList.toggle('is-active', c === chip));
    enpassItems.forEach((li) => {
      li.classList.toggle('is-hidden', filter !== 'all' && li.dataset.category !== filter);
    });
  });
});

/* ==========================================================================
   Architecture Blueprint Modal
   ========================================================================== */
const BLUEPRINTS = {
  dspm: {
    company: 'LEEGALITY · SDE II · SECURITY',
    title: 'DSPM Access Exposure Engine',
    problem:
      'Fintech clients needed clear visibility into over-permissioned database roles, users, and encryption gaps spanning nested schemas, tables, and columns.',
    flow: ['Client DB Metadata', 'Permission Analyzer', 'Column Score', 'Table Score', 'Schema Roll-up', 'DB Posture Score'],
    highlights: [
      'Built access exposure detection analyzing database permissions at schema, table, and column level across fintech clients.',
      'Surfaced over-permissioned roles and users to prioritize security remediation.',
      'Engineered background workers that compute both access exposure and encryption gap scores and aggregate them into a single posture score per database.',
    ],
    tech: ['Python', 'PostgreSQL', 'Background Workers', 'DSPM', 'Security Analytics'],
  },
  auth: {
    company: 'ENPASS · IDENTITY & SECURITY',
    title: 'Enterprise SSO & Passkey Auth',
    problem:
      'Enterprise B2B customers demanded standards-compliant identity federation and passwordless access controls capable of scaling cleanly across thousands of admin accounts.',
    flow: ['Client Login', 'Okta / Azure AD / Google', 'SAML2 / OAuth 2.0', 'WebAuthn Passkey', 'JWT Session Pair'],
    highlights: [
      'Implemented SSO flows for Okta, Azure AD, and Google Workspace alongside passwordless Passkey (WebAuthn) authentication.',
      'Delivered JWT-based session management and scalable access control.',
      'Secured 5,000+ enterprise admins across B2B clients.',
    ],
    tech: ['SSO', 'SAML2', 'OAuth 2.0', 'WebAuthn / Passkey', 'JWT', 'Django', 'DRF'],
  },
  reseller: {
    company: 'ENPASS · 0→1 PRODUCT',
    title: 'B2B Reseller Console',
    problem:
      'Enpass needed a self-serve channel platform enabling regional resellers to onboard corporate clients and allocate enterprise licenses without engineering bottlenecks.',
    flow: ['Reseller Console API', 'Auth & RBAC', 'License Allocator', 'Atomic DB Tx', 'Audit & Billing'],
    highlights: [
      'Designed and led end-to-end backend development including API contracts, relational data models, and data flow pipelines.',
      'Supported 10–20 resellers distributing Enpass enterprise licenses to corporate clients.',
      'Directly contributed to $50K+ in subscription revenue through the reseller channel.',
    ],
    tech: ['Python', 'Django', 'DRF', 'PostgreSQL', 'JWT', 'API Contracts'],
  },
  migration: {
    company: 'ENPASS · INFRASTRUCTURE',
    title: 'Django 2.2 → 4.2 Zero-Downtime Migration',
    problem:
      'A multi-app Django 2.2 codebase accumulated deprecated APIs, aging third-party libraries, and N+1 bottlenecks straining PostgreSQL performance under enterprise traffic.',
    flow: ['Silk / Toolbar Audit', 'EXPLAIN ANALYZE', 'Composite Indexes', '20+ App Refactor', 'Django 4.2 Live'],
    highlights: [
      'Migrated 20+ Django apps and third-party libraries from Django 2.2 to 4.2 with zero downtime.',
      'Resolved N+1 queries using bulk operations, PostgreSQL aggregations, and composite indexes.',
      'Achieved a 4–10× reduction in query count verified via EXPLAIN ANALYZE.',
    ],
    tech: ['Django 4.2', 'PostgreSQL', 'Django ORM', 'EXPLAIN ANALYZE', 'Silk', 'Grafana', 'Pytest'],
  },
  billing: {
    company: 'ENPASS · INTEGRATIONS',
    title: 'Billing & CRM Sync Pipeline',
    problem:
      'Sales, marketing, and finance teams lacked unified, automated visibility across B2B subscriptions, customer lifecycle state, and revenue records.',
    flow: ['Paddle Billing', 'Webhook Validation', 'Internal DB', 'Async Sync', 'Pipedrive / HubSpot / ChartMogul'],
    highlights: [
      'Onboarded Paddle as the B2B payment gateway enabling automated billing and subscription workflows.',
      'Designed CRM integrations with Pipedrive, HubSpot, and ChartMogul.',
      'Synchronized data across 500+ business clients and 10,000+ financial records.',
    ],
    tech: ['Paddle', 'Pipedrive', 'HubSpot', 'ChartMogul', 'Celery', 'PostgreSQL'],
  },
  async: {
    company: 'ENPASS · CONCURRENCY',
    title: 'Async Workflows & Campaign Engine',
    problem:
      'High-volume targeted email campaigns, periodic jobs, and concurrent updates demanded fault-tolerant async orchestration and strict transactional integrity.',
    flow: ['Management Command', 'Redis / SQS Broker', 'Celery Workers + Retries', 'DB Lock + Atomic Tx', '1M+ Users'],
    highlights: [
      'Built Celery periodic tasks, runtime async functions, and retry logic powering operations for 1M+ users.',
      'Implemented database-level locking and atomic transactions to eliminate race conditions.',
      'Built management commands powering campaign email workflows reaching 1M+ users and 500+ business clients.',
    ],
    tech: ['Celery', 'Redis', 'AWS SQS', 'PostgreSQL', 'Docker', 'AWS Fargate'],
  },
};

const modal = document.getElementById('system-modal');
const modalCompany = document.getElementById('modal-company');
const modalTitle = document.getElementById('modal-title');
const modalProblem = document.getElementById('modal-problem');
const modalDiagram = document.getElementById('modal-diagram');
const modalHighlights = document.getElementById('modal-highlights');
const modalTech = document.getElementById('modal-tech');
let lastFocus = null;

const openBlueprint = (key) => {
  const bp = BLUEPRINTS[key];
  if (!bp || !modal) return;
  lastFocus = document.activeElement;

  modalCompany.textContent = bp.company;
  modalTitle.textContent = bp.title;
  modalProblem.textContent = bp.problem;

  modalDiagram.innerHTML = bp.flow
    .map((step, i) => `<span class="bp-node">${step}</span>${i < bp.flow.length - 1 ? '<span class="bp-arrow" aria-hidden="true">→</span>' : ''}`)
    .join('');

  modalHighlights.innerHTML = bp.highlights.map((h) => `<li>${h}</li>`).join('');
  modalTech.innerHTML = bp.tech.map((t) => `<span class="pill-mono">${t}</span>`).join('');

  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  document.getElementById('modal-close')?.focus();
};

const closeBlueprint = () => {
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.style.overflow = '';
  lastFocus?.focus();
};

document.querySelectorAll('[data-system]').forEach((card) => {
  card.addEventListener('click', () => openBlueprint(card.dataset.system));
});
document.querySelectorAll('[data-close-modal]').forEach((el) => el.addEventListener('click', closeBlueprint));

/* ==========================================================================
   Interactive CLI Terminal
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
  sudo hire shubham    — initiate hiring protocol
  clear                — clear terminal output`,
  whoami: `Shubham Kumar Mishra — Backend Software Developer (Delhi, India)
4+ years building scalable B2B SaaS products serving 1M+ users & 500+ enterprise clients.
Focus: Python, Django, DRF, PostgreSQL optimization, SSO/WebAuthn, billing/CRM, DSPM.`,
  experience: `[Jun 2026 – Aug 2026] SDE II @ Leegality (Remote)
  • DSPM access exposure detection (schema/table/column) & posture scoring workers.

[Feb 2022 – Apr 2026] Backend Developer @ Enpass Technologies (Delhi, India)
  • Reseller Console ($50K+ revenue), SSO/Passkey/JWT (5,000+ admins)
  • Paddle + Pipedrive/HubSpot/ChartMogul (500+ clients, 10,000+ records)
  • Django 2.2 → 4.2 (20+ apps, 0 downtime), EXPLAIN ANALYZE (4–10× fewer queries)
  • Celery workflows, DB locking, atomic transactions, campaigns (1M+ users)`,
  'experience --leegality': `[Jun 2026 – Aug 2026] SDE II @ Leegality (Remote)
  • Access exposure detection across schema, table, and column permissions for fintech DBs.
  • Background workers computing exposure & encryption gap posture scores per database.`,
  'experience --enpass': `[Feb 2022 – Apr 2026] Backend Developer @ Enpass Technologies (Delhi, India)
  • Reseller Console (10–20 resellers, $50K+ revenue)
  • SSO (Okta, Azure AD, Google Workspace), WebAuthn Passkey, JWT (5,000+ admins)
  • Paddle B2B billing & Pipedrive / HubSpot / ChartMogul CRM sync
  • Django 2.2 → 4.2 across 20+ apps (zero downtime) & N+1 optimization (4–10× fewer queries)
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
  'sudo hire shubham': `[sudo] password verified: ************
✔ Checking production track record... 1M+ users, 500+ B2B orgs [OK]
✔ Checking SQL tuning benchmarks...   4–10× fewer queries [OK]
✔ Checking ownership mentality...     end-to-end shipper [OK]
→ Ready to interview! Email: shubhamkmishra409@gmail.com`,
};

const runCliCommand = (raw) => {
  const cmd = raw.trim().toLowerCase();
  if (!cmd || !cliOutput) return;

  cmdHistory.unshift(raw.trim());
  historyIdx = -1;

  if (cmd === 'clear') {
    cliOutput.innerHTML = '';
    return;
  }

  const echo = document.createElement('div');
  echo.className = 'cli-line cli-line--cmd';
  echo.textContent = `visitor@shubham.dev:~$ ${raw.trim()}`;
  cliOutput.appendChild(echo);

  const out = document.createElement('div');
  if (CLI_RESPONSES[cmd]) {
    out.className = 'cli-line';
    out.textContent = CLI_RESPONSES[cmd];
  } else {
    out.className = 'cli-line cli-line--err';
    out.textContent = `Command not found: "${raw.trim()}". Type "help" to see available commands.`;
  }
  cliOutput.appendChild(out);
  cliOutput.scrollTop = cliOutput.scrollHeight;
};

cliForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  runCliCommand(cliInput.value);
  cliInput.value = '';
});

cliInput?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' && cmdHistory.length) {
    e.preventDefault();
    historyIdx = Math.min(historyIdx + 1, cmdHistory.length - 1);
    cliInput.value = cmdHistory[historyIdx];
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    historyIdx = Math.max(historyIdx - 1, -1);
    cliInput.value = historyIdx === -1 ? '' : cmdHistory[historyIdx];
  }
});

document.querySelectorAll('.cli-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    runCliCommand(chip.dataset.cmd);
    cliInput?.focus();
  });
});

/* ==========================================================================
   Ctrl+K / Cmd+K Command Palette
   ========================================================================== */
const palette = document.getElementById('cmd-palette');
const paletteInput = document.getElementById('palette-input');
const paletteList = document.getElementById('palette-list');
let activePaletteIdx = 0;

const copyText = async (val, label) => {
  try {
    await navigator.clipboard.writeText(val);
    showToast(`Copied ${label}`);
  } catch {
    showToast(val);
  }
};

const jumpTo = (selector) => {
  document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
};

const PALETTE_ACTIONS = [
  { label: 'Explore Selected Architecture', cat: 'Jump', run: () => jumpTo('#systems') },
  { label: 'Open EXPLAIN ANALYZE SQL Lab', cat: 'Jump', run: () => jumpTo('#lab') },
  { label: 'View Career Ledger (Experience)', cat: 'Jump', run: () => jumpTo('#experience') },
  { label: 'Open Interactive Terminal (CLI)', cat: 'Jump', run: () => { jumpTo('#cli'); setTimeout(() => cliInput?.focus(), 400); } },
  { label: 'Go to Contact', cat: 'Jump', run: () => jumpTo('#contact') },
  { label: 'Blueprint: DSPM Access Exposure Engine', cat: 'Blueprint', run: () => openBlueprint('dspm') },
  { label: 'Blueprint: Enterprise SSO & Passkey Auth', cat: 'Blueprint', run: () => openBlueprint('auth') },
  { label: 'Blueprint: B2B Reseller Console ($50K+)', cat: 'Blueprint', run: () => openBlueprint('reseller') },
  { label: 'Blueprint: Django 2.2 → 4.2 Migration', cat: 'Blueprint', run: () => openBlueprint('migration') },
  { label: 'Blueprint: Billing & CRM Sync Pipeline', cat: 'Blueprint', run: () => openBlueprint('billing') },
  { label: 'Blueprint: Async & Campaign Engine', cat: 'Blueprint', run: () => openBlueprint('async') },
  { label: 'Copy Email (shubhamkmishra409@gmail.com)', cat: 'Action', run: () => copyText('shubhamkmishra409@gmail.com', 'email') },
  { label: 'Copy Phone (+91 8810215362)', cat: 'Action', run: () => copyText('+918810215362', 'phone number') },
  { label: 'Toggle Light / Dark Theme', cat: 'Theme', run: toggleTheme },
  { label: 'Print / Save Resume PDF', cat: 'Action', run: () => window.print() },
  { label: 'Open GitHub (shubham409)', cat: 'External', run: () => window.open('https://github.com/shubham409', '_blank', 'noopener') },
  { label: 'Open LinkedIn (shubham409)', cat: 'External', run: () => window.open('https://linkedin.com/in/shubham409', '_blank', 'noopener') },
  { label: 'Open LeetCode (1600+)', cat: 'External', run: () => window.open('https://leetcode.com/u/shubham_409', '_blank', 'noopener') },
  { label: 'Open Codeforces (600+ solved)', cat: 'External', run: () => window.open('https://codeforces.com/profile/shubham_409', '_blank', 'noopener') },
];

let filteredActions = [...PALETTE_ACTIONS];

const renderPalette = () => {
  if (!paletteList) return;
  if (!filteredActions.length) {
    paletteList.innerHTML = `<li class="palette__empty">No matching actions</li>`;
    return;
  }
  paletteList.innerHTML = filteredActions
    .map(
      (a, idx) => `
      <li class="palette__item ${idx === activePaletteIdx ? 'is-selected' : ''}" role="option" data-idx="${idx}">
        <span>${a.label}</span>
        <span class="palette__cat">${a.cat}</span>
      </li>`
    )
    .join('');

  paletteList.querySelectorAll('.palette__item').forEach((item) => {
    item.addEventListener('click', () => {
      const action = filteredActions[Number(item.dataset.idx)];
      closePalette();
      action?.run();
    });
  });
};

const openPalette = () => {
  if (!palette) return;
  palette.hidden = false;
  paletteInput.value = '';
  filteredActions = [...PALETTE_ACTIONS];
  activePaletteIdx = 0;
  renderPalette();
  document.body.style.overflow = 'hidden';
  paletteInput.focus();
};

const closePalette = () => {
  if (!palette || palette.hidden) return;
  palette.hidden = true;
  document.body.style.overflow = '';
};

document.getElementById('cmd-trigger')?.addEventListener('click', openPalette);
document.querySelectorAll('[data-close-palette]').forEach((el) => el.addEventListener('click', closePalette));

paletteInput?.addEventListener('input', () => {
  const q = paletteInput.value.trim().toLowerCase();
  filteredActions = PALETTE_ACTIONS.filter((a) => `${a.label} ${a.cat}`.toLowerCase().includes(q));
  activePaletteIdx = 0;
  renderPalette();
});

paletteInput?.addEventListener('keydown', (e) => {
  if (!filteredActions.length) return;
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    activePaletteIdx = (activePaletteIdx + 1) % filteredActions.length;
    renderPalette();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    activePaletteIdx = (activePaletteIdx - 1 + filteredActions.length) % filteredActions.length;
    renderPalette();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    const action = filteredActions[activePaletteIdx];
    closePalette();
    action?.run();
  }
});

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    palette?.hidden ? openPalette() : closePalette();
  } else if (e.key === 'Escape') {
    closePalette();
    closeBlueprint();
    closeMenu();
  }
});

/* ==========================================================================
   Copy Buttons, Print Resume, Contact Form, Reveal & Count-Up
   ========================================================================== */
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const val = btn.dataset.copy;
    await copyText(val, val);
    const prev = btn.textContent;
    btn.textContent = 'Copied';
    setTimeout(() => { btn.textContent = prev; }, 1600);
  });
});

document.getElementById('print-resume-btn')?.addEventListener('click', () => {
  showToast('Opening print dialog — choose "Save as PDF"');
  setTimeout(() => window.print(), 250);
});

document.getElementById('contact-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('sender-name').value.trim();
  const email = document.getElementById('sender-email').value.trim();
  const subject = document.getElementById('sender-subject').value.trim();
  const message = document.getElementById('sender-message').value.trim();
  const body = `Hi Shubham,\n\n${message}\n\nBest,\n${name}\n(${email})`;
  showToast('Opening your email client…');
  window.location.href = `mailto:shubhamkmishra409@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const rev = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -24px 0px' });
  revealEls.forEach((el) => rev.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const counters = document.querySelectorAll('.impact-stat__num[data-count]');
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
        const p = Math.min((now - start) / 850, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(eased * target).toLocaleString('en-US') + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach((el) => cObs.observe(el));
}

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
