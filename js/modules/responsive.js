/** Module 10 – Cross-Browser & Responsive */
const ResponsiveModule = {
  _device: 'desktop',
  init(container) {
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">📱 Module 10</div>
          <h2>Cross-Browser & Responsive</h2>
          <p>Test responsive layouts, device emulation, viewport behavior, and CSS feature compatibility.</p>
        </div>
        <div class="grid grid-2 gap-lg">
          <div class="flex flex-col gap-md">
            <div class="card">
              <div class="card-header"><div class="card-title">📐 Device Frame Simulator</div></div>
              <div class="flex gap-sm mb-md">
                ${[{d:'mobile',icon:'📱',label:'Mobile (375px)'},{d:'tablet',icon:'💻',label:'Tablet (768px)'},{d:'desktop',icon:'🖥️',label:'Desktop (Full)'}].map(b=>
                  `<button class="btn btn-${b.d===this._device?'primary':'ghost'} btn-sm" id="dev-${b.d}" onclick="ResponsiveModule.setDevice('${b.d}')">${b.icon} ${b.label}</button>`).join('')}
              </div>
              <div id="device-frame-wrap" style="overflow-x:auto;padding:0.5rem">
                <div class="device-frame desktop" id="device-frame">
                  ${this._getDeviceNotch(this._device)}
                  <div class="device-screen" id="device-screen">
                    ${this._getScreenContent()}
                  </div>
                </div>
              </div>
              <div class="text-xs text-muted text-center mt-sm" id="viewport-label">Current: Full width</div>
            </div>

            <div class="card">
              <div class="card-header"><div class="card-title">🔍 Viewport Resize Listener</div></div>
              <div class="grid grid-2 gap-sm text-sm mb-md">
                <div class="perf-metric"><div class="perf-metric-value font-mono" id="vp-width">—</div><div class="perf-metric-label">Window Width (px)</div></div>
                <div class="perf-metric"><div class="perf-metric-value font-mono" id="vp-height">—</div><div class="perf-metric-label">Window Height (px)</div></div>
                <div class="perf-metric"><div class="perf-metric-value font-mono" id="vp-dpr">—</div><div class="perf-metric-label">Device Pixel Ratio</div></div>
                <div class="perf-metric"><div class="perf-metric-value font-mono" id="vp-bp">—</div><div class="perf-metric-label">Breakpoint</div></div>
              </div>
              <button class="btn btn-secondary btn-sm" onclick="ResponsiveModule.updateViewportInfo()">↻ Refresh</button>
              <div class="alert alert-info mt-sm" id="resize-hint">Resize your browser window and click Refresh to see values update</div>
            </div>
          </div>

          <div class="flex flex-col gap-md">
            <div class="card">
              <div class="card-header"><div class="card-title">🌐 Browser Compatibility Matrix</div></div>
              <div class="table-wrapper">
                <table>
                  <thead><tr><th>CSS Feature</th><th>Chrome</th><th>Firefox</th><th>Safari</th><th>Edge</th></tr></thead>
                  <tbody>
                    ${[
                      ['CSS Grid',true,true,true,true],
                      ['CSS Flexbox',true,true,true,true],
                      ['CSS Variables',true,true,true,true],
                      ['backdrop-filter',true,false,true,true],
                      ['CSS Subgrid',true,true,false,true],
                      ['Scroll-driven Animations',true,false,false,true],
                      ['container queries',true,true,true,true],
                      ['color-mix()',true,true,false,true],
                    ].map(([feat,...support])=>`
                      <tr>
                        <td class="font-mono text-xs">${feat}</td>
                        ${support.map(s=>`<td><span class="badge badge-${s?'success':'danger'}">${s?'✓':'✗'}</span></td>`).join('')}
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>

            <div class="card">
              <div class="card-header"><div class="card-title">⚡ CSS Feature Detection</div></div>
              <div id="feature-detection" class="flex flex-col gap-sm"></div>
            </div>

            <div class="card">
              <div class="card-header"><div class="card-title">🐛 Browser Compatibility Issues</div></div>
              <div class="flex flex-col gap-sm">
                ${[
                  { label:'Gradient text (-webkit-)', supported: CSS.supports('-webkit-background-clip','text') },
                  { label:'backdrop-filter blur', supported: CSS.supports('backdrop-filter','blur(10px)') },
                  { label:'CSS :has() selector', supported: CSS.supports('selector(:has(*))') },
                  { label:'Content Visibility API', supported: CSS.supports('content-visibility','auto') },
                  { label:'CSS Grid subgrid', supported: CSS.supports('grid-template-rows','subgrid') },
                ].map(f=>`
                  <div class="test-result-row">
                    <span class="status-dot ${f.supported?'success':'danger'}"></span>
                    <span class="flex-1 text-sm font-mono">${f.label}</span>
                    <span class="badge badge-${f.supported?'success':'danger'}">${f.supported?'Supported':'Not supported'}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    this.updateViewportInfo();
    this.runFeatureDetection();
    window.addEventListener('resize', Utils.debounce(()=>this.updateViewportInfo(), 200));
  },

  _getDeviceNotch(d) { return d==='mobile'?'<div class="device-notch" aria-hidden="true"></div>':''; },

  _getScreenContent() {
    return `
      <div style="font-size:0.75rem">
        <div style="background:var(--accent-primary);height:32px;border-radius:4px 4px 0 0;display:flex;align-items:center;padding:0 0.75rem;color:white;font-weight:600;font-size:0.72rem">TestSphere Header</div>
        <div style="display:flex;gap:0.5rem;margin:0.5rem 0">
          <div style="width:60px;height:60px;background:rgba(99,102,241,0.2);border-radius:6px;flex-shrink:0"></div>
          <div style="flex:1"><div style="height:10px;background:rgba(255,255,255,0.1);border-radius:3px;margin-bottom:4px"></div><div style="height:8px;background:rgba(255,255,255,0.07);border-radius:3px;width:70%"></div></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(70px,1fr));gap:4px;margin-top:4px">
          ${Array(6).fill(0).map(()=>`<div style="height:50px;background:rgba(99,102,241,0.15);border-radius:4px"></div>`).join('')}
        </div>
      </div>
    `;
  },

  setDevice(d) {
    this._device = d;
    const frame = document.getElementById('device-frame');
    const label = document.getElementById('viewport-label');
    const widths = {mobile:'375px',tablet:'768px',desktop:'100%'};
    const labels = {mobile:'Mobile — 375px',tablet:'Tablet — 768px',desktop:'Desktop — Full width'};
    if(frame) { frame.className='device-frame '+d; frame.style.maxWidth=widths[d]; frame.innerHTML=this._getDeviceNotch(d)+`<div class="device-screen" id="device-screen">${this._getScreenContent()}</div>`; }
    if(label) label.textContent = 'Current: '+labels[d];
    ['mobile','tablet','desktop'].forEach(t=>{const b=document.getElementById('dev-'+t);if(b){b.className='btn btn-sm '+( t===d?'btn-primary':'btn-ghost');}});
    Toast.info('Device Changed',labels[d]);
  },

  updateViewportInfo() {
    document.getElementById('vp-width').textContent = window.innerWidth+'px';
    document.getElementById('vp-height').textContent = window.innerHeight+'px';
    document.getElementById('vp-dpr').textContent = window.devicePixelRatio+'x';
    const bp = window.innerWidth<576?'xs (<576)':window.innerWidth<768?'sm (<768)':window.innerWidth<1024?'md (<1024)':window.innerWidth<1280?'lg (<1280)':'xl (≥1280)';
    document.getElementById('vp-bp').textContent = bp;
  },

  runFeatureDetection() {
    const el = document.getElementById('feature-detection');
    if(!el) return;
    const tests = [
      { name:'IntersectionObserver', val: 'IntersectionObserver' in window },
      { name:'ResizeObserver', val: 'ResizeObserver' in window },
      { name:'CSS.supports()', val: 'CSS' in window && 'supports' in CSS },
      { name:'Clipboard API', val: 'clipboard' in navigator },
      { name:'Local Storage', val: (() => { try{ localStorage.setItem('_t','1'); localStorage.removeItem('_t'); return true; }catch{return false;} })() },
      { name:'Service Worker', val: 'serviceWorker' in navigator },
      { name:'WebP Image Support', val: document.createElement('canvas').toDataURL('image/webp').indexOf('data:image/webp')===0 },
    ];
    el.innerHTML = tests.map(t=>`
      <div class="test-result-row">
        <span class="status-dot ${t.val?'success':'warning'}"></span>
        <span class="flex-1 text-sm">${t.name}</span>
        <span class="badge badge-${t.val?'success':'warning'}">${t.val?'Available':'Unavailable'}</span>
      </div>
    `).join('');
  },
};
