/** Module 9 – File Handling */
const FileHandlingModule = {
  init(container) {
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">📁 Module 9</div>
          <h2>File Handling Module</h2>
          <p>Upload validation, format/size checks, download generation, and file naming verification.</p>
        </div>
        <div class="grid grid-2 gap-lg">
          <!-- Upload -->
          <div class="card">
            <div class="card-header"><div class="card-title">📤 File Upload Zone</div></div>
            <div class="upload-zone" id="fh-upload-zone">
              <input type="file" id="fh-file-input" multiple aria-label="Upload files" />
              <div class="upload-icon">📁</div>
              <h4>Drop files or click to browse</h4>
              <p class="text-sm">Allowed: PDF, PNG, JPG, JPEG, CSV • Max: 5MB each</p>
            </div>
            <div class="upload-file-list" id="fh-file-list"></div>

            <div class="divider"></div>
            <div class="card-header" style="margin-bottom:0.75rem;padding:0;border:none"><div class="card-title">🧪 Upload Test Scenarios</div></div>
            <div class="flex flex-col gap-sm">
              ${[
                { label:'Valid PDF upload', handler:"FileHandlingModule.fakeUpload('report.pdf','application/pdf',1024*200)", result:'success' },
                { label:'Invalid file type (.exe)', handler:"FileHandlingModule.fakeUpload('malware.exe','application/exe',512)", result:'danger' },
                { label:'File over 5MB limit', handler:"FileHandlingModule.fakeUpload('bigfile.png','image/png',1024*1024*6)", result:'danger' },
                { label:'Empty file (0 bytes)', handler:"FileHandlingModule.fakeUpload('empty.pdf','application/pdf',0)", result:'danger' },
                { label:'Valid CSV upload', handler:"FileHandlingModule.fakeUpload('data.csv','text/csv',1024*15)", result:'success' },
                { label:'Filename with special chars', handler:"FileHandlingModule.fakeUpload('test report (final)!.pdf','application/pdf',1024*100)", result:'success' },
              ].map(s=>`
                <div class="test-result-row">
                  <span class="status-dot ${s.result==='success'?'success':'danger'}"></span>
                  <span class="test-result-name flex-1">${s.label}</span>
                  <button class="btn btn-ghost btn-sm" onclick="${s.handler}">▶ Run</button>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Download -->
          <div class="card">
            <div class="card-header"><div class="card-title">📥 File Downloads</div></div>
            <div class="flex flex-col gap-md">
              ${[
                { icon:'🧾', title:'Invoice HTML', desc:'Generated invoice for test order', btn:'Download Invoice', handler:'FileHandlingModule.downloadInvoice()', id:'dl-invoice' },
                { icon:'📊', title:'Test Report CSV', desc:'50 rows of test execution data', btn:'Download CSV', handler:'FileHandlingModule.downloadCSV()', id:'dl-csv' },
                { icon:'📋', title:'API Logs JSON', desc:'System log export as JSON file', btn:'Download JSON', handler:'FileHandlingModule.downloadJSON()', id:'dl-json' },
                { icon:'📦', title:'Large Payload (1MB)', desc:'Stress test download – 1000 records', btn:'Download JSON', handler:'FileHandlingModule.downloadLarge()', id:'dl-large' },
              ].map(d=>`
                <div class="security-demo">
                  <div class="security-demo-header">${d.icon} ${d.title}</div>
                  <div class="security-demo-body">
                    <p class="text-sm mb-sm">${d.desc}</p>
                    <div class="flex items-center gap-md">
                      <button class="btn btn-secondary btn-sm" id="${d.id}" onclick="${d.handler}">⬇ ${d.btn}</button>
                      <span class="text-muted text-xs" id="${d.id}-status"></span>
                    </div>
                  </div>
                </div>
              `).join('')}

              <div class="card" style="background:var(--bg-tertiary);border:1px dashed var(--border-color)">
                <div class="text-sm font-bold mb-sm">📌 File Naming Verification</div>
                <div class="text-xs text-muted mb-sm">Downloaded files should match these naming patterns:</div>
                <div class="code-block text-xs">
                  invoice_&lt;orderId&gt;_&lt;YYYYMMDD&gt;.html<br>
                  test_report_&lt;timestamp&gt;.csv<br>
                  api_logs_&lt;timestamp&gt;.json<br>
                  payload_&lt;n&gt;records.json
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Results Panel -->
        <div class="card mt-lg">
          <div class="card-header"><div class="card-title">📋 Upload/Download Log</div>
            <button class="btn btn-ghost btn-sm" onclick="document.getElementById('fh-log').innerHTML=''">Clear</button>
          </div>
          <div class="log-container" id="fh-log" style="max-height:200px">
            <div class="text-muted text-sm" style="text-align:center;padding:1rem">Actions will be logged here</div>
          </div>
        </div>
      </div>
    `;
    this.initUpload();
  },

  initUpload() {
    const zone = document.getElementById('fh-upload-zone');
    const input = document.getElementById('fh-file-input');
    if(!zone||!input) return;
    zone.addEventListener('dragover',e=>{e.preventDefault();zone.classList.add('drag-over');});
    zone.addEventListener('dragleave',()=>zone.classList.remove('drag-over'));
    zone.addEventListener('drop',e=>{e.preventDefault();zone.classList.remove('drag-over');this.handleFiles(e.dataTransfer.files);});
    input.addEventListener('change',()=>this.handleFiles(input.files));
  },

  handleFiles(files) {
    [...files].forEach(f => this.validateFile(f.name, f.type, f.size, true));
  },

  fakeUpload(name, type, size) {
    this.validateFile(name, type, size, false);
  },

  validateFile(name, type, size, real=true) {
    const allowed = ['application/pdf','image/png','image/jpeg','image/jpg','text/csv'];
    const allowedExts = ['.pdf','.png','.jpg','.jpeg','.csv'];
    const ext = name.slice(name.lastIndexOf('.')).toLowerCase();
    const typeOk = allowed.includes(type) || allowedExts.includes(ext);
    const sizeOk = size > 0 && size <= 5*1024*1024;
    const notEmpty = size > 0;

    const list = document.getElementById('fh-file-list');
    if(list) {
      const item = document.createElement('div');
      item.className='upload-file-item';
      item.innerHTML=`
        <span>${typeOk&&sizeOk?'✅':'❌'}</span>
        <span class="file-name">${Utils.sanitize(name)}</span>
        <span class="file-size">${Utils.formatBytes(size)}</span>
        ${!typeOk?'<span class="badge badge-danger">Invalid type</span>':''}
        ${!sizeOk&&notEmpty?'<span class="badge badge-danger">Too large</span>':''}
        ${!notEmpty?'<span class="badge badge-danger">Empty file</span>':''}
        ${typeOk&&sizeOk?'<span class="badge badge-success">Valid</span>':''}
        <button class="remove-file" onclick="this.parentElement.remove()">✕</button>
      `;
      list.appendChild(item);
    }

    const reasons=[];
    if(!typeOk) reasons.push('Invalid file type: '+ext);
    if(!notEmpty) reasons.push('File is empty (0 bytes)');
    else if(!sizeOk) reasons.push(`Exceeds 5MB limit (${Utils.formatBytes(size)})`);

    this.log(typeOk&&sizeOk?'SUCCESS':'ERROR', name, typeOk&&sizeOk?`Valid upload — ${Utils.formatBytes(size)}`:`Rejected: ${reasons.join(', ')}`);
    if(!typeOk||!sizeOk) Toast.error('Upload Rejected', `${name}: ${reasons.join(', ')}`);
    else Toast.success('File Accepted', `${name} — ${Utils.formatBytes(size)}`);
    ActivityLog.add(typeOk&&sizeOk?'success':'error', `File upload: ${name} — ${typeOk&&sizeOk?'accepted':'rejected'}`);
  },

  log(level, name, msg) {
    const log = document.getElementById('fh-log');
    if(!log) return;
    if(log.children.length===1&&log.children[0].className.includes('text-muted')) log.innerHTML='';
    const div=document.createElement('div');
    div.className='log-line';
    div.innerHTML=`<span class="log-ts">${Utils.formatTime()}</span><span class="log-level ${level}">${level}</span><span class="log-msg">${Utils.sanitize(name)} — ${msg}</span>`;
    log.prepend(div);
  },

  downloadInvoice() {
    const order={id:Utils.randOrderId(),items:[{name:'Test Product',price:99.99,qty:1,emoji:'📦'},{name:'API License',price:49.99,qty:2,emoji:'🔌'}]};
    const date=new Date().toISOString().slice(0,10).replace(/-/g,'');
    Utils.downloadText(`invoice_${order.id}_${date}.html`,Utils.generateInvoiceHTML(order,Auth.getUser()),'text/html');
    document.getElementById('dl-invoice-status').textContent='✅ Downloaded';
    this.log('SUCCESS',`invoice_${order.id}_${date}.html`,'Invoice downloaded');
    Toast.success('Invoice Downloaded');
  },

  downloadCSV() {
    const ts=Date.now();
    const rows=Array.from({length:50},(_,i)=>({id:`TC-${i+1}`,name:`Test Case ${i+1}`,status:Utils.pick(['pass','fail','skip']),duration:`${Utils.rand(50,5000)}ms`,module:Utils.pick(['Auth','API','UI','E2E','Security','Performance'])}));
    const csv=Utils.generateCSV(['id','name','status','duration','module'],rows);
    Utils.downloadText(`test_report_${ts}.csv`,csv,'text/csv');
    document.getElementById('dl-csv-status').textContent='✅ Downloaded';
    this.log('SUCCESS',`test_report_${ts}.csv`,'50 test records exported');
    Toast.success('CSV Downloaded');
  },

  downloadJSON() {
    const ts=Date.now();
    const logs=Array.from({length:30},()=>Utils.generateLog(Utils.pick(['INFO','WARN','ERROR','DEBUG']),'Sample log entry','System'));
    Utils.downloadText(`api_logs_${ts}.json`,JSON.stringify(logs,null,2),'application/json');
    document.getElementById('dl-json-status').textContent='✅ Downloaded';
    this.log('SUCCESS',`api_logs_${ts}.json`,'30 log entries exported');
    Toast.success('JSON Downloaded');
  },

  downloadLarge() {
    const users=Array.from({length:1000},()=>Utils.generateUser());
    Utils.downloadText(`payload_${users.length}records.json`,JSON.stringify(users,null,2),'application/json');
    document.getElementById('dl-large-status').textContent=`✅ Downloaded (~${Utils.formatBytes(JSON.stringify(users).length)})`;
    this.log('SUCCESS',`payload_1000records.json`,`${Utils.formatBytes(JSON.stringify(users).length)} payload`);
    Toast.success('Large File Downloaded','1000 user records');
  },
};
