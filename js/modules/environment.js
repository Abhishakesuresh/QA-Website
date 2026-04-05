/** Module 18 – Environment Configuration */
const EnvironmentModule = {
  init(container) {
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">⚙️ Module 18</div>
          <h2>Environment Configuration</h2>
          <p>Switch between Dev / Test / Prod environments, toggle feature flags, and configure API delays and error rates.</p>
        </div>

        <div class="grid grid-2 gap-lg">
          <!-- Environment Switcher -->
          <div class="card">
            <div class="card-header"><div class="card-title">🌐 Environment Switcher</div></div>
            <div class="env-cards" id="env-cards">
              ${[
                { name:'dev', label:'Development', icon:'🛠️', desc:'All bugs enabled, verbose logging, fast API', color:'cyan' },
                { name:'test', label:'Testing', icon:'🧪', desc:'Controlled delays, intermittent failures', color:'purple' },
                { name:'prod', label:'Production', icon:'🚀', desc:'Stable, rate-limited, minimal logging', color:'green' },
              ].map(e=>`
                <div class="env-card ${e.name===MockAPI?.config?.environment?'active':''}" id="env-${e.name}" onclick="EnvironmentModule.setEnvironment('${e.name}')">
                  <div class="env-card-icon">${e.icon}</div>
                  <div class="env-card-name">${e.label}</div>
                  <div class="env-card-desc">${e.desc}</div>
                  <span class="env-badge ${e.name}">${e.name.toUpperCase()}</span>
                </div>
              `).join('')}
            </div>

            <div class="card mt-md" style="background:var(--bg-tertiary)">
              <div class="text-sm font-bold mb-sm">Current Environment Profile:</div>
              <div id="env-profile"></div>
            </div>
          </div>

          <!-- Feature Flags -->
          <div class="card">
            <div class="card-header"><div class="card-title">🚩 Feature Flags</div>
              <button class="btn btn-ghost btn-sm" onclick="EnvironmentModule.renderFlags()">↻</button>
            </div>
            <div id="feature-flags"></div>
          </div>
        </div>

        <div class="grid grid-2 gap-lg mt-lg">
          <!-- API Config -->
          <div class="card">
            <div class="card-header"><div class="card-title">🔧 API Configuration</div></div>
            <div class="form-group">
              <label class="form-label" for="cfg-min-delay">Min Delay (ms): <span id="cfg-min-val">100</span></label>
              <input type="range" id="cfg-min-delay" class="range-slider" min="0" max="5000" value="100" oninput="document.getElementById('cfg-min-val').textContent=this.value;EnvironmentModule.updateConfig('minDelay',parseInt(this.value))" />
            </div>
            <div class="form-group">
              <label class="form-label" for="cfg-max-delay">Max Delay (ms): <span id="cfg-max-val">400</span></label>
              <input type="range" id="cfg-max-delay" class="range-slider" min="0" max="10000" value="400" oninput="document.getElementById('cfg-max-val').textContent=this.value;EnvironmentModule.updateConfig('maxDelay',parseInt(this.value))" />
            </div>
            <div class="form-group">
              <label class="form-label" for="cfg-error-rate">Error Rate: <span id="cfg-err-val">0%</span></label>
              <input type="range" id="cfg-error-rate" class="range-slider" min="0" max="100" value="0" oninput="document.getElementById('cfg-err-val').textContent=this.value+'%';EnvironmentModule.updateConfig('errorRate',parseInt(this.value)/100)" />
            </div>
            <div class="form-group">
              <label class="form-label" for="cfg-rate-limit">Rate Limit (req/min): <span id="cfg-rl-val">60</span></label>
              <input type="range" id="cfg-rate-limit" class="range-slider" min="5" max="200" value="60" oninput="document.getElementById('cfg-rl-val').textContent=this.value;EnvironmentModule.updateConfig('rateLimit',parseInt(this.value))" />
            </div>
            <div class="divider"></div>
            <div class="code-block text-xs" id="config-display"></div>
          </div>

          <!-- Environment Variables -->
          <div class="card">
            <div class="card-header"><div class="card-title">📋 Environment Variables</div>
              <button class="btn btn-secondary btn-sm" onclick="EnvironmentModule.exportConfig()">⬇ Export</button>
            </div>
            <div class="flex flex-col gap-sm" id="env-vars-list">
              ${[
                ['TS_ENV','test'],['TS_API_BASE','http://localhost:3000'],['TS_AUTH_SECRET','[HIDDEN]'],['TS_DB_URI','memory://testsphere'],
                ['TS_LOG_LEVEL','DEBUG'],['TS_RATE_LIMIT','60'],['TS_TIMEOUT_MS','30000'],['TS_MAX_RETRIES','3'],
                ['TS_ENABLE_BUGS','true'],['TS_ENABLE_DELAYS','true'],['TS_ENABLE_LOGS','true'],
              ].map(([k,v])=>`
                <div class="flex justify-between items-center" style="padding:0.25rem 0;border-bottom:1px solid var(--border-subtle)">
                  <span class="font-mono text-xs text-muted">${k}</span>
                  <span class="font-mono text-xs">${v}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
    this.renderFlags();
    this.renderEnvProfile();
    this.renderConfigDisplay();
  },

  setEnvironment(env) {
    if(MockAPI?.setEnvironment) MockAPI.setEnvironment(env);
    document.querySelectorAll('.env-card').forEach(el=>el.classList.remove('active'));
    const card=document.getElementById(`env-${env}`);
    if(card) card.classList.add('active');
    this.renderFlags();
    this.renderEnvProfile();
    this.applyEnvironmentPresets(env);
    Toast.success('Environment Changed',`Now running: ${env.toUpperCase()}`);
    ActivityLog.add('info',`Environment switched to: ${env}`);
  },

  applyEnvironmentPresets(env) {
    const presets = {
      dev:  { minDelay:0,  maxDelay:100,  errorRate:0,    rateLimit:200 },
      test: { minDelay:100,maxDelay:400,  errorRate:0.1,  rateLimit:60 },
      prod: { minDelay:50, maxDelay:200,  errorRate:0.02, rateLimit:30 },
    };
    const cfg=presets[env]||presets.test;
    document.getElementById('cfg-min-delay').value=cfg.minDelay; document.getElementById('cfg-min-val').textContent=cfg.minDelay;
    document.getElementById('cfg-max-delay').value=cfg.maxDelay; document.getElementById('cfg-max-val').textContent=cfg.maxDelay;
    document.getElementById('cfg-error-rate').value=cfg.errorRate*100; document.getElementById('cfg-err-val').textContent=Math.round(cfg.errorRate*100)+'%';
    document.getElementById('cfg-rate-limit').value=cfg.rateLimit; document.getElementById('cfg-rl-val').textContent=cfg.rateLimit;
    if(MockAPI?.setDelay) MockAPI.setDelay(cfg.minDelay,cfg.maxDelay);
    if(MockAPI?.setErrorRate) MockAPI.setErrorRate(cfg.errorRate);
    this.renderConfigDisplay();
  },

  renderFlags() {
    const el = document.getElementById('feature-flags');
    if(!el) return;
    const flags = [
      { key:'enableBugs', label:'Enable Intentional Bugs', desc:'Activate buggy scenario behaviors', icon:'🐛' },
      { key:'enableDelays', label:'Enable API Delays', desc:'Adds configured network latency', icon:'⏱' },
      { key:'enableLogs', label:'Enable Request Logging', desc:'Log all API requests to the database', icon:'📋' },
      { key:'enableXSS', label:'Enable XSS Scenarios', desc:'Allow XSS payloads in input fields', icon:'🔒' },
      { key:'enableSQLi', label:'Enable SQLi Testing', desc:'Display SQLi detection results', icon:'💉' },
      { key:'enableRateLimit', label:'Enable Rate Limiting', desc:'Enforce request rate limits', icon:'🚦' },
      { key:'maintenanceMode', label:'Maintenance Mode', desc:'Show maintenance banner on login', icon:'🔧' },
    ];
    const cfg = MockAPI?.config || {};
    el.innerHTML = flags.map(f=>`
      <div class="flex items-start gap-md mb-md">
        <label class="switch" style="margin-top:2px">
          <input type="checkbox" id="ff-${f.key}" ${cfg[f.key]?'checked':''} onchange="EnvironmentModule.toggleFlag('${f.key}',this.checked)">
          <div class="switch-track"><div class="switch-thumb"></div></div>
        </label>
        <div>
          <div class="text-sm font-bold">${f.icon} ${f.label}</div>
          <div class="text-xs text-muted">${f.desc}</div>
        </div>
      </div>
    `).join('');
  },

  toggleFlag(key, val) {
    if(MockAPI?.config) MockAPI.config[key]=val;
    Toast.info(`Flag: ${key}`,val?'Enabled':'Disabled');
    ActivityLog.add('info',`Feature flag "${key}" → ${val?'ON':'OFF'}`);
    this.renderEnvProfile();
    this.renderConfigDisplay();
  },

  updateConfig(key, val) {
    const map = { minDelay:'delay.min', maxDelay:'delay.max', errorRate:'errorRate', rateLimit:'rateLimit' };
    if(MockAPI?.config) {
      if(key==='minDelay') { if(MockAPI.config.delay) MockAPI.config.delay.min=val; }
      else if(key==='maxDelay') { if(MockAPI.config.delay) MockAPI.config.delay.max=val; }
      else MockAPI.config[key]=val;
    }
    this.renderConfigDisplay();
  },

  renderEnvProfile() {
    const el=document.getElementById('env-profile');
    if(!el) return;
    const cfg=MockAPI?.config||{};
    const env=cfg.environment||'test';
    el.innerHTML=`
      <div class="flex flex-wrap gap-sm">
        <span class="env-badge ${env}">${env.toUpperCase()}</span>
        <span class="badge badge-${cfg.enableBugs?'warning':'muted'}">Bugs: ${cfg.enableBugs?'ON':'OFF'}</span>
        <span class="badge badge-${cfg.enableDelays?'info':'muted'}">Delays: ${cfg.enableDelays?'ON':'OFF'}</span>
        <span class="badge badge-${cfg.enableRateLimit?'warning':'muted'}">Rate Limit: ${cfg.enableRateLimit?'ON':'OFF'}</span>
        <span class="badge badge-danger">Error Rate: ${Math.round((cfg.errorRate||0)*100)}%</span>
      </div>
    `;
  },

  renderConfigDisplay() {
    const el=document.getElementById('config-display');
    if(!el) return;
    const cfg=MockAPI?.config||{};
    el.innerHTML=Utils.highlightJSON({environment:cfg.environment,delay:cfg.delay,errorRate:cfg.errorRate,rateLimit:cfg.rateLimit,enableBugs:cfg.enableBugs,enableDelays:cfg.enableDelays,enableLogs:cfg.enableLogs});
  },

  exportConfig() {
    const cfg=MockAPI?.config||{};
    Utils.downloadText('env_config.json',JSON.stringify(cfg,null,2),'application/json');
    Toast.success('Config Exported','env_config.json downloaded');
  },
};
