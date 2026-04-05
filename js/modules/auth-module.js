/** Module 1 – Authentication (in-app demo) */
const AuthModule = {
  init(container) {
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">🔑 Module 1</div>
          <h2>Authentication Module</h2>
          <p>Practice login/signup validation, session management, lockout mechanisms, and SQL injection detection.</p>
        </div>

        <div class="grid grid-2 gap-lg">
          <!-- Scenario Panel -->
          <div class="card">
            <div class="card-header"><div class="card-title">🧪 Test Scenarios</div></div>
            <div class="flex flex-col gap-sm">
              ${[
                { id:'s1', label:'Empty Fields Submit', desc:'Submit login with no fields', type:'warning' },
                { id:'s2', label:'Invalid Email Format', desc:'Use "notanemail" as email', type:'warning' },
                { id:'s3', label:'Wrong Password', desc:'Correct email, wrong password', type:'danger' },
                { id:'s4', label:'Account Lockout (3x)', desc:'Trigger 3 consecutive failures', type:'danger' },
                { id:'s5', label:'SQL Injection Attempt', desc:"Try: ' OR '1'='1'--", type:'danger' },
                { id:'s6', label:'XSS Attempt', desc:'Try: <script>alert(1)</script>', type:'danger' },
                { id:'s7', label:'Valid Admin Login', desc:'admin@testsphere.io / Admin@123', type:'success' },
                { id:'s8', label:'Valid User Login', desc:'qa@testsphere.io / Test@1234', type:'success' },
                { id:'s9', label:'Weak Password Signup', desc:'Try password: "abc"', type:'warning' },
                { id:'s10', label:'Duplicate Email Signup', desc:'Register with existing email', type:'warning' },
              ].map(s => `
                <div class="test-result-row" id="scenario-${s.id}">
                  <span class="status-dot ${s.type === 'success' ? 'success' : s.type === 'danger' ? 'danger' : 'warning'}"></span>
                  <div class="flex-1">
                    <div class="test-result-name">${s.label}</div>
                    <div style="font-size:0.75rem;color:var(--text-muted)">${s.desc}</div>
                  </div>
                  <button class="btn btn-ghost btn-sm" onclick="AuthModule.runScenario('${s.id}')">Run ▶</button>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Live Demo Form -->
          <div>
            <div class="card mb-md">
              <div class="card-header"><div class="card-title">🔬 Live Auth Demo</div></div>
              <div style="margin-bottom:0.75rem" class="flex gap-sm">
                <button class="tab-btn active" data-tab="login-tab" onclick="AuthModule.switchTab(this,'login-tab')">Login</button>
                <button class="tab-btn" data-tab="signup-tab" onclick="AuthModule.switchTab(this,'signup-tab')">Signup</button>
              </div>

              <div id="login-tab">
                <div class="form-group">
                  <label class="form-label" for="m-email">Email</label>
                  <input type="email" id="m-email" class="form-input" placeholder="qa@testsphere.io" />
                  <div class="form-error" id="m-email-err"></div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="m-pw">Password</label>
                  <div class="input-wrapper">
                    <input type="password" id="m-pw" class="form-input" placeholder="Password" />
                    <button type="button" class="input-eye-toggle" onclick="this.previousElementSibling.type=this.previousElementSibling.type==='password'?'text':'password';this.textContent=this.previousElementSibling.type==='password'?'👁️':'🙈'" aria-label="Toggle password">👁️</button>
                  </div>
                  <div class="form-error" id="m-pw-err"></div>
                </div>
                <label class="switch" style="margin-bottom:1rem">
                  <input type="checkbox" id="m-remember" /><div class="switch-track"><div class="switch-thumb"></div></div>
                  <span class="switch-label">Remember me</span>
                </label>
                <div class="lockout-banner" id="m-lockout" role="alert">🔒 <span id="m-lockout-text">Locked. Try in <strong id="m-countdown">30</strong>s</span></div>
                <button class="btn btn-primary" id="m-login-btn" onclick="AuthModule.doLogin()" style="width:100%">
                  <span id="m-login-txt">Sign In</span><span id="m-login-spin" class="spinner" style="display:none"></span>
                </button>
              </div>
              <div id="signup-tab" style="display:none">
                <div class="form-group">
                  <label class="form-label" for="m-sname">Name</label>
                  <input type="text" id="m-sname" class="form-input" placeholder="Full Name" />
                </div>
                <div class="form-group">
                  <label class="form-label" for="m-semail">Email</label>
                  <input type="email" id="m-semail" class="form-input" placeholder="Email Address" />
                </div>
                <div class="form-group">
                  <label class="form-label" for="m-spw">Password</label>
                  <input type="password" id="m-spw" class="form-input" placeholder="Minimum 8 chars + symbols" oninput="AuthModule.checkStrength(this.value)" />
                  <div class="password-strength mt-xs">
                    <div class="strength-bar" id="a-sb1"></div><div class="strength-bar" id="a-sb2"></div><div class="strength-bar" id="a-sb3"></div>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="m-scpw">Confirm Password</label>
                  <input type="password" id="m-scpw" class="form-input" placeholder="Repeat password" />
                </div>
                <button class="btn btn-primary" onclick="AuthModule.doSignup()" style="width:100%">Create Account</button>
              </div>

              <div class="divider"></div>
              <div id="auth-result" style="display:none"></div>
            </div>

            <div class="card">
              <div class="card-header"><div class="card-title">🔒 SQL Injection Tester</div></div>
              <div class="form-group">
                <label class="form-label" for="sqli-test-input">Test Input</label>
                <input type="text" id="sqli-test-input" class="form-input" placeholder="Try: ' OR '1'='1'--" oninput="AuthModule.checkSQLi(this.value)" />
              </div>
              <div id="sqli-test-result"></div>
              <div class="flex gap-sm flex-wrap mt-sm">
                ${["' OR '1'='1'--","admin'--","'; DROP TABLE users;--","1 OR 1=1","UNION SELECT * FROM users"].map(p => `<button class="chip" onclick="document.getElementById('sqli-test-input').value='${p}';AuthModule.checkSQLi('${p}')">${Utils.sanitize(p)}</button>`).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Token info -->
        <div class="card mt-lg">
          <div class="card-header">
            <div class="card-title">🪙 JWT Token Inspector</div>
            <button class="btn btn-ghost btn-sm" onclick="AuthModule.refreshToken()">↻ Refresh</button>
          </div>
          <div id="token-display"></div>
        </div>
      </div>
    `;
    this.renderToken();
    initSwitches(container);
  },

  switchTab(btn, tab) {
    document.querySelectorAll('#login-tab,#signup-tab').forEach(el => el.style.display = 'none');
    document.getElementById(tab).style.display = '';
    document.querySelectorAll('[data-tab]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  },

  checkStrength(pw) {
    const { level } = Utils.passwordStrength(pw);
    ['a-sb1','a-sb2','a-sb3'].forEach((id, i) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.className = 'strength-bar';
      if (level==='weak' && i<1) el.classList.add('weak');
      if (level==='medium' && i<2) el.classList.add('medium');
      if (level==='strong' && i<3) el.classList.add('strong');
    });
  },

  checkSQLi(val) {
    const res = document.getElementById('sqli-test-result');
    if (!res) return;
    if (!val) { res.innerHTML = ''; return; }
    const detected = Utils.isSQLInjection(val);
    const isXSS = Utils.isXSS(val);
    if (detected) {
      res.innerHTML = `<div class="alert alert-danger mt-sm">🚨 <strong>SQL Injection Pattern Detected!</strong> This input would be blocked by the backend.</div>`;
    } else if (isXSS) {
      res.innerHTML = `<div class="alert alert-warning mt-sm">⚠️ <strong>XSS Pattern Detected!</strong> This input could execute malicious scripts.</div>`;
    } else {
      res.innerHTML = `<div class="alert alert-success mt-sm">✅ Input appears safe. No injection patterns found.</div>`;
    }
  },

  async doLogin() {
    const email = document.getElementById('m-email').value.trim();
    const pw = document.getElementById('m-pw').value;
    const remember = document.getElementById('m-remember').checked;
    const btn = document.getElementById('m-login-btn');
    const txt = document.getElementById('m-login-txt');
    const spin = document.getElementById('m-login-spin');
    btn.disabled = true; txt.textContent = 'Signing in...'; spin.style.display = '';
    const res = await fetch('/api/auth/login', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ email, password: pw, rememberMe: remember })
    });
    const data = await res.json();
    btn.disabled = false; txt.textContent = 'Sign In'; spin.style.display = 'none';
    this.showResult(res.status, data);
    if (data.success) { Toast.success('Login Success', data.data.user.name); this.renderToken(); }
    else if (res.status === 429) {
      document.getElementById('m-lockout').classList.add('visible');
      let s = data.lockedFor || 30;
      const iv = setInterval(() => {
        document.getElementById('m-countdown').textContent = --s;
        if (s<=0) { clearInterval(iv); document.getElementById('m-lockout').classList.remove('visible'); }
      }, 1000);
    } else Toast.error('Login Failed', data.message);
    ActivityLog.add(data.success?'success':'error', `Auth demo: login ${data.success?'succeeded':'failed'} for ${email}`);
  },

  async doSignup() {
    const name = document.getElementById('m-sname').value.trim();
    const email = document.getElementById('m-semail').value.trim();
    const pw = document.getElementById('m-spw').value;
    const confirm = document.getElementById('m-scpw').value;
    const res = await fetch('/api/auth/signup', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ name, email, password: pw, confirmPassword: confirm })
    });
    const data = await res.json();
    this.showResult(res.status, data);
    if (data.success) Toast.success('Account Created!', email);
    else Toast.error('Signup Failed', data.message);
  },

  showResult(status, data) {
    const el = document.getElementById('auth-result');
    if (!el) return;
    el.style.display = '';
    const statusClass = status < 300 ? 'success' : status < 500 ? 'warning' : 'danger';
    el.innerHTML = `
      <div class="flex items-center gap-sm mb-sm">
        <span class="status-code-badge status-${Math.floor(status/100)}xx">${status}</span>
        <span class="text-sm text-muted">Response</span>
      </div>
      <div class="code-block">${Utils.highlightJSON(data)}</div>
    `;
  },

  renderToken() {
    const el = document.getElementById('token-display');
    if (!el) return;
    const token = Auth.getToken();
    if (!token) { el.innerHTML = '<p class="text-muted text-sm">No active session. Log in first.</p>'; return; }
    const payload = Utils.jwtDecode(token);
    const exp = payload?.exp ? new Date(payload.exp * 1000).toLocaleString() : '—';
    el.innerHTML = `
      <div class="grid grid-2 gap-md">
        <div>
          <div class="text-sm text-muted mb-xs">Raw Token</div>
          <div class="code-block" style="word-break:break-all;font-size:0.72rem;max-height:100px">${token}</div>
        </div>
        <div>
          <div class="text-sm text-muted mb-xs">Decoded Payload</div>
          <div class="code-block" style="font-size:0.78rem">${Utils.highlightJSON(payload)}</div>
        </div>
      </div>
      <div class="flex gap-sm mt-sm flex-wrap">
        <span class="badge badge-success">✓ Valid</span>
        <span class="badge badge-info">Expires: ${exp}</span>
        <span class="badge badge-primary">Role: ${payload?.role}</span>
      </div>
    `;
  },

  refreshToken() { this.renderToken(); Toast.info('Token Refreshed', 'JWT payload decoded from current session'); },

  async runScenario(id) {
    const scenarios = {
      s1: () => fetch('/api/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body:'{}' }),
      s2: async () => fetch('/api/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email:'notanemail', password:'test' }) }),
      s3: async () => fetch('/api/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email:'qa@testsphere.io', password:'wrongpassword' }) }),
      s4: async () => {
        Toast.warning('Running', 'Sending 3 failed attempts...');
        for(let i=0;i<3;i++) await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:`scenario4_${Date.now()}@test.com`,password:'wrong'})});
        return fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:`scenario4_${Date.now()}@test.com`,password:'wrong'})});
      },
      s5: async () => fetch('/api/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email:"' OR '1'='1'--", password:'anything' }) }),
      s6: async () => fetch('/api/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email:"<script>alert(1)</script>", password:'test' }) }),
      s7: async () => Auth.login('admin@testsphere.io','Admin@123'),
      s8: async () => Auth.login('qa@testsphere.io','Test@1234'),
      s9: async () => fetch('/api/auth/signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Test',email:'weak@test.com',password:'abc',confirmPassword:'abc'})}),
      s10: async () => fetch('/api/auth/signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Test',email:'admin@testsphere.io',password:'Test@1234',confirmPassword:'Test@1234'})}),
    };
    const fn = scenarios[id];
    if (!fn) return;
    Toast.info('Running Scenario', `Executing: ${id}`);
    try {
      const res = await fn();
      const data = res && typeof res.json === 'function' ? await res.json() : res?.data;
      this.showResult(res?.status || (res?.ok ? 200 : 400), data);
      const el = document.getElementById(`scenario-${id}`);
      if (el) {
        const dot = el.querySelector('.status-dot');
        if (dot) { dot.className = 'status-dot'; dot.classList.add(data?.success ? 'success' : 'danger'); }
      }
    } catch (err) { Toast.error('Scenario Error', err.message); }
  }
};
