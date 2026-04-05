/** Module 20 – CI/CD Simulation */
const CICDModule = {
  _pipelineRunning: false,
  _chart: null,

  init(container) {
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">🚀 Module 20</div>
          <h2>CI/CD Simulation</h2>
          <p>Trigger automated test pipelines, monitor stage-by-stage execution, view test results, and simulate deployment workflows.</p>
        </div>

        <!-- Pipeline Trigger -->
        <div class="card mb-lg">
          <div class="card-header"><div class="card-title">⚡ Pipeline Control</div></div>
          <div class="grid grid-2 gap-lg">
            <div>
              <div class="form-group">
                <label class="form-label" for="pipeline-branch">Branch</label>
                <select id="pipeline-branch" class="form-select">
                  <option>main</option><option>develop</option><option>feature/new-auth</option><option>hotfix/payment-bug</option><option>release/v2.0</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="pipeline-trigger">Trigger</label>
                <select id="pipeline-trigger" class="form-select">
                  <option>Push</option><option>Pull Request</option><option>Scheduled</option><option>Manual</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Test Suites</label>
                <div class="flex flex-col gap-xs">
                  ${['Smoke Tests','Unit Tests','Integration Tests','E2E Tests','Security Scan','Performance Tests'].map(s=>`
                    <label class="switch">
                      <input type="checkbox" class="suite-checkbox" value="${s}" checked>
                      <div class="switch-track"><div class="switch-thumb"></div></div>
                      <span class="switch-label">${s}</span>
                    </label>
                  `).join('')}
                </div>
              </div>
            </div>
            <div>
              <div class="flex flex-col gap-sm mb-md">
                <button class="btn btn-primary btn-lg" id="run-pipeline-btn" onclick="CICDModule.runPipeline()">
                  <span id="pipeline-btn-txt">▶ Run Pipeline</span>
                  <span id="pipeline-btn-spin" class="spinner" style="display:none"></span>
                </button>
                <button class="btn btn-ghost" onclick="CICDModule.cancelPipeline()">⏹ Cancel</button>
                <button class="btn btn-secondary" onclick="CICDModule.runSmoke()">💨 Smoke Only</button>
              </div>
              <div class="card" style="background:var(--bg-tertiary)">
                <div class="text-sm text-muted mb-sm">Last Pipeline Run</div>
                <div id="last-run-info">
                  <div class="flex justify-between"><span class="text-muted text-sm">Status</span><span class="badge badge-muted">Not run</span></div>
                  <div class="flex justify-between"><span class="text-muted text-sm">Branch</span><span class="text-sm">—</span></div>
                  <div class="flex justify-between"><span class="text-muted text-sm">Duration</span><span class="text-sm">—</span></div>
                  <div class="flex justify-between"><span class="text-muted text-sm">Tests</span><span class="text-sm">—</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Pipeline Stages -->
        <div class="card mb-lg">
          <div class="card-header"><div class="card-title">🔄 Pipeline Stages</div></div>
          <div class="pipeline-stages" id="pipeline-stages"></div>
        </div>

        <div class="grid grid-2 gap-lg">
          <!-- Live Log -->
          <div class="card">
            <div class="card-header">
              <div class="card-title">📋 Pipeline Log</div>
              <button class="btn btn-ghost btn-sm" onclick="document.getElementById('cicd-log').innerHTML=''">Clear</button>
            </div>
            <div class="log-container" id="cicd-log" style="max-height:350px">
              <div class="text-muted text-sm" style="padding:1rem;text-align:center">Run a pipeline to see logs</div>
            </div>
          </div>

          <!-- Test Results -->
          <div class="card">
            <div class="card-header"><div class="card-title">📊 Test Results</div></div>
            <canvas id="cicd-chart" height="170"></canvas>
            <div id="cicd-results-summary" class="mt-md"></div>
          </div>
        </div>

        <!-- Deployment History -->
        <div class="card mt-lg">
          <div class="card-header"><div class="card-title">📜 Pipeline History</div>
            <button class="btn btn-secondary btn-sm" onclick="CICDModule.exportHistory()">⬇ Export</button>
          </div>
          <div class="table-wrapper">
            <table>
              <thead><tr><th>#</th><th>Branch</th><th>Trigger</th><th>Status</th><th>Duration</th><th>Tests</th><th>Ran At</th></tr></thead>
              <tbody id="cicd-history"></tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    initSwitches(container);
    this._history = [];
    this.renderStages([]);
    this.initChart();
  },

  renderStages(stages) {
    const defaults = [
      {id:'checkout', name:'Checkout', icon:'📥', status:'pending'},
      {id:'install', name:'Install', icon:'📦', status:'pending'},
      {id:'lint', name:'Lint', icon:'🔍', status:'pending'},
      {id:'unit', name:'Unit Tests', icon:'🧪', status:'pending'},
      {id:'integration', name:'Integration', icon:'🔗', status:'pending'},
      {id:'e2e', name:'E2E Tests', icon:'🔄', status:'pending'},
      {id:'security', name:'Security', icon:'🛡️', status:'pending'},
      {id:'build', name:'Build', icon:'🏗️', status:'pending'},
      {id:'deploy', name:'Deploy', icon:'🚀', status:'pending'},
    ];
    const el = document.getElementById('pipeline-stages');
    if(!el) return;
    el.innerHTML = defaults.map(s=>`
      <div class="pipeline-stage ${s.status}" id="stage-${s.id}">
        <div class="stage-icon">${s.icon}</div>
        <div class="stage-name">${s.name}</div>
        <div class="stage-status" id="stage-status-${s.id}">pending</div>
        <div class="stage-time text-muted text-xs" id="stage-time-${s.id}"></div>
      </div>
    `).join('');
  },

  log(msg, type='info') {
    const log=document.getElementById('cicd-log');
    if(!log) return;
    if(log.children.length===1&&log.children[0].className.includes('text-muted')) log.innerHTML='';
    const div=document.createElement('div');
    div.className='log-line';
    div.innerHTML=`<span class="log-ts">${Utils.formatTime()}</span><span class="log-level ${type==='success'?'SUCCESS':type==='error'?'ERROR':type==='warn'?'WARN':'INFO'}">${type.toUpperCase()}</span><span class="log-msg">${Utils.sanitize(msg)}</span>`;
    log.appendChild(div);
    log.scrollTop=log.scrollHeight;
  },

  async runStage(id, name, durationMs, failChance=0) {
    const el=document.getElementById(`stage-${id}`);
    const statusEl=document.getElementById(`stage-status-${id}`);
    const timeEl=document.getElementById(`stage-time-${id}`);
    if(el) el.className='pipeline-stage running';
    if(statusEl) statusEl.textContent='running…';
    this.log(`[${name}] Starting…`);
    const t0=Date.now();
    await Utils.sleep(durationMs);
    const failed = Math.random()<failChance;
    const ms=Date.now()-t0;
    if(failed) {
      if(el) el.className='pipeline-stage failed';
      if(statusEl) statusEl.textContent='failed';
      if(timeEl) timeEl.textContent=`${ms}ms`;
      this.log(`[${name}] ❌ FAILED — ${ms}ms`,'error');
      return false;
    }
    if(el) el.className='pipeline-stage success';
    if(statusEl) statusEl.textContent='passed';
    if(timeEl) timeEl.textContent=`${ms}ms`;
    this.log(`[${name}] ✅ Passed — ${ms}ms`,'success');
    return true;
  },

  async runPipeline() {
    if(this._pipelineRunning) { Toast.warning('Already Running','Pipeline is in progress'); return; }
    this._pipelineRunning=true;
    const btn=document.getElementById('run-pipeline-btn');
    const txt=document.getElementById('pipeline-btn-txt');
    const spin=document.getElementById('pipeline-btn-spin');
    btn.disabled=true; txt.style.display='none'; spin.style.display='';

    const branch=document.getElementById('pipeline-branch')?.value||'main';
    const trigger=document.getElementById('pipeline-trigger')?.value||'Manual';
    const suites=[...document.querySelectorAll('.suite-checkbox:checked')].map(c=>c.value);
    const t0=Date.now();
    this.renderStages([]);
    document.getElementById('cicd-log').innerHTML='';
    this.log(`🚀 Pipeline started — Branch: ${branch} | Trigger: ${trigger}`);
    this.log(`📦 Test suites: ${suites.join(', ')}`);

    let pass=0,fail=0;
    const stages=[
      {id:'checkout',name:'Checkout Code',dur:600,fail:0},
      {id:'install',name:'Install Dependencies',dur:1200,fail:0.02},
      {id:'lint',name:'Code Linting',dur:800,fail:0.05},
      {id:'unit',name:'Unit Tests',dur:1500,fail:0.08},
      {id:'integration',name:'Integration Tests',dur:2000,fail:0.1},
      {id:'e2e',name:'E2E Tests',dur:2500,fail:0.12},
      {id:'security',name:'Security Scan',dur:1000,fail:0.05},
      {id:'build',name:'Build Artifact',dur:1400,fail:0.03},
      {id:'deploy',name:'Deploy to Staging',dur:1000,fail:0.05},
    ];

    let aborted=false;
    for(const s of stages) {
      if(!this._pipelineRunning) { aborted=true; break; }
      const ok=await this.runStage(s.id,s.name,s.dur,s.fail);
      if(ok) pass++; else { fail++; break; }
    }

    this._pipelineRunning=false;
    btn.disabled=false; txt.style.display=''; spin.style.display='none';
    const totalMs=Date.now()-t0;
    const status=aborted?'cancelled':fail>0?'failed':'success';
    this.log(aborted?'⏹ Pipeline cancelled by user':`Pipeline finished in ${(totalMs/1000).toFixed(1)}s — ${fail>0?'❌ FAILED':'✅ ALL PASSED'}`,fail>0&&!aborted?'error':'success');
    this.updateChart(pass,fail);
    this.addToHistory(branch,trigger,status,totalMs,pass,fail);
    this.updateLastRunInfo(status,branch,totalMs,pass+fail,pass);
    Toast[status==='success'?'success':'error']('Pipeline '+status.toUpperCase(),`${pass} passed, ${fail} failed in ${(totalMs/1000).toFixed(1)}s`);
    ActivityLog.add(status==='success'?'success':'error',`CI/CD pipeline ${status}: ${pass} pass, ${fail} fail`);
  },

  cancelPipeline() { if(this._pipelineRunning){this._pipelineRunning=false;Toast.warning('Cancelled','Pipeline cancelled');this.log('⏹ Pipeline cancelled','warn');} },

  async runSmoke() {
    if(this._pipelineRunning) return;
    this._pipelineRunning=true;
    const t0=Date.now();
    this.renderStages([]);
    document.getElementById('cicd-log').innerHTML='';
    this.log('💨 Running smoke tests only…');
    const stages=[{id:'checkout',name:'Checkout',dur:400,fail:0},{id:'unit',name:'Smoke Tests',dur:900,fail:0.05}];
    let pass=0,fail=0;
    for(const s of stages){const ok=await this.runStage(s.id,s.name,s.dur,s.fail);if(ok)pass++;else{fail++;break;}}
    this._pipelineRunning=false;
    const totalMs=Date.now()-t0;
    this.log(fail?'💨 Smoke tests FAILED':'💨 Smoke tests PASSED',fail?'error':'success');
    this.updateChart(pass,fail);
    Toast[fail?'error':'success']('Smoke Tests',`${pass} passed in ${(totalMs/1000).toFixed(1)}s`);
  },

  initChart() {
    const ctx=document.getElementById('cicd-chart')?.getContext('2d');
    if(!ctx) return;
    if(this._chart) this._chart.destroy();
    this._chart=new Chart(ctx,{type:'doughnut',data:{labels:['Passed','Failed','Skipped'],datasets:[{data:[0,0,0],backgroundColor:['#10b981','#ef4444','#6b7299'],borderWidth:0}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom',labels:{color:'#a0a8cc'}}}}});
  },

  updateChart(pass,fail) {
    if(!this._chart) return;
    this._chart.data.datasets[0].data=[pass,fail,0];
    this._chart.update();
    const el=document.getElementById('cicd-results-summary');
    if(el) el.innerHTML=`
      <div class="flex gap-sm justify-center">
        <span class="badge badge-success">✓ ${pass} Passed</span>
        <span class="badge badge-${fail?'danger':'muted'}">✗ ${fail} Failed</span>
        <span class="badge badge-info">${Math.round(pass/(pass+fail||1)*100)}% Pass Rate</span>
      </div>
    `;
  },

  addToHistory(branch,trigger,status,ms,pass,fail) {
    const num=this._history.length+1;
    this._history.unshift({num,branch,trigger,status,ms,pass,fail,time:new Date().toLocaleString()});
    const tbody=document.getElementById('cicd-history');
    if(!tbody) return;
    const cls={success:'success',failed:'danger',cancelled:'warning'};
    tbody.innerHTML=this._history.slice(0,20).map(h=>`
      <tr>
        <td class="font-mono text-xs">#${h.num}</td>
        <td class="font-mono text-xs">${h.branch}</td>
        <td><span class="badge badge-muted">${h.trigger}</span></td>
        <td><span class="badge badge-${cls[h.status]||'muted'}">${h.status.toUpperCase()}</span></td>
        <td class="text-xs">${(h.ms/1000).toFixed(1)}s</td>
        <td class="text-xs">${h.pass}✓ ${h.fail}✗</td>
        <td class="text-xs text-muted">${h.time}</td>
      </tr>
    `).join('');
  },

  updateLastRunInfo(status,branch,ms,total,pass) {
    const el=document.getElementById('last-run-info');
    if(!el) return;
    const cls={success:'success',failed:'danger',cancelled:'warning'};
    el.innerHTML=`
      <div class="flex justify-between"><span class="text-muted text-sm">Status</span><span class="badge badge-${cls[status]}">${status.toUpperCase()}</span></div>
      <div class="flex justify-between"><span class="text-muted text-sm">Branch</span><span class="text-sm font-mono">${branch}</span></div>
      <div class="flex justify-between"><span class="text-muted text-sm">Duration</span><span class="text-sm">${(ms/1000).toFixed(1)}s</span></div>
      <div class="flex justify-between"><span class="text-muted text-sm">Tests</span><span class="text-sm">${pass}/${total} passed</span></div>
    `;
  },

  exportHistory() {
    const csv=Utils.generateCSV(['num','branch','trigger','status','durationMs','passed','failed','time'],
      this._history.map(h=>({num:h.num,branch:h.branch,trigger:h.trigger,status:h.status,durationMs:h.ms,passed:h.pass,failed:h.fail,time:h.time})));
    Utils.downloadText(`pipeline_history_${Date.now()}.csv`,csv,'text/csv');
    Toast.success('History Exported');
  },
};
