/** Module 13 – Buggy Scenarios */
const BuggyModule = {
  init(container) {
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">🐛 Module 13</div>
          <h2>Buggy Scenarios</h2>
          <p>Intentional defects for practice. Document each bug: severity, steps to reproduce, expected vs actual behavior.</p>
        </div>
        <div class="alert alert-warning mb-lg">
          🔬 <strong>Testing Challenge:</strong> Find and document all bugs below. This module intentionally contains defects across UI, logic, and API layers.
        </div>

        <div class="grid grid-3 gap-lg" id="bug-grid">
          <!-- Bug 1: Race condition -->
          <div class="bug-card">
            <div class="bug-card-label">BUG-001 · P2</div>
            <h4>Race Condition on Search</h4>
            <p class="text-sm text-muted mb-md">Type rapidly — older results can overwrite newer ones due to no debounce/cancellation.</p>
            <input type="text" id="race-input" class="form-input mb-sm" placeholder="Type fast…" oninput="BuggyModule.raceConditionSearch(this.value)" />
            <div id="race-result" class="text-sm text-muted">Results appear here</div>
            <div class="bug-hint">
              Expected: Latest result always shown<br>
              Actual: Older slow response overwrites new one
            </div>
          </div>

          <!-- Bug 2: Off-by-one pagination -->
          <div class="bug-card">
            <div class="bug-card-label">BUG-002 · P3</div>
            <h4>Off-By-One Pagination</h4>
            <p class="text-sm text-muted mb-md">Page 10 shows 0 items but says "Showing 91-100 of 100." Page 1 shows items 0-9 instead of 1-10.</p>
            <div id="buggy-pagination-data"></div>
            <div class="pagination mt-sm" id="buggy-pagination"></div>
            <div class="bug-hint">Expected: Page 1 = items 1-10<br>Actual: Page 1 = items 0-9 (off by one)</div>
          </div>

          <!-- Bug 3: Float calculation -->
          <div class="bug-card">
            <div class="bug-card-label">BUG-003 · P2</div>
            <h4>Floating Point Calculation Error</h4>
            <p class="text-sm text-muted mb-md">Cart total shows wrong decimal due to JS float precision issue.</p>
            <div class="flex flex-col gap-sm" id="float-items"></div>
            <div class="divider"></div>
            <div class="flex justify-between">
              <span class="font-bold">Total</span>
              <span id="buggy-total" class="text-danger font-bold"></span>
            </div>
            <div class="bug-hint">Expected: $4.60<br>Actual: Varies due to 0.1+0.2 ≠ 0.3 in IEEE 754</div>
          </div>

          <!-- Bug 4: Missing loading state -->
          <div class="bug-card">
            <div class="bug-card-label">BUG-004 · P3</div>
            <h4>Button Has No Loading State</h4>
            <p class="text-sm text-muted mb-md">Clicking submit triggers multiple submissions — no disabled state during async call.</p>
            <div id="no-loading-counter" class="badge badge-warning mb-sm">Submissions: 0</div>
            <button class="btn btn-primary" onclick="BuggyModule.noLoadingState()" id="no-loading-btn">Submit (No Loading)</button>
            <div class="bug-hint">Expected: Button disabled during request<br>Actual: Multiple clicks = multiple submissions</div>
          </div>

          <!-- Bug 5: Z-index overlap -->
          <div class="bug-card">
            <div class="bug-card-label">BUG-005 · P3</div>
            <h4>Z-Index Overlap</h4>
            <p class="text-sm text-muted mb-md">Dropdown appears behind the card below it due to missing z-index.</p>
            <div style="position:relative">
              <div style="background:var(--bg-tertiary);padding:0.75rem;border-radius:var(--radius-md);position:relative">
                <select class="form-select" style="position:relative">
                  <option>Pick an option…</option>
                  <option>Option A</option><option>Option B</option>
                </select>
              </div>
              <div style="background:var(--bg-secondary);padding:0.75rem;border-radius:var(--radius-md);position:relative;z-index:100;margin-top:4px">This card blocks the dropdown when opened</div>
            </div>
            <div class="bug-hint">Expected: Dropdown appears on top<br>Actual: Hidden behind overlapping element</div>
          </div>

          <!-- Bug 6: No input sanitization -->
          <div class="bug-card">
            <div class="bug-card-label">BUG-006 · P1</div>
            <h4>No Input Sanitization (XSS Risk)</h4>
            <p class="text-sm text-muted mb-md">User input rendered directly as innerHTML without escaping — textbook XSS vulnerability.</p>
            <input type="text" id="xss-bug-input" class="form-input mb-sm" placeholder="Type HTML here: e.g. &lt;b&gt;test&lt;/b&gt;" />
            <button class="btn btn-danger btn-sm" onclick="BuggyModule.renderUnsafe()">Render (Unsafe)</button>
            <button class="btn btn-success btn-sm" onclick="BuggyModule.renderSafe()">Render (Safe)</button>
            <div class="mt-sm" id="xss-bug-output"></div>
            <div class="bug-hint">Expected: Escape user input<br>Actual: innerHTML used directly — XSS possible</div>
          </div>

          <!-- Bug 7: Wrong HTTP method -->
          <div class="bug-card">
            <div class="bug-card-label">BUG-007 · P2</div>
            <h4>Wrong HTTP Method</h4>
            <p class="text-sm text-muted mb-md">Delete action uses GET instead of DELETE — allows deletion via URL bookmark.</p>
            <button class="btn btn-danger btn-sm" onclick="BuggyModule.wrongMethod()">Delete User (uses GET)</button>
            <div id="wrong-method-result" class="mt-sm"></div>
            <div class="bug-hint">Expected: DELETE /api/users/1<br>Actual: GET /api/delete-user?id=1</div>
          </div>

          <!-- Bug 8: Broken error state -->
          <div class="bug-card">
            <div class="bug-card-label">BUG-008 · P2</div>
            <h4>Error Message Never Clears</h4>
            <p class="text-sm text-muted mb-md">Error is shown on first submit but never cleared on retry — shows stale error.</p>
            <input type="text" id="sticky-input" class="form-input mb-sm" placeholder="Try submitting…" />
            <div class="form-error" id="sticky-error"></div>
            <button class="btn btn-primary btn-sm" onclick="BuggyModule.stickyError()">Submit</button>
            <div class="bug-hint">Expected: Error clears when user retypes<br>Actual: Error persists regardless</div>
          </div>

          <!-- Bug 9: Typo in label -->
          <div class="bug-card">
            <div class="bug-card-label">BUG-009 · P4</div>
            <h4>Typos & Incorrect Copy</h4>
            <p class="text-sm text-muted mb-md">Can you spot all the errors?</p>
            <div style="background:var(--bg-tertiary);padding:0.75rem;border-radius:var(--radius-md);font-size:0.875rem;line-height:1.7">
              Welcme to the dashbord.<br>
              Plese revew you're ordr.<br>
              Succesfully saved!<br>
              Transacion complet.<br>
              Click hear to contineu.
            </div>
            <div class="bug-hint">5 typos hidden in the text above. Document each one.</div>
          </div>
        </div>

        <!-- Bug Report Form -->
        <div class="card mt-lg">
          <div class="card-header"><div class="card-title">📝 Bug Report Form</div></div>
          <div class="grid grid-2 gap-lg">
            <div>
              <div class="form-group">
                <label class="form-label" for="report-id">Bug ID</label>
                <input type="text" id="report-id" class="form-input" placeholder="BUG-001" />
              </div>
              <div class="form-group">
                <label class="form-label" for="report-severity">Severity</label>
                <select id="report-severity" class="form-select">
                  <option>🔴 P1 - Critical</option><option>🟠 P2 - High</option><option>🟡 P3 - Medium</option><option>🟢 P4 - Low</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="report-title">Title</label>
                <input type="text" id="report-title" class="form-input" placeholder="Brief bug summary" />
              </div>
              <div class="form-group">
                <label class="form-label" for="report-steps">Steps to Reproduce</label>
                <textarea id="report-steps" class="form-textarea" rows="3" placeholder="1. Go to...&#10;2. Click...&#10;3. Observe..."></textarea>
              </div>
              <div class="form-group">
                <label class="form-label" for="report-expected">Expected Behavior</label>
                <input type="text" id="report-expected" class="form-input" placeholder="What should happen" />
              </div>
              <div class="form-group">
                <label class="form-label" for="report-actual">Actual Behavior</label>
                <input type="text" id="report-actual" class="form-input" placeholder="What actually happens" />
              </div>
              <button class="btn btn-primary" onclick="BuggyModule.submitReport()">📤 Submit Bug Report</button>
            </div>
            <div>
              <div class="card-title text-sm mb-sm">📋 Submitted Reports</div>
              <div id="bug-reports-list" class="flex flex-col gap-sm">
                <div class="text-muted text-sm">No reports yet. Submit a bug above!</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    this._reports = [];
    this._noLoadingCount = 0;
    this._stickyCount = 0;
    this.initBuggyPagination();
    this.initFloatBug();
  },

  raceConditionSearch(val) {
    const resultEl = document.getElementById('race-result');
    if(!resultEl) return;
    const delay = Utils.rand(200, 1500); // random delay — older queries may resolve later
    const id = Date.now();
    this._lastSearchId = id;
    resultEl.textContent = 'Searching…';
    setTimeout(()=>{
      // Bug: no check if this is still the latest query!
      resultEl.textContent = `Results for "${val}" (${delay}ms) — ID: ${id}`;
    }, delay);
  },

  initBuggyPagination() {
    const items = Array.from({length:100},(_,i)=>`Item ${i}`); // Bug: starts at 0 not 1
    let page = 1;
    const perPage = 10;
    const render=(p)=>{
      const start = (p-1)*perPage; // Bug: should be (p-1)*perPage+1 for 1-indexed
      const end = p*perPage;
      const pageItems = items.slice(start,end);
      const dataEl=document.getElementById('buggy-pagination-data');
      if(dataEl) dataEl.innerHTML=`<div class="text-xs text-muted mb-xs">Showing ${start+1}-${Math.min(end,100)} of 100</div><div class="text-sm">${pageItems.map(i=>`<div style="padding:2px 0">${i}</div>`).join('')}</div>`;
      const pagEl=document.getElementById('buggy-pagination');
      if(pagEl) pagEl.innerHTML=[1,2,3,'…',10].map(pg=>typeof pg==='string'?`<span style="padding:0.25rem">${pg}</span>`:`<button class="page-btn${pg===p?' active':''}" onclick="(function(){${render.toString().replace('render','')}})(${pg})">${pg}</button>`).join('');
    };
    render(1);
  },

  initFloatBug() {
    const items=[{name:'Tax (10%)',price:0.1},{name:'Discount',price:0.2},{name:'Shipping',price:0.3},{name:'Service Fee',price:4.0}];
    const el=document.getElementById('float-items');
    if(el) el.innerHTML=items.map(i=>`<div class="flex justify-between text-sm"><span>${i.name}</span><span>$${i.price}</span></div>`).join('');
    const total=items.reduce((s,i)=>s+i.price,0); // Bug: 0.1+0.2+0.3 != 0.6 exactly
    const totalEl=document.getElementById('buggy-total');
    if(totalEl) totalEl.textContent=`$${total} (raw) ≠ $${total.toFixed(2)} (toFixed)`;
  },

  async noLoadingState() {
    this._noLoadingCount++;
    const counter=document.getElementById('no-loading-counter');
    if(counter) counter.textContent=`Submissions: ${this._noLoadingCount}`;
    // Bug: no disable, no loading state
    await Utils.sleep(1500);
    Toast.info('Submitted',`Form submitted ${this._noLoadingCount} total times`);
  },

  renderUnsafe() {
    const val=document.getElementById('xss-bug-input')?.value||'';
    const out=document.getElementById('xss-bug-output');
    if(out) out.innerHTML=`<div class="alert alert-danger">⚠ Unsafe: ${val}</div>`; // Bug: using innerHTML with val
  },

  renderSafe() {
    const val=document.getElementById('xss-bug-input')?.value||'';
    const out=document.getElementById('xss-bug-output');
    if(out) out.innerHTML=`<div class="alert alert-success">✅ Safe: ${Utils.sanitize(val)}</div>`;
  },

  async wrongMethod() {
    const res=await fetch('/api/users?id=1',{headers:Auth.authHeader()}); // Bug: using GET
    const el=document.getElementById('wrong-method-result');
    if(el) el.innerHTML=`<div class="alert alert-warning">Used GET to "delete" — status: ${res.status}<br>The server processed this as a read operation, not a delete!</div>`;
    Toast.warning('Wrong Method','GET used instead of DELETE!');
  },

  stickyError() {
    this._stickyCount++;
    const err=document.getElementById('sticky-error');
    // Bug: error set on first submit, never cleared
    if(this._stickyCount===1) { if(err) err.textContent='⚠ Please enter a valid value'; }
    // Bug: should clear error on input, but we don't!
    Toast.info(`Attempt ${this._stickyCount}`,this._stickyCount===1?'Error shown':'Error still shown (bug!)');
  },

  submitReport() {
    const id=document.getElementById('report-id')?.value?.trim();
    const sev=document.getElementById('report-severity')?.value;
    const title=document.getElementById('report-title')?.value?.trim();
    const steps=document.getElementById('report-steps')?.value?.trim();
    const expected=document.getElementById('report-expected')?.value?.trim();
    const actual=document.getElementById('report-actual')?.value?.trim();
    if(!id||!title||!steps) { Toast.warning('Incomplete','Bug ID, Title, and Steps are required'); return; }
    this._reports.unshift({id,sev,title,steps,expected,actual,time:Utils.formatTime()});
    this.renderReports();
    Toast.success('Report Submitted',`Bug ${id} logged`);
    ActivityLog.add('info',`Bug report: ${id} — ${title}`);
    ['report-id','report-title','report-steps','report-expected','report-actual'].forEach(f=>{const el=document.getElementById(f);if(el)el.value='';});
  },

  renderReports() {
    const el=document.getElementById('bug-reports-list');
    if(!el) return;
    if(!this._reports.length) { el.innerHTML='<div class="text-muted text-sm">No reports yet.</div>'; return; }
    const sevColors={P1:'danger',P2:'warning',P3:'info',P4:'muted'};
    el.innerHTML=this._reports.map(r=>{
      const sev=r.sev?.match(/P\d/)?.[0]||'P3';
      return`<div class="security-demo" style="padding:0.75rem">
        <div class="flex justify-between mb-xs"><span class="badge badge-${sevColors[sev]||'muted'}">${r.id}</span><span class="text-xs text-muted">${r.time}</span></div>
        <div class="font-bold text-sm mb-xs">${r.title}</div>
        <div class="text-xs text-muted">Severity: ${r.sev}</div>
      </div>`;
    }).join('');
  },
};
