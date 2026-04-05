/** Module 12 – Retry & Async Behavior */
const RetryModule = {
  init(container) {
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">🔁 Module 12</div>
          <h2>Retry & Async Behavior</h2>
          <p>Practice retry mechanisms, exponential backoff, skeleton loaders, flaky APIs, and async chain testing.</p>
        </div>
        <div class="grid grid-2 gap-lg">
          <!-- Retry Mechanism -->
          <div class="card">
            <div class="card-header"><div class="card-title">🔄 Retry with Exponential Backoff</div></div>
            <div class="form-group">
              <label class="form-label" for="fail-chance">Failure Probability: <span id="fail-chance-val">60%</span></label>
              <input type="range" id="fail-chance" class="range-slider" min="0" max="100" value="60" oninput="document.getElementById('fail-chance-val').textContent=this.value+'%'" />
            </div>
            <div class="form-group">
              <label class="form-label" for="max-retries">Max Retries</label>
              <select id="max-retries" class="form-select">
                <option value="1">1 retry</option><option value="2">2 retries</option><option value="3" selected>3 retries</option><option value="5">5 retries</option>
              </select>
            </div>
            <div class="retry-visual" id="retry-attempts">
              ${[1,2,3].map(i=>`
                <div class="retry-attempt" id="retry-attempt-${i}">
                  <div class="retry-attempt-num">${i}</div>
                  <div class="flex-1 text-sm">Attempt ${i}</div>
                  <div class="retry-wait text-muted text-xs" id="retry-wait-${i}">waiting…</div>
                  <span id="retry-status-${i}"></span>
                </div>
              `).join('')}
            </div>
            <button class="btn btn-primary mt-md" id="retry-start-btn" onclick="RetryModule.startRetry()">▶ Start Retry Test</button>
            <div id="retry-final" class="mt-md" style="display:none"></div>
          </div>

          <!-- Skeleton Loader -->
          <div class="card">
            <div class="card-header">
              <div class="card-title">💀 Skeleton Loader</div>
              <button class="btn btn-secondary btn-sm" id="skeleton-trigger" onclick="RetryModule.showSkeleton()">Trigger Loading</button>
            </div>
            <div id="skeleton-area">
              <div class="skeleton-demo" id="skeleton-content">
                ${Array(4).fill(0).map(()=>`
                  <div class="skeleton-row" style="padding:0.625rem 0;border-bottom:1px solid var(--border-subtle)">
                    <div class="skeleton skeleton-avatar"></div>
                    <div class="flex-1 flex flex-col gap-xs">
                      <div class="skeleton skeleton-line"></div>
                      <div class="skeleton skeleton-line short"></div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
            <div class="divider"></div>
            <div class="card-title text-sm mb-sm">Async Data Loading</div>
            <div class="flex gap-sm mb-sm flex-wrap">
              ${[500,1000,2000,3000].map(d=>`<button class="btn btn-ghost btn-sm" onclick="RetryModule.loadAsyncData(${d})">${d}ms</button>`).join('')}
            </div>
            <div id="async-result" class="text-muted text-sm">Select a delay above</div>
          </div>

          <!-- Flaky API -->
          <div class="card">
            <div class="card-header"><div class="card-title">🎲 Flaky API Tester</div></div>
            <p class="text-sm text-muted mb-md">The flaky endpoint fails ~40% of the time. Run multiple requests to observe intermittent behavior.</p>
            <div class="form-group">
              <label class="form-label" for="flaky-count">Number of requests</label>
              <input type="number" id="flaky-count" class="form-input" value="10" min="1" max="50" />
            </div>
            <button class="btn btn-primary" id="flaky-btn" onclick="RetryModule.runFlaky()">
              <span id="flaky-txt">Run Flaky Tests</span>
              <span id="flaky-spin" class="spinner" style="display:none"></span>
            </button>
            <div class="mt-md" id="flaky-results"></div>
            <div class="log-container mt-md" id="flaky-log" style="max-height:200px;display:none"></div>
          </div>

          <!-- Async Chain -->
          <div class="card">
            <div class="card-header"><div class="card-title">⛓️ Async Chain (Waterfall)</div></div>
            <p class="text-sm text-muted mb-md">Sequential API calls where each depends on the previous result.</p>
            <div id="chain-steps">
              ${['🔑 Login','👤 Fetch Profile','📦 Get Orders','💳 Get Transactions','📊 Build Dashboard'].map((s,i)=>`
                <div class="retry-attempt" id="chain-step-${i}">
                  <div class="retry-attempt-num">${i+1}</div>
                  <div class="flex-1 text-sm">${s}</div>
                  <span class="response-time text-muted" id="chain-time-${i}">—</span>
                  <span id="chain-status-${i}"></span>
                </div>
              `).join('')}
            </div>
            <button class="btn btn-primary mt-md" id="chain-btn" onclick="RetryModule.runChain()">▶ Run Chain</button>
            <div id="chain-result" class="mt-md" style="display:none"></div>
          </div>
        </div>
      </div>
    `;
  },

  async startRetry() {
    const failChance = parseInt(document.getElementById('fail-chance')?.value||60)/100;
    const maxRetries = parseInt(document.getElementById('max-retries')?.value||3);
    const btn = document.getElementById('retry-start-btn');
    const finalEl = document.getElementById('retry-final');
    btn.disabled = true;
    finalEl.style.display='none';

    // Reset
    for(let i=1;i<=5;i++) {
      const el=document.getElementById(`retry-attempt-${i}`);
      const wait=document.getElementById(`retry-wait-${i}`);
      const status=document.getElementById(`retry-status-${i}`);
      if(el) { el.className='retry-attempt'; el.style.display=i<=maxRetries?'flex':'none'; }
      if(wait) wait.textContent='waiting…';
      if(status) status.textContent='';
    }

    let success = false;
    for(let attempt=1;attempt<=maxRetries;attempt++) {
      const el=document.getElementById(`retry-attempt-${attempt}`);
      const waitEl=document.getElementById(`retry-wait-${attempt}`);
      const statusEl=document.getElementById(`retry-status-${attempt}`);
      if(!el) continue;
      el.className='retry-attempt active';
      const delay = Math.pow(2,attempt-1)*500; // exponential: 500, 1000, 2000…
      if(waitEl) waitEl.textContent=`delay: ${delay}ms`;
      await Utils.sleep(delay);
      const failed = Math.random() < failChance;
      if(!failed) {
        el.className='retry-attempt success';
        if(statusEl) statusEl.innerHTML='<span class="badge badge-success">✓ OK</span>';
        success=true; break;
      } else {
        el.className='retry-attempt failed';
        if(statusEl) statusEl.innerHTML='<span class="badge badge-danger">✗ Fail</span>';
        if(attempt<maxRetries && waitEl) waitEl.textContent=`retrying in ${Math.pow(2,attempt)*500}ms…`;
      }
    }
    btn.disabled=false;
    if(finalEl) {
      finalEl.style.display='';
      finalEl.innerHTML=success
        ?'<div class="alert alert-success">✅ Request succeeded (with retries).</div>'
        :`<div class="alert alert-danger">❌ All ${maxRetries} attempts failed. Give up and report error.</div>`;
    }
    ActivityLog.add(success?'success':'error',`Retry test: ${success?'succeeded':'exhausted all retries'}`);
  },

  showSkeleton() {
    const area = document.getElementById('skeleton-content');
    if(!area) return;
    // Show skeletons
    area.innerHTML = Array(4).fill(0).map(()=>`
      <div class="skeleton-row" style="padding:0.625rem 0;border-bottom:1px solid var(--border-subtle)">
        <div class="skeleton skeleton-avatar"></div>
        <div class="flex-1 flex flex-col gap-xs">
          <div class="skeleton skeleton-line"></div>
          <div class="skeleton skeleton-line short"></div>
        </div>
      </div>
    `).join('');
    Toast.info('Loading…','Skeleton loader active for 2s');
    setTimeout(()=>{
      area.innerHTML = Utils.generateUsers(4).map(u=>`
        <div class="skeleton-row" style="padding:0.625rem 0;border-bottom:1px solid var(--border-subtle);display:flex;align-items:center;gap:0.75rem">
          <div class="gen-avatar" style="background:var(--gradient-primary)">${u.name[0]}</div>
          <div class="flex-1"><div style="font-size:0.875rem;font-weight:600">${u.name}</div><div style="font-size:0.75rem;color:var(--text-muted)">${u.email}</div></div>
          <span class="badge badge-${u.role==='admin'?'danger':'primary'}">${u.role}</span>
        </div>
      `).join('');
      Toast.success('Loaded!','Content replaced skeleton');
    },2000);
  },

  async loadAsyncData(delay) {
    const el = document.getElementById('async-result');
    if(el) el.innerHTML='<span class="spinner"></span> Loading…';
    await Utils.sleep(delay);
    const data = Utils.generateUser();
    if(el) el.innerHTML=`<div class="alert alert-success">✅ Data received after <strong>${delay}ms</strong><br>User: ${data.name} (${data.email})</div>`;
  },

  async runFlaky() {
    const n = parseInt(document.getElementById('flaky-count')?.value||10);
    const btn=document.getElementById('flaky-btn'); const txt=document.getElementById('flaky-txt'); const spin=document.getElementById('flaky-spin');
    btn.disabled=true; txt.style.display='none'; spin.style.display='';
    const results=document.getElementById('flaky-results');
    const log=document.getElementById('flaky-log');
    if(results) results.innerHTML='';
    if(log) { log.style.display=''; log.innerHTML=''; }
    let pass=0,fail=0;
    for(let i=0;i<n;i++) {
      const t0=Date.now();
      try {
        const res=await fetch('/api/perf/flaky',{headers:Auth.authHeader()});
        const ms=Date.now()-t0;
        const ok=res.ok;
        if(ok) pass++; else fail++;
        const line=document.createElement('div');
        line.className='log-line';
        line.innerHTML=`<span class="log-ts">${Utils.formatTime()}</span><span class="log-level ${ok?'SUCCESS':'ERROR'}">${ok?'PASS':'FAIL'}</span><span class="log-msg">Req ${i+1}/${n} — ${res.status} — ${ms}ms</span>`;
        if(log) { log.prepend(line); }
      } catch { fail++; }
    }
    btn.disabled=false; txt.style.display=''; spin.style.display='none';
    if(results) results.innerHTML=`
      <div class="flex gap-md justify-center">
        <div class="perf-metric flex-1"><div class="perf-metric-value text-success">${pass}</div><div class="perf-metric-label">Passed</div></div>
        <div class="perf-metric flex-1"><div class="perf-metric-value text-danger">${fail}</div><div class="perf-metric-label">Failed</div></div>
        <div class="perf-metric flex-1"><div class="perf-metric-value">${Math.round(pass/n*100)}%</div><div class="perf-metric-label">Success Rate</div></div>
      </div>
    `;
    Toast[pass>=n*0.7?'success':'warning']('Flaky Test Done',`${pass}/${n} passed (${Math.round(pass/n*100)}%)`);
    ActivityLog.add('info',`Flaky API: ${pass}/${n} passed`);
  },

  async runChain() {
    const btn=document.getElementById('chain-btn');
    const result=document.getElementById('chain-result');
    btn.disabled=true; if(result) result.style.display='none';

    const steps=[
      {fn:async()=>{const r=await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'qa@testsphere.io',password:'Test@1234'})});return r.json();},label:'Login'},
      {fn:async()=>({success:true,data:{user:Auth.getUser()}}),label:'Fetch Profile'},
      {fn:async()=>{const r=await fetch('/api/orders',{headers:Auth.authHeader()});return r.json();},label:'Get Orders'},
      {fn:async()=>{const r=await fetch('/api/transactions',{headers:Auth.authHeader()});return r.json();},label:'Get Transactions'},
      {fn:async()=>{const r=await fetch('/api/dashboard/stats',{headers:Auth.authHeader()});return r.json();},label:'Build Dashboard'},
    ];

    let allOk=true;
    for(let i=0;i<steps.length;i++) {
      const el=document.getElementById(`chain-step-${i}`);
      const timeEl=document.getElementById(`chain-time-${i}`);
      const statusEl=document.getElementById(`chain-status-${i}`);
      if(el) el.className='retry-attempt active';
      const t0=Date.now();
      try {
        const data=await steps[i].fn();
        const ms=Date.now()-t0;
        if(el) el.className=`retry-attempt ${data.success?'success':'failed'}`;
        if(timeEl) timeEl.textContent=`${ms}ms`;
        if(statusEl) statusEl.innerHTML=`<span class="badge badge-${data.success?'success':'danger'}">${data.success?'✓':'✗'}</span>`;
        if(!data.success) { allOk=false; break; }
      } catch(err) {
        if(el) el.className='retry-attempt failed';
        if(statusEl) statusEl.innerHTML='<span class="badge badge-danger">Error</span>';
        allOk=false; break;
      }
    }
    btn.disabled=false;
    if(result) { result.style.display=''; result.innerHTML=allOk?'<div class="alert alert-success">✅ Async chain completed successfully</div>':'<div class="alert alert-danger">❌ Chain broken — dependent step failed</div>'; }
    ActivityLog.add(allOk?'success':'error',`Async chain: ${allOk?'completed':'failed'}`);
  },
};
