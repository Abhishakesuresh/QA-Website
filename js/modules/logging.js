/** Module 16 – Logging & Monitoring */
const LoggingModule = {
  _liveInterval: null,
  _filters: { level:'ALL', search:'' },

  init(container) {
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">📋 Module 16</div>
          <h2>Logging & Monitoring</h2>
          <p>View API request/response logs, error tracking, live activity stream, and performance metrics.</p>
        </div>

        <div class="grid grid-3 gap-lg mb-lg" id="log-stats">
          ${[
            {icon:'📋',label:'Total Logs',id:'stat-total',color:'cyan'},
            {icon:'❌',label:'Errors',id:'stat-errors',color:'red'},
            {icon:'⚠️',label:'Warnings',id:'stat-warns',color:'yellow'},
            {icon:'ℹ️',label:'Info',id:'stat-info',color:'purple'},
            {icon:'🐛',label:'Debug',id:'stat-debug',color:'muted'},
            {icon:'⚡',label:'Avg Latency',id:'stat-latency',color:'green'},
          ].map(s=>`<div class="stat-card"><div class="stat-card-icon ${s.color}">${s.icon}</div><div class="stat-card-value" id="${s.id}">—</div><div class="stat-card-label">${s.label}</div></div>`).join('')}
        </div>

        <div class="grid grid-2 gap-lg">
          <!-- Log Viewer -->
          <div class="card">
            <div class="card-header">
              <div class="card-title">📜 System Log Viewer</div>
              <div class="flex gap-sm items-center">
                <label class="switch" style="margin:0">
                  <input type="checkbox" id="live-mode" onchange="LoggingModule.toggleLive(this.checked)">
                  <div class="switch-track"><div class="switch-thumb"></div></div>
                  <span class="switch-label" style="font-size:0.78rem">Live</span>
                </label>
                <button class="btn btn-ghost btn-sm" onclick="LoggingModule.clearLogs()">Clear</button>
                <button class="btn btn-secondary btn-sm" onclick="LoggingModule.exportLogs()">⬇ Export</button>
              </div>
            </div>

            <!-- Filters -->
            <div class="flex gap-sm mb-md flex-wrap">
              ${['ALL','ERROR','WARN','INFO','DEBUG'].map(l=>`<button class="btn btn-ghost btn-sm log-filter-btn${l==='ALL'?' active':''}" onclick="LoggingModule.setFilter('${l}',this)">${l}</button>`).join('')}
              <input type="text" class="form-input flex-1" style="padding:0.375rem 0.75rem;min-width:120px" placeholder="Search logs…" oninput="LoggingModule.setSearch(this.value)" />
            </div>

            <div class="log-container" id="main-log" style="max-height:400px"></div>
          </div>

          <!-- Request Monitor -->
          <div class="card">
            <div class="card-header">
              <div class="card-title">🌐 API Request Monitor</div>
              <div class="flex gap-sm">
                <button class="btn btn-ghost btn-sm" onclick="LoggingModule.clearRequestLog()">Clear</button>
                <button class="btn btn-primary btn-sm" onclick="LoggingModule.triggerTestRequests()">▶ Simulate Traffic</button>
              </div>
            </div>
            <div class="log-container" id="request-log" style="max-height:200px">
              <div class="text-muted text-sm" style="padding:1rem;text-align:center">No requests yet. Click "Simulate Traffic" or use API Testing module.</div>
            </div>

            <div class="divider mt-md"></div>
            <div class="card-title text-sm mb-sm">Error Tracker</div>
            <div class="log-container" id="error-log" style="max-height:150px">
              <div class="text-muted text-sm" style="padding:0.75rem">No errors captured yet.</div>
            </div>
          </div>
        </div>

        <!-- User Activity Feed -->
        <div class="card mt-lg">
          <div class="card-header">
            <div class="card-title">👤 User Activity Tracking</div>
            <button class="btn btn-ghost btn-sm" onclick="LoggingModule.renderActivity()">↻</button>
          </div>
          <div id="activity-feed" class="flex flex-col gap-sm"></div>
        </div>

        <!-- Generate Logs -->
        <div class="card mt-lg">
          <div class="card-header"><div class="card-title">🔨 Log Generator</div></div>
          <div class="grid grid-2 gap-md">
            <div>
              <div class="form-group">
                <label class="form-label" for="gen-level">Log Level</label>
                <select id="gen-level" class="form-select">
                  <option>INFO</option><option>WARN</option><option>ERROR</option><option>DEBUG</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="gen-message">Message</label>
                <input type="text" id="gen-message" class="form-input" value="Custom test log entry" />
              </div>
              <div class="form-group">
                <label class="form-label" for="gen-count">Count</label>
                <input type="number" id="gen-count" class="form-input" value="1" min="1" max="100" />
              </div>
              <button class="btn btn-primary btn-sm" onclick="LoggingModule.generateLogs()">Generate Logs</button>
            </div>
            <div>
              <div class="text-sm text-muted mb-sm">Quick Actions</div>
              <div class="flex flex-col gap-sm">
                <button class="btn btn-ghost btn-sm" onclick="LoggingModule.simulateError()">Simulate 500 Error</button>
                <button class="btn btn-ghost btn-sm" onclick="LoggingModule.simulateSlowQuery()">Simulate Slow DB Query</button>
                <button class="btn btn-ghost btn-sm" onclick="LoggingModule.simulateRateLimit()">Simulate Rate Limit</button>
                <button class="btn btn-ghost btn-sm" onclick="LoggingModule.simulatePaymentError()">Simulate Payment Error</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    initSwitches(container);
    this.loadLogs();
    this.renderActivity();
  },

  loadLogs() {
    const db = typeof MockAPI !== 'undefined' && MockAPI.getDB ? MockAPI.getDB() : {};
    const logs = [...(db.logs||[])].reverse();
    this.renderLogs(logs);
    this.updateStats(logs);
  },

  renderLogs(logs) {
    const el = document.getElementById('main-log');
    if(!el) return;
    const filtered = logs.filter(l=>{
      const levelOk = this._filters.level==='ALL' || l.level===this._filters.level;
      const searchOk = !this._filters.search || (l.message||'').toLowerCase().includes(this._filters.search) || (l.detail||'').toLowerCase().includes(this._filters.search);
      return levelOk&&searchOk;
    });
    el.innerHTML = filtered.length ? filtered.slice(0,100).map(l=>`
      <div class="log-line">
        <span class="log-ts">${l.timestamp?.slice(11,19)||'—'}</span>
        <span class="log-level ${l.level}">${l.level}</span>
        <span class="log-msg">${Utils.sanitize(l.message||'—')} ${l.detail?`<span class="text-muted">— ${Utils.sanitize(l.detail)}</span>`:''}</span>
      </div>
    `).join('') : '<div class="text-muted text-sm" style="padding:1rem;text-align:center">No logs match current filter</div>';
  },

  updateStats(logs) {
    const stat=(id,val)=>{const el=document.getElementById(id);if(el)el.textContent=val;};
    stat('stat-total',logs.length);
    stat('stat-errors',logs.filter(l=>l.level==='ERROR').length);
    stat('stat-warns',logs.filter(l=>l.level==='WARN').length);
    stat('stat-info',logs.filter(l=>l.level==='INFO').length);
    stat('stat-debug',logs.filter(l=>l.level==='DEBUG').length);
    stat('stat-latency','—');
  },

  setFilter(level, btn) {
    this._filters.level = level;
    document.querySelectorAll('.log-filter-btn').forEach(b=>b.classList.remove('active'));
    if(btn) btn.classList.add('active');
    this.loadLogs();
  },

  setSearch(q) { this._filters.search = q.toLowerCase(); this.loadLogs(); },

  toggleLive(on) {
    if(this._liveInterval) { clearInterval(this._liveInterval); this._liveInterval=null; }
    if(on) {
      this._liveInterval = setInterval(()=>{
        this.loadLogs();
        const entry = Utils.generateLog(Utils.pick(['INFO','INFO','WARN','ERROR']),'Live system activity','LiveMonitor');
        const log = document.getElementById('main-log');
        if(log) {
          const div=document.createElement('div');
          div.className='log-line';
          div.innerHTML=`<span class="log-ts">${Utils.formatTime()}</span><span class="log-level ${entry.level}">${entry.level}</span><span class="log-msg text-success">● LIVE: ${Utils.sanitize(entry.message)}</span>`;
          log.prepend(div);
        }
      },2000);
      Toast.info('Live Mode On','Log viewer refreshes every 2s');
    } else { Toast.info('Live Mode Off'); }
  },

  clearLogs() {
    const el=document.getElementById('main-log');
    if(el) el.innerHTML='<div class="text-muted text-sm" style="padding:1rem;text-align:center">Logs cleared</div>';
    Toast.info('Logs Cleared');
  },

  clearRequestLog() { const el=document.getElementById('request-log'); if(el)el.innerHTML='<div class="text-muted text-sm" style="padding:1rem;text-align:center">Cleared</div>'; },

  addRequestEntry(method,url,status,ms) {
    const el=document.getElementById('request-log');
    if(!el) return;
    if(el.children.length===1&&el.children[0].className.includes('text-muted')) el.innerHTML='';
    const div=document.createElement('div');
    div.className='log-line';
    div.innerHTML=`<span class="log-ts">${Utils.formatTime()}</span><span class="log-level ${status<300?'SUCCESS':status<500?'WARN':'ERROR'}">${status}</span><span class="log-msg">${method} ${url} — ${ms}ms</span>`;
    el.prepend(div);
    if(el.children.length>50) el.lastChild?.remove();
  },

  async triggerTestRequests() {
    const endpoints=['/api/products','/api/orders','/api/transactions','/api/dashboard/stats','/api/perf/flaky'];
    Toast.info('Simulating Traffic','Firing 10 API requests…');
    for(let i=0;i<10;i++) {
      const ep=Utils.pick(endpoints);
      const t0=Date.now();
      try {
        const res=await fetch(ep,{headers:Auth.authHeader()});
        this.addRequestEntry('GET',ep,res.status,Date.now()-t0);
      } catch { this.addRequestEntry('GET',ep,0,0); }
      await Utils.sleep(200);
    }
    Toast.success('Done','10 requests fired');
  },

  addErrorEntry(msg) {
    const el=document.getElementById('error-log');
    if(!el) return;
    if(el.children.length===1&&el.children[0].className.includes('text-muted')) el.innerHTML='';
    const div=document.createElement('div');
    div.className='log-line';
    div.innerHTML=`<span class="log-ts">${Utils.formatTime()}</span><span class="log-level ERROR">ERR</span><span class="log-msg text-danger">${Utils.sanitize(msg)}</span>`;
    el.prepend(div);
  },

  renderActivity() {
    const feed=document.getElementById('activity-feed');
    if(!feed) return;
    const entries=ActivityLog.get(10);
    if(!entries.length){feed.innerHTML='<div class="text-muted text-sm">No activity yet. Explore modules to generate entries.</div>';return;}
    feed.innerHTML=entries.map(e=>`
      <div class="flex items-center gap-md" style="padding:0.5rem 0;border-bottom:1px solid var(--border-subtle)">
        <span style="font-size:1.1rem">${ActivityLog.icon(e.type)}</span>
        <div class="flex-1"><div class="text-sm">${Utils.sanitize(e.message)}</div><div class="text-xs text-muted">${e.time}</div></div>
        <span class="badge badge-${e.type==='success'?'success':e.type==='error'?'danger':'info'}">${e.type}</span>
      </div>
    `).join('');
  },

  generateLogs() {
    const level=document.getElementById('gen-level')?.value||'INFO';
    const msg=document.getElementById('gen-message')?.value||'Test log';
    const count=parseInt(document.getElementById('gen-count')?.value)||1;
    const db = typeof MockAPI !== 'undefined' && MockAPI.getDB ? MockAPI.getDB() : {};
    for(let i=0;i<count;i++) {
      const entry=Utils.generateLog(level,`${msg} [${i+1}/${count}]`,'LogGenerator');
      if(db.logs) db.logs.push(entry);
    }
    this.loadLogs();
    Toast.success('Logs Generated',`${count} ${level} log(s) added`);
  },

  simulateError() { this.addErrorEntry('500 Internal Server Error — Unhandled exception in payment processor'); ActivityLog.add('error','Simulated 500 error on payment endpoint'); Toast.error('500 Error Simulated'); },
  simulateSlowQuery() { ActivityLog.add('warning','Slow DB query: SELECT * FROM payments took 4280ms'); Toast.warning('Slow Query','4.28s query logged'); this.loadLogs(); },
  simulateRateLimit() { this.addRequestEntry('POST','/api/auth/login',429,12); ActivityLog.add('warning','Rate limit triggered: 5 failed logins from IP 192.168.1.1'); Toast.warning('Rate Limit','429 Too Many Requests logged'); },
  simulatePaymentError() { this.addErrorEntry('Payment gateway timeout after 30000ms — Order ORD-99999 status unknown'); ActivityLog.add('error','Payment timeout simulated — gateway unreachable'); Toast.error('Payment Error Logged'); },

  exportLogs() {
    const db = typeof MockAPI !== 'undefined' && MockAPI.getDB ? MockAPI.getDB() : {};
    const logs=db.logs||[];
    const csv=Utils.generateCSV(['timestamp','level','message','detail'],logs.map(l=>({timestamp:l.timestamp||'',level:l.level||'',message:l.message||'',detail:l.detail||''})));
    Utils.downloadText(`system_logs_${Date.now()}.csv`,csv,'text/csv');
    Toast.success('Logs Exported');
  },
};
