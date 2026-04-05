/** Module 6 – Security Testing */
const SecurityModule = {
  _currentRole: 'user',

  init(container) {
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">🛡️ Module 6</div>
          <h2>Security Testing</h2>
          <p>SQL injection, XSS detection, RBAC simulation, session token validation, and sensitive data masking.</p>
        </div>

        <div class="grid grid-2 gap-lg">
          <!-- SQL Injection -->
          <div class="security-demo">
            <div class="security-demo-header">💉 SQL Injection Demo</div>
            <div class="security-demo-body">
              <div class="form-group">
                <label class="form-label" for="sqli-input">Username Input</label>
                <input type="text" id="sqli-input" class="form-input" placeholder="Try: ' OR '1'='1'--" oninput="SecurityModule.testSQLi(this.value)" />
              </div>
              <div class="form-group">
                <label class="form-label" for="sqli-pw">Password</label>
                <input type="text" id="sqli-pw" class="form-input" placeholder="Try: anything" oninput="SecurityModule.testSQLi(null,this.value)" />
              </div>
              <div class="flex gap-sm flex-wrap mb-sm">
                ${["' OR '1'='1","admin'--","'; DROP TABLE users;--","1 OR 1=1","UNION SELECT * FROM users","admin'/*","' OR 'x'='x"].map(v=>`<button class="chip" onclick="document.getElementById('sqli-input').value='${v}';SecurityModule.testSQLi('${v}')">${Utils.sanitize(v).slice(0,20)}…</button>`).join('')}
              </div>
              <div id="sqli-result"></div>
              <div class="mt-md">
                <div class="text-sm font-bold mb-xs">Generated SQL Query Preview:</div>
                <div class="code-block font-mono text-xs" id="sql-preview">SELECT * FROM users WHERE username='<span class="json-key">input</span>' AND password='<span class="json-key">input</span>'</div>
              </div>
            </div>
          </div>

          <!-- XSS -->
          <div class="security-demo">
            <div class="security-demo-header">📜 Cross-Site Scripting (XSS) Demo</div>
            <div class="security-demo-body">
              <div class="form-group">
                <label class="form-label" for="xss-input">Comment Input</label>
                <input type="text" id="xss-input" class="form-input" placeholder="Try: <script>alert('xss')</script>" oninput="SecurityModule.testXSS(this.value)" />
              </div>
              <div class="flex gap-sm flex-wrap mb-sm">
                ${["<script>alert('xss')</script>","<img src=x onerror=alert(1)>","javascript:alert(1)","<svg onload=alert(1)>","<body onload=alert('xss')>"].map(v=>`<button class="chip" onclick="document.getElementById('xss-input').value=decodeURIComponent('${encodeURIComponent(v)}');SecurityModule.testXSS(decodeURIComponent('${encodeURIComponent(v)}'))">${v.slice(0,20)}…</button>`).join('')}
              </div>
              <div id="xss-result"></div>
              <div class="mt-md">
                <div class="text-sm font-bold mb-xs">Sanitized Output:</div>
                <div class="code-block" id="xss-sanitized">Sanitized content appears here</div>
                <div class="text-sm font-bold mt-sm mb-xs">⚠ Unsafe Output (innerHTML):</div>
                <div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);border-radius:var(--radius-md);padding:0.75rem;font-size:0.82rem;min-height:40px" id="xss-unsafe">Unsafe content appears here</div>
              </div>
            </div>
          </div>

          <!-- RBAC -->
          <div class="security-demo">
            <div class="security-demo-header">🔐 Role-Based Access Control</div>
            <div class="security-demo-body">
              <div class="flex gap-sm mb-md items-center">
                <div class="role-switcher">
                  <button class="role-btn user active" onclick="SecurityModule.setRole('user',this)">👤 User</button>
                  <button class="role-btn admin" onclick="SecurityModule.setRole('admin',this)">🛡️ Admin</button>
                  <button class="role-btn" onclick="SecurityModule.setRole('guest',this)">👥 Guest</button>
                </div>
                <span id="current-role-badge" class="badge badge-primary">user</span>
              </div>
              <div id="rbac-pages">
                ${[
                  { title:'User Dashboard', role:'user', icon:'📊', desc:'View personal stats' },
                  { title:'Admin Panel', role:'admin', icon:'⚙️', desc:'Manage users and settings' },
                  { title:'System Logs', role:'admin', icon:'📋', desc:'View all system logs' },
                  { title:'Payment Reports', role:'admin', icon:'💰', desc:'Financial data access' },
                  { title:'Profile Settings', role:'user', icon:'👤', desc:'Edit own profile' },
                ].map(p => `
                  <div class="rbac-page mb-sm">
                    <div class="rbac-page-header">
                      <span>${p.icon} ${p.title}</span>
                      <span class="badge badge-${p.role==='admin'?'danger':'primary'}">${p.role} only</span>
                    </div>
                    <div class="rbac-allowed" id="rbac-${p.title.replace(/\s/g,'-')}">
                      ${p.desc}
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Token Validation + Sensitive Data -->
          <div class="flex flex-col gap-md">
            <div class="security-demo">
              <div class="security-demo-header">🪙 Session Token Validator</div>
              <div class="security-demo-body">
                <div class="form-group">
                  <label class="form-label" for="token-validate">JWT Token</label>
                  <textarea id="token-validate" class="form-textarea" style="font-size:0.72rem;font-family:var(--font-mono)" rows="3" placeholder="Paste a JWT token…" oninput="SecurityModule.validateToken(this.value)"></textarea>
                </div>
                <div class="flex gap-sm mb-sm flex-wrap">
                  <button class="btn btn-ghost btn-sm" onclick="document.getElementById('token-validate').value=Auth.getToken()||'';SecurityModule.validateToken(Auth.getToken())">Use Session Token</button>
                  <button class="btn btn-ghost btn-sm" onclick="SecurityModule.injectExpiredToken()">Expired Token</button>
                  <button class="btn btn-ghost btn-sm" onclick="SecurityModule.injectMalformedToken()">Malformed Token</button>
                </div>
                <div id="token-validation-result"></div>
              </div>
            </div>

            <div class="security-demo">
              <div class="security-demo-header">🔍 Sensitive Data Masking</div>
              <div class="security-demo-body">
                <div class="flex justify-between items-center mb-sm">
                  <span class="text-sm text-muted">Toggle visibility</span>
                  <label class="switch">
                    <input type="checkbox" id="mask-toggle" onchange="SecurityModule.toggleMask(this.checked)">
                    <div class="switch-track"><div class="switch-thumb"></div></div>
                    <span class="switch-label">Show Data</span>
                  </label>
                </div>
                ${[
                  { label:'Credit Card', masked:'**** **** **** 4242', real:'4111 1111 1111 1111', id:'s-card' },
                  { label:'CVV', masked:'***', real:'123', id:'s-cvv' },
                  { label:'SSN', masked:'***-**-8574', real:'123-45-8574', id:'s-ssn' },
                  { label:'Password', masked:'••••••••', real:'P@ssw0rd!', id:'s-pw' },
                  { label:'API Key', masked:'sk-test-****************************', real:'sk-test-AbcDef123GhiJkl456MnoPqr789', id:'s-api' },
                ].map(d => `
                  <div class="masked-data">
                    <span class="text-sm text-muted" style="min-width:80px">${d.label}</span>
                    <code class="masked-value" id="mask-${d.id}" data-masked="${d.masked}" data-real="${d.real}">${d.masked}</code>
                    <button class="btn btn-ghost btn-sm" onclick="SecurityModule.copyMasked('${d.id}')" aria-label="Copy ${d.label}">📋</button>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Unauthorized Access -->
        <div class="card mt-lg">
          <div class="card-header"><div class="card-title">🚫 Unauthorized Access Simulation</div></div>
          <div class="grid grid-3 gap-md">
            ${[
              { title:'GET /api/users (no token)', btn:'Try', handler:"SecurityModule.tryUnauth('/api/users','GET',false)" },
              { title:'GET /api/users (user token)', btn:'Try', handler:"SecurityModule.tryUnauth('/api/users','GET',true,'user')" },
              { title:'GET /api/logs (user token)', btn:'Try', handler:"SecurityModule.tryUnauth('/api/logs','GET',true,'user')" },
              { title:'GET /api/users (admin token)', btn:'Try', handler:"SecurityModule.tryUnauth('/api/users','GET',true,'admin')" },
              { title:'POST /api/payment (no token)', btn:'Try', handler:"SecurityModule.tryUnauth('/api/payment','POST',false)" },
              { title:'GET /api/audit (user token)', btn:'Try', handler:"SecurityModule.tryUnauth('/api/audit','GET',true,'user')" },
            ].map(s => `
              <div class="security-demo">
                <div class="security-demo-header" style="font-size:0.78rem">${s.title}</div>
                <div class="security-demo-body">
                  <button class="btn btn-ghost btn-sm" onclick="${s.handler}">Try →</button>
                  <div id="unauth-result-${s.title.replace(/[^a-z0-9]/gi,'-')}"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    initSwitches(container);
  },

  testSQLi(username, password) {
    const u = username ?? document.getElementById('sqli-input')?.value ?? '';
    const p = password ?? document.getElementById('sqli-pw')?.value ?? '';
    const detected = Utils.isSQLInjection(u) || Utils.isSQLInjection(p);
    const result = document.getElementById('sqli-result');
    if(result) result.innerHTML = detected
      ? '<div class="security-result blocked">🚨 <div><strong>BLOCKED: SQL Injection Detected</strong><br>Input matches known attack patterns. Request rejected with 400 Bad Request.</div></div>'
      : u||p ? '<div class="security-result allowed">✅ <div>Input appears safe. No SQL injection patterns found.</div></div>' : '';
    const preview = document.getElementById('sql-preview');
    if(preview) {
      const safeU = Utils.sanitize(u)||'input';
      const safeP = Utils.sanitize(p)||'input';
      preview.innerHTML = `SELECT * FROM users WHERE username='<span class="${detected?'json-null':'json-key'}">${safeU}</span>' AND password='<span class="${detected?'json-null':'json-key'}">${safeP}</span>'${detected?'<span class="text-danger"> ← INJECTION POINT</span>':''}`;
    }
  },

  testXSS(val) {
    const detected = Utils.isXSS(val);
    const result = document.getElementById('xss-result');
    if(result) result.innerHTML = detected
      ? '<div class="security-result blocked">🚨 <strong>XSS Pattern Blocked!</strong> This script would execute in the browser without sanitization.</div>'
      : val ? '<div class="security-result allowed">✅ No XSS patterns detected in this input.</div>' : '';
    const sanitized = document.getElementById('xss-sanitized');
    if(sanitized) sanitized.textContent = Utils.sanitize(val) || 'Sanitized content appears here';
    const unsafe = document.getElementById('xss-unsafe');
    if(unsafe) {
      if(detected) {
        unsafe.innerHTML = '<span style="color:var(--accent-red);font-size:0.82rem">⚠ Executing unsafe code here would trigger: ' + Utils.sanitize(val) + '</span>';
      } else {
        unsafe.textContent = val || 'Unsafe content appears here';
      }
    }
  },

  setRole(role, btn) {
    this._currentRole = role;
    document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
    if(btn) btn.classList.add('active');
    const badge = document.getElementById('current-role-badge');
    if(badge) { badge.textContent = role; badge.className = `badge badge-${role==='admin'?'danger':role==='guest'?'muted':'primary'}`; }
    const adminPages = ['Admin-Panel','System-Logs','Payment-Reports'];
    adminPages.forEach(page => {
      const el = document.getElementById(`rbac-${page}`);
      if(!el) return;
      if(role==='admin') {
        el.innerHTML = `<div class="text-success text-sm">✅ Access Granted — ${page.replace(/-/g,' ')} visible</div>`;
      } else {
        el.innerHTML = `<div class="rbac-restricted"><div class="lock-icon">🔒</div><div class="text-danger font-bold text-sm">403 Forbidden</div><div class="text-muted text-xs">Admin role required</div></div>`;
      }
    });
    Toast.info('Role Changed', `Current role: ${role}`);
    ActivityLog.add('warning', `Security: Role switched to ${role}`);
  },

  validateToken(token) {
    const el = document.getElementById('token-validation-result');
    if(!el || !token?.trim()) { if(el) el.innerHTML=''; return; }
    const parts = token.trim().split('.');
    if(parts.length !== 3) {
      el.innerHTML = '<div class="alert alert-danger">❌ <strong>Invalid JWT structure</strong> — Expected 3 parts (header.payload.signature)</div>';
      return;
    }
    try {
      const payload = Utils.jwtDecode(token.trim());
      const expired = Utils.jwtIsExpired(token.trim());
      el.innerHTML = `
        <div class="alert alert-${expired?'danger':'success'} mb-sm">${expired?'❌ Token is EXPIRED':'✅ Token is VALID and not expired'}</div>
        <div class="code-block" style="font-size:0.78rem">${Utils.highlightJSON(payload)}</div>
        <div class="flex gap-sm flex-wrap mt-sm">
          <span class="badge badge-${expired?'danger':'success'}">Algorithm: HS256</span>
          <span class="badge badge-info">Role: ${payload?.role||'N/A'}</span>
          <span class="badge badge-muted">Exp: ${payload?.exp?new Date(payload.exp*1000).toLocaleString():'N/A'}</span>
        </div>
      `;
    } catch {
      el.innerHTML = '<div class="alert alert-danger">❌ <strong>Failed to decode token</strong> — Malformed or invalid base64</div>';
    }
  },

  injectExpiredToken() {
    const token = btoa(JSON.stringify({alg:'HS256',typ:'JWT'}))+'.'+btoa(JSON.stringify({userId:99,role:'user',exp:1000000,iat:999000}))+'.sig';
    document.getElementById('token-validate').value = token;
    this.validateToken(token);
  },

  injectMalformedToken() {
    const token = 'this.is.not.a.valid.jwt.at.all!!!';
    document.getElementById('token-validate').value = token;
    this.validateToken(token);
  },

  toggleMask(show) {
    document.querySelectorAll('[id^="mask-s-"]').forEach(el => {
      el.textContent = show ? el.dataset.real : el.dataset.masked;
    });
    if(show) Toast.warning('Data Revealed', 'Sensitive data is now visible — handle with care!');
  },

  async copyMasked(id) {
    const el = document.getElementById(`mask-${id}`);
    if(!el) return;
    await Utils.copyToClipboard(el.dataset.real);
    Toast.success('Copied', 'Real value copied to clipboard');
  },

  async tryUnauth(endpoint, method, withToken, role='user') {
    const token = withToken ? (role==='admin' ? Utils.jwtEncode({userId:1,email:'admin@testsphere.io',role:'admin',name:'Admin'}) : Utils.jwtEncode({userId:2,email:'qa@test.io',role:'user',name:'User'})) : null;
    const opts = { method, headers:{'Content-Type':'application/json',...(token?{'Authorization':`Bearer ${token}`}:{})} };
    const t0=Date.now();
    const res = await fetch(endpoint, opts);
    const data = await res.json();
    const elapsed=Date.now()-t0;
    const resultId = `unauth-result-${endpoint.replace(/\//g,'-').replace(/[^a-z0-9-]/gi,'-')}--${method}--${withToken?'true':'false'}-${role}`;
    const elKey = `unauth-result-${(endpoint+'-'+method+'-'+withToken+role).replace(/[^a-z0-9]/gi,'-')}`;
    // find closest result div
    const containers = document.querySelectorAll('[id^="unauth-result-"]');
    const targetIdx = [...containers].findIndex(el => {
      const btn = el.previousElementSibling;
      return btn && btn.getAttribute('onclick')?.includes(endpoint) && btn.getAttribute('onclick')?.includes(withToken?'true':'false');
    });
    if(containers[0]) containers[0].innerHTML = '';
    Toast[res.ok?'success':'warning'](`${res.status}`, `${method} ${endpoint} — ${elapsed}ms`);
    ActivityLog.add('warning', `Security test: ${method} ${endpoint} → ${res.status} (token:${withToken}, role:${role})`);
  },
};
