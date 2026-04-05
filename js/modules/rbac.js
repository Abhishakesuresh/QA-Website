/** Module 17 – RBAC */
const RBACModule = {
  _currentRole: null,

  init(container) {
    const user = Auth.getUser();
    this._currentRole = user?.role || 'user';

    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">🔐 Module 17</div>
          <h2>Role-Based Access Control</h2>
          <p>Test admin vs user roles, restricted pages, API-level authorization, and unauthorized access handling.</p>
        </div>

        <!-- Role Selector -->
        <div class="card mb-lg">
          <div class="card-header"><div class="card-title">👤 Current Role Simulation</div></div>
          <div class="flex gap-md items-center flex-wrap">
            ${[
              { role:'admin', label:'🛡️ Admin', desc:'Full access to all resources' },
              { role:'user', label:'👤 User', desc:'Limited to own data' },
              { role:'guest', label:'👥 Guest', desc:'Read-only, no auth token' },
              { role:'manager', label:'👔 Manager', desc:'Read access to team data' },
            ].map(r=>`
              <div class="rbac-role-card ${r.role===this._currentRole?'active':''}" id="role-card-${r.role}" onclick="RBACModule.setRole('${r.role}')">
                <div style="font-size:1.5rem">${r.label.split(' ')[0]}</div>
                <div class="font-bold text-sm">${r.role.toUpperCase()}</div>
                <div class="text-xs text-muted">${r.desc}</div>
              </div>
            `).join('')}
          </div>
          <div class="mt-md flex items-center gap-sm">
            <span class="text-sm text-muted">Active Role:</span>
            <span class="badge badge-${this._currentRole==='admin'?'danger':this._currentRole==='guest'?'muted':'primary'}" id="active-role-badge">${this._currentRole.toUpperCase()}</span>
            <span class="text-sm text-muted">— Actual Session Role:</span>
            <span class="badge badge-success">${user?.role?.toUpperCase()||'—'}</span>
          </div>
        </div>

        <div class="grid grid-2 gap-lg">
          <!-- Page Access Matrix -->
          <div class="card">
            <div class="card-header"><div class="card-title">🗂️ Page Access Matrix</div></div>
            <div id="access-matrix"></div>
          </div>

          <!-- API Permission Tests -->
          <div class="card">
            <div class="card-header">
              <div class="card-title">🔌 API Permission Tests</div>
              <button class="btn btn-primary btn-sm" onclick="RBACModule.runAllPermissionTests()">Run All</button>
            </div>
            <div id="api-permission-tests"></div>
          </div>
        </div>

        <!-- Live Access Test -->
        <div class="card mt-lg">
          <div class="card-header"><div class="card-title">⚡ Live API Access Test</div></div>
          <div class="grid grid-2 gap-md">
            <div>
              <div class="form-group">
                <label class="form-label" for="rbac-endpoint">Endpoint</label>
                <select id="rbac-endpoint" class="form-select">
                  <option>/api/users</option>
                  <option>/api/logs</option>
                  <option>/api/products</option>
                  <option>/api/orders</option>
                  <option>/api/transactions</option>
                  <option>/api/dashboard/stats</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Token Strategy</label>
                <div class="flex gap-sm flex-wrap">
                  <label class="switch"><input type="radio" name="rbac-token-mode" value="session" checked id="use-session-tok"><span class="switch-label">Session Token</span></label>
                  <label class="switch"><input type="radio" name="rbac-token-mode" value="fake-admin"><span class="switch-label">Fake Admin JWT</span></label>
                  <label class="switch"><input type="radio" name="rbac-token-mode" value="none"><span class="switch-label">No Token</span></label>
                </div>
              </div>
              <button class="btn btn-primary" onclick="RBACModule.testEndpoint()">Test Access →</button>
            </div>
            <div>
              <div class="code-block" id="rbac-result" style="min-height:120px">Result appears here</div>
            </div>
          </div>
        </div>

        <!-- Unauthorized Handling -->
        <div class="card mt-lg">
          <div class="card-header"><div class="card-title">🚫 Unauthorized Access Scenarios</div></div>
          <div class="grid grid-3 gap-md">
            ${[
              { title:'No Auth Token', desc:'Missing Authorization header → 401', handler:'RBACModule.tryAccess("no-token")' },
              { title:'Expired Token', desc:'Old JWT → 401 Token Expired', handler:'RBACModule.tryAccess("expired")' },
              { title:'Wrong Role', desc:'User accessing admin endpoint → 403', handler:'RBACModule.tryAccess("wrong-role")' },
              { title:'Tampered Token', desc:'Modified payload → 401 Invalid signature', handler:'RBACModule.tryAccess("tampered")' },
              { title:'Revoked Token', desc:'Logged-out session token reused → 401', handler:'RBACModule.tryAccess("revoked")' },
              { title:'Missing Permissions', desc:'User creating admin users → 403', handler:'RBACModule.tryAccess("no-permission")' },
            ].map(s=>`
              <div class="security-demo">
                <div class="security-demo-header" style="font-size:0.8rem">${s.title}</div>
                <div class="security-demo-body">
                  <p class="text-xs text-muted mb-sm">${s.desc}</p>
                  <button class="btn btn-ghost btn-sm" onclick="${s.handler}">Test →</button>
                  <div class="text-xs mt-xs" id="unauth-${s.title.replace(/\s/g,'-')}"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    this.renderAccessMatrix();
    this.renderPermissionTests();
  },

  setRole(role) {
    this._currentRole = role;
    document.querySelectorAll('[id^="role-card-"]').forEach(el=>el.classList.remove('active'));
    const card=document.getElementById(`role-card-${role}`);
    if(card) card.classList.add('active');
    const badge=document.getElementById('active-role-badge');
    if(badge) { badge.textContent=role.toUpperCase(); badge.className=`badge badge-${role==='admin'?'danger':role==='guest'?'muted':'primary'}`; }
    this.renderAccessMatrix();
    this.renderPermissionTests();
    Toast.info('Role Changed',`Viewing as: ${role}`);
    ActivityLog.add('warning',`RBAC: Role simulation changed to ${role}`);
  },

  renderAccessMatrix() {
    const el=document.getElementById('access-matrix');
    if(!el) return;
    const pages=[
      { name:'Dashboard', roles:['admin','user','manager'] },
      { name:'Admin Panel', roles:['admin'] },
      { name:'User Management', roles:['admin'] },
      { name:'System Logs', roles:['admin','manager'] },
      { name:'Payment Reports', roles:['admin','manager'] },
      { name:'My Profile', roles:['admin','user','manager'] },
      { name:'Products Catalog', roles:['admin','user','manager','guest'] },
      { name:'My Orders', roles:['admin','user','manager'] },
      { name:'CI/CD Dashboard', roles:['admin','manager'] },
      { name:'Feature Flags', roles:['admin'] },
    ];
    el.innerHTML=pages.map(p=>{
      const allowed=p.roles.includes(this._currentRole);
      return`
        <div class="flex items-center gap-sm mb-xs" style="padding:0.375rem 0;border-bottom:1px solid var(--border-subtle)">
          <span class="status-dot ${allowed?'success':'danger'}"></span>
          <span class="flex-1 text-sm">${p.name}</span>
          <span class="badge badge-${allowed?'success':'danger'}">${allowed?'✓ Allowed':'🔒 Denied'}</span>
          <span class="text-xs text-muted">${p.roles.join(', ')}</span>
        </div>
      `;
    }).join('');
  },

  renderPermissionTests() {
    const el=document.getElementById('api-permission-tests');
    if(!el) return;
    const tests=[
      { name:'GET /api/users', allowedRoles:['admin'], id:'pt1' },
      { name:'GET /api/logs', allowedRoles:['admin','manager'], id:'pt2' },
      { name:'GET /api/products', allowedRoles:['admin','user','manager','guest'], id:'pt3' },
      { name:'GET /api/orders', allowedRoles:['admin','user','manager'], id:'pt4' },
      { name:'GET /api/transactions', allowedRoles:['admin','manager'], id:'pt5' },
      { name:'POST /api/users', allowedRoles:['admin'], id:'pt6' },
    ];
    el.innerHTML=tests.map(t=>{
      const allowed=t.allowedRoles.includes(this._currentRole);
      return`
        <div class="flex items-center gap-sm mb-xs">
          <span class="status-dot ${allowed?'success':'danger'}"></span>
          <span class="flex-1 font-mono text-xs">${t.name}</span>
          <span class="badge badge-${allowed?'success':'danger'}">${allowed?'✓ Allow':'🔒 403'}</span>
          <span id="${t.id}-status" class="text-xs text-muted"></span>
          <button class="btn btn-ghost btn-sm" onclick="RBACModule.testPermission('${t.name.split(' ')[1]}','${t.name.split(' ')[0]}','${t.id}')">▶</button>
        </div>
      `;
    }).join('');
  },

  async testPermission(endpoint, method, id) {
    const token = Auth.getToken();
    const headers = { 'Content-Type':'application/json', ...(token?{'Authorization':`Bearer ${token}`}:{}) };
    const t0=Date.now();
    const res=await fetch(endpoint,{method,headers});
    const ms=Date.now()-t0;
    const statusEl=document.getElementById(`${id}-status`);
    if(statusEl) statusEl.textContent=`${res.status} (${ms}ms)`;
    Toast[res.ok?'success':'warning'](`${res.status}`,`${method} ${endpoint}`);
  },

  async runAllPermissionTests() {
    const tests=[
      {endpoint:'/api/users',method:'GET',id:'pt1'},{endpoint:'/api/logs',method:'GET',id:'pt2'},
      {endpoint:'/api/products',method:'GET',id:'pt3'},{endpoint:'/api/orders',method:'GET',id:'pt4'},
      {endpoint:'/api/transactions',method:'GET',id:'pt5'},
    ];
    Toast.info('Running All','Testing all API permissions…');
    for(const t of tests) { await this.testPermission(t.endpoint,t.method,t.id); await Utils.sleep(200); }
    Toast.success('Done','All permission tests complete');
  },

  async testEndpoint() {
    const endpoint=document.getElementById('rbac-endpoint')?.value;
    const mode=document.querySelector('[name="rbac-token-mode"]:checked')?.value||'session';
    let token='';
    if(mode==='session') token=Auth.getToken()||'';
    else if(mode==='fake-admin') token=Utils.jwtEncode({userId:1,email:'admin@fake.com',role:'admin',name:'Fake Admin'});
    const t0=Date.now();
    const res=await fetch(endpoint,{headers:{...(token?{'Authorization':`Bearer ${token}`}:{}),'Content-Type':'application/json'}});
    const data=await res.json();
    const ms=Date.now()-t0;
    const el=document.getElementById('rbac-result');
    if(el) el.innerHTML=`<span class="status-code-badge status-${Math.floor(res.status/100)}xx">${res.status}</span> <span class="text-muted text-xs">${ms}ms</span>\n\n${Utils.highlightJSON(data)}`;
    Toast[res.ok?'success':'warning'](`${res.status}`,`${endpoint}`);
    ActivityLog.add(res.ok?'info':'warning',`RBAC test: ${endpoint} → ${res.status} (mode: ${mode})`);
  },

  async tryAccess(scenario) {
    const resultEl = document.getElementById(`unauth-${scenario.replace(/\s/g,'-')}`);
    const resultMap = {
      'no-token': {endpoint:'/api/users',token:null, expectStatus:401},
      'expired': {endpoint:'/api/users',token:btoa(JSON.stringify({alg:'HS256'}))+'.'+btoa(JSON.stringify({userId:1,role:'admin',exp:1000000,iat:999000}))+'.sig', expectStatus:401},
      'wrong-role': {endpoint:'/api/users',token:Utils.jwtEncode({userId:2,email:'qa@test.io',role:'user'}), expectStatus:403},
      'tampered': {endpoint:'/api/users',token:'eyJ0eXAiOiJKV1QifQ.eyJ1c2VySWQiOjEsInJvbGUiOiJhZG1pbiJ9.tampered_signature', expectStatus:401},
      'revoked': {endpoint:'/api/users',token:'revoked.token.here', expectStatus:401},
      'no-permission': {endpoint:'/api/users',token:Utils.jwtEncode({userId:2,email:'user@test.io',role:'user'}), expectStatus:403},
    };
    const conf=resultMap[scenario];
    if(!conf) return;
    try {
      const headers={'Content-Type':'application/json',...(conf.token?{'Authorization':`Bearer ${conf.token}`}:{})};
      const res=await fetch(conf.endpoint,{headers});
      const data=await res.json();
      if(resultEl) resultEl.innerHTML=`<span class="badge badge-${res.status===conf.expectStatus?'success':'warning'}">${res.status} ${res.status===conf.expectStatus?'(expected)':'(unexpected)'}</span>`;
      Toast[res.status===conf.expectStatus?'success':'warning'](`${res.status}`,data.message||'—');
      ActivityLog.add('warning',`RBAC: ${scenario} → ${res.status}`);
    } catch(err) { if(resultEl) resultEl.textContent='Error: '+err.message; }
  },
};
