/** Module 4 – API Testing */
const APITestingModule = {
  _currentMethod: 'GET',
  _currentEndpoint: '/api/products',
  _history: [],

  init(container) {
    const endpoints = [
      { method:'POST', path:'/api/auth/login', desc:'User login', body:'{"email":"qa@testsphere.io","password":"Test@1234"}' },
      { method:'POST', path:'/api/auth/signup', desc:'Register user', body:'{"name":"Test User","email":"new@test.com","password":"Test@1234","confirmPassword":"Test@1234"}' },
      { method:'GET',  path:'/api/users', desc:'List all users (Admin)', body:'' },
      { method:'GET',  path:'/api/products', desc:'Get product catalog', body:'' },
      { method:'POST', path:'/api/orders', desc:'Create an order', body:'{"items":[{"id":1,"name":"Earbuds","price":79.99,"qty":2}]}' },
      { method:'GET',  path:'/api/orders', desc:'Get user orders', body:'' },
      { method:'POST', path:'/api/payment', desc:'Process payment', body:'{"amount":159.98,"method":"card","orderId":"ORD-12345","simulateStatus":"success"}' },
      { method:'POST', path:'/api/otp/send', desc:'Send OTP', body:'{"target":"qa@testsphere.io"}' },
      { method:'POST', path:'/api/otp/verify', desc:'Verify OTP', body:'{"otp":"123456"}' },
      { method:'GET',  path:'/api/transactions', desc:'Get transactions', body:'' },
      { method:'GET',  path:'/api/logs', desc:'Get system logs (Admin)', body:'' },
      { method:'GET',  path:'/api/dashboard/stats', desc:'Dashboard stats', body:'' },
      { method:'GET',  path:'/api/perf/slow?delay=2000&size=medium', desc:'Slow endpoint (2s)', body:'' },
      { method:'GET',  path:'/api/perf/flaky', desc:'Flaky endpoint (40% fail)', body:'' },
    ];

    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">🔌 Module 4</div>
          <h2>API Testing Playground</h2>
          <p>Interactive REST API explorer with JWT auth, configurable delays, negative testing, and response inspection.</p>
        </div>

        <div class="grid gap-lg" style="grid-template-columns:280px 1fr">
          <!-- Endpoint List -->
          <div>
            <div class="card" style="padding:0;overflow:hidden">
              <div style="padding:0.875rem 1rem;border-bottom:1px solid var(--border-subtle);font-weight:600;font-size:0.875rem">Endpoints</div>
              <div class="endpoint-list" style="padding:0.5rem" id="endpoint-list">
                ${endpoints.map((ep,i) => `
                  <div class="endpoint-item ${i===2?' active':''}" onclick="APITestingModule.selectEndpoint(this)" data-method="${ep.method}" data-path="${ep.path}" data-body="${encodeURIComponent(ep.body)}" data-desc="${ep.desc}">
                    <span class="endpoint-method ${ep.method}">${ep.method}</span>
                    <span class="endpoint-path">${ep.path.replace(/\?.*$/,'')}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Request / Response -->
          <div class="flex flex-col gap-lg">
            <div class="card">
              <div class="card-header">
                <div class="card-title">📤 Request Builder</div>
                <div class="flex gap-sm">
                  <button class="btn btn-ghost btn-sm" onclick="APITestingModule.clearHistory()">Clear History</button>
                </div>
              </div>

              <!-- URL Bar -->
              <div class="flex gap-sm mb-md items-center">
                <div class="method-selector" id="method-selector">
                  ${['GET','POST','PUT','DELETE'].map(m=>
                    `<button class="method-btn ${m} ${m==='GET'?' active':''}" onclick="APITestingModule.setMethod('${m}',this)">${m}</button>`
                  ).join('')}
                </div>
                <input type="text" id="api-url" class="form-input flex-1" value="/api/products" placeholder="/api/endpoint" aria-label="API endpoint URL" />
                <button class="btn btn-primary" id="send-btn" onclick="APITestingModule.sendRequest()">
                  <span id="send-txt">Send ▶</span>
                  <span id="send-spin" class="spinner" style="display:none"></span>
                </button>
              </div>

              <!-- Tabs: Headers / Body / Auth -->
              <div class="tabs">
                <button class="tab-btn active" onclick="APITestingModule.reqTab('body',this)">Body</button>
                <button class="tab-btn" onclick="APITestingModule.reqTab('headers',this)">Headers</button>
                <button class="tab-btn" onclick="APITestingModule.reqTab('auth',this)">Auth</button>
                <button class="tab-btn" onclick="APITestingModule.reqTab('settings',this)">Settings</button>
              </div>

              <div id="req-body">
                <textarea id="api-body" class="form-textarea" style="min-height:120px;font-family:var(--font-mono);font-size:0.82rem" placeholder='{"key": "value"}' aria-label="Request body JSON"></textarea>
              </div>
              <div id="req-headers" style="display:none">
                <div class="code-block" id="headers-display" style="font-size:0.78rem">Loading headers...</div>
              </div>
              <div id="req-auth" style="display:none">
                <div class="flex flex-col gap-sm">
                  <div class="form-group">
                    <label class="form-label">Bearer Token</label>
                    <div class="input-wrapper">
                      <input type="text" id="auth-token-input" class="form-input" style="font-size:0.75rem;font-family:var(--font-mono)" placeholder="Paste JWT token or use session token" />
                    </div>
                  </div>
                  <div class="flex gap-sm">
                    <button class="btn btn-secondary btn-sm" onclick="APITestingModule.useSessionToken()">Use Session Token</button>
                    <button class="btn btn-ghost btn-sm" onclick="APITestingModule.clearToken()">Clear</button>
                  </div>
                  <div class="flex gap-sm">
                    <button class="btn btn-ghost btn-sm" onclick="APITestingModule.buildJWT('user')">Build User JWT</button>
                    <button class="btn btn-ghost btn-sm" onclick="APITestingModule.buildJWT('admin')">Build Admin JWT</button>
                    <button class="btn btn-ghost btn-sm" onclick="APITestingModule.buildJWT('expired')">Expired JWT</button>
                  </div>
                </div>
              </div>
              <div id="req-settings" style="display:none">
                <div class="grid grid-2 gap-md">
                  <div class="form-group">
                    <label class="form-label">Simulated Delay (ms)</label>
                    <input type="number" id="api-delay" class="form-input" value="0" min="0" max="10000" placeholder="0" />
                  </div>
                  <div class="form-group">
                    <label class="form-label">Force Status Code</label>
                    <select id="force-status" class="form-select">
                      <option value="">Auto</option>
                      <option>200</option><option>201</option><option>400</option><option>401</option><option>403</option><option>404</option><option>429</option><option>500</option>
                    </select>
                  </div>
                </div>
                <div class="flex gap-sm flex-wrap">
                  <div class="text-sm text-muted">Quick Negative Tests:</div>
                  <button class="btn btn-ghost btn-sm" onclick="APITestingModule.negativeTest('empty-body')">Empty Body</button>
                  <button class="btn btn-ghost btn-sm" onclick="APITestingModule.negativeTest('malformed-json')">Malformed JSON</button>
                  <button class="btn btn-ghost btn-sm" onclick="APITestingModule.negativeTest('no-auth')">No Auth Header</button>
                  <button class="btn btn-ghost btn-sm" onclick="APITestingModule.negativeTest('expired-token')">Expired Token</button>
                  <button class="btn btn-ghost btn-sm" onclick="APITestingModule.negativeTest('sqli')">SQL Injection</button>
                </div>
              </div>
            </div>

            <!-- Response -->
            <div class="card">
              <div class="card-header">
                <div class="card-title">📥 Response</div>
                <div class="flex gap-sm items-center" id="response-meta" style="display:none!important">
                  <span class="status-code-badge status-0" id="res-status">—</span>
                  <span class="response-time" id="res-time">—</span>
                  <button class="btn btn-ghost btn-sm" onclick="APITestingModule.copyResponse()">📋 Copy</button>
                </div>
              </div>
              <div id="response-container">
                <div class="text-muted text-sm" style="text-align:center;padding:2rem">Send a request to see the response here</div>
              </div>
            </div>

            <!-- History -->
            <div class="card">
              <div class="card-header"><div class="card-title">📜 Request History</div></div>
              <div id="api-history">
                <div class="text-muted text-sm" style="text-align:center;padding:1rem">No requests yet</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    this.updateHeadersDisplay();
  },

  selectEndpoint(el) {
    document.querySelectorAll('.endpoint-item').forEach(e=>e.classList.remove('active'));
    el.classList.add('active');
    const method = el.dataset.method;
    const path = el.dataset.path;
    const body = decodeURIComponent(el.dataset.body);
    document.getElementById('api-url').value = path;
    document.getElementById('api-body').value = body ? JSON.stringify(JSON.parse(body||'{}'), null, 2) : '';
    this.setMethod(method);
    this._currentEndpoint = path;
    this._currentMethod = method;
    this.useSessionToken();
    this.updateHeadersDisplay();
  },

  setMethod(method, btn) {
    this._currentMethod = method;
    document.querySelectorAll('.method-btn').forEach(b => { b.classList.remove('active'); if(b.textContent===method) b.classList.add('active'); });
    if(btn) { document.querySelectorAll('.method-btn').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); }
  },

  reqTab(tab, btn) {
    ['body','headers','auth','settings'].forEach(t => document.getElementById(`req-${t}`).style.display = t===tab?'':'none');
    document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
    if(btn) btn.classList.add('active');
    if(tab==='headers') this.updateHeadersDisplay();
  },

  updateHeadersDisplay() {
    const el = document.getElementById('headers-display');
    if(!el) return;
    const token = document.getElementById('auth-token-input')?.value || Auth.getToken() || '';
    const headers = { 'Content-Type':'application/json', 'Accept':'application/json', 'X-TestSphere-Client':'web', ...(token?{'Authorization':`Bearer ${token.slice(0,20)}…`}:{}) };
    el.innerHTML = Utils.highlightJSON(headers);
  },

  useSessionToken() { const t=Auth.getToken(); if(t)document.getElementById('auth-token-input').value=t; this.updateHeadersDisplay(); },
  clearToken() { const i=document.getElementById('auth-token-input'); if(i)i.value=''; this.updateHeadersDisplay(); },
  buildJWT(type) {
    let payload;
    if(type==='admin') payload = Utils.jwtEncode({ userId:1, email:'admin@testsphere.io', role:'admin', name:'Admin User' });
    else if(type==='expired') payload = btoa(JSON.stringify({alg:'HS256',typ:'JWT'}))+'.'+btoa(JSON.stringify({userId:999,role:'user',exp:1000000,iat:999000}))+'.fakeSignature';
    else payload = Utils.jwtEncode({ userId:2, email:'qa@testsphere.io', role:'user', name:'QA Engineer' });
    document.getElementById('auth-token-input').value = payload;
    Toast.info('JWT Built', `${type} token generated`);
    this.updateHeadersDisplay();
  },

  async sendRequest() {
    const url = document.getElementById('api-url')?.value?.trim();
    const method = this._currentMethod;
    const bodyTxt = document.getElementById('api-body')?.value?.trim();
    const token = document.getElementById('auth-token-input')?.value?.trim();
    const extraDelay = parseInt(document.getElementById('api-delay')?.value) || 0;
    if (!url) { Toast.warning('No URL','Enter an endpoint URL'); return; }

    const sendBtn = document.getElementById('send-btn');
    const sendTxt = document.getElementById('send-txt');
    const sendSpin = document.getElementById('send-spin');
    sendBtn.disabled = true; sendTxt.style.display='none'; sendSpin.style.display='';

    const t0 = Date.now();
    let result = null;
    try {
      if(extraDelay>0) await Utils.sleep(extraDelay);
      const opts = { method, headers:{'Content-Type':'application/json',...(token?{'Authorization':`Bearer ${token}`}:{})} };
      if(['POST','PUT','PATCH'].includes(method) && bodyTxt) {
        try { JSON.parse(bodyTxt); opts.body = bodyTxt; }
        catch { opts.body = bodyTxt; }
      }
      const res = await fetch(url.startsWith('/')?url:`/api${url}`, opts);
      const elapsed = Date.now() - t0;
      const data = await res.json();
      result = { status:res.status, elapsed, data, url, method };
      this.renderResponse(res.status, data, elapsed);
      Toast[res.ok?'success':'warning'](`${res.status}`, `${elapsed}ms — ${method} ${url}`);
      ActivityLog.add(res.ok?'api':'warning', `API: ${method} ${url} → ${res.status} (${elapsed}ms)`);
      this.addToHistory(result);
    } catch(err) {
      const elapsed = Date.now()-t0;
      this.renderResponse(0, { error:'Network Error', message:err.message }, elapsed);
      Toast.error('Request Failed', err.message);
    } finally {
      sendBtn.disabled=false; sendTxt.style.display=''; sendSpin.style.display='none';
    }
  },

  renderResponse(status, data, elapsed) {
    const container = document.getElementById('response-container');
    const meta = document.getElementById('response-meta');
    const statusEl = document.getElementById('res-status');
    const timeEl = document.getElementById('res-time');
    if(!container) return;
    if(meta) meta.style.display='flex';
    if(statusEl) { statusEl.textContent=status; statusEl.className=`status-code-badge status-${Math.floor(status/100)}xx`; }
    if(timeEl) timeEl.textContent=`${elapsed}ms`;
    container.innerHTML = `<div class="code-block" style="max-height:350px">${Utils.highlightJSON(data)}</div>`;
    this._lastResponse = data;
  },

  async copyResponse() {
    if(this._lastResponse) { await Utils.copyToClipboard(JSON.stringify(this._lastResponse,null,2)); Toast.success('Copied!','Response JSON in clipboard'); }
  },

  addToHistory(req) {
    this._history.unshift(req);
    if(this._history.length>20) this._history.pop();
    const histEl = document.getElementById('api-history');
    if(!histEl) return;
    histEl.innerHTML = this._history.map((h,i) => `
      <div class="endpoint-item" onclick="APITestingModule.replayHistory(${i})" style="cursor:pointer">
        <span class="endpoint-method ${h.method}">${h.method}</span>
        <span class="endpoint-path flex-1">${h.url}</span>
        <span class="status-code-badge status-${Math.floor(h.status/100)}xx">${h.status}</span>
        <span class="response-time">${h.elapsed}ms</span>
      </div>
    `).join('');
  },

  replayHistory(idx) {
    const h = this._history[idx];
    if (!h) return;
    document.getElementById('api-url').value = h.url;
    this.setMethod(h.method);
    this.sendRequest();
  },

  clearHistory() { this._history=[]; const el=document.getElementById('api-history'); if(el)el.innerHTML='<div class="text-muted text-sm" style="text-align:center;padding:1rem">History cleared</div>'; },

  negativeTest(type) {
    const tests = {
      'empty-body': ()=>{ document.getElementById('api-url').value='/api/auth/login'; document.getElementById('api-body').value='{}'; this.setMethod('POST'); },
      'malformed-json': ()=>{ document.getElementById('api-body').value='{invalid json...'; },
      'no-auth': ()=>{ document.getElementById('auth-token-input').value=''; document.getElementById('api-url').value='/api/users'; this.setMethod('GET'); },
      'expired-token': ()=>{ this.buildJWT('expired'); document.getElementById('api-url').value='/api/users'; this.setMethod('GET'); },
      'sqli': ()=>{ document.getElementById('api-url').value='/api/auth/login'; document.getElementById('api-body').value=JSON.stringify({email:"' OR '1'='1'--", password:'anything'}); this.setMethod('POST'); },
    };
    tests[type]?.();
    Toast.info('Negative Test Set', `Test scenario: ${type} — press Send`);
  }
};
