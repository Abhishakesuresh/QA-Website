/**
 * TestSphere – Core Framework
 * js/core.js
 *
 * AuthManager, SessionManager, Router, ToastManager, ThemeManager
 */

/* ════════════════════════════════════════════
   TOAST MANAGER
   ════════════════════════════════════════════ */
const Toast = (() => {
  const icons = {
    success: `<svg viewBox="0 0 20 20" fill="currentColor" width="20" height="20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>`,
    error:   `<svg viewBox="0 0 20 20" fill="currentColor" width="20" height="20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/></svg>`,
    warning: `<svg viewBox="0 0 20 20" fill="currentColor" width="20" height="20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>`,
    info:    `<svg viewBox="0 0 20 20" fill="currentColor" width="20" height="20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/></svg>`,
  };

  const show = (type, title, message, duration = 4000) => {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'polite');
    toast.innerHTML = `
      <span class="toast-icon ${type}" aria-hidden="true">${icons[type] || icons.info}</span>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        ${message ? `<div class="toast-message">${message}</div>` : ''}
      </div>
      <button class="toast-close" aria-label="Dismiss notification">✕</button>
    `;

    const remove = () => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    };
    toast.querySelector('.toast-close').addEventListener('click', remove);
    container.appendChild(toast);

    if (duration > 0) setTimeout(remove, duration);
    return toast;
  };

  return {
    success: (title, msg, d) => show('success', title, msg, d),
    error:   (title, msg, d) => show('error', title, msg, d),
    warning: (title, msg, d) => show('warning', title, msg, d),
    info:    (title, msg, d) => show('info', title, msg, d),
  };
})();


/* ════════════════════════════════════════════
   AUTH MANAGER
   ════════════════════════════════════════════ */
const Auth = (() => {
  const KEYS = { token: 'ts_token', user: 'ts_user', sessionId: 'ts_session', remember: 'ts_remember' };

  const save = (token, user, sessionId, remember) => {
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(KEYS.token, token);
    storage.setItem(KEYS.user, JSON.stringify(user));
    storage.setItem(KEYS.sessionId, sessionId);
    if (remember) localStorage.setItem(KEYS.remember, '1');
  };

  const getToken = () => sessionStorage.getItem(KEYS.token) || localStorage.getItem(KEYS.token);
  const getUser  = () => {
    const raw = sessionStorage.getItem(KEYS.user) || localStorage.getItem(KEYS.user);
    try { return raw ? JSON.parse(raw) : null; } catch { return null; }
  };
  const getSessionId = () => sessionStorage.getItem(KEYS.sessionId) || localStorage.getItem(KEYS.sessionId);

  const isLoggedIn = () => {
    const token = getToken();
    if (!token) return false;
    if (Utils.jwtIsExpired(token)) { logout(); return false; }
    return true;
  };

  const logout = () => {
    [localStorage, sessionStorage].forEach(s => {
      Object.values(KEYS).forEach(k => s.removeItem(k));
    });
    window.dispatchEvent(new Event('ts:logout'));
  };

  const login = async (email, password, rememberMe = false) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, rememberMe }),
    });
    const data = await res.json();
    if (data.success) {
      save(data.data.token, data.data.user, data.data.sessionId, rememberMe);
      window.dispatchEvent(new CustomEvent('ts:login', { detail: data.data }));
    }
    return { ok: data.success, status: res.status, data };
  };

  const signup = async (name, email, password, confirmPassword) => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, confirmPassword }),
    });
    const data = await res.json();
    return { ok: data.success, status: res.status, data };
  };

  const authHeader = () => {
    const token = getToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  };

  const requiresAuth = () => {
    if (!isLoggedIn()) {
      window.location.href = 'index.html';
      return false;
    }
    return true;
  };

  return { login, logout, signup, isLoggedIn, getToken, getUser, getSessionId, authHeader, requiresAuth, save, KEYS };
})();


/* ════════════════════════════════════════════
   SESSION TIMER
   ════════════════════════════════════════════ */
const SessionTimer = (() => {
  let remaining = 0;       // seconds
  let intervalId = null;
  let totalDuration = 3600; // 1 hour

  const timerEl = () => document.getElementById('session-timer');
  const timerVal = () => document.getElementById('session-timer-val');

  const format = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const update = () => {
    const el = timerEl();
    const val = timerVal();
    if (!el || !val) return;
    val.textContent = format(remaining);
    el.classList.remove('warning', 'danger');
    if (remaining <= 60) el.classList.add('danger');
    else if (remaining <= 300) el.classList.add('warning');
  };

  const stop = () => { clearInterval(intervalId); intervalId = null; };

  const start = (durationSecs = 3600) => {
    stop();
    totalDuration = durationSecs;
    remaining = durationSecs;
    update();
    intervalId = setInterval(() => {
      remaining--;
      update();
      if (remaining <= 0) {
        stop();
        window.dispatchEvent(new Event('ts:session-timeout'));
      }
      if (remaining === 300) Toast.warning('Session Expiring', 'Your session expires in 5 minutes.');
      if (remaining === 60) Toast.error('Session Expiring', 'Your session expires in 1 minute!');
    }, 1000);
  };

  const reset = () => start(totalDuration);
  const setDuration = (s) => start(s);
  const getRemaining = () => remaining;

  return { start, stop, reset, setDuration, getRemaining };
})();


/* ════════════════════════════════════════════
   THEME MANAGER
   ════════════════════════════════════════════ */
const ThemeManager = (() => {
  const STORAGE_KEY = 'ts_theme';

  const get = () => localStorage.getItem(STORAGE_KEY) || 'dark';

  const apply = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);
    const btn = document.getElementById('theme-toggle');
    if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
  };

  const toggle = () => apply(get() === 'dark' ? 'light' : 'dark');

  const init = () => apply(get());

  return { init, toggle, get, apply };
})();


/* ════════════════════════════════════════════
   ACTIVITY LOGGER (Dashboard feed)
   ════════════════════════════════════════════ */
const ActivityLog = (() => {
  const entries = [];
  const max = 100;

  const icons = {
    success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️',
    login: '🔑', logout: '🚪', payment: '💳', order: '📦', api: '🔌',
  };

  const add = (type, message, detail = '') => {
    const entry = { id: Utils.uuid(), type, message, detail, time: Utils.formatTime() };
    entries.unshift(entry);
    if (entries.length > max) entries.pop();
    window.dispatchEvent(new CustomEvent('ts:activity', { detail: entry }));
    return entry;
  };

  const get = (limit = 50) => entries.slice(0, limit);
  const clear = () => { entries.length = 0; };
  const icon  = (type) => icons[type] || '📋';

  return { add, get, clear, icon };
})();


/* ════════════════════════════════════════════
   ROUTER (Module switcher)
   ════════════════════════════════════════════ */
const Router = (() => {
  let currentModule = null;
  const moduleLoaders = {};

  const register = (id, loaderFn) => { moduleLoaders[id] = loaderFn; };

  const navigateTo = async (moduleId) => {
    if (moduleId === currentModule) return;

    const loaderFn = moduleLoaders[moduleId];
    if (!loaderFn) { console.warn(`No loader for module: ${moduleId}`); return; }

    currentModule = moduleId;

    // Update sidebar active state
    document.querySelectorAll('.nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.module === moduleId);
    });

    // Update breadcrumb
    const activeLink = document.querySelector(`[data-module="${moduleId}"]`);
    const label = activeLink?.querySelector('.nav-label')?.textContent || moduleId;
    const breadcrumb = document.getElementById('breadcrumb-current');
    if (breadcrumb) breadcrumb.textContent = label;

    // Animate out
    const content = document.getElementById('module-content');
    if (content) {
      content.style.opacity = '0';
      content.style.transform = 'translateY(8px)';
    }
    await Utils.sleep(150);

    // Load
    if (content) {
      content.innerHTML = `<div class="spinner-page"><div class="spinner spinner-lg"></div></div>`;
    }

    try {
      await loaderFn(content);
    } catch (err) {
      console.error('Module load error:', err);
      if (content) content.innerHTML = `<div class="alert alert-danger"><span>⚠️</span> Failed to load module: ${err.message}</div>`;
    }

    // Animate in
    if (content) {
      content.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      content.style.opacity = '1';
      content.style.transform = 'translateY(0)';
    }

    // Update hash
    history.replaceState(null, '', `#${moduleId}`);
    ActivityLog.add('info', `Navigated to: ${label}`);
  };

  const getCurrent = () => currentModule;

  return { register, navigateTo, getCurrent };
})();


/* ════════════════════════════════════════════
   GLOBAL LOADER
   ════════════════════════════════════════════ */
const GlobalLoader = {
  show: (msg = 'Loading...') => {
    const el = document.getElementById('global-loader');
    const txt = document.getElementById('global-loader-text');
    if (el) el.classList.add('visible');
    if (txt) txt.textContent = msg;
  },
  hide: () => {
    const el = document.getElementById('global-loader');
    if (el) el.classList.remove('visible');
  },
};


/* ════════════════════════════════════════════
   CONTEXT MENU
   ════════════════════════════════════════════ */
const ContextMenu = (() => {
  let menuEl = null;

  const hide = () => {
    if (menuEl) menuEl.classList.remove('visible');
  };

  document.addEventListener('click', hide);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });

  const show = (x, y, items) => {
    menuEl = document.getElementById('context-menu');
    if (!menuEl) return;
    menuEl.innerHTML = items.map(item => {
      if (item === 'divider') return '<div class="context-divider"></div>';
      return `<div class="context-item ${item.danger ? 'danger' : ''}" data-action="${item.action || ''}">${item.icon ? item.icon + ' ' : ''}${item.label}</div>`;
    }).join('');

    menuEl.querySelectorAll('.context-item').forEach((el, i) => {
      const item = items.filter(it => it !== 'divider')[i];
      if (item?.handler) el.addEventListener('click', () => { hide(); item.handler(); });
    });

    menuEl.style.left = `${Math.min(x, window.innerWidth - 200)}px`;
    menuEl.style.top  = `${Math.min(y, window.innerHeight - (items.length * 36 + 20))}px`;
    menuEl.classList.add('visible');
  };

  return { show, hide };
})();


/* ════════════════════════════════════════════
   ACCORDION INIT
   ════════════════════════════════════════════ */
const initAccordions = (root = document) => {
  root.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.closest('.accordion-item');
      item.classList.toggle('open');
    });
  });
};


/* ════════════════════════════════════════════
   TABS INIT
   ════════════════════════════════════════════ */
const initTabs = (root = document) => {
  root.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.closest('[data-tabs]') || btn.parentElement;
      const target = btn.dataset.tab;
      group.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const panels = btn.closest('.card, .module-section, [data-tab-panels]')?.querySelectorAll('.tab-panel') || [];
      panels.forEach(p => p.classList.toggle('active', p.id === target || p.dataset.tab === target));
    });
  });
};


/* ════════════════════════════════════════════
   SWITCH INIT
   ════════════════════════════════════════════ */
const initSwitches = (root = document) => {
  root.querySelectorAll('.switch input[type="checkbox"]').forEach(input => {
    const track = input.nextElementSibling;
    if (!track) return;
    const thumb = document.createElement('div');
    thumb.className = 'switch-thumb';
    track.appendChild(thumb);
  });
};


/* ════════════════════════════════════════════
   SIDEBAR LOGIC
   ════════════════════════════════════════════ */
const SidebarManager = (() => {
  const COLLAPSED_KEY = 'ts_sidebar_collapsed';

  const toggle = () => {
    const sidebar = document.getElementById('sidebar');
    const main = document.getElementById('main-content');
    const isCollapsed = sidebar.classList.toggle('collapsed');
    main.classList.toggle('sidebar-collapsed', isCollapsed);
    localStorage.setItem(COLLAPSED_KEY, isCollapsed ? '1' : '0');
  };

  const init = () => {
    const sidebar = document.getElementById('sidebar');
    const main = document.getElementById('main-content');
    const overlay = document.getElementById('sidebar-overlay');
    const isCollapsed = localStorage.getItem(COLLAPSED_KEY) === '1';
    if (isCollapsed) { sidebar.classList.add('collapsed'); main?.classList.add('sidebar-collapsed'); }

    // Search filter
    const searchInput = sidebar?.querySelector('.sidebar-search input');
    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce(e => {
        const q = e.target.value.toLowerCase();
        document.querySelectorAll('.nav-item').forEach(item => {
          const label = item.querySelector('.nav-label')?.textContent.toLowerCase() || '';
          item.style.display = (!q || label.includes(q)) ? '' : 'none';
        });
        document.querySelectorAll('.nav-section-label').forEach(label => {
          label.style.display = q ? 'none' : '';
        });
      }, 200));
    }

    // Mobile
    const mobileToggle = document.getElementById('mobile-sidebar-toggle');
    if (mobileToggle && overlay) {
      mobileToggle.addEventListener('click', () => {
        sidebar.classList.toggle('mobile-open');
        overlay.classList.toggle('visible');
      });
      overlay.addEventListener('click', () => {
        sidebar.classList.remove('mobile-open');
        overlay.classList.remove('visible');
      });
    }
  };

  return { toggle, init };
})();
