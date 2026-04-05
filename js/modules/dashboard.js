/** Module 14 – Dashboard & Reporting */
const DashboardModule = {
  chartInstances: [],

  init(container) {
    const user = Auth.getUser();
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">📊 Overview</div>
          <h2>Dashboard & Reporting</h2>
          <p>Real-time test execution summary, activity tracking, and transaction logs.</p>
        </div>

        <div class="stats-grid" id="dash-stats">
          ${[
            { icon:'📦', label:'Total Orders', key:'totalOrders', color:'purple', trend:'+12%' },
            { icon:'✅', label:'Successful Payments', key:'successPayments', color:'green', trend:'+8%' },
            { icon:'❌', label:'Failed Payments', key:'failedPayments', color:'red', trend:'-3%' },
            { icon:'👥', label:'Total Users', key:'totalUsers', color:'cyan', trend:'+5' },
            { icon:'⏳', label:'Pending', key:'pendingPayments', color:'yellow', trend:'→' },
            { icon:'💰', label:'Revenue (USD)', key:'totalRevenue', color:'pink', trend:'+22%' },
          ].map(s => `
            <div class="stat-card" id="stat-${s.key}">
              <div class="stat-card-icon ${s.color}">${s.icon}</div>
              <div class="stat-card-value" id="val-${s.key}"><div class="skeleton" style="height:32px;width:80px"></div></div>
              <div class="stat-card-label">${s.label}</div>
              <div class="stat-card-trend text-muted">${s.trend}</div>
            </div>
          `).join('')}
        </div>

        <div class="grid grid-2 gap-lg">
          <div class="card">
            <div class="card-header"><div class="card-title">📊 Payment Status Distribution</div></div>
            <div class="chart-container"><canvas id="payment-chart"></canvas></div>
          </div>
          <div class="card">
            <div class="card-header"><div class="card-title">⚡ API Response Times</div>
              <button class="btn btn-ghost btn-sm" onclick="DashboardModule.refreshChart()">↻ Refresh</button>
            </div>
            <div class="chart-container"><canvas id="latency-chart"></canvas></div>
          </div>
        </div>

        <div class="grid grid-2 mt-lg gap-lg">
          <div class="card">
            <div class="card-header">
              <div class="card-title">📋 Activity Log</div>
              <button class="btn btn-ghost btn-sm" onclick="DashboardModule.clearLog()">Clear</button>
            </div>
            <div class="activity-log" id="activity-log"></div>
          </div>
          <div class="card">
            <div class="card-header">
              <div class="card-title">💳 Recent Transactions</div>
              <button class="btn btn-secondary btn-sm" onclick="DashboardModule.exportCSV()">⬇ Export CSV</button>
            </div>
            <div class="table-wrapper">
              <table><thead><tr><th>ID</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
              <tbody id="txn-table"></tbody></table>
            </div>
          </div>
        </div>

        <div class="grid grid-3 mt-lg gap-lg">
          <div class="card">
            <div class="card-header"><div class="card-title">🧪 Test Run Summary</div></div>
            <div id="test-run-summary"></div>
          </div>
          <div class="card">
            <div class="card-header"><div class="card-title">📡 API Health</div></div>
            <div id="api-health"></div>
          </div>
          <div class="card">
            <div class="card-header"><div class="card-title">⏱ Session Info</div></div>
            <div id="session-info"></div>
          </div>
        </div>
      </div>
    `;

    this.loadStats();
    this.renderActivity();
    this.initAPIHealthPanel();
    this.initTestRunSummary();
    this.initSessionInfo();

    window.addEventListener('ts:activity', e => this.addActivityEntry(e.detail));
    window.addEventListener('ts:apicall', e => this.onAPICall(e.detail));
  },

  async loadStats() {
    try {
      const res = await fetch('/api/dashboard/stats', { headers: Auth.authHeader() });
      const data = await res.json();
      if (!data.success) return;
      const s = data.data.summary;
      document.getElementById('val-totalOrders').textContent = s.totalOrders;
      document.getElementById('val-successPayments').textContent = s.successPayments;
      document.getElementById('val-failedPayments').textContent = s.failedPayments;
      document.getElementById('val-totalUsers').textContent = s.totalUsers;
      document.getElementById('val-pendingPayments').textContent = s.pendingPayments;
      document.getElementById('val-totalRevenue').textContent = '$' + parseFloat(s.totalRevenue).toLocaleString();
      this.renderTransactions(data.data.transactions);
      this.renderCharts(s);
    } catch (err) {
      Toast.error('Dashboard Error', err.message);
    }
  },

  renderCharts(s) {
    this.chartInstances.forEach(c => c.destroy());
    this.chartInstances = [];

    const payCtx = document.getElementById('payment-chart')?.getContext('2d');
    if (payCtx) {
      this.chartInstances.push(new Chart(payCtx, {
        type: 'doughnut',
        data: {
          labels: ['Success', 'Failed', 'Pending'],
          datasets: [{ data: [s.successPayments, s.failedPayments, s.pendingPayments],
            backgroundColor: ['#10b981', '#ef4444', '#f59e0b'],
            borderWidth: 0, hoverOffset: 6 }]
        },
        options: { responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { color: '#a0a8cc', font: { family: 'Inter' } } } } }
      }));
    }

    const latCtx = document.getElementById('latency-chart')?.getContext('2d');
    if (latCtx) {
      const labels = Array.from({ length: 12 }, (_, i) => `${i * 5}s`);
      const data = Array.from({ length: 12 }, () => Utils.rand(40, 500));
      this.chartInstances.push(new Chart(latCtx, {
        type: 'bar',
        data: {
          labels,
          datasets: [{ label: 'Latency (ms)', data,
            backgroundColor: 'rgba(99,102,241,0.6)', borderColor: '#6366f1',
            borderWidth: 1, borderRadius: 4 }]
        },
        options: { responsive: true, maintainAspectRatio: false,
          plugins: { legend: { labels: { color: '#a0a8cc' } } },
          scales: {
            x: { ticks: { color: '#6b7299' }, grid: { color: 'rgba(255,255,255,0.04)' } },
            y: { ticks: { color: '#6b7299' }, grid: { color: 'rgba(255,255,255,0.04)' } }
          }
        }
      }));
    }
  },

  renderTransactions(txns) {
    const tbody = document.getElementById('txn-table');
    if (!tbody) return;
    const colors = { success: 'success', failed: 'danger', pending: 'warning' };
    tbody.innerHTML = txns.slice(0, 8).map(t => `
      <tr>
        <td class="font-mono text-xs">${t.id.slice(0,12)}…</td>
        <td class="text-success font-bold">$${t.amount}</td>
        <td class="text-sm">${t.method}</td>
        <td><span class="badge badge-${colors[t.status] || 'muted'}">${t.status}</span></td>
        <td class="text-xs text-muted">${Utils.formatDate(new Date(t.createdAt))}</td>
      </tr>
    `).join('');
  },

  renderActivity() {
    const log = document.getElementById('activity-log');
    if (!log) return;
    const entries = ActivityLog.get(15);
    if (!entries.length) {
      log.innerHTML = '<div style="text-align:center;padding:1rem;color:var(--text-muted);font-size:0.82rem">No activity yet. Start exploring modules!</div>';
      return;
    }
    log.innerHTML = entries.map(e => `
      <div class="log-entry ${e.type}">
        <span class="log-entry-icon">${ActivityLog.icon(e.type)}</span>
        <div>
          <div style="font-size:0.82rem;color:var(--text-primary)">${e.message}</div>
          <div class="log-entry-meta">${e.time}</div>
        </div>
      </div>
    `).join('');
  },

  addActivityEntry(entry) {
    const log = document.getElementById('activity-log');
    if (!log) return;
    const div = document.createElement('div');
    div.className = `log-entry ${entry.type}`;
    div.innerHTML = `
      <span class="log-entry-icon">${ActivityLog.icon(entry.type)}</span>
      <div>
        <div style="font-size:0.82rem;color:var(--text-primary)">${entry.message}</div>
        <div class="log-entry-meta">${entry.time}</div>
      </div>
    `;
    log.prepend(div);
    if (log.children.length > 20) log.lastChild?.remove();
  },

  onAPICall(detail) {
    const health = document.getElementById('api-health');
    if (!health) return;
    const badge = detail.status < 300 ? 'success' : detail.status < 500 ? 'warning' : 'danger';
    const row = document.createElement('div');
    row.className = 'flex items-center gap-sm mb-xs';
    row.style.fontSize = '0.78rem';
    row.innerHTML = `<span class="badge badge-${badge}">${detail.status}</span><span class="font-mono text-muted">${detail.method} ${detail.url}</span>`;
    health.prepend(row);
    if (health.children.length > 8) health.lastChild?.remove();
  },

  initAPIHealthPanel() {
    const el = document.getElementById('api-health');
    if (el) el.innerHTML = '<div style="color:var(--text-muted);font-size:0.82rem">Make API calls to see health data here</div>';
  },

  initTestRunSummary() {
    const el = document.getElementById('test-run-summary');
    if (!el) return;
    const runs = [
      { name: 'Auth Tests', pass: 8, fail: 1, skip: 1 },
      { name: 'API Tests', pass: 12, fail: 2, skip: 0 },
      { name: 'E2E Tests', pass: 5, fail: 1, skip: 2 },
    ];
    el.innerHTML = runs.map(r => {
      const total = r.pass + r.fail + r.skip;
      const pct = Math.round((r.pass / total) * 100);
      return `
        <div class="mb-md">
          <div class="flex justify-between items-center mb-xs">
            <span style="font-size:0.82rem;font-weight:600">${r.name}</span>
            <span style="font-size:0.75rem;color:var(--text-muted)">${r.pass}/${total} passed</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill ${pct >= 80 ? 'green' : pct >= 50 ? '' : 'red'}" style="width:${pct}%"></div>
          </div>
          <div class="flex gap-sm mt-xs">
            <span class="badge badge-success">✓ ${r.pass}</span>
            <span class="badge badge-danger">✗ ${r.fail}</span>
            <span class="badge badge-muted">— ${r.skip}</span>
          </div>
        </div>
      `;
    }).join('');
  },

  initSessionInfo() {
    const el = document.getElementById('session-info');
    if (!el) return;
    const user = Auth.getUser();
    el.innerHTML = `
      <div class="flex flex-col gap-sm">
        <div class="flex justify-between"><span class="text-muted text-sm">User</span><span class="text-sm font-bold">${user?.name || '—'}</span></div>
        <div class="flex justify-between"><span class="text-muted text-sm">Role</span><span class="badge badge-${user?.role==='admin'?'danger':'primary'}">${user?.role || '—'}</span></div>
        <div class="flex justify-between"><span class="text-muted text-sm">Session</span><span class="text-sm font-mono">${Auth.getSessionId()?.slice(0,8) || '—'}…</span></div>
        <div class="flex justify-between"><span class="text-muted text-sm">Token</span><span class="badge badge-success">✓ Valid</span></div>
        <hr class="divider" />
        <div class="flex justify-between"><span class="text-muted text-sm">Environment</span><span class="env-badge ${MockAPI.config.environment}">${MockAPI.config.environment.toUpperCase()}</span></div>
      </div>
    `;
  },

  clearLog() {
    ActivityLog.clear();
    this.renderActivity();
    Toast.info('Log cleared', 'Activity log has been reset');
  },

  refreshChart() {
    const ctx = document.getElementById('latency-chart')?.getContext('2d');
    if (!ctx) return;
    const chart = this.chartInstances.find(c => c.canvas.id === 'latency-chart');
    if (chart) {
      chart.data.datasets[0].data = Array.from({ length: 12 }, () => Utils.rand(40, 500));
      chart.update('active');
      Toast.success('Chart Updated', 'Latency data refreshed');
    }
  },

  exportCSV() {
    const db = MockAPI.getDB();
    const csv = Utils.generateCSV(
      ['id', 'amount', 'method', 'status', 'createdAt'],
      db.payments.slice(0, 50).map(p => ({ id: p.id, amount: p.amount, method: p.method, status: p.status, createdAt: p.createdAt }))
    );
    Utils.downloadText('transactions_report.csv', csv, 'text/csv');
    Toast.success('Export Complete', 'transactions_report.csv downloaded');
    ActivityLog.add('success', 'Exported transaction CSV report');
  }
};
