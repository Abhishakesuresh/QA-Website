/** Module 3 – Keyboard & Accessibility */
const AccessibilityModule = {
  _focused: [],
  _handlers: {},

  init(container) {
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">♿ Module 3</div>
          <h2>Keyboard & Accessibility</h2>
          <p>Tab navigation, keyboard shortcuts, ARIA compliance, contrast checks, and screen reader simulation.</p>
        </div>

        <div class="grid grid-2 gap-lg">
          <!-- Tab Navigation -->
          <div class="card">
            <div class="card-header"><div class="card-title">⌨️ Tab Navigation Visualizer</div></div>
            <p class="text-sm text-muted mb-md">Click into the box below, then press Tab to move through elements. Focus path is tracked in real-time.</p>
            <div id="tab-focus-area" style="border:1.5px dashed var(--border-color);border-radius:var(--radius-md);padding:1.25rem">
              <div class="form-group">
                <label class="form-label" for="acc-input1">First Name</label>
                <input type="text" id="acc-input1" class="form-input" placeholder="Tab to next →" aria-label="First Name" />
              </div>
              <div class="form-group">
                <label class="form-label" for="acc-input2">Last Name</label>
                <input type="text" id="acc-input2" class="form-input" placeholder="Tab to next →" aria-label="Last Name" />
              </div>
              <div class="form-group">
                <label class="form-label" for="acc-select">Role</label>
                <select id="acc-select" class="form-select" aria-label="Select Role">
                  <option>QA Engineer</option><option>SDET</option><option>Developer</option>
                </select>
              </div>
              <div class="flex gap-sm">
                <button class="btn btn-primary" id="acc-submit" aria-label="Submit form">Submit</button>
                <button class="btn btn-ghost" id="acc-cancel" aria-label="Cancel form">Cancel</button>
              </div>
            </div>
            <div class="mt-md">
              <div class="text-sm font-bold mb-xs">Focus Path:</div>
              <div class="focus-path" id="focus-path" aria-live="polite" aria-label="Focus navigation path">Click into the form above and press Tab</div>
            </div>
            <button class="btn btn-ghost btn-sm mt-sm" onclick="AccessibilityModule.clearFocusPath()">Clear Path</button>
          </div>

          <!-- Keyboard Shortcuts -->
          <div class="card">
            <div class="card-header">
              <div class="card-title">⚡ Keyboard Shortcut Tester</div>
              <span class="badge badge-info">Press any shortcut</span>
            </div>
            <div id="shortcut-list">
              ${[
                { keys:['Ctrl','K'], desc:'Open module search', id:'ctrl-k' },
                { keys:['Ctrl','S'], desc:'Save (simulated)', id:'ctrl-s' },
                { keys:['Esc'], desc:'Close dialogs / cancel', id:'esc' },
                { keys:['Enter'], desc:'Submit focused form', id:'enter' },
                { keys:['Ctrl','Z'], desc:'Undo last action', id:'ctrl-z' },
                { keys:['Ctrl','Shift','D'], desc:'Toggle dark mode', id:'ctrl-d' },
                { keys:['F1'], desc:'Open help panel', id:'f1' },
                { keys:['Alt','←'], desc:'Go back', id:'alt-back' },
                { keys:['Tab'], desc:'Move focus forward', id:'tab' },
                { keys:['Shift','Tab'], desc:'Move focus backward', id:'shift-tab' },
              ].map(s => `
                <div class="shortcut-card" id="shortcut-${s.id}">
                  <span class="shortcut-label">${s.desc}</span>
                  <div class="kbd-combo">${s.keys.map(k=>`<span class="kbd">${k}</span>`).join('<span style="font-size:0.7rem;color:var(--text-muted)">+</span>')}</div>
                </div>
              `).join('')}
            </div>
            <div class="alert alert-info mt-md" id="shortcut-fired" style="display:none" aria-live="polite"></div>
          </div>
        </div>

        <div class="grid grid-2 gap-lg mt-lg">
          <!-- ARIA Labels showcase -->
          <div class="card">
            <div class="card-header"><div class="card-title">🏷️ ARIA Labels & Roles</div></div>
            <div class="flex flex-col gap-md">
              <div>
                <div class="text-sm text-muted mb-sm">Navigation (role="navigation")</div>
                <nav role="navigation" aria-label="Sample navigation" style="display:flex;gap:0.5rem;flex-wrap:wrap">
                  <a href="#" class="btn btn-ghost btn-sm" role="link" aria-current="page">Home</a>
                  <a href="#" class="btn btn-ghost btn-sm" role="link">Products</a>
                  <a href="#" class="btn btn-ghost btn-sm" role="link">About</a>
                </nav>
              </div>
              <div>
                <div class="text-sm text-muted mb-sm">Alert Banner (role="alert")</div>
                <div role="alert" aria-live="assertive" class="alert alert-danger">🚨 This is a live alert region — screen readers announce this immediately.</div>
              </div>
              <div>
                <div class="text-sm text-muted mb-sm">Progress (role="progressbar")</div>
                <div role="progressbar" aria-valuenow="65" aria-valuemin="0" aria-valuemax="100" aria-label="Test completion 65%">
                  <div class="progress-bar"><div class="progress-fill green" style="width:65%"></div></div>
                  <div class="text-xs text-muted mt-xs text-right">65% complete</div>
                </div>
              </div>
              <div>
                <div class="text-sm text-muted mb-sm">Button States</div>
                <div class="flex gap-sm flex-wrap">
                  <button class="btn btn-primary" aria-pressed="false" id="toggle-btn" onclick="AccessibilityModule.toggleBtn(this)">Toggle Off</button>
                  <button class="btn btn-secondary" aria-expanded="false" aria-controls="collapsible-region" onclick="AccessibilityModule.toggleExpand(this)">Expand Region ▾</button>
                </div>
                <div id="collapsible-region" hidden style="margin-top:0.75rem;padding:0.875rem;background:var(--bg-tertiary);border-radius:var(--radius-md);font-size:0.875rem">
                  This region is expandable. Screen readers announce aria-expanded state changes.
                </div>
              </div>
              <div>
                <div class="text-sm text-muted mb-sm">Live Region (aria-live)</div>
                <div class="flex gap-sm">
                  <button class="btn btn-info btn-sm" onclick="AccessibilityModule.announcePolite()">Polite Announce</button>
                  <button class="btn btn-danger btn-sm" onclick="AccessibilityModule.announceAssertive()">Assertive Announce</button>
                </div>
                <div aria-live="polite" aria-atomic="true" id="aria-live-polite" class="text-sm text-muted mt-xs" style="min-height:1.2em"></div>
                <div aria-live="assertive" aria-atomic="true" id="aria-live-assertive" class="text-sm text-danger" style="min-height:1.2em"></div>
              </div>
            </div>
          </div>

          <!-- Color Contrast -->
          <div class="card">
            <div class="card-header"><div class="card-title">🎨 Color Contrast Checker</div></div>
            <p class="text-sm text-muted mb-md">WCAG AA requires 4.5:1 for body text, 3:1 for large text and UI components.</p>
            ${[
              { bg:'#0d0f1a', fg:'#f0f2ff', label:'Primary text on dark bg', ratio:'14.2:1', pass:true },
              { bg:'#0d0f1a', fg:'#a0a8cc', label:'Secondary text on dark bg', ratio:'7.4:1', pass:true },
              { bg:'#0d0f1a', fg:'#6b7299', label:'Muted text on dark bg', ratio:'3.9:1', pass:false, warn:true },
              { bg:'#6366f1', fg:'#ffffff', label:'White on accent purple', ratio:'4.8:1', pass:true },
              { bg:'#ffffff', fg:'#f5f5f5', label:'Light gray on white', ratio:'1.05:1', pass:false },
              { bg:'#10b981', fg:'#000000', label:'Black on success green', ratio:'8.7:1', pass:true },
              { bg:'#ef4444', fg:'#ffffff', label:'White on danger red', ratio:'4.1:1', pass:false, warn:true },
              { bg:'#1e2340', fg:'#818cf8', label:'Accent on card bg', ratio:'5.2:1', pass:true },
            ].map(c => `
              <div class="contrast-swatch">
                <div class="swatch-preview" style="background:${c.bg};color:${c.fg}">Aa</div>
                <div class="flex-1">
                  <div class="text-sm">${c.label}</div>
                  <div class="flex items-center gap-sm mt-xs">
                    <span class="contrast-ratio" style="color:${c.pass?'var(--accent-green)':c.warn?'var(--accent-yellow)':'var(--accent-red)'}">${c.ratio}</span>
                    <span class="badge badge-${c.pass?'success':c.warn?'warning':'danger'}">${c.pass?'✓ PASS':c.warn?'⚠ AA Large':' FAIL'}</span>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Screen Reader Simulation -->
        <div class="card mt-lg">
          <div class="card-header">
            <div class="card-title">🔊 Screen Reader Simulation</div>
            <button class="btn btn-primary btn-sm" onclick="AccessibilityModule.readPage()">▶ Read Page</button>
          </div>
          <div class="grid grid-2 gap-md">
            <div>
              <div class="text-sm text-muted mb-sm">Announce Queue</div>
              <div class="log-container" id="sr-log" style="max-height:200px">
                <div class="text-muted text-sm" style="padding:1rem">Press "Read Page" to simulate screen reader output</div>
              </div>
            </div>
            <div>
              <div class="text-sm text-muted mb-sm">Missing ARIA Scenarios (test these)</div>
              <div class="flex flex-col gap-sm">
                <div class="bug-card" style="padding:0.75rem">
                  <div class="bug-card-label">Missing Alt</div>
                  <img src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='40' viewBox='0 0 60 40'><rect width='60' height='40' fill='%23374151'/><text x='50%' y='50%' font-size='10' fill='%23fff' text-anchor='middle' dy='.3em'>IMG</text></svg>" style="border-radius:4px" />
                  <div class="text-xs text-danger mt-xs">❌ No alt attribute — inaccessible to screen readers</div>
                </div>
                <div class="bug-card" style="padding:0.75rem">
                  <div class="bug-card-label">Unlabeled Button</div>
                  <button class="btn btn-ghost btn-sm">🗑️</button>
                  <div class="text-xs text-danger mt-xs">❌ Icon-only button with no aria-label</div>
                </div>
                <div class="bug-card" style="padding:0.75rem">
                  <div class="bug-card-label">Good Button</div>
                  <button class="btn btn-ghost btn-sm" aria-label="Delete item">🗑️</button>
                  <div class="text-xs text-success mt-xs">✅ Same button with aria-label="Delete item"</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    this.initFocusTracker(container);
    this.initKeyboardListeners();
  },

  initFocusTracker(container) {
    const area = container.querySelector('#tab-focus-area');
    if (!area) return;
    const path = document.getElementById('focus-path');
    area.querySelectorAll('input, select, button').forEach(el => {
      el.addEventListener('focus', () => {
        const label = el.getAttribute('aria-label') || el.id || el.tagName.toLowerCase();
        this._focused.push(label);
        if (path) {
          const steps = this._focused.map((f,i) => `<span class="focus-step">${f}</span>${i<this._focused.length-1?'<span class="focus-arrow">→</span>':''}`).join('');
          path.innerHTML = steps || 'Click into the form above and press Tab';
        }
      });
    });
  },

  clearFocusPath() { this._focused = []; const p=document.getElementById('focus-path'); if(p) p.innerHTML='Click into the form above and press Tab'; },

  initKeyboardListeners() {
    const handler = e => {
      const shortcuts = {
        'ctrl+k': 'ctrl-k', 'ctrl+s': 'ctrl-s', 'Escape': 'esc',
        'ctrl+z': 'ctrl-z', 'ctrl+shift+d': 'ctrl-d', 'F1': 'f1',
        'alt+ArrowLeft': 'alt-back', 'Tab': 'tab', 'shift+Tab': 'shift-tab',
      };
      let key = '';
      if (e.ctrlKey && e.shiftKey) key = `ctrl+shift+${e.key.toLowerCase()}`;
      else if (e.ctrlKey) key = `ctrl+${e.key.toLowerCase()}`;
      else if (e.altKey) key = `alt+${e.key}`;
      else if (e.shiftKey && e.key==='Tab') key = 'shift+Tab';
      else key = e.key;

      const shortcutId = shortcuts[key];
      if (shortcutId) {
        const el = document.getElementById(`shortcut-${shortcutId}`);
        if (el) {
          el.classList.add('shortcut-triggered');
          setTimeout(() => el.classList.remove('shortcut-triggered'), 800);
        }
        const fired = document.getElementById('shortcut-fired');
        if (fired) { fired.style.display='flex'; fired.textContent = `✅ Shortcut detected: ${key}`; setTimeout(()=>fired.style.display='none', 2000); }
      }
    };
    document.addEventListener('keydown', handler);
    this._handlers.keyboard = handler;
  },

  toggleBtn(btn) {
    const pressed = btn.getAttribute('aria-pressed') === 'true';
    btn.setAttribute('aria-pressed', !pressed);
    btn.textContent = pressed ? 'Toggle Off' : 'Toggle On';
    btn.className = pressed ? 'btn btn-primary' : 'btn btn-success';
  },

  toggleExpand(btn) {
    const region = document.getElementById('collapsible-region');
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', !expanded);
    btn.textContent = expanded ? 'Expand Region ▾' : 'Collapse Region ▴';
    region.hidden = expanded;
  },

  announcePolite() {
    const el = document.getElementById('aria-live-polite');
    if(el) { el.textContent = ''; setTimeout(()=>el.textContent='Polite announcement: Data loaded successfully at '+new Date().toLocaleTimeString(), 100); }
  },

  announceAssertive() {
    const el = document.getElementById('aria-live-assertive');
    if(el) { el.textContent = ''; setTimeout(()=>el.textContent='ASSERTIVE: Critical error — please review form errors immediately!', 100); }
  },

  readPage() {
    const log = document.getElementById('sr-log');
    if (!log) return;
    const announcements = [
      '[PAGE]: Keyboard and Accessibility Module — main landmark',
      '[HEADING 2]: Keyboard & Accessibility',
      '[PARAGRAPH]: Tab navigation, keyboard shortcuts, ARIA compliance…',
      '[REGION]: Tab Navigation Visualizer',
      '[LABEL]: First Name — edit text',
      '[LABEL]: Last Name — edit text',
      '[LABEL]: Role — combobox, collapsed',
      '[BUTTON]: Submit — button',
      '[BUTTON]: Cancel — button',
      '[REGION]: Color Contrast Checker',
      '[IMAGE]: Missing alt attribute — image (no accessible name)',
      '[BUTTON]: Delete item — button',
      '[ALERT]: This is a live alert region…',
      '[PROGRESSBAR]: Test completion 65% — 65 of 100',
    ];
    log.innerHTML = '';
    announcements.forEach((msg, i) => {
      setTimeout(() => {
        const line = document.createElement('div');
        line.className = 'log-line';
        line.innerHTML = `<span class="log-ts">${Utils.formatTime()}</span><span class="log-level INFO">SR</span><span class="log-msg">${msg}</span>`;
        log.appendChild(line);
        log.scrollTop = log.scrollHeight;
      }, i * 300);
    });
    ActivityLog.add('info', 'Screen reader simulation started');
  },
};
