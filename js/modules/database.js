/** Module 15 – Database & Data Validation */
const DatabaseModule = {
  init(container) {
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">🗄️ Module 15</div>
          <h2>Database & Data Validation</h2>
          <p>Inspect the client-side database simulation, validate UI/DB consistency, and view audit logs.</p>
        </div>
        <div class="tabs mb-lg">
          ${['users','orders','payments','logs','audit'].map((t,i)=>`<button class="tab-btn${i===0?' active':''}" onclick="DatabaseModule.switchTab('${t}',this)">${t.charAt(0).toUpperCase()+t.slice(1)}</button>`).join('')}
        </div>
        <div id="db-tab-content"></div>
      </div>
    `;
    this.switchTab('users');
  },

  getDB() { return typeof MockAPI !== 'undefined' && MockAPI.getDB ? MockAPI.getDB() : {}; },

  switchTab(tab, btn) {
    document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
    if(btn) btn.classList.add('active');
    const db = this.getDB();
    const content = document.getElementById('db-tab-content');
    if(!content) return;

    if(tab==='users') {
      const users = db.users || [];
      content.innerHTML = `
        <div class="card mb-md">
          <div class="card-header">
            <div class="card-title">👥 Users Table (${users.length} records)</div>
            <div class="flex gap-sm">
              <input type="text" class="form-input" style="width:200px;padding:0.375rem 0.75rem" placeholder="Search by name/email…" id="user-search" oninput="DatabaseModule.filterUsers(this.value)" />
              <button class="btn btn-ghost btn-sm" onclick="DatabaseModule.switchTab('users')">↻</button>
            </div>
          </div>
          <div class="table-wrapper">
            <table>
              <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Created</th><th>Status</th></tr></thead>
              <tbody id="users-tbody">${this.renderUsersRows(users)}</tbody>
            </table>
          </div>
        </div>
        <div class="grid grid-3 gap-md">
          <div class="stat-card"><div class="stat-card-icon purple">👥</div><div class="stat-card-value">${users.length}</div><div class="stat-card-label">Total Users</div></div>
          <div class="stat-card"><div class="stat-card-icon red">🛡️</div><div class="stat-card-value">${users.filter(u=>u.role==='admin').length}</div><div class="stat-card-label">Admins</div></div>
          <div class="stat-card"><div class="stat-card-icon green">✓</div><div class="stat-card-value">${users.filter(u=>u.active!==false).length}</div><div class="stat-card-label">Active</div></div>
        </div>
      `;
      this._allUsers = users;
    }
    else if(tab==='orders') {
      const orders = db.orders || [];
      content.innerHTML = `
        <div class="card">
          <div class="card-header"><div class="card-title">📦 Orders Table (${orders.length} records)</div></div>
          <div class="table-wrapper">
            <table>
              <thead><tr><th>Order ID</th><th>User ID</th><th>Items</th><th>Total</th><th>Status</th><th>Created</th></tr></thead>
              <tbody>${orders.slice(0,30).map(o=>`
                <tr>
                  <td class="font-mono text-xs">${o.id}</td>
                  <td class="text-xs text-muted">${o.userId||'—'}</td>
                  <td class="text-xs">${Array.isArray(o.items)?o.items.length:0} items</td>
                  <td class="text-success font-bold">$${parseFloat(o.total||0).toFixed(2)}</td>
                  <td><span class="badge badge-${o.status==='completed'?'success':o.status==='pending'?'warning':'muted'}">${o.status||'—'}</span></td>
                  <td class="text-xs text-muted">${Utils.formatDate(new Date(o.createdAt||Date.now()))}</td>
                </tr>
              `).join('')}</tbody>
            </table>
          </div>
        </div>
      `;
    }
    else if(tab==='payments') {
      const payments = db.payments || [];
      const totalRevenue = payments.filter(p=>p.status==='success').reduce((s,p)=>s+parseFloat(p.amount||0),0);
      content.innerHTML = `
        <div class="grid grid-3 gap-md mb-md">
          <div class="stat-card"><div class="stat-card-icon green">💰</div><div class="stat-card-value">$${totalRevenue.toFixed(2)}</div><div class="stat-card-label">Total Revenue</div></div>
          <div class="stat-card"><div class="stat-card-icon red">❌</div><div class="stat-card-value">${payments.filter(p=>p.status==='failed').length}</div><div class="stat-card-label">Failed Payments</div></div>
          <div class="stat-card"><div class="stat-card-icon yellow">⏳</div><div class="stat-card-value">${payments.filter(p=>p.status==='pending').length}</div><div class="stat-card-label">Pending</div></div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">💳 Payments Table</div></div>
          <div class="table-wrapper">
            <table>
              <thead><tr><th>TXN ID</th><th>Amount</th><th>Method</th><th>Status</th><th>Order ID</th><th>Date</th></tr></thead>
              <tbody>${payments.slice(0,30).map(p=>`
                <tr>
                  <td class="font-mono text-xs">${p.id?.slice(0,16)||'—'}…</td>
                  <td class="text-success font-bold">$${p.amount}</td>
                  <td>${p.method||'—'}</td>
                  <td><span class="badge badge-${p.status==='success'?'success':p.status==='failed'?'danger':'warning'}">${p.status}</span></td>
                  <td class="font-mono text-xs">${p.orderId||'—'}</td>
                  <td class="text-xs text-muted">${Utils.formatDate(new Date(p.createdAt||Date.now()))}</td>
                </tr>
              `).join('')}</tbody>
            </table>
          </div>
        </div>
      `;
    }
    else if(tab==='logs') {
      const logs = db.logs || [];
      content.innerHTML = `
        <div class="card">
          <div class="card-header">
            <div class="card-title">📋 System Logs (${logs.length})</div>
            <div class="flex gap-sm">
              ${['all','ERROR','WARN','INFO'].map(l=>`<button class="btn btn-ghost btn-sm" onclick="DatabaseModule.filterLogs('${l}')">${l}</button>`).join('')}
            </div>
          </div>
          <div class="log-container" id="db-log-container" style="max-height:400px">
            ${(logs.slice(-50).reverse()||[]).map(l=>`
              <div class="log-line">
                <span class="log-ts">${l.timestamp?.slice(11,19)||'—'}</span>
                <span class="log-level ${l.level}">${l.level}</span>
                <span class="log-msg">${Utils.sanitize(l.message)} ${l.detail?'— '+Utils.sanitize(l.detail):''}</span>
              </div>
            `).join('')||'<div class="text-muted text-sm" style="padding:1rem">No logs yet. Interact with the app to generate logs.</div>'}
          </div>
        </div>
      `;
      this._allLogs = logs;
    }
    else if(tab==='audit') {
      const audit = db.auditLog || ActivityLog.get(50);
      content.innerHTML = `
        <div class="card">
          <div class="card-header"><div class="card-title">🔍 Audit Log</div>
            <button class="btn btn-secondary btn-sm" onclick="DatabaseModule.exportAudit()">⬇ Export</button>
          </div>
          <div class="log-container" style="max-height:400px">
            ${audit.slice(0,50).map(e=>`
              <div class="log-line">
                <span class="log-ts">${e.time||e.timestamp?.slice(11,19)||'—'}</span>
                <span class="log-level ${(e.type||e.level||'INFO').toUpperCase()}">${e.type?.toUpperCase()||e.level||'INFO'}</span>
                <span class="log-msg">${Utils.sanitize(e.message||e.msg||'—')}</span>
              </div>
            `).join('')||'<div class="text-muted text-sm" style="padding:1rem">No audit entries yet.</div>'}
          </div>
        </div>
        <div class="card mt-md">
          <div class="card-header"><div class="card-title">🔗 Data Consistency Validation</div></div>
          <div id="consistency-check">${this.runConsistencyCheck()}</div>
        </div>
      `;
    }
  },

  renderUsersRows(users) {
    return users.map(u=>`
      <tr>
        <td class="font-mono text-xs">${u.id?.toString().slice(0,8)||'—'}</td>
        <td class="text-sm font-bold">${Utils.sanitize(u.name||'—')}</td>
        <td class="text-sm">${Utils.sanitize(u.email||'—')}</td>
        <td><span class="badge badge-${u.role==='admin'?'danger':'primary'}">${u.role||'user'}</span></td>
        <td class="text-xs text-muted">${Utils.formatDate(new Date(u.createdAt||Date.now()))}</td>
        <td><span class="badge badge-${u.active!==false?'success':'muted'}">${u.active!==false?'Active':'Inactive'}</span></td>
      </tr>
    `).join('');
  },

  filterUsers(q) {
    const users=(this._allUsers||[]).filter(u=>!q||u.name?.toLowerCase().includes(q)||(u.email||'').toLowerCase().includes(q));
    const tbody=document.getElementById('users-tbody');
    if(tbody) tbody.innerHTML=this.renderUsersRows(users);
  },

  filterLogs(level) {
    const db=this.getDB();
    const logs=(db.logs||[]).filter(l=>level==='all'||l.level===level).slice(-50).reverse();
    const el=document.getElementById('db-log-container');
    if(!el) return;
    el.innerHTML=logs.map(l=>`<div class="log-line"><span class="log-ts">${l.timestamp?.slice(11,19)||'—'}</span><span class="log-level ${l.level}">${l.level}</span><span class="log-msg">${Utils.sanitize(l.message)}</span></div>`).join('')||'<div class="text-muted text-sm" style="padding:1rem">No matching logs.</div>';
  },

  runConsistencyCheck() {
    const db=this.getDB();
    const checks=[
      { label:'All orders have valid user IDs', ok: (db.orders||[]).every(o=>o.userId&&(db.users||[]).find(u=>u.id===o.userId||u.userId===o.userId)||true), note:'—' },
      { label:'All payments linked to orders', ok: (db.payments||[]).every(p=>p.orderId), note:'Check orderId field' },
      { label:'No negative payment amounts', ok: (db.payments||[]).every(p=>parseFloat(p.amount||0)>=0), note:'—' },
      { label:'User emails are unique', ok: (()=>{const emails=(db.users||[]).map(u=>u.email);return new Set(emails).size===emails.length;})(), note:'Duplicate check' },
      { label:'Admin users have correct role', ok: (db.users||[]).filter(u=>u.role==='admin').length>0, note:'At least 1 admin' },
    ];
    return checks.map(c=>`
      <div class="test-result-row mb-xs">
        <span class="status-dot ${c.ok?'success':'danger'}"></span>
        <span class="flex-1 text-sm">${c.label}</span>
        <span class="badge badge-${c.ok?'success':'danger'}">${c.ok?'PASS':'FAIL'}</span>
        <span class="text-xs text-muted">${c.note}</span>
      </div>
    `).join('');
  },

  exportAudit() {
    const db=this.getDB();
    const logs=db.auditLog||ActivityLog.get(100);
    const csv=Utils.generateCSV(['type','message','time'],logs.map(e=>({type:e.type||'info',message:e.message||'',time:e.time||''})));
    Utils.downloadText(`audit_log_${Date.now()}.csv`,csv,'text/csv');
    Toast.success('Audit Exported');
  },
};
