/** Module 2 – UI Testing */
const UITestingModule = {
  init(container) {
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">🖥️ Module 2</div>
          <h2>UI Testing Module</h2>
          <p>Practice interacting with forms, drag & drop, sliders, dropdowns, file upload, toasts, and intentional UI bugs.</p>
        </div>

        <div class="tabs mb-lg" style="border-bottom:1px solid var(--border-subtle)">
          ${['forms','kanban','controls','upload','broken'].map((t,i) => `<button class="tab-btn${i===0?' active':''}" onclick="UITestingModule.showTab('${t}',this)">${t.charAt(0).toUpperCase()+t.slice(1)}</button>`).join('')}
        </div>

        <!-- FORMS TAB -->
        <div id="ui-tab-forms">
          <div class="grid grid-2 gap-lg">
            <div class="card">
              <div class="card-header"><div class="card-title">📝 Interactive Form</div></div>
              <form id="ui-form" onsubmit="UITestingModule.submitForm(event)">
                <div class="form-group">
                  <label class="form-label" for="ui-name">Full Name <span class="required">*</span></label>
                  <input type="text" id="ui-name" class="form-input" placeholder="John Doe" aria-required="true" />
                  <div class="form-error" id="ui-name-err"></div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="ui-email">Email <span class="required">*</span></label>
                  <input type="email" id="ui-email" class="form-input" placeholder="john@example.com" />
                  <div class="form-error" id="ui-email-err"></div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="ui-phone">Phone</label>
                  <input type="tel" id="ui-phone" class="form-input" placeholder="+1 (555) 000-0000" />
                </div>
                <div class="form-group">
                  <label class="form-label" for="ui-dob">Date of Birth</label>
                  <input type="date" id="ui-dob" class="form-input" />
                </div>
                <div class="form-group">
                  <label class="form-label" for="ui-gender">Gender</label>
                  <select id="ui-gender" class="form-select">
                    <option value="">Select...</option>
                    <option>Male</option><option>Female</option><option>Non-binary</option><option>Prefer not to say</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="ui-bio">Bio</label>
                  <textarea id="ui-bio" class="form-textarea" placeholder="Tell us about yourself..." rows="3"></textarea>
                </div>
                <div class="form-group">
                  <label class="switch">
                    <input type="checkbox" id="ui-terms" /><div class="switch-track"><div class="switch-thumb"></div></div>
                    <span class="switch-label">I agree to the Terms of Service</span>
                  </label>
                </div>
                <div class="flex gap-sm">
                  <button type="submit" class="btn btn-primary" id="ui-submit-btn">Submit Form</button>
                  <button type="reset" class="btn btn-ghost">Reset</button>
                </div>
              </form>
            </div>
            <div class="card">
              <div class="card-header"><div class="card-title">🎯 UI Elements</div></div>
              <div class="flex flex-col gap-md">
                <div>
                  <div class="text-sm text-muted mb-sm">Buttons</div>
                  <div class="flex gap-sm flex-wrap">
                    <button class="btn btn-primary" onclick="Toast.success('Primary Clicked','Button works!')">Primary</button>
                    <button class="btn btn-secondary" onclick="Toast.info('Secondary','Clicked!')">Secondary</button>
                    <button class="btn btn-success">Success</button>
                    <button class="btn btn-danger">Danger</button>
                    <button class="btn btn-warning">Warning</button>
                    <button class="btn btn-info">Info</button>
                    <button class="btn btn-ghost">Ghost</button>
                    <button class="btn btn-primary" disabled>Disabled</button>
                  </div>
                </div>
                <div>
                  <div class="text-sm text-muted mb-sm">Badges</div>
                  <div class="flex gap-sm flex-wrap">
                    <span class="badge badge-success">✓ Success</span>
                    <span class="badge badge-danger">✗ Error</span>
                    <span class="badge badge-warning">⚠ Warning</span>
                    <span class="badge badge-info">ℹ Info</span>
                    <span class="badge badge-primary">Primary</span>
                    <span class="badge badge-muted">Muted</span>
                  </div>
                </div>
                <div>
                  <div class="text-sm text-muted mb-sm">Tooltips (hover)</div>
                  <div class="flex gap-sm flex-wrap">
                    ${['Hover me','Click here','Right-click me','Focus me'].map((t,i) =>
                      `<div class="chip" data-tooltip="Tooltip ${i+1}: ${t}">${t}</div>`).join('')}
                  </div>
                </div>
                <div>
                  <div class="text-sm text-muted mb-sm">Context Menu (right-click)</div>
                  <div class="card" style="padding:1rem;cursor:context-menu;border-style:dashed"
                       id="right-click-zone" oncontextmenu="UITestingModule.showContextMenu(event)">
                    Right-click anywhere in this area
                  </div>
                </div>
                <div>
                  <div class="text-sm text-muted mb-sm">Toast Notifications</div>
                  <div class="flex gap-sm flex-wrap">
                    <button class="btn btn-success btn-sm" onclick="Toast.success('Success!','Operation completed')">✓ Success</button>
                    <button class="btn btn-danger btn-sm" onclick="Toast.error('Error!','Something went wrong')">✗ Error</button>
                    <button class="btn btn-warning btn-sm" onclick="Toast.warning('Warning!','Please review')">⚠ Warning</button>
                    <button class="btn btn-info btn-sm" onclick="Toast.info('Info','FYI message')">ℹ Info</button>
                  </div>
                </div>
                <div>
                  <div class="text-sm text-muted mb-sm">Links & Navigation</div>
                  <div class="flex gap-sm flex-wrap">
                    <a href="#" onclick="e=>e.preventDefault()" class="btn btn-ghost btn-sm">Internal Link</a>
                    <a href="https://example.com" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">External Link ↗</a>
                    <a href="#broken-link-intentional" class="btn btn-ghost btn-sm text-danger">Broken Link 🐛</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- KANBAN TAB -->
        <div id="ui-tab-kanban" style="display:none">
          <div class="card">
            <div class="card-header">
              <div class="card-title">🗂️ Drag & Drop Kanban Board</div>
              <button class="btn btn-ghost btn-sm" onclick="UITestingModule.resetKanban()">↻ Reset</button>
            </div>
            <div class="kanban-board" id="kanban-board"></div>
          </div>
        </div>

        <!-- CONTROLS TAB -->
        <div id="ui-tab-controls" style="display:none">
          <div class="grid grid-2 gap-lg">
            <div class="card">
              <div class="card-header"><div class="card-title">🎚️ Sliders</div></div>
              <div class="flex flex-col gap-lg">
                ${[
                  { id:'sl1', label:'Volume', min:0, max:100, val:50, unit:'%' },
                  { id:'sl2', label:'Brightness', min:0, max:100, val:70, unit:'%' },
                  { id:'sl3', label:'Response Delay', min:0, max:5000, val:500, unit:'ms' },
                  { id:'sl4', label:'Error Rate', min:0, max:100, val:0, unit:'%' },
                ].map(s => `
                  <div class="range-slider-wrapper">
                    <div class="flex justify-between mb-xs">
                      <label class="form-label" for="${s.id}" style="margin:0">${s.label}</label>
                      <span class="range-value" id="${s.id}-val">${s.val}${s.unit}</span>
                    </div>
                    <input type="range" id="${s.id}" class="range-slider" min="${s.min}" max="${s.max}" value="${s.val}"
                           oninput="document.getElementById('${s.id}-val').textContent=this.value+'${s.unit}'; UITestingModule.onSlider('${s.id}',this.value)" />
                    <div class="flex justify-between">
                      <span class="text-xs text-muted">${s.min}${s.unit}</span>
                      <span class="text-xs text-muted">${s.max}${s.unit}</span>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
            <div class="card">
              <div class="card-header"><div class="card-title">🔽 Multi-Select Dropdown</div></div>
              <div class="form-group">
                <label class="form-label">Select Technologies</label>
                <div class="multiselect-wrapper" id="ms1-wrapper">
                  <div class="multiselect-trigger" id="ms1-trigger" onclick="UITestingModule.toggleMultiselect('ms1')" role="combobox" aria-expanded="false" aria-haspopup="listbox" tabindex="0">
                    <span class="multiselect-placeholder" id="ms1-placeholder">Select options...</span>
                    <span aria-hidden="true">▾</span>
                  </div>
                  <div class="multiselect-dropdown" id="ms1-dropdown" role="listbox" aria-multiselectable="true">
                    ${['Selenium','Playwright','Cypress','Appium','Postman','JMeter','RestAssured','TestNG','JUnit','Mocha'].map((opt,i) => `
                      <div class="multiselect-option" role="option" data-val="${opt}" onclick="UITestingModule.toggleOption('ms1','${opt}')" aria-selected="false">
                        <div class="ms-checkbox" id="ms1-chk-${i}"></div>
                        ${opt}
                      </div>
                    `).join('')}
                  </div>
                </div>
                <div class="form-hint mt-sm">Selected: <span id="ms1-selected-display">none</span></div>
              </div>

              <div class="form-group mt-md">
                <label class="form-label">Select Priority</label>
                <div class="multiselect-wrapper" id="ms2-wrapper">
                  <div class="multiselect-trigger" id="ms2-trigger" onclick="UITestingModule.toggleMultiselect('ms2')" role="combobox" tabindex="0">
                    <span class="multiselect-placeholder" id="ms2-placeholder">Select priority...</span>
                    <span aria-hidden="true">▾</span>
                  </div>
                  <div class="multiselect-dropdown" id="ms2-dropdown">
                    ${['🔴 Critical','🟠 High','🟡 Medium','🟢 Low','⚪ Trivial'].map((opt,i) => `
                      <div class="multiselect-option" data-val="${opt}" onclick="UITestingModule.toggleOption('ms2','${opt}')">
                        <div class="ms-checkbox" id="ms2-chk-${i}"></div>
                        ${opt}
                      </div>
                    `).join('')}
                  </div>
                </div>
              </div>

              <div class="form-group mt-md">
                <label class="form-label">Async Spinner Demo</label>
                <div class="flex gap-sm items-center">
                  <button class="btn btn-secondary" onclick="UITestingModule.showSpinner()">Trigger Loading</button>
                  <div id="spinner-demo" style="display:none" class="flex items-center gap-sm">
                    <span class="spinner"></span>
                    <span class="text-sm text-muted" id="spinner-text">Loading...</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- UPLOAD TAB -->
        <div id="ui-tab-upload" style="display:none">
          <div class="grid grid-2 gap-lg">
            <div class="card">
              <div class="card-header"><div class="card-title">📤 File Upload</div></div>
              <div class="upload-zone" id="upload-zone">
                <input type="file" id="file-input" multiple accept=".pdf,.png,.jpg,.jpeg,.csv" aria-label="Upload files" />
                <div class="upload-icon">📁</div>
                <h4>Drop files here or click to browse</h4>
                <p class="text-sm">Accepted: PDF, PNG, JPG, CSV | Max size: 5MB</p>
              </div>
              <div class="upload-file-list" id="upload-file-list"></div>
              <div class="alert alert-info mt-sm" id="upload-result" style="display:none"></div>
            </div>
            <div class="card">
              <div class="card-header"><div class="card-title">📥 File Download</div></div>
              <div class="flex flex-col gap-md">
                <div class="security-demo">
                  <div class="security-demo-header">📄 Invoice PDF</div>
                  <div class="security-demo-body">
                    <p>Download a simulated invoice for a test order.</p>
                    <button class="btn btn-primary mt-md" onclick="UITestingModule.downloadInvoice()">⬇ Download Invoice</button>
                  </div>
                </div>
                <div class="security-demo">
                  <div class="security-demo-header">📊 Test Report CSV</div>
                  <div class="security-demo-body">
                    <p>Download a generated test results CSV.</p>
                    <button class="btn btn-secondary mt-md" onclick="UITestingModule.downloadCSV()">⬇ Download CSV</button>
                  </div>
                </div>
                <div class="security-demo">
                  <div class="security-demo-header">📦 Large File (stress test)</div>
                  <div class="security-demo-body">
                    <p>Generate and download a large JSON payload.</p>
                    <button class="btn btn-warning mt-md" onclick="UITestingModule.downloadLargeFile()">⬇ Download 1MB JSON</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- BROKEN TAB -->
        <div id="ui-tab-broken" style="display:none">
          <div class="alert alert-warning mb-md">
            ⚠️ <strong>Buggy UI Elements Below</strong> — These intentional defects exist for testing practice. Can you spot and document them all?
          </div>
          <div class="grid grid-2 gap-lg">
            <div class="bug-card">
              <div class="bug-card-label">BUG #1</div>
              <h4>Misaligned Submit Button</h4>
              <p class="text-sm text-muted mb-md">The button below is intentionally positioned off-grid.</p>
              <input type="text" class="form-input mb-sm" placeholder="Type something..." />
              <div class="mis-aligned">
                <button class="btn btn-primary">Submit →</button>
              </div>
            </div>
            <div class="bug-card">
              <div class="bug-card-label">BUG #2</div>
              <h4>Broken Button (Does Nothing)</h4>
              <p class="text-sm text-muted mb-md">Clicking this button has no effect — intentional defect.</p>
              <button class="btn btn-success btn-broken" onclick="return false;" aria-label="Broken save button">💾 Save Changes</button>
              <p class="text-xs text-muted mt-sm">Expected: Show success message. Actual: Nothing happens.</p>
            </div>
            <div class="bug-card">
              <div class="bug-card-label">BUG #3</div>
              <h4>Double Submit (No Prevention)</h4>
              <p class="text-sm text-muted mb-md">Clicking rapidly submits multiple times.</p>
              <div id="double-click-counter" class="badge badge-warning mb-sm">Clicks: 0</div>
              <button class="btn btn-warning" id="no-debounce-btn" onclick="UITestingModule.doubleClickTest()">Click Rapidly!</button>
            </div>
            <div class="bug-card">
              <div class="bug-card-label">BUG #4</div>
              <h4>Overlapping Elements</h4>
              <div class="overlap-bug" style="height:60px;background:var(--bg-tertiary);border-radius:8px;display:flex;align-items:center;padding-left:1rem">
                <span>Content hidden by overlay</span>
              </div>
            </div>
            <div class="bug-card">
              <div class="bug-card-label">BUG #5</div>
              <h4>Form Without Validation</h4>
              <p class="text-sm text-muted mb-md">Submits any value including empty or invalid.</p>
              <input type="email" id="buggy-email" class="form-input mb-sm" placeholder="Bad email accepted" />
              <button class="btn btn-danger btn-sm" onclick="Toast.success('Submitted!','(No validation was performed — bug #5)')" >Submit Anyway</button>
            </div>
            <div class="bug-card">
              <div class="bug-card-label">BUG #6</div>
              <h4>Invisible Text on White BG</h4>
              <div style="background:#ffffff;padding:1rem;border-radius:8px">
                <span style="color:#f5f5f5">This text is nearly invisible on white background!</span>
              </div>
              <p class="text-xs text-muted mt-sm">Contrast ratio: ~1.05:1 (fails WCAG AA)</p>
            </div>
          </div>
        </div>
      </div>
    `;

    this.multiselects = { ms1: [], ms2: [] };
    this.initKanban();
    this.initFileUpload();
    initSwitches(container);
    this._clickCount = 0;
  },

  showTab(tab, btn) {
    ['forms','kanban','controls','upload','broken'].forEach(t => {
      document.getElementById(`ui-tab-${t}`).style.display = t===tab?'':'none';
    });
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    if(btn) btn.classList.add('active');
    if(tab==='kanban') this.initKanban();
  },

  submitForm(e) {
    e.preventDefault();
    let valid = true;
    const name = document.getElementById('ui-name').value.trim();
    const email = document.getElementById('ui-email').value.trim();
    const errN = document.getElementById('ui-name-err');
    const errE = document.getElementById('ui-email-err');
    errN.textContent = ''; errE.textContent = '';
    document.getElementById('ui-name').classList.remove('is-error');
    document.getElementById('ui-email').classList.remove('is-error');
    if(!name) { errN.textContent='⚠ Name is required'; document.getElementById('ui-name').classList.add('is-error'); valid=false; }
    if(!email) { errE.textContent='⚠ Email is required'; document.getElementById('ui-email').classList.add('is-error'); valid=false; }
    else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { errE.textContent='⚠ Invalid email'; document.getElementById('ui-email').classList.add('is-error'); valid=false; }
    if(!document.getElementById('ui-terms').checked) { Toast.warning('Terms Required','Please accept terms of service'); valid=false; }
    if(!valid) { Toast.error('Validation Failed','Please fix the errors above'); return; }
    Toast.success('Form Submitted!', `Welcome, ${name}!`);
    ActivityLog.add('success', `UI form submitted by ${name}`);
  },

  showContextMenu(e) {
    e.preventDefault();
    ContextMenu.show(e.clientX, e.clientY, [
      { icon:'✏️', label:'Edit Item', handler: ()=>Toast.info('Edit','Edit action triggered') },
      { icon:'📋', label:'Copy', handler: ()=>Toast.success('Copied','Content copied to clipboard') },
      { icon:'📤', label:'Share', handler: ()=>Toast.info('Share','Share dialog would open') },
      'divider',
      { icon:'🗑️', label:'Delete', danger:true, handler: ()=>Toast.error('Delete','Item deleted (simulated)') },
    ]);
  },

  onSlider(id, val) {
    if(id==='sl3') MockAPI.setDelay(0, parseInt(val));
    if(id==='sl4') MockAPI.setErrorRate(parseInt(val)/100);
  },

  toggleMultiselect(id) {
    const dd = document.getElementById(`${id}-dropdown`);
    const trigger = document.getElementById(`${id}-trigger`);
    const isOpen = dd.classList.toggle('open');
    trigger.setAttribute('aria-expanded', isOpen);
    if(isOpen) {
      document.addEventListener('click', e => {
        if(!e.target.closest(`#${id}-wrapper`)) { dd.classList.remove('open'); trigger.setAttribute('aria-expanded','false'); }
      }, { once: true });
    }
  },

  toggleOption(id, val) {
    const sel = this.multiselects[id] || (this.multiselects[id]=[]);
    const idx = sel.indexOf(val);
    if(idx>-1) sel.splice(idx,1); else sel.push(val);
    const opts = document.querySelectorAll(`#${id}-dropdown .multiselect-option`);
    opts.forEach(opt => {
      const isSelected = sel.includes(opt.dataset.val);
      opt.classList.toggle('selected', isSelected);
      opt.querySelector('.ms-checkbox').style.background = isSelected ? 'var(--accent-primary)' : '';
      opt.querySelector('.ms-checkbox').style.borderColor = isSelected ? 'var(--accent-primary)' : '';
    });
    const ph = document.getElementById(`${id}-placeholder`);
    const display = document.getElementById(`${id}-selected-display`);
    if(ph) ph.textContent = sel.length ? sel.join(', ') : 'Select options...';
    if(display) display.textContent = sel.length ? sel.join(', ') : 'none';
  },

  showSpinner() {
    const el = document.getElementById('spinner-demo');
    const txt = document.getElementById('spinner-text');
    el.style.display='flex';
    const msgs = ['Loading data...','Processing...','Almost done...','Finalizing...'];
    let i=0;
    const iv = setInterval(() => { if(txt) txt.textContent = msgs[i++%msgs.length]; }, 800);
    setTimeout(() => { clearInterval(iv); el.style.display='none'; Toast.success('Done!','Async operation completed'); }, 3500);
  },

  initKanban() {
    const board = document.getElementById('kanban-board');
    if(!board || board.dataset.init) return;
    board.dataset.init='1';
    const cols = [
      { id:'todo', label:'📋 To Do', color:'var(--accent-cyan)', items:['Write login test cases','Document API endpoints','Setup test environment','Review test plan'] },
      { id:'progress', label:'🔄 In Progress', color:'var(--accent-yellow)', items:['Automate smoke tests','Fix failing assertions'] },
      { id:'done', label:'✅ Done', color:'var(--accent-green)', items:['Initial setup done','Env config complete','Postman collection created'] },
    ];
    board.innerHTML = cols.map(col => `
      <div class="kanban-column">
        <div class="kanban-col-header">
          <span style="color:${col.color}">${col.label}</span>
          <span class="kanban-col-count" id="col-count-${col.id}">${col.items.length}</span>
        </div>
        <div class="kanban-cards" id="kanban-${col.id}" data-col="${col.id}">
          ${col.items.map((item,i) => `
            <div class="kanban-card" draggable="true" data-id="${col.id}-${i}">
              <div class="kanban-card-title">${item}</div>
              <div class="kanban-card-meta">
                <span class="badge badge-muted">${Utils.pick(['QA','SDET','Dev'])}</span>
                <span>Priority: ${Utils.pick(['High','Medium','Low'])}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
    board.querySelectorAll('.kanban-cards').forEach(col => {
      if(typeof Sortable !== 'undefined') {
        new Sortable(col, {
          group:'kanban', animation:150, ghostClass:'sortable-ghost', dragClass:'sortable-drag',
          onEnd: () => {
            board.querySelectorAll('.kanban-cards').forEach(c => {
              const count = document.getElementById(`col-count-${c.dataset.col}`);
              if(count) count.textContent = c.children.length;
            });
            Toast.info('Card Moved','Drag & drop successful');
          }
        });
      }
    });
  },

  resetKanban() { const b=document.getElementById('kanban-board'); b.dataset.init=''; b.innerHTML=''; this.initKanban(); },

  initFileUpload() {
    const zone = document.getElementById('upload-zone');
    if(!zone) return;
    const input = document.getElementById('file-input');
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag-over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
    zone.addEventListener('drop', e => { e.preventDefault(); zone.classList.remove('drag-over'); this.handleFiles(e.dataTransfer.files); });
    input.addEventListener('change', () => this.handleFiles(input.files));
  },

  handleFiles(files) {
    const list = document.getElementById('upload-file-list');
    const result = document.getElementById('upload-result');
    const allowed = ['.pdf','.png','.jpg','.jpeg','.csv'];
    const maxSize = 5 * 1024 * 1024;
    [...files].forEach(file => {
      const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
      const valid = allowed.includes(ext);
      const sizeOk = file.size <= maxSize;
      const item = document.createElement('div');
      item.className = 'upload-file-item';
      item.innerHTML = `
        <span>${valid && sizeOk ? '✅' : '❌'}</span>
        <span class="file-name">${Utils.sanitize(file.name)}</span>
        <span class="file-size ${sizeOk?'text-muted':'text-danger'}">${Utils.formatBytes(file.size)}</span>
        <span class="badge ${valid?'badge-success':'badge-danger'}">${valid?'Valid':'Invalid type'}</span>
        <button class="remove-file" onclick="this.parentElement.remove()">✕</button>
      `;
      if(list) list.appendChild(item);
      if(!valid) Toast.error('Invalid File Type', `${file.name} is not an accepted format`);
      else if(!sizeOk) Toast.error('File Too Large', `${file.name} exceeds 5MB limit`);
      else Toast.success('File Added', `${file.name} ready for upload`);
    });
    if(result) { result.style.display=''; result.textContent = `${files.length} file(s) processed`; }
    ActivityLog.add('info', `File upload: ${files.length} file(s) processed`);
  },

  downloadInvoice() {
    const order = Utils.generateOrder(1);
    order.items = [{ name:'Wireless Earbuds', price:79.99, qty:2, emoji:'🎧' }, { name:'Laptop Stand', price:49.99, qty:1, emoji:'💻' }];
    const html = Utils.generateInvoiceHTML(order, Auth.getUser());
    Utils.downloadText('invoice_testsphere.html', html, 'text/html');
    Toast.success('Invoice Downloaded', 'invoice_testsphere.html saved');
    ActivityLog.add('success', 'Invoice downloaded');
  },

  downloadCSV() {
    const rows = Array.from({length:20}, ()=>({ id:Utils.randOrderId(), status:Utils.pick(['pass','fail','skip']), duration:`${Utils.rand(50,2000)}ms`, module:Utils.pick(['Auth','API','UI','E2E']) }));
    const csv = Utils.generateCSV(['id','status','duration','module'], rows);
    Utils.downloadText('test_report.csv', csv, 'text/csv');
    Toast.success('CSV Downloaded', 'test_report.csv saved');
    ActivityLog.add('success', 'Test report CSV downloaded');
  },

  downloadLargeFile() {
    const data = Array.from({length:1000}, ()=>Utils.generateUser());
    Utils.downloadText('large_payload.json', JSON.stringify(data, null, 2), 'application/json');
    Toast.success('Large File Downloaded', `1000 user records — ~${Utils.formatBytes(JSON.stringify(data).length)}`);
  },

  doubleClickTest() {
    this._clickCount = (this._clickCount||0) + 1;
    const el = document.getElementById('double-click-counter');
    if(el) el.textContent = `Clicks: ${this._clickCount}`;
    if(this._clickCount > 1) Toast.warning('Double Click Detected!', `Button clicked ${this._clickCount} times without debounce`);
  },
};
