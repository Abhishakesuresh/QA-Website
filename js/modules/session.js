/** Module 11 – State & Session Management */
const SessionModule = {
  _expireTimer: null,

  init(container) {
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">🍪 Module 11</div>
          <h2>State & Session Management</h2>
          <p>Inspect and manage cookies, localStorage, sessionStorage, and simulate session expiry.</p>
        </div>

        <div class="grid grid-2 gap-lg">
          <!-- LocalStorage -->
          <div class="card">
            <div class="card-header">
              <div class="card-title">💾 localStorage</div>
              <div class="flex gap-sm">
                <button class="btn btn-ghost btn-sm" onclick="SessionModule.renderLocalStorage()">↻</button>
                <button class="btn btn-secondary btn-sm" onclick="SessionModule.addLocalEntry()">+ Add</button>
              </div>
            </div>
            <div class="storage-viewer" id="ls-viewer">
              <div class="storage-viewer-header"><span>Key</span><span>Value</span><span></span></div>
              <div id="ls-entries"></div>
            </div>
          </div>

          <!-- SessionStorage -->
          <div class="card">
            <div class="card-header">
              <div class="card-title">📋 sessionStorage</div>
              <div class="flex gap-sm">
                <button class="btn btn-ghost btn-sm" onclick="SessionModule.renderSessionStorage()">↻</button>
                <button class="btn btn-secondary btn-sm" onclick="SessionModule.addSessionEntry()">+ Add</button>
              </div>
            </div>
            <div class="storage-viewer" id="ss-viewer">
              <div class="storage-viewer-header"><span>Key</span><span>Value</span><span></span></div>
              <div id="ss-entries"></div>
            </div>
          </div>

          <!-- Cookies -->
          <div class="card">
            <div class="card-header">
              <div class="card-title">🍪 Cookies</div>
              <div class="flex gap-sm">
                <button class="btn btn-ghost btn-sm" onclick="SessionModule.renderCookies()">↻</button>
                <button class="btn btn-secondary btn-sm" onclick="SessionModule.setCookie()">+ Set Cookie</button>
              </div>
            </div>
            <div class="storage-viewer" id="ck-viewer">
              <div class="storage-viewer-header"><span>Name</span><span>Value</span><span></span></div>
              <div id="ck-entries"></div>
            </div>
            <div class="divider"></div>
            <div class="form-group">
              <label class="form-label" for="ck-name">Cookie Name</label>
              <input type="text" id="ck-name" class="form-input" placeholder="myCookie" />
            </div>
            <div class="form-group">
              <label class="form-label" for="ck-value">Cookie Value</label>
              <input type="text" id="ck-value" class="form-input" placeholder="cookieValue" />
            </div>
            <div class="form-group">
              <label class="form-label" for="ck-expires">Expires (seconds)</label>
              <input type="number" id="ck-expires" class="form-input" value="3600" />
            </div>
            <button class="btn btn-primary btn-sm" onclick="SessionModule.setCookieFromForm()">Set Cookie</button>
          </div>

          <!-- Session Simulation -->
          <div class="card">
            <div class="card-header"><div class="card-title">⏱ Session Expiry Simulation</div></div>
            <div class="flex flex-col gap-md">
              <div class="perf-metric">
                <div class="perf-metric-value font-mono" id="session-countdown" style="color:var(--accent-cyan)">—</div>
                <div class="perf-metric-label">Time Remaining</div>
              </div>
              <div class="form-group">
                <label class="form-label" for="session-duration">Session Duration (seconds)</label>
                <input type="number" id="session-duration" class="form-input" value="30" min="5" max="3600" />
              </div>
              <div class="flex gap-sm">
                <button class="btn btn-primary btn-sm" onclick="SessionModule.startExpiry()">▶ Start Session</button>
                <button class="btn btn-ghost btn-sm" onclick="SessionModule.stopExpiry()">⏹ Stop</button>
                <button class="btn btn-danger btn-sm" onclick="SessionModule.forceExpire()">⚡ Force Expire</button>
              </div>
              <div id="session-status" class="alert alert-info" style="display:none"></div>
              <div class="divider"></div>
              <div class="text-sm font-bold mb-xs">Redirect After Timeout</div>
              <div class="form-group">
                <label class="switch">
                  <input type="checkbox" id="auto-redirect" /><div class="switch-track"><div class="switch-thumb"></div></div>
                  <span class="switch-label">Auto-redirect to login on timeout</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- Storage Comparison -->
        <div class="card mt-lg">
          <div class="card-header"><div class="card-title">📊 Storage Comparison</div></div>
          <div class="table-wrapper">
            <table>
              <thead><tr><th>Feature</th><th>localStorage</th><th>sessionStorage</th><th>Cookies</th></tr></thead>
              <tbody>
                ${[
                  ['Persistence','Until cleared','Tab session only','Configurable expiry'],
                  ['Capacity','~5–10 MB','~5 MB','~4 KB per cookie'],
                  ['Sent with requests','No','No','Yes (same-origin)'],
                  ['Accessible via JS','Yes','Yes','Yes (if not HttpOnly)'],
                  ['Cross-tab sharing','Yes','No','Yes'],
                  ['Secure flag','No','No','Optional'],
                  ['HttpOnly flag','No','No','Optional (server-side)'],
                ].map(([f,...vals])=>`<tr><td class="font-bold text-sm">${f}</td>${vals.map(v=>`<td class="text-sm text-secondary">${v}</td>`).join('')}</tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    initSwitches(container);
    this.renderLocalStorage();
    this.renderSessionStorage();
    this.renderCookies();
    // Seed some test data
    if(!localStorage.getItem('ts_test_flag')) { localStorage.setItem('ts_test_flag','true'); localStorage.setItem('ts_user_prefs',JSON.stringify({theme:'dark',lang:'en'})); }
    if(!sessionStorage.getItem('ts_session_id')) { sessionStorage.setItem('ts_session_id', Utils.uuid()); sessionStorage.setItem('ts_view_count','1'); }
    this.renderLocalStorage(); this.renderSessionStorage();
  },

  renderLocalStorage() {
    const el = document.getElementById('ls-entries');
    if(!el) return;
    const entries = [];
    for(let i=0;i<localStorage.length;i++) { const k=localStorage.key(i); entries.push({k,v:localStorage.getItem(k)}); }
    el.innerHTML = entries.length ? entries.map(({k,v})=>`
      <div class="storage-entry">
        <span class="storage-key">${Utils.sanitize(k)}</span>
        <span class="storage-val">${Utils.sanitize(v?.slice(0,40)||'')}${v?.length>40?'…':''}</span>
        <button class="storage-del" onclick="localStorage.removeItem('${k}');SessionModule.renderLocalStorage()" aria-label="Delete ${k}">🗑</button>
      </div>
    `).join('') : '<div style="padding:0.75rem;color:var(--text-muted);font-size:0.82rem">No items in localStorage</div>';
  },

  renderSessionStorage() {
    const el = document.getElementById('ss-entries');
    if(!el) return;
    const entries = [];
    for(let i=0;i<sessionStorage.length;i++) { const k=sessionStorage.key(i); entries.push({k,v:sessionStorage.getItem(k)}); }
    el.innerHTML = entries.length ? entries.map(({k,v})=>`
      <div class="storage-entry">
        <span class="storage-key">${Utils.sanitize(k)}</span>
        <span class="storage-val">${Utils.sanitize(v?.slice(0,40)||'')}${v?.length>40?'…':''}</span>
        <button class="storage-del" onclick="sessionStorage.removeItem('${k}');SessionModule.renderSessionStorage()" aria-label="Delete ${k}">🗑</button>
      </div>
    `).join('') : '<div style="padding:0.75rem;color:var(--text-muted);font-size:0.82rem">No items in sessionStorage</div>';
  },

  renderCookies() {
    const el = document.getElementById('ck-entries');
    if(!el) return;
    const cookies = document.cookie.split(';').map(c=>c.trim()).filter(Boolean);
    el.innerHTML = cookies.length ? cookies.map(c=>{const[k,...rest]=c.split('=');return`
      <div class="storage-entry">
        <span class="storage-key">${Utils.sanitize(k.trim())}</span>
        <span class="storage-val">${Utils.sanitize(rest.join('=').trim().slice(0,40))}</span>
        <button class="storage-del" onclick="SessionModule.deleteCookie('${k.trim()}')" aria-label="Delete cookie ${k.trim()}">🗑</button>
      </div>
    `;}).join('') : '<div style="padding:0.75rem;color:var(--text-muted);font-size:0.82rem">No cookies set</div>';
  },

  addLocalEntry() {
    const k=prompt('Key:'); if(!k) return;
    const v=prompt('Value:'); if(v===null) return;
    localStorage.setItem(k,v); this.renderLocalStorage();
    Toast.success('localStorage Updated',`Set ${k}`);
  },

  addSessionEntry() {
    const k=prompt('Key:'); if(!k) return;
    const v=prompt('Value:'); if(v===null) return;
    sessionStorage.setItem(k,v); this.renderSessionStorage();
    Toast.success('sessionStorage Updated',`Set ${k}`);
  },

  setCookieFromForm() {
    const name=document.getElementById('ck-name')?.value?.trim();
    const value=document.getElementById('ck-value')?.value?.trim();
    const expires=parseInt(document.getElementById('ck-expires')?.value)||3600;
    if(!name) { Toast.warning('Missing Name','Cookie name is required'); return; }
    const d=new Date(); d.setSeconds(d.getSeconds()+expires);
    document.cookie=`${encodeURIComponent(name)}=${encodeURIComponent(value||'')};expires=${d.toUTCString()};path=/`;
    this.renderCookies();
    Toast.success('Cookie Set',`${name} expires in ${expires}s`);
  },

  setCookie() { this.setCookieFromForm(); },

  deleteCookie(name) {
    document.cookie=`${encodeURIComponent(name)}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
    this.renderCookies();
    Toast.info('Cookie Deleted',name);
  },

  startExpiry() {
    this.stopExpiry();
    const duration = parseInt(document.getElementById('session-duration')?.value)||30;
    let remaining = duration;
    const status = document.getElementById('session-status');
    const countdown = document.getElementById('session-countdown');
    if(status) { status.style.display=''; status.className='alert alert-success'; status.textContent='Session active'; }
    this._expireTimer = setInterval(()=>{
      remaining--;
      if(countdown) { countdown.textContent=`${remaining}s`; countdown.style.color=remaining<=10?'var(--accent-red)':remaining<=20?'var(--accent-yellow)':'var(--accent-cyan)'; }
      if(remaining<=0) {
        clearInterval(this._expireTimer);
        if(status) { status.className='alert alert-danger'; status.textContent='⚡ Session Expired!'; }
        if(countdown) countdown.textContent='EXPIRED';
        Toast.error('Session Expired','Session has timed out');
        ActivityLog.add('warning','Session timeout simulated');
        if(document.getElementById('auto-redirect')?.checked) { setTimeout(()=>{ Toast.warning('Redirecting…','Going to login page'); setTimeout(()=>window.location.href='index.html',1500); },1000); }
      }
    },1000);
    if(countdown) countdown.textContent=`${duration}s`;
    Toast.success('Session Started',`Expires in ${duration}s`);
  },

  stopExpiry() { if(this._expireTimer){clearInterval(this._expireTimer);this._expireTimer=null;} const c=document.getElementById('session-countdown');if(c)c.textContent='—'; },
  forceExpire() { this.stopExpiry(); const s=document.getElementById('session-status'); if(s){s.style.display='';s.className='alert alert-danger';s.textContent='⚡ Session Force-Expired!';} const c=document.getElementById('session-countdown');if(c){c.textContent='EXPIRED';c.style.color='var(--accent-red)';} Toast.error('Force Expired','Session terminated immediately'); ActivityLog.add('warning','Session force-expired'); },
};
