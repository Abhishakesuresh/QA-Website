/** Module 19 – Test Data Management */
const TestDataModule = {
  _generated: { users:[], orders:[], payments:[], products:[] },

  init(container) {
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">🌱 Module 19</div>
          <h2>Test Data Management</h2>
          <p>Seed test data, generate dynamic datasets, reset the environment, and download data as CSV or JSON.</p>
        </div>

        <div class="grid grid-2 gap-lg">
          <!-- Generator Controls -->
          <div class="flex flex-col gap-md">
            <div class="card">
              <div class="card-header"><div class="card-title">🔨 Data Generator</div></div>
              ${[
                { type:'users', label:'👥 Generate Users', max:100 },
                { type:'orders', label:'📦 Generate Orders', max:200 },
                { type:'payments', label:'💳 Generate Payments', max:200 },
                { type:'products', label:'🛍️ Generate Products', max:50 },
              ].map(g=>`
                <div class="flex items-center gap-sm mb-md">
                  <input type="number" id="gen-count-${g.type}" class="form-input" style="width:80px" value="10" min="1" max="${g.max}" />
                  <button class="btn btn-secondary flex-1" onclick="TestDataModule.generate('${g.type}')"> ${g.label}</button>
                  <span class="badge badge-info" id="gen-count-badge-${g.type}">0</span>
                </div>
              `).join('')}
              <div class="divider"></div>
              <div class="flex gap-sm">
                <button class="btn btn-primary" onclick="TestDataModule.seedAll()">🌱 Seed All</button>
                <button class="btn btn-danger" onclick="TestDataModule.resetAll()">🗑️ Reset All</button>
              </div>
            </div>

            <div class="card">
              <div class="card-header"><div class="card-title">📤 Export Data</div></div>
              <div class="flex flex-col gap-sm">
                ${['users','orders','payments','products'].map(t=>`
                  <div class="flex gap-sm">
                    <button class="btn btn-ghost btn-sm flex-1" onclick="TestDataModule.exportType('${t}','csv')">⬇ ${t}.csv</button>
                    <button class="btn btn-ghost btn-sm flex-1" onclick="TestDataModule.exportType('${t}','json')">⬇ ${t}.json</button>
                  </div>
                `).join('')}
                <div class="flex gap-sm mt-sm">
                  <button class="btn btn-primary btn-sm flex-1" onclick="TestDataModule.exportAll()">⬇ Export All (ZIP-like JSON)</button>
                </div>
              </div>
            </div>

            <div class="card">
              <div class="card-header"><div class="card-title">⚡ Dynamic Test Data</div></div>
              <div class="flex flex-col gap-sm">
                <div class="form-group">
                  <label class="form-label" for="td-template">Template</label>
                  <select id="td-template" class="form-select">
                    <option value="user">User Profile</option>
                    <option value="order">Order</option>
                    <option value="payment">Payment Transaction</option>
                    <option value="card">Credit Card</option>
                    <option value="address">Address</option>
                  </select>
                </div>
                <button class="btn btn-secondary btn-sm" onclick="TestDataModule.generateSingle()">Generate Single</button>
                <div class="code-block text-xs" id="single-gen-result" style="min-height:60px">Result appears here…</div>
              </div>
            </div>
          </div>

          <!-- Preview & Stats -->
          <div class="flex flex-col gap-md">
            <div class="grid grid-2 gap-md">
              ${['users','orders','payments','products'].map(t=>`
                <div class="stat-card">
                  <div class="stat-card-value" id="td-stat-${t}">0</div>
                  <div class="stat-card-label">${t.charAt(0).toUpperCase()+t.slice(1)}</div>
                </div>
              `).join('')}
            </div>

            <div class="card">
              <div class="card-header">
                <div class="card-title">👁️ Data Preview</div>
                <div class="flex gap-sm">
                  ${['users','orders','payments','products'].map(t=>`<button class="tab-btn${t==='users'?' active':''}" onclick="TestDataModule.previewType('${t}',this)" style="font-size:0.75rem;padding:0.25rem 0.625rem">${t}</button>`).join('')}
                </div>
              </div>
              <div class="table-wrapper" id="td-preview" style="max-height:300px"></div>
            </div>

            <div class="card">
              <div class="card-header"><div class="card-title">🔁 Environment Reset</div></div>
              <p class="text-sm text-muted mb-md">Resetting the environment will clear all generated data and restore default seed data.</p>
              <div class="flex flex-col gap-sm">
                <div class="alert alert-warning">⚠️ This action cannot be undone. All test data will be wiped.</div>
                <div class="flex gap-sm">
                  <button class="btn btn-danger" onclick="TestDataModule.resetEnvironment()">⚡ Full Reset</button>
                  <button class="btn btn-warning" onclick="TestDataModule.seedDefaultData()">🌱 Restore Defaults</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    this.updateStats();
    this.previewType('users');
  },

  generate(type) {
    const count=parseInt(document.getElementById(`gen-count-${type}`)?.value)||10;
    const generators={
      users: ()=>Utils.generateUsers(count),
      orders: ()=>Array.from({length:count},(_,i)=>Utils.generateOrder(i)),
      payments: ()=>Array.from({length:count},(_,i)=>({ id:Utils.randTxnId(), orderId:Utils.randOrderId(), amount:(Utils.rand(10,500)/10*10).toFixed(2), method:Utils.pick(['card','upi','netbanking']), status:Utils.pick(['success','success','success','failed','pending']), createdAt:Utils.now() })),
      products: ()=>Utils.products.slice(0,count).map(p=>({...p,stock:Utils.rand(0,200),sku:`SKU-${Utils.rand(1000,9999)}`})),
    };
    const data = generators[type]?.() || [];
    this._generated[type]=[...(this._generated[type]||[]),...data];
    const badge=document.getElementById(`gen-count-badge-${type}`);
    if(badge) badge.textContent=this._generated[type].length;
    this.updateStats();
    this.previewType(type);
    Toast.success('Generated',`${count} ${type} created`);
    ActivityLog.add('info',`Test data: ${count} ${type} generated`);
  },

  seedAll() {
    ['users','orders','payments','products'].forEach(t=>{ document.getElementById(`gen-count-${t}`).value=10; this.generate(t); });
    Toast.success('All Data Seeded','Default test data loaded');
  },

  resetAll() {
    this._generated={ users:[], orders:[], payments:[], products:[] };
    ['users','orders','payments','products'].forEach(t=>{ const b=document.getElementById(`gen-count-badge-${t}`); if(b) b.textContent='0'; });
    this.updateStats(); this.previewType('users');
    Toast.info('All Data Cleared','Generated data reset to empty');
    ActivityLog.add('warning','Test data: all generated data cleared');
  },

  updateStats() {
    ['users','orders','payments','products'].forEach(t=>{ const el=document.getElementById(`td-stat-${t}`); if(el) el.textContent=this._generated[t]?.length||0; });
  },

  previewType(type, btn) {
    if(btn) { document.querySelectorAll('#td-preview').forEach(()=>{}); document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); }
    const el=document.getElementById('td-preview');
    if(!el) return;
    const data=this._generated[type]||[];
    if(!data.length) { el.innerHTML='<div class="text-muted text-sm" style="padding:1rem">No data generated yet. Click Generate above.</div>'; return; }
    const headers=Object.keys(data[0]).slice(0,6);
    el.innerHTML=`
      <table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead>
      <tbody>${data.slice(0,20).map(row=>`<tr>${headers.map(h=>`<td class="text-xs">${Utils.sanitize(String(row[h]||'').slice(0,30))}</td>`).join('')}</tr>`).join('')}</tbody></table>
      ${data.length>20?`<div class="text-muted text-xs" style="padding:0.5rem">Showing 20 of ${data.length} records</div>`:''}
    `;
  },

  exportType(type, format) {
    const data=this._generated[type]||[];
    if(!data.length) { Toast.warning('No Data',`Generate ${type} first`); return; }
    if(format==='csv') {
      const headers=Object.keys(data[0]);
      Utils.downloadText(`test_${type}.csv`,Utils.generateCSV(headers,data),'text/csv');
    } else {
      Utils.downloadText(`test_${type}.json`,JSON.stringify(data,null,2),'application/json');
    }
    Toast.success('Exported',`test_${type}.${format} downloaded`);
    ActivityLog.add('success',`Test data: ${type} exported as ${format.toUpperCase()}`);
  },

  exportAll() {
    const all={users:this._generated.users,orders:this._generated.orders,payments:this._generated.payments,products:this._generated.products,exportedAt:Utils.now()};
    Utils.downloadText('test_data_all.json',JSON.stringify(all,null,2),'application/json');
    Toast.success('All Data Exported','test_data_all.json downloaded');
  },

  generateSingle() {
    const template=document.getElementById('td-template')?.value||'user';
    const generators={
      user: ()=>Utils.generateUser(),
      order: ()=>Utils.generateOrder(1),
      payment: ()=>({ id:Utils.randTxnId(), orderId:Utils.randOrderId(), amount:(Utils.rand(50,5000)/100).toFixed(2), method:Utils.pick(['card','upi']), status:'success', createdAt:Utils.now() }),
      card: ()=>({ number:'4111 1111 1111 1111', expiry:'12/28', cvv:'123', holder:Utils.generateUser().name, type:'Visa' }),
      address: ()=>({ street:`${Utils.rand(1,9999)} ${Utils.pick(['Main','Oak','Elm','Park'])} St`, city:Utils.pick(['New York','San Francisco','Chicago','Austin','Seattle']), state:Utils.pick(['NY','CA','IL','TX','WA']), zip:Utils.rand(10000,99999).toString(), country:'US' }),
    };
    const data=generators[template]?.()|| {};
    const el=document.getElementById('single-gen-result');
    if(el) el.innerHTML=Utils.highlightJSON(data);
  },

  resetEnvironment() {
    if(!confirm('Reset the entire TestSphere environment? All test data, logs, and sessions will be cleared.')) return;
    this.resetAll();
    if(MockAPI?.resetDB) MockAPI.resetDB();
    ActivityLog.clear();
    Toast.success('Environment Reset','All data cleared, seeding defaults…');
    setTimeout(()=>this.seedDefaultData(), 500);
  },

  seedDefaultData() {
    this.resetAll();
    ['users','orders','payments'].forEach(t=>{ document.getElementById(`gen-count-${t}`).value=15; this.generate(t); });
    Toast.success('Defaults Restored','15 records of each type seeded');
  },
};
