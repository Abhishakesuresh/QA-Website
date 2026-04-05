/** Module 5 – Performance Testing */
const PerformanceModule = {
  _chartInstance: null,
  _latencies: [],

  init(container) {
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">⚡ Module 5</div>
          <h2>Performance Testing</h2>
          <p>Simulate slow APIs, heavy payloads, concurrent users, and measure API latency variation.</p>
        </div>

        <div class="grid grid-3 gap-lg mb-lg">
          <div class="stat-card"><div class="stat-card-icon cyan">⚡</div><div class="stat-card-value" id="avg-latency">—</div><div class="stat-card-label">Avg Latency (ms)</div></div>
          <div class="stat-card"><div class="stat-card-icon green">✅</div><div class="stat-card-value" id="success-rate">—</div><div class="stat-card-label">Success Rate</div></div>
          <div class="stat-card"><div class="stat-card-icon red">❌</div><div class="stat-card-value" id="fail-count">0</div><div class="stat-card-label">Failed Requests</div></div>
        </div>

        <div class="grid grid-2 gap-lg">
          <!-- Controls -->
          <div class="flex flex-col gap-md">
            <div class="card">
              <div class="card-header"><div class="card-title">🎛️ Latency Controls</div></div>
              <div class="form-group">
                <label class="form-label" for="min-delay">Min Delay: <span id="min-delay-val">100ms</span></label>
                <input type="range" id="min-delay" class="range-slider" min="0" max="2000" value="100" oninput="document.getElementById('min-delay-val').textContent=this.value+'ms';MockAPI.config.delay.min=parseInt(this.value)" />
              </div>
              <div class="form-group">
                <label class="form-label" for="max-delay">Max Delay: <span id="max-delay-val">400ms</span></label>
                <input type="range" id="max-delay" class="range-slider" min="0" max="10000" value="400" oninput="document.getElementById('max-delay-val').textContent=this.value+'ms';MockAPI.config.delay.max=parseInt(this.value)" />
              </div>
              <div class="flex gap-sm flex-wrap">
                <label class="switch"><input type="checkbox" id="slow-toggle" onchange="MockAPI.setSlowMode(this.checked)"><div class="switch-track"><div class="switch-thumb"></div></div><span class="switch-label">Slow Mode (2.5-5s)</span></label>
              </div>
            </div>

            <div class="card">
              <div class="card-header"><div class="card-title">🌐 Concurrent Requests</div></div>
              <div class="form-group">
                <label class="form-label" for="concurrency">Simultaneous Users: <span id="concurrency-val" class="range-value">5</span></label>
                <input type="range" id="concurrency" class="range-slider" min="1" max="50" value="5" oninput="document.getElementById('concurrency-val').textContent=this.value" />
              </div>
              <div class="form-group">
                <label class="form-label" for="payload-size">Payload Size</label>
                <select id="payload-size" class="form-select">
                  <option value="small">Small (10 records)</option>
                  <option value="medium" selected>Medium (100 records)</option>
                  <option value="large">Large (1,000 records)</option>
                  <option value="xl">XL (5,000 records)</option>
                </select>
              </div>
              <div class="flex gap-sm">
                <button class="btn btn-primary" id="run-concurrent" onclick="PerformanceModule.runConcurrent()">
                  <span id="run-txt">▶ Run Test</span>
                  <span id="run-spin" class="spinner" style="display:none"></span>
                </button>
                <button class="btn btn-ghost" onclick="PerformanceModule.clearResults()">Clear</button>
              </div>
            </div>

            <div class="card">
              <div class="card-header"><div class="card-title">⏱ Quick Benchmarks</div></div>
              <div class="flex flex-col gap-sm">
                ${[
                  { label:'Ping /api/products', delay:0, endpoint:'/api/products' },
                  { label:'Slow API (1s)', delay:1000, endpoint:'/api/perf/slow?delay=1000' },
                  { label:'Slow API (3s)', delay:3000, endpoint:'/api/perf/slow?delay=3000' },
                  { label:'Flaky endpoint', delay:0, endpoint:'/api/perf/flaky' },
                ].map((b,i) => `
                  <div class="flex items-center gap-md">
                    <button class="btn btn-secondary btn-sm" onclick="PerformanceModule.runBenchmark('${b.endpoint}','bench-${i}')" style="min-width:180px">${b.label}</button>
                    <span id="bench-${i}" class="response-time text-muted">—</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Results -->
          <div class="flex flex-col gap-md">
            <div class="card">
              <div class="card-header">
                <div class="card-title">📊 Latency Chart</div>
                <button class="btn btn-ghost btn-sm" onclick="PerformanceModule.refreshChart()">↻</button>
              </div>
              <canvas id="perf-chart" height="180"></canvas>
            </div>
            <div class="card">
              <div class="card-header"><div class="card-title">🗒 Request Log</div></div>
              <div class="log-container" id="perf-log" style="max-height:260px">
                <div class="text-muted text-sm" style="text-align:center;padding:1rem">Run a test to see results</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    this.initChart();
    initSwitches(container);
  },

  initChart() {
    const ctx = document.getElementById('perf-chart')?.getContext('2d');
    if (!ctx) return;
    if (this._chartInstance) this._chartInstance.destroy();
    this._latencies = [];
    this._chartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [{
          label: 'Latency (ms)',
          data: [],
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99,102,241,0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: '#6366f1',
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        animation: { duration: 300 },
        plugins: { legend: { labels: { color: '#a0a8cc' } } },
        scales: {
          x: { ticks: { color: '#6b7299' }, grid: { color: 'rgba(255,255,255,0.04)' } },
          y: { ticks: { color: '#6b7299' }, grid: { color: 'rgba(255,255,255,0.04)' }, beginAtZero: true }
        }
      }
    });
  },

  addDataPoint(ms, label) {
    if(!this._chartInstance) return;
    this._latencies.push(ms);
    this._chartInstance.data.labels.push(label || `#${this._latencies.length}`);
    this._chartInstance.data.datasets[0].data.push(ms);
    if(this._chartInstance.data.labels.length > 30) {
      this._chartInstance.data.labels.shift();
      this._chartInstance.data.datasets[0].data.shift();
    }
    this._chartInstance.update('none');
    const avg = Math.round(this._latencies.reduce((a,b)=>a+b,0)/this._latencies.length);
    const el=document.getElementById('avg-latency'); if(el) el.textContent = avg+'ms';
  },

  refreshChart() {
    this._latencies=[]; this.initChart();
    Toast.info('Chart Cleared','Run a test to populate data');
  },

  async runBenchmark(endpoint, resultId) {
    const el = document.getElementById(resultId);
    if(el) el.innerHTML = '<span class="spinner" style="width:14px;height:14px"></span>';
    const t0=Date.now();
    try {
      const res = await fetch(endpoint, { headers: Auth.authHeader() });
      const elapsed=Date.now()-t0;
      if(el) el.textContent = `${elapsed}ms — ${res.status}`;
      el.style.color = res.ok ? 'var(--accent-green)' : 'var(--accent-red)';
      this.addDataPoint(elapsed, endpoint.replace(/\?.*/,''));
      this.logEntry(res.status,elapsed,endpoint,true);
    } catch(err) {
      if(el) el.textContent = 'Error';
      el.style.color = 'var(--accent-red)';
      let fails = parseInt(document.getElementById('fail-count').textContent)||0;
      document.getElementById('fail-count').textContent = fails+1;
    }
  },

  async runConcurrent() {
    const n = parseInt(document.getElementById('concurrency').value) || 5;
    const size = document.getElementById('payload-size').value;
    const btn = document.getElementById('run-concurrent');
    const txt = document.getElementById('run-txt');
    const spin = document.getElementById('run-spin');
    btn.disabled=true; txt.style.display='none'; spin.style.display='';
    Toast.info('Running', `Sending ${n} concurrent requests…`);
    const endpoint = `/api/perf/slow?size=${size}&delay=0`;
    let successes=0, fails=0, totalMs=0;
    const promises = Array.from({length:n}, async (_,i)=>{
      const t0=Date.now();
      try {
        const res=await fetch(endpoint,{headers:Auth.authHeader()});
        const ms=Date.now()-t0;
        totalMs+=ms; successes++;
        this.addDataPoint(ms,`R${i+1}`);
        this.logEntry(res.status,ms,`User ${i+1}`,res.ok);
        return {ms,ok:true};
      } catch {
        fails++;
        this.logEntry(0,0,`User ${i+1} FAILED`,false);
        return {ms:0,ok:false};
      }
    });
    await Promise.all(promises);
    btn.disabled=false; txt.style.display=''; spin.style.display='none';
    const failEl=document.getElementById('fail-count'); if(failEl) failEl.textContent=parseInt(failEl.textContent||0)+fails;
    const srEl=document.getElementById('success-rate'); if(srEl) srEl.textContent=`${Math.round(successes/n*100)}%`;
    Toast.success('Test Complete', `${successes}/${n} succeeded, avg ${Math.round(totalMs/Math.max(successes,1))}ms`);
    ActivityLog.add('info', `Performance: ${n} concurrent requests — ${successes} success, ${fails} fail`);
  },

  logEntry(status,ms,label,ok) {
    const log=document.getElementById('perf-log');
    if(!log) return;
    if(log.children.length===1 && log.children[0].className==='text-muted text-sm') log.innerHTML='';
    const div=document.createElement('div');
    div.className='log-line';
    div.innerHTML=`<span class="log-ts">${Utils.formatTime()}</span><span class="log-level ${ok?'SUCCESS':'ERROR'}">${ok?'OK':'FAIL'}</span><span class="log-msg">${label} — ${status} — ${ms}ms</span>`;
    log.prepend(div);
    if(log.children.length>50) log.lastChild?.remove();
  },

  clearResults() {
    this._latencies=[]; this.initChart();
    document.getElementById('perf-log').innerHTML='<div class="text-muted text-sm" style="text-align:center;padding:1rem">Cleared</div>';
    ['avg-latency','success-rate'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent='—';});
    document.getElementById('fail-count').textContent='0';
  },
};
