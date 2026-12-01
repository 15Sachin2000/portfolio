const menuDrawer = document.querySelector('.nav-drawer');
const menuButton = menuDrawer?.querySelector('summary');

menuDrawer?.querySelector('nav')?.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link) return;

  menuDrawer.open = false;
  if (!link.hash) return;

  const section = document.getElementById(link.hash.slice(1));
  if (section) {
    section.setAttribute('tabindex', '-1');
    section.focus({preventScroll: true});
  }
});

document.addEventListener('click', (event) => {
  if (menuDrawer?.open && !menuDrawer.contains(event.target)) {
    menuDrawer.open = false;
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuDrawer?.open) {
    menuDrawer.open = false;
    menuButton?.focus();
  }
});

window.matchMedia('(min-width: 780px)').addEventListener('change', () => {
  if (menuDrawer) menuDrawer.open = false;
});

/* ── Color Theme Toggle ── */
const themeToggle = document.querySelector('.theme-toggle');
let toggleThemeAction = null;

if (themeToggle && CSS.supports('color', 'light-dark(white, black)')) {
  const root = document.documentElement;
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const storageKey = 'portfolio-theme';

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
  } catch {
    // Allow switching themes for the current visit even if storage is blocked.
  }

  const activeTheme = () => root.dataset.theme || (systemDark.matches ? 'dark' : 'light');

  const updateThemeControl = () => {
    const dark = activeTheme() === 'dark';
    themeToggle.setAttribute('aria-pressed', String(dark));
    themeToggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    if (themeColor) {
      themeColor.content = getComputedStyle(document.body).backgroundColor;
    }
  };

  toggleThemeAction = () => {
    root.dataset.theme = activeTheme() === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(storageKey, root.dataset.theme);
    } catch {
      // Theme persists until reload if storage is blocked.
    }
    updateThemeControl();
  };

  themeToggle.addEventListener('click', toggleThemeAction);
  systemDark.addEventListener('change', updateThemeControl);
  updateThemeControl();
  themeToggle.hidden = false;
}

/* ── Production Case Studies Filter ── */
const filterBar = document.querySelector('.filter-bar');
const projectCards = Array.from(document.querySelectorAll('#professional-grid .work-card'));

if (filterBar && projectCards.length > 0) {
  filterBar.hidden = false;
  const buttons = Array.from(filterBar.querySelectorAll('.filter-chip'));

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.dataset.filter;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));

      projectCards.forEach((card) => {
        const categories = (card.dataset.categories || '').split(/\s+/);
        const visible = selected === 'all' || categories.includes(selected);
        card.classList.toggle('is-hidden', !visible);
      });
    });
  });
}

/* ── Experience Track Filter ── */
const expFilter = document.querySelector('.exp-filter');
const trackItems = Array.from(document.querySelectorAll('.swe2-bullets li[data-track]'));

if (expFilter && trackItems.length > 0) {
  expFilter.hidden = false;
  const trackButtons = Array.from(expFilter.querySelectorAll('[data-exp-track]'));

  trackButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.dataset.expTrack;
      trackButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));

      trackItems.forEach((item) => {
        const tracks = (item.dataset.track || '').split(/\s+/);
        const visible = selected === 'all' || tracks.includes(selected);
        item.classList.toggle('is-hidden', !visible);
      });
    });
  });
}

/* ── SSB Command Prep Browser Frame Preview Switcher ── */
const previewTabs = Array.from(document.querySelectorAll('.preview-tab'));
const previewPanels = Array.from(document.querySelectorAll('.preview-image'));

if (previewTabs.length > 0 && previewPanels.length > 0) {
  previewTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.previewTarget;
      previewTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      previewPanels.forEach((panel) => {
        panel.hidden = panel.dataset.previewPanel !== target;
      });
    });
  });
}

/* ── Accessible Architecture Inspector (<dialog>) ── */
const caseDialog = document.getElementById('case-dialog');
const caseDialogEyebrow = document.getElementById('case-dialog-eyebrow');
const caseDialogTitle = document.getElementById('case-dialog-title');
const caseDialogBody = document.getElementById('case-dialog-body');
const caseDialogCounter = document.getElementById('case-dialog-counter');
const caseTemplates = Array.from(document.querySelectorAll('template[data-case-id]'));
const caseIds = caseTemplates.map((tpl) => tpl.dataset.caseId);

let currentCaseIndex = 0;
let lastTriggerElement = null;

function openCaseStudy(caseId, triggerEl = null) {
  const index = caseIds.indexOf(caseId);
  if (index === -1 || !caseDialog) return;

  currentCaseIndex = index;
  const template = caseTemplates[index];
  if (triggerEl) lastTriggerElement = triggerEl;

  caseDialogEyebrow.textContent = template.dataset.eyebrow || '';
  caseDialogTitle.textContent = template.dataset.title || '';
  caseDialogCounter.textContent = `${index + 1} / ${caseIds.length}`;
  caseDialogBody.replaceChildren(template.content.cloneNode(true));
  caseDialogBody.scrollTop = 0;

  if (!caseDialog.open) {
    caseDialog.showModal();
  }
}

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-open-case]');
  if (!trigger) return;
  openCaseStudy(trigger.dataset.openCase, trigger);
});

caseDialog?.querySelector('.dialog-close')?.addEventListener('click', () => {
  caseDialog.close();
});

caseDialog?.querySelectorAll('[data-case-step]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const step = Number(btn.dataset.caseStep);
    const nextIndex = (currentCaseIndex + step + caseIds.length) % caseIds.length;
    openCaseStudy(caseIds[nextIndex]);
  });
});

caseDialog?.addEventListener('click', (event) => {
  if (event.target === caseDialog) {
    caseDialog.close();
  }
});

caseDialog?.addEventListener('close', () => {
  if (lastTriggerElement && document.contains(lastTriggerElement)) {
    lastTriggerElement.focus();
  }
  lastTriggerElement = null;
});

function syncCaseFromHash() {
  const raw = window.location.hash.slice(1);
  if (!raw) return;
  const normalized = raw.endsWith('-case') ? raw.slice(0, -5) : raw;
  const legacyMap = {
    screener: 'ia-screener',
    design: 'design-systems',
    admin: 'admin-pipeline',
    billing: 'billing-locks',
    search: 'search-crux',
    native: 'native-app',
    remote: 'computer-remote',
  };
  const targetId = legacyMap[normalized] || normalized;
  if (raw.endsWith('-case') && caseIds.includes(targetId)) {
    openCaseStudy(targetId);
  }
}

syncCaseFromHash();
window.addEventListener('hashchange', syncCaseFromHash);

/* ── Command Palette (⌘K / Ctrl+K) ── */
const cmdTrigger = document.querySelector('.cmd-trigger');
const cmdDialog = document.getElementById('cmd-dialog');
const cmdInput = document.getElementById('cmd-input');
const cmdList = document.getElementById('cmd-list');

const COMMANDS = [
  ...caseTemplates.map((tpl) => ({
    title: tpl.dataset.title || tpl.dataset.caseId,
    kind: 'Architecture',
    run: () => openCaseStudy(tpl.dataset.caseId),
  })),
  {title: 'Download Full-Stack Résumé (PDF)', kind: 'Résumé', run: () => window.open('assets/Sachin_Kanyal_FullStack_Resume.pdf', '_blank', 'noopener')},
  {title: 'Download Frontend Résumé (PDF)', kind: 'Résumé', run: () => window.open('assets/Sachin_Kanyal_Frontend_Resume.pdf', '_blank', 'noopener')},
  {title: 'Download React Native Résumé (PDF)', kind: 'Résumé', run: () => window.open('assets/Sachin_Kanyal_React_Native_Resume.pdf', '_blank', 'noopener')},
  {title: 'Open Computer Remote Site', kind: 'Project', run: () => window.open('https://computer-remote.vercel.app/', '_blank', 'noopener')},
  {title: 'Launch SSB Command Prep (Live App)', kind: 'Project', run: () => window.open('https://ssb-command-prep.vercel.app/', '_blank', 'noopener')},
  {title: 'View SSB Command Prep on GitHub', kind: 'Project', run: () => window.open('https://github.com/15Sachin2000/ssb-command-prep', '_blank', 'noopener')},
  {title: 'Jump to Overview & Measured Impact', kind: 'Section', run: () => document.getElementById('about')?.scrollIntoView()},
  {title: 'Jump to Production Engineering', kind: 'Section', run: () => document.getElementById('work')?.scrollIntoView()},
  {title: 'Jump to Independent Projects', kind: 'Section', run: () => document.getElementById('projects')?.scrollIntoView()},
  {title: 'Jump to Experience', kind: 'Section', run: () => document.getElementById('experience')?.scrollIntoView()},
  {title: 'Jump to Technical Skills', kind: 'Section', run: () => document.getElementById('skills')?.scrollIntoView()},
  {title: 'Jump to Contact', kind: 'Section', run: () => document.getElementById('contact')?.scrollIntoView()},
  {title: 'Copy email (2000sachinkanyal@gmail.com)', kind: 'Action', run: () => document.querySelector('.copy-email')?.click()},
  ...(toggleThemeAction ? [{title: 'Toggle Light / Dark theme', kind: 'Theme', run: () => toggleThemeAction()}] : []),
];

let filteredCommands = COMMANDS;
let selectedCmdIndex = 0;

function renderCommandList(query = '') {
  if (!cmdList) return;
  const q = query.trim().toLowerCase();
  filteredCommands = q
    ? COMMANDS.filter((item) => item.title.toLowerCase().includes(q) || item.kind.toLowerCase().includes(q))
    : COMMANDS;
  selectedCmdIndex = 0;

  if (filteredCommands.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'cmd-empty';
    empty.textContent = 'No matching sections or architecture studies.';
    cmdList.replaceChildren(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  filteredCommands.forEach((item, idx) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cmd-item';
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', String(idx === 0));

    const titleSpan = document.createElement('span');
    titleSpan.className = 'cmd-item-title';
    titleSpan.textContent = item.title;

    const kindSpan = document.createElement('span');
    kindSpan.className = 'cmd-item-kind';
    kindSpan.textContent = item.kind;

    btn.append(titleSpan, kindSpan);
    btn.addEventListener('click', () => executeCommand(idx));
    li.append(btn);
    fragment.append(li);
  });

  cmdList.replaceChildren(fragment);
}

function executeCommand(index) {
  const item = filteredCommands[index];
  if (!item) return;
  cmdDialog?.close();
  item.run();
}

function openCommandPalette() {
  if (!cmdDialog || !cmdInput) return;
  cmdInput.value = '';
  renderCommandList('');
  if (!cmdDialog.open) {
    cmdDialog.showModal();
  }
  cmdInput.focus();
}

if (cmdTrigger && cmdDialog) {
  cmdTrigger.hidden = false;
  cmdTrigger.addEventListener('click', openCommandPalette);

  cmdInput?.addEventListener('input', () => renderCommandList(cmdInput.value));

  cmdInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      cmdDialog.close();
      return;
    }
    if (filteredCommands.length === 0) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      selectedCmdIndex = (selectedCmdIndex + delta + filteredCommands.length) % filteredCommands.length;
      const items = cmdList.querySelectorAll('.cmd-item');
      items.forEach((el, idx) => {
        const active = idx === selectedCmdIndex;
        el.setAttribute('aria-selected', String(active));
        if (active) el.scrollIntoView({block: 'nearest'});
      });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      executeCommand(selectedCmdIndex);
    }
  });

  cmdDialog.addEventListener('click', (event) => {
    if (event.target === cmdDialog) cmdDialog.close();
  });

  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (cmdDialog.open) {
        cmdDialog.close();
      } else {
        openCommandPalette();
      }
    }
  });
}

/* ── Desktop Nav Scroll-Spy ── */
const navLinks = Array.from(document.querySelectorAll('.desktop-nav a'));
const trackedSections = navLinks
  .map((link) => ({link, section: document.getElementById(link.hash.slice(1))}))
  .filter((item) => item.section);

if ('IntersectionObserver' in window && trackedSections.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      const visibleEntry = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visibleEntry) return;

      navLinks.forEach((link) => {
        const isCurrent = link.hash.slice(1) === visibleEntry.target.id;
        if (isCurrent) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    },
    {rootMargin: '-25% 0px -60% 0px', threshold: [0.1, 0.3, 0.6]}
  );

  trackedSections.forEach(({section}) => observer.observe(section));
}

/* ── Copy Email Action ── */
const copyButton = document.querySelector('.copy-email');
const copyFeedback = document.querySelector('.copy-feedback');

if (copyButton && navigator.clipboard?.writeText) {
  let resetTimer;
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copyButton.dataset.email);
      copyButton.dataset.copied = 'true';
      copyButton.textContent = 'Copied';
      if (copyFeedback) copyFeedback.textContent = 'Email copied to clipboard.';
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyButton.removeAttribute('data-copied');
        copyButton.textContent = 'Copy email';
        if (copyFeedback) copyFeedback.textContent = '';
      }, 2200);
    } catch {
      window.location.href = `mailto:${copyButton.dataset.email}`;
    }
  });
} else if (copyButton) {
  copyButton.hidden = true;
}

/* ── Contact Form ── */
const contactForm = document.querySelector('.contact-form');

if (contactForm && typeof window.fetch === 'function') {
  const sendButton = contactForm.querySelector('button[type="submit"]');
  const status = contactForm.querySelector('.form-status');

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (sendButton.disabled) return;

    const emptyField = ['name', 'message']
      .map((name) => contactForm.elements.namedItem(name))
      .find((field) => !field.value.trim());

    if (emptyField) {
      status.dataset.state = 'error';
      status.textContent = emptyField.name === 'name' ? 'Enter your name.' : 'Enter a message.';
      emptyField.focus();
      return;
    }

    sendButton.disabled = true;
    status.dataset.state = 'pending';
    status.textContent = 'Sending your message…';

    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(Object.fromEntries(new FormData(contactForm))),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error('The contact service could not send the message.');
      }

      contactForm.reset();
      status.dataset.state = 'success';
      status.textContent = 'Message sent. I’ll be in touch.';
    } catch {
      status.dataset.state = 'error';
      status.textContent = 'Your message couldn’t be sent. Try again or use the email link.';
    } finally {
      sendButton.disabled = false;
    }
  });
}
