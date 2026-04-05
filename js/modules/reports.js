/** Module 14 – Reports */
const ReportsModule = {
  _charts: [],
  init(container) {
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">📈 Module 14</div>
          <h2>Reports & Test Metrics</h2>
          <p>Visualize test execution trends, module coverage, defect density, and download comprehensive reports.</p>
        </div>

        <div class="grid grid-3 gap-lg mb-lg">
          ${[
            { icon:'✅', label:'Total Tests', val:'142', sub:'+12 today', color:'green' },
            { icon:'❌', label:'Failures', val:'23', sub:'16.2% failure rate', color:'red' },
            { icon:'⏭️', label:'Skipped', val:'8', sub:'5.6%', color:'yellow' },
            { icon:'📊', label:'Coverage', val:'78%', sub:'↑ from 72%', color:'cyan' },
            { icon:'🐛', label:'Open Bugs', val:'11', sub:'3 critical', color:'red' },
            { icon:'⚡', label:'Avg Duration', val:'1.2s', sub:'Per test', color:'purple' },
          ].map(s=>`<div class="stat-card"><div class="stat-card-icon ${s.color}">${s.icon}</div><div class="stat-card-value">${s.val}</div><div class="stat-card-label">${s.label}</div><div class="stat-card-trend text-muted">${s.sub}</div></div>`).join('')}
        </div>

        <div class="grid grid-2 gap-lg mb-lg">
          <div class="card">
            <div class="card-header"><div class="card-title">📅 Test Results Trend (7 days)</div></div>
            <canvas id="trend-chart" height="200"></canvas>
          </div>
          <div class="card">
            <div class="card-header"><div class="card-title">🏷️ Module Coverage</div></div>
            <canvas id="coverage-chart" height="200"></canvas>
          </div>
        </div>

        <div class="grid grid-2 gap-lg mb-lg">
          <div class="card">
            <div class="card-header"><div class="card-title">🐛 Defect Density by Module</div></div>
            <canvas id="defect-chart" height="200"></canvas>
          </div>
          <div class="card">
            <div class="card-header"><div class="card-title">⏱ Test Duration Distribution</div></div>
            <canvas id="duration-chart" height="200"></canvas>
          </div>
        </div>

        <div class="card mb-lg">
          <div class="card-header">
            <div class="card-title">📋 Test Execution Table</div>
            <div class="flex gap-sm">
              <select id="report-filter" class="form-select" style="padding:0.375rem 0.75rem;font-size:0.82rem" onchange="ReportsModule.filterTable(this.value)">
                <option value="">All</option><option value="pass">Pass</option><option value="fail">Fail</option><option value="skip">Skip</option>
              </select>
              <button class="btn btn-secondary btn-sm" onclick="ReportsModule.exportReport()">⬇ Export CSV</button>
            </div>
          </div>
          <div class="table-wrapper">
            <table id="report-table">
              <thead><tr><th>#</th><th>Test Case</th><th>Module</th><th>Status</th><th>Duration</th><th>Last Run</th></tr></thead>
              <tbody id="report-tbody"></tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    this._testData = this.generateTestData();
    this.renderTable(this._testData);
    this.renderCharts();
  },

  generateTestData() {
    const modules=['Auth','UI Testing','Accessibility','API Testing','Performance','Security','E2E Flow','Payment','File Handling','Responsive','Session','Retry','Buggy Scenarios'];
    const cases=['Login validation','Signup validation','SQL injection check','Kanban drag drop','Form validation','Tooltip hover','API GET /products','API POST /orders','Concurrent requests','Slow endpoint test','XSS detection','RBAC admin access','E2E full flow','Payment success','Payment timeout','File upload valid','File size check','Session expiry','Cookie management','Retry backoff'];
    return Array.from({length:50},(_,i)=>({
      id:i+1,
      name:Utils.pick(cases)+` ${i+1}`,
      module:Utils.pick(modules),
      status:Utils.pick(['pass','pass','pass','fail','skip']),
      duration:`${Utils.rand(50,4000)}ms`,
      lastRun:new Date(Date.now()-Utils.rand(0,7*24*60*60*1000)).toLocaleDateString(),
    }));
  },

  renderTable(data) {
    const tbody=document.getElementById('report-tbody');
    if(!tbody) return;
    const cls={pass:'success',fail:'danger',skip:'warning'};
    tbody.innerHTML=data.map(r=>`
      <tr>
        <td class="text-muted text-xs">${r.id}</td>
        <td class="text-sm">${r.name}</td>
        <td><span class="badge badge-info">${r.module}</span></td>
        <td><span class="badge badge-${cls[r.status]}">${r.status.toUpperCase()}</span></td>
        <td class="font-mono text-xs">${r.duration}</td>
        <td class="text-xs text-muted">${r.lastRun}</td>
      </tr>
    `).join('');
  },

  filterTable(status) {
    const data=status?this._testData.filter(r=>r.status===status):this._testData;
    this.renderTable(data);
    Toast.info('Filter Applied',`Showing ${data.length} ${status||'all'} results`);
  },

  renderCharts() {
    this._charts.forEach(c=>c.destroy());
    this._charts=[];
    const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    const opts={responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#a0a8cc',font:{family:'Inter',size:11}}}},scales:{x:{ticks:{color:'#6b7299'},grid:{color:'rgba(255,255,255,0.04)'}},y:{ticks:{color:'#6b7299'},grid:{color:'rgba(255,255,255,0.04)'}}}};

    // Trend
    const tc=document.getElementById('trend-chart')?.getContext('2d');
    if(tc) this._charts.push(new Chart(tc,{type:'line',data:{labels:days,datasets:[{label:'Pass',data:days.map(()=>Utils.rand(15,30)),borderColor:'#10b981',backgroundColor:'rgba(16,185,129,0.1)',fill:true,tension:0.4},{label:'Fail',data:days.map(()=>Utils.rand(2,8)),borderColor:'#ef4444',backgroundColor:'rgba(239,68,68,0.1)',fill:true,tension:0.4}]},options:{...opts,maintainAspectRatio:false}}));

    // Coverage
    const cc=document.getElementById('coverage-chart')?.getContext('2d');
    if(cc) this._charts.push(new Chart(cc,{type:'radar',data:{labels:['Auth','UI','API','Security','E2E','Payment','Performance'],datasets:[{label:'Coverage %',data:[85,72,90,60,78,82,55],backgroundColor:'rgba(99,102,241,0.2)',borderColor:'#6366f1',pointBackgroundColor:'#6366f1'}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#a0a8cc'}}},scales:{r:{ticks:{color:'#6b7299',backdropColor:'transparent'},grid:{color:'rgba(255,255,255,0.08)'},pointLabels:{color:'#a0a8cc'}}}}}));

    // Defect
    const dc=document.getElementById('defect-chart')?.getContext('2d');
    if(dc) this._charts.push(new Chart(dc,{type:'bar',data:{labels:['Auth','UI','API','Security','E2E','Buggy','Payment'],datasets:[{label:'Defects',data:[2,4,1,3,2,9,3],backgroundColor:['rgba(239,68,68,0.7)','rgba(245,158,11,0.7)','rgba(99,102,241,0.7)','rgba(239,68,68,0.7)','rgba(6,182,212,0.7)','rgba(239,68,68,0.85)','rgba(245,158,11,0.7)'],borderRadius:4}]},options:{...opts,plugins:{legend:{display:false}}}}));

    // Duration
    const drc=document.getElementById('duration-chart')?.getContext('2d');
    if(drc) this._charts.push(new Chart(drc,{type:'doughnut',data:{labels:['<100ms','100-500ms','500-1s','1-3s','>3s'],datasets:[{data:[18,32,25,12,5],backgroundColor:['#10b981','#6366f1','#06b6d4','#f59e0b','#ef4444'],borderWidth:0,hoverOffset:6}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'right',labels:{color:'#a0a8cc'}}}}}));
  },

  exportReport() {
    const csv=Utils.generateCSV(['id','name','module','status','duration','lastRun'],this._testData);
    Utils.downloadText(`test_report_${Date.now()}.csv`,csv,'text/csv');
    Toast.success('Report Exported','Full test data downloaded as CSV');
    ActivityLog.add('success','Test report exported as CSV');
  },
};
