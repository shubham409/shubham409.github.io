/* ==========================================================================
   Theme Management
   ========================================================================== */
const root = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');
const THEME_KEY = 'skm-portfolio-theme';

const savedTheme = localStorage.getItem(THEME_KEY);
if (savedTheme === 'light' || savedTheme === 'dark') {
  root.setAttribute('data-theme', savedTheme);
} else if (window.matchMedia('(prefers-color-scheme: light)').matches) {
  root.setAttribute('data-theme', 'light');
}

themeToggle?.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  localStorage.setItem(THEME_KEY, next);
});

/* ==========================================================================
   Mobile Navigation Menu
   ========================================================================== */
const menuToggle = document.getElementById('menu-toggle');
const primaryNav = document.getElementById('primary-nav');

const closeMenu = () => {
  primaryNav?.classList.remove('is-open');
  menuToggle?.setAttribute('aria-expanded', 'false');
};

menuToggle?.addEventListener('click', () => {
  const isOpen = primaryNav.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

primaryNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeMenu);
});

/* ==========================================================================
   Active Nav Link Scroll Spy
   ========================================================================== */
const navLinks = Array.from(document.querySelectorAll('.nav__link'));
const spySections = navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

if ('IntersectionObserver' in window && spySections.length) {
  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
        });
      });
    },
    { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
  );

  spySections.forEach((section) => spyObserver.observe(section));
}

/* ==========================================================================
   Interactive Terminal Tabs
   ========================================================================== */
const terminalTabs = document.querySelectorAll('.terminal__tab');
const terminalPanels = document.querySelectorAll('.terminal__pane');

terminalTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const target = tab.getAttribute('data-tab');

    terminalTabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });

    terminalPanels.forEach((panel) => {
      const isMatch = panel.getAttribute('data-panel') === target;
      panel.classList.toggle('is-active', isMatch);
      panel.hidden = !isMatch;
    });
  });
});

/* ==========================================================================
   Experience Domain Filter (Enpass)
   ========================================================================== */
const filterChips = document.querySelectorAll('.filter-chip');
const enpassItems = document.querySelectorAll('#enpass-list li');

filterChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const filter = chip.getAttribute('data-filter');

    filterChips.forEach((c) => c.classList.toggle('is-active', c === chip));

    enpassItems.forEach((item) => {
      const category = item.getAttribute('data-category');
      const shouldShow = filter === 'all' || category === filter;
      item.classList.toggle('is-hidden', !shouldShow);
    });
  });
});

/* ==========================================================================
   Selected Systems Deep-Dive Modal
   ========================================================================== */
const SYSTEMS_DATA = {
  dspm: {
    company: 'Leegality · SDE II',
    title: 'DSPM Access Exposure Engine',
    problem:
      'Fintech clients needed clear visibility into over-permissioned database roles, users, and encryption gaps across deeply nested schemas, tables, and columns.',
    flow: [
      'Client DB Metadata',
      'Permission Analyzer',
      'Column & Table Scoring',
      'Background Workers',
      'Schema Aggregation',
      'Database Posture Score',
    ],
    highlights: [
      'Built access exposure detection analyzing database permissions at the schema, table, and column level across fintech clients.',
      'Surfaced over-permissioned roles and users to prioritize security remediation.',
      'Engineered background workers that compute both access exposure and encryption gap scores at each hierarchy level and roll them into a single database posture score.',
    ],
    tech: ['Python', 'PostgreSQL', 'Background Workers', 'DSPM', 'Security Analytics'],
  },
  reseller: {
    company: 'Enpass Technologies · Backend Developer',
    title: 'B2B Reseller Console',
    problem:
      'Enpass needed a self-serve enterprise channel platform so regional resellers could manage corporate clients and distribute licenses without manual engineering involvement.',
    flow: [
      'Reseller Portal API',
      'Auth & RBAC Layer',
      'License Allocation Engine',
      'Atomic DB Transactions',
      'Billing & Audit Sync',
    ],
    highlights: [
      'Designed and led end-to-end backend development including API contracts, relational data models, and data flow pipelines.',
      'Supported 10–20 active resellers distributing Enpass enterprise licenses to corporate clients.',
      'Directly contributed to $50K+ in subscription revenue through the reseller channel.',
    ],
    tech: ['Python', 'Django', 'DRF', 'PostgreSQL', 'JWT', 'REST APIs'],
  },
  auth: {
    company: 'Enpass Technologies · Backend Developer',
    title: 'Enterprise SSO & Passkey Auth',
    problem:
      'Enterprise B2B customers required modern, standards-compliant identity federation and passwordless access controls capable of securely scaling across thousands of admin accounts.',
    flow: [
      'Client Request',
      'Okta / Azure AD / Google SSO',
      'WebAuthn / Passkey Verify',
      'JWT Session Issuance',
      'Enterprise RBAC Guard',
    ],
    highlights: [
      'Implemented enterprise SSO integrations with Okta, Azure AD, and Google Workspace using SAML2 and OAuth 2.0.',
      'Shipped passwordless Passkey (WebAuthn) authentication alongside secure JWT-based session management.',
      'Secured access control for 5,000+ enterprise admins across B2B clients.',
    ],
    tech: ['SSO', 'SAML2', 'OAuth 2.0', 'WebAuthn / Passkey', 'JWT', 'Django', 'DRF'],
  },
  migration: {
    company: 'Enpass Technologies · Backend Developer',
    title: 'Zero-Downtime Migration & DB Tuning',
    problem:
      'A growing multi-app Django 2.2 monolith carried legacy dependencies and N+1 query bottlenecks that strained PostgreSQL performance under enterprise load.',
    flow: [
      'Silk & Debug Toolbar Profiling',
      'EXPLAIN ANALYZE Audit',
      'Composite Indexes & Bulk Ops',
      'App-by-App Refactor',
      'Django 4.2 Zero-Downtime Rollout',
    ],
    highlights: [
      'Led the Django 2.2 to 4.2 migration across 20+ Django apps and third-party libraries with zero downtime.',
      'Resolved N+1 queries and optimized APIs and admin endpoints via bulk operations, PostgreSQL aggregations, and composite indexes.',
      'Verified performance improvements with EXPLAIN ANALYZE, achieving a 4–10× reduction in query count across the system.',
    ],
    tech: ['Django 4.2', 'PostgreSQL', 'Django ORM', 'EXPLAIN ANALYZE', 'Silk', 'Grafana', 'Pytest'],
  },
  billing: {
    company: 'Enpass Technologies · Backend Developer',
    title: 'Billing & CRM Sync Pipeline',
    problem:
      'Sales, marketing, and finance teams lacked real-time, unified visibility across B2B subscription events, customer lifecycle updates, and revenue records.',
    flow: [
      'Paddle Webhooks',
      'Validation & Idempotency',
      'Internal Billing DB',
      'Async Sync Workers',
      'Pipedrive / HubSpot / ChartMogul',
    ],
    highlights: [
      'Onboarded Paddle as the B2B payment gateway for automated billing workflows and subscription management.',
      'Built resilient CRM integrations with Pipedrive, HubSpot, and ChartMogul.',
      'Synchronized data across 500+ business clients and 10,000+ financial records.',
    ],
    tech: ['Paddle', 'Pipedrive', 'HubSpot', 'ChartMogul', 'Celery', 'PostgreSQL', 'REST APIs'],
  },
  async: {
    company: 'Enpass Technologies · Backend Developer',
    title: 'Async Workflows & Campaign Engine',
    problem:
      'Running periodic operational jobs, high-volume targeted email campaigns, and concurrent state mutations reliably required fault-tolerant background processing and strict data integrity.',
    flow: [
      'Django Management Command',
      'Celery Queue (Redis / SQS)',
      'Retry & Backoff Workers',
      'DB Lock & Atomic Tx',
      '1M+ Users Notified',
    ],
    highlights: [
      'Built and maintained Celery periodic tasks, runtime async functions, and retry logic powering operations for 1M+ users.',
      'Implemented database-level locking and atomic transactions to eliminate race conditions under concurrent load.',
      'Engineered automated campaign email workflows reaching 1M+ users and 500+ business clients.',
    ],
    tech: ['Celery', 'Redis', 'AWS SQS', 'PostgreSQL', 'Docker', 'AWS Fargate'],
  },
};

const modal = document.getElementById('system-modal');
const modalCompany = document.getElementById('modal-company');
const modalTitle = document.getElementById('modal-title');
const modalProblem = document.getElementById('modal-problem');
const modalFlow = document.getElementById('modal-flow');
const modalHighlights = document.getElementById('modal-highlights');
const modalTech = document.getElementById('modal-tech');

let lastFocusedElement = null;

const openSystemModal = (key) => {
  const data = SYSTEMS_DATA[key];
  if (!data || !modal) return;

  lastFocusedElement = document.activeElement;
  modalCompany.textContent = data.company;
  modalTitle.textContent = data.title;
  modalProblem.textContent = data.problem;

  modalFlow.innerHTML = '';
  data.flow.forEach((step, idx) => {
    const node = document.createElement('span');
    node.className = 'arch-node';
    node.textContent = step;
    modalFlow.appendChild(node);
    if (idx < data.flow.length - 1) {
      const arrow = document.createElement('span');
      arrow.className = 'arch-arrow';
      arrow.textContent = '→';
      arrow.setAttribute('aria-hidden', 'true');
      modalFlow.appendChild(arrow);
    }
  });

  modalHighlights.innerHTML = '';
  data.highlights.forEach((item) => {
    const li = document.createElement('li');
    li.textContent = item;
    modalHighlights.appendChild(li);
  });

  modalTech.innerHTML = '';
  data.tech.forEach((tech) => {
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = tech;
    modalTech.appendChild(tag);
  });

  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  document.getElementById('modal-close')?.focus();
};

const closeSystemModal = () => {
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.style.overflow = '';
  lastFocusedElement?.focus();
};

document.querySelectorAll('.system-card[data-system]').forEach((card) => {
  card.addEventListener('click', () => openSystemModal(card.getAttribute('data-system')));
});

document.querySelectorAll('[data-close-modal]').forEach((el) => {
  el.addEventListener('click', closeSystemModal);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeSystemModal();
    closeMenu();
  }
});

/* ==========================================================================
   Toast Helper & Copy Email
   ========================================================================== */
const toast = document.getElementById('toast');
let toastTimer;

const showToast = (message) => {
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2600);
};

const copyEmailBtn = document.getElementById('copy-email-btn');
copyEmailBtn?.addEventListener('click', async () => {
  const email = copyEmailBtn.getAttribute('data-email');
  try {
    await navigator.clipboard.writeText(email);
    copyEmailBtn.textContent = 'Copied!';
    showToast(`Copied ${email} to clipboard`);
    setTimeout(() => {
      copyEmailBtn.textContent = 'Copy';
    }, 1800);
  } catch {
    showToast('Email: ' + email);
  }
});

/* ==========================================================================
   Contact Form -> Prefilled mailto:
   ========================================================================== */
const contactForm = document.getElementById('contact-form');
contactForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('sender-name').value.trim();
  const email = document.getElementById('sender-email').value.trim();
  const subject = document.getElementById('sender-subject').value.trim();
  const message = document.getElementById('sender-message').value.trim();

  const body = `Hi Shubham,\n\n${message}\n\nBest regards,\n${name}\n(${email})`;
  const mailtoUrl = `mailto:shubhamkmishra409@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  showToast('Opening your email client…');
  window.location.href = mailtoUrl;
});

/* ==========================================================================
   Scroll Reveal & Dynamic Footer Year
   ========================================================================== */
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  revealEls.forEach((el) => revealObserver.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

/* ==========================================================================
   Subtle Metric Count-Up Animation
   ========================================================================== */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const counterEls = document.querySelectorAll('.metric-card__value[data-count]');

if (!prefersReducedMotion && 'IntersectionObserver' in window && counterEls.length) {
  const animateCount = (el) => {
    const target = Number(el.getAttribute('data-count'));
    const suffix = el.getAttribute('data-suffix') || '';
    if (!Number.isFinite(target) || target <= 1) return;

    const duration = 900;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = current.toLocaleString('en-US') + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  const countObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.4 }
  );

  counterEls.forEach((el) => countObserver.observe(el));
}
