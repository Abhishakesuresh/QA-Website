/** Module 8 – Payment */
const PaymentModule = {
  _processing: false,
  _lastTxn: null,

  init(container) {
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">💳 Module 8</div>
          <h2>Payment Module</h2>
          <p>Test card payments, UPI, OTP verification, edge cases, and the Payment Status Simulator.</p>
        </div>

        <div class="grid grid-2 gap-lg">
          <!-- Left: Payment Form -->
          <div class="flex flex-col gap-md">
            <!-- Card Preview -->
            <div class="payment-card-wrapper">
              <div class="payment-card-3d" id="pay-card-preview">
                <div class="card-chip" aria-hidden="true"></div>
                <div class="card-number-display" id="card-num-display">•••• •••• •••• ••••</div>
                <div class="card-bottom">
                  <div>
                    <div class="card-holder-label">Card Holder</div>
                    <div class="card-holder-name" id="card-name-display">YOUR NAME</div>
                    <div class="card-expiry" id="card-expiry-display">MM/YY</div>
                  </div>
                  <div class="card-network" aria-hidden="true" id="card-network">💳</div>
                </div>
              </div>
            </div>

            <!-- Payment Method Tabs -->
            <div class="card">
              <div class="payment-tabs">
                <button class="payment-tab active" id="ptab-card" onclick="PaymentModule.switchPayTab('card')">💳 Card</button>
                <button class="payment-tab" id="ptab-upi" onclick="PaymentModule.switchPayTab('upi')">📱 UPI</button>
                <button class="payment-tab" id="ptab-netbanking" onclick="PaymentModule.switchPayTab('netbanking')">🏦 Net Banking</button>
              </div>

              <!-- Card Form -->
              <div id="card-form">
                <div class="form-group">
                  <label class="form-label" for="card-number">Card Number</label>
                  <input type="text" id="card-number" class="form-input font-mono" maxlength="19" placeholder="1234 5678 9012 3456"
                    oninput="PaymentModule.formatCard(this)" aria-describedby="card-num-hint" />
                  <div class="form-hint" id="card-num-hint">Test cards: 4111 1111 1111 1111 (Visa) | 5500 0000 0000 0004 (Mastercard)</div>
                  <div class="form-error" id="card-num-err"></div>
                </div>
                <div class="grid grid-2 gap-sm">
                  <div class="form-group">
                    <label class="form-label" for="card-expiry">Expiry Date</label>
                    <input type="text" id="card-expiry" class="form-input" maxlength="5" placeholder="MM/YY"
                      oninput="PaymentModule.formatExpiry(this);document.getElementById('card-expiry-display').textContent=this.value||'MM/YY'" />
                    <div class="form-error" id="card-expiry-err"></div>
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="card-cvv">CVV</label>
                    <div class="input-wrapper">
                      <input type="password" id="card-cvv" class="form-input" maxlength="4" placeholder="•••" />
                      <button type="button" class="input-eye-toggle" onclick="let i=document.getElementById('card-cvv');i.type=i.type==='password'?'text':'password'" aria-label="Toggle CVV visibility">👁️</button>
                    </div>
                    <div class="form-error" id="card-cvv-err"></div>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="card-name">Card Holder Name</label>
                  <input type="text" id="card-name" class="form-input" placeholder="JOHN DOE"
                    oninput="document.getElementById('card-name-display').textContent=this.value.toUpperCase()||'YOUR NAME'" />
                </div>
              </div>

              <!-- UPI Form -->
              <div id="upi-form" style="display:none">
                <div class="upi-icon" aria-hidden="true">📱</div>
                <div class="form-group">
                  <label class="form-label" for="upi-id">UPI ID</label>
                  <input type="text" id="upi-id" class="form-input upi-id-input" placeholder="yourname@upi" />
                  <div class="form-hint">e.g., qa@okaxis, test@paytm, user@ybl</div>
                </div>
                <div class="flex gap-sm flex-wrap">
                  ${['qa@okaxis','test@paytm','user@ybl','demo@upi'].map(u=>`<button class="chip" onclick="document.getElementById('upi-id').value='${u}'">${u}</button>`).join('')}
                </div>
              </div>

              <!-- Net Banking -->
              <div id="netbanking-form" style="display:none">
                <div class="form-group">
                  <label class="form-label" for="bank-select">Select Bank</label>
                  <select id="bank-select" class="form-select">
                    <option>State Bank of India</option><option>HDFC Bank</option><option>ICICI Bank</option>
                    <option>Axis Bank</option><option>Kotak Mahindra</option>
                  </select>
                </div>
                <div class="form-group"><label class="form-label" for="nb-user">Net Banking User ID</label><input type="text" id="nb-user" class="form-input" placeholder="Enter User ID" /></div>
                <div class="form-group"><label class="form-label" for="nb-pw">Net Banking Password</label><input type="password" id="nb-pw" class="form-input" placeholder="Password" /></div>
              </div>

              <!-- OTP Section -->
              <div class="form-group mt-md">
                <label class="form-label">OTP Verification <span class="badge badge-warning">Required</span></label>
                <div class="otp-input-group" id="pay-otp-group"></div>
                <div class="flex items-center gap-sm mt-sm">
                  <button class="btn btn-ghost btn-sm" id="send-otp-btn" onclick="PaymentModule.sendOTP()">Send OTP</button>
                  <span class="text-muted text-xs" id="otp-resend-timer"></span>
                </div>
                <div id="otp-status-msg" class="form-hint mt-xs"></div>
              </div>

              <!-- Amount -->
              <div class="form-group">
                <label class="form-label" for="pay-amount">Amount (USD)</label>
                <input type="number" id="pay-amount" class="form-input" value="99.99" min="0.01" step="0.01" />
              </div>
            </div>
          </div>

          <!-- Right: Controls & Status -->
          <div class="flex flex-col gap-md">
            <!-- Status Simulator -->
            <div class="card">
              <div class="card-header"><div class="card-title">🎮 Payment Status Simulator</div></div>
              <div class="grid grid-2 gap-sm mb-md">
                ${[
                  {status:'success', label:'✅ Success', color:'green'},
                  {status:'failure', label:'❌ Failure', color:'red'},
                  {status:'pending', label:'⏳ Pending', color:'yellow'},
                  {status:'timeout', label:'⏱ Timeout', color:'muted'},
                ].map(s=>`
                  <div class="stat-card" style="cursor:pointer;${s.status==='success'?'border-color:var(--accent-green);':''}" id="sim-${s.status}" onclick="PaymentModule.setSimulate('${s.status}')">
                    <div class="stat-card-value text-${s.color}" style="font-size:1.5rem">${s.label}</div>
                  </div>
                `).join('')}
              </div>
              <div class="flex items-center gap-sm">
                <span class="text-sm text-muted">Selected:</span>
                <span class="badge badge-warning" id="sim-selected">success</span>
              </div>
            </div>

            <!-- Edge Cases -->
            <div class="card">
              <div class="card-header"><div class="card-title">🐛 Edge Case Tests</div></div>
              <div class="flex flex-col gap-sm">
                ${[
                  { label:'Double-click Pay Now', handler:'PaymentModule.testDoubleClick()', desc:'No debounce — duplicate submission' },
                  { label:'Network Failure Mid-payment', handler:'PaymentModule.testNetworkFail()', desc:'Simulates connection drop' },
                  { label:'Payment Success / UI Failure', handler:'PaymentModule.testSuccessUIFail()', desc:'Backend OK but UI shows error' },
                  { label:'Payment Fail / Backend OK', handler:'PaymentModule.testFailBackendOK()', desc:'Backend records success but returns fail' },
                  { label:'Duplicate Payment Prevention', handler:'PaymentModule.testDuplicate()', desc:'Same TXN ID submitted twice' },
                  { label:'Zero Amount Payment', handler:'PaymentModule.testZeroAmount()', desc:'Invalid £0.00 order' },
                ].map(ec=>`
                  <div class="test-result-row">
                    <div class="flex-1">
                      <div class="test-result-name">${ec.label}</div>
                      <div class="text-xs text-muted">${ec.desc}</div>
                    </div>
                    <button class="btn btn-ghost btn-sm" onclick="${ec.handler}">Run ▶</button>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- Processing + Result -->
            <div id="pay-result-card" style="display:none" class="card">
              <div class="payment-processing" id="pay-processing-anim">
                <div class="processing-ring"></div>
                <div class="font-bold mt-sm">Processing Payment…</div>
                <div class="text-sm text-muted">Please wait</div>
              </div>
              <div id="pay-result-content"></div>
            </div>
          </div>
        </div>

        <!-- Pay Button -->
        <div class="card mt-lg" style="text-align:center;padding:2rem">
          <div class="text-muted text-sm mb-md">Click Pay Now to process the payment with above settings</div>
          <button class="btn btn-primary btn-lg" id="pay-now-main" onclick="PaymentModule.processPayment()" style="min-width:220px">
            <span id="pay-now-txt">💳 Pay Now</span>
            <span id="pay-now-spin" class="spinner" style="display:none"></span>
          </button>
          <div class="text-xs text-muted mt-sm">🔒 Simulated SSL secure payment — no real charges</div>
        </div>

        <!-- Transaction History -->
        <div class="card mt-lg">
          <div class="card-header"><div class="card-title">📋 Transaction Log</div>
            <button class="btn btn-ghost btn-sm" onclick="PaymentModule.clearLog()">Clear</button>
          </div>
          <div class="table-wrapper">
            <table><thead><tr><th>TXN ID</th><th>Amount</th><th>Method</th><th>Status</th><th>Time</th></tr></thead>
            <tbody id="pay-txn-log"></tbody></table>
          </div>
        </div>
      </div>
    `;

    this._simulate = 'success';
    this._clickCount = 0;
    this._lastTxnId = null;
    this.initOTP();
    this.setSimulate('success');
  },

  switchPayTab(tab) {
    ['card','upi','netbanking'].forEach(t => { document.getElementById(`${t}-form`).style.display = t===tab?'':'none'; document.getElementById(`ptab-${t}`)?.classList.toggle('active', t===tab); });
    this._payMethod = tab;
  },

  formatCard(input) {
    let v = input.value.replace(/\D/g,'').slice(0,16);
    input.value = v.replace(/(.{4})/g,'$1 ').trim();
    const disp = document.getElementById('card-num-display');
    if(disp) disp.textContent = (v+'•'.repeat(Math.max(0,16-v.length))).replace(/(.{4})/g,'$1 ').trim();
    const net = document.getElementById('card-network');
    if(net) net.textContent = v.startsWith('4')?'💳 Visa':v.startsWith('5')?'💳 MC':v.startsWith('37')?'💳 Amex':'💳';
    const err = document.getElementById('card-num-err');
    if(v.length===16) { const ok = Utils.luhn(v); if(err) err.textContent = ok?'':'⚠ Invalid card number (Luhn check failed)'; input.classList.toggle('is-error',!ok); input.classList.toggle('is-success',ok); }
    else { if(err) err.textContent=''; input.classList.remove('is-error','is-success'); }
  },

  formatExpiry(input) {
    let v = input.value.replace(/\D/g,'').slice(0,4);
    if(v.length>=2) v = v.slice(0,2)+'/'+v.slice(2);
    input.value = v;
  },

  initOTP() {
    const group = document.getElementById('pay-otp-group');
    if(!group) return;
    group.innerHTML='';
    for(let i=0;i<6;i++) {
      const inp = document.createElement('input');
      inp.type='text'; inp.maxLength=1; inp.className='otp-digit'; inp.setAttribute('aria-label',`OTP digit ${i+1}`);
      inp.addEventListener('input',()=>{ if(inp.value){ inp.classList.add('filled'); inp.nextElementSibling?.focus(); } else inp.classList.remove('filled'); });
      inp.addEventListener('keydown',e=>{ if(e.key==='Backspace'&&!inp.value) inp.previousElementSibling?.focus(); });
      group.appendChild(inp);
    }
  },

  async sendOTP() {
    const btn = document.getElementById('send-otp-btn');
    btn.disabled=true;
    const res = await fetch('/api/otp/send',{method:'POST',headers:{...Auth.authHeader(),'Content-Type':'application/json'},body:JSON.stringify({target:Auth.getUser()?.email})});
    const data = await res.json();
    if(data.success) {
      Toast.success('OTP Sent!','Code: 123456 (demo)');
      document.getElementById('otp-status-msg').textContent='OTP sent! Enter 123456 to test verify flow.';
      let s=30;
      const iv=setInterval(()=>{ document.getElementById('otp-resend-timer').textContent=`Resend in ${--s}s`; if(s<=0){clearInterval(iv);btn.disabled=false;document.getElementById('otp-resend-timer').textContent='';} },1000);
    } else { Toast.error('Failed',data.message); btn.disabled=false; }
  },

  getOTPValue() {
    return [...document.querySelectorAll('#pay-otp-group .otp-digit')].map(i=>i.value).join('');
  },

  setSimulate(status) {
    this._simulate = status;
    document.querySelectorAll('[id^="sim-"]').forEach(el => el.style.borderColor='');
    const colors = {success:'var(--accent-green)',failure:'var(--accent-red)',pending:'var(--accent-yellow)',timeout:'var(--text-muted)'};
    const el = document.getElementById(`sim-${status}`);
    if(el) el.style.borderColor = colors[status]||'';
    const badge = document.getElementById('sim-selected');
    if(badge) { badge.textContent=status; badge.className=`badge badge-${status==='success'?'success':status==='failure'?'danger':status==='pending'?'warning':'muted'}`; }
  },

  async processPayment(simulateOverride) {
    if(this._processing) { Toast.warning('Already Processing','Please wait for current payment to complete'); return; }
    this._processing = true;
    const btn = document.getElementById('pay-now-main');
    const txt = document.getElementById('pay-now-txt');
    const spin = document.getElementById('pay-now-spin');
    btn.disabled=true; txt.style.display='none'; spin.style.display='';

    const resultCard = document.getElementById('pay-result-card');
    const procAnim = document.getElementById('pay-processing-anim');
    const resultContent = document.getElementById('pay-result-content');
    if(resultCard) resultCard.style.display='';
    if(procAnim) procAnim.style.display='block';
    if(resultContent) resultContent.innerHTML='';

    const method = this._payMethod || 'card';
    const amount = parseFloat(document.getElementById('pay-amount')?.value)||99.99;
    const cardNumber = document.getElementById('card-number')?.value.replace(/\s/g,'')||'4111111111111111';
    const simulate = simulateOverride || this._simulate;

    try {
      const res = await fetch('/api/payment',{method:'POST',headers:{...Auth.authHeader(),'Content-Type':'application/json'},body:JSON.stringify({amount,method,cardNumber,simulateStatus:simulate,orderId:Utils.randOrderId()})});
      const data = await res.json();
      if(procAnim) procAnim.style.display='none';
      this.showPayResult(data, simulate, amount, method);
      this.addTxnLog(data.data?.transactionId||Utils.randTxnId(), amount, method, simulate);
      this._lastTxnId = data.data?.transactionId;
      ActivityLog.add(simulate==='success'?'payment':'error', `Payment ${simulate}: $${amount} via ${method}`);
    } catch(err) {
      if(procAnim) procAnim.style.display='none';
      if(resultContent) resultContent.innerHTML=`<div class="alert alert-danger">❌ Network Error: ${err.message}</div>`;
      Toast.error('Payment Error', err.message);
    } finally {
      this._processing=false; btn.disabled=false; txt.style.display=''; spin.style.display='none';
    }
  },

  showPayResult(data, simulate, amount, method) {
    const el = document.getElementById('pay-result-content');
    if(!el) return;
    const statusMap = {success:'success',failure:'failure',pending:'pending',timeout:'timeout'};
    const s = statusMap[simulate]||'pending';
    const icons = {success:'✅',failure:'❌',pending:'⏳',timeout:'⏱'};
    const txnId = data.data?.transactionId || Utils.randTxnId();
    el.innerHTML = `
      <div class="payment-status-badge ${s} mb-md">
        <span style="font-size:2rem">${icons[s]}</span>
        <div>${s.toUpperCase()}</div>
        <div style="font-size:0.875rem;opacity:0.8">${data.message || data.data?.message || ''}</div>
      </div>
      ${s==='success'?`
        <div class="transaction-id mb-sm"><span>TXN ID:</span><span>${txnId}</span><button class="btn btn-ghost btn-sm" onclick="Utils.copyToClipboard('${txnId}').then(()=>Toast.success('Copied!'))">📋</button></div>
        <div class="flex gap-sm flex-wrap">
          <span class="badge badge-success">Amount: $${amount}</span>
          <span class="badge badge-info">Method: ${method}</span>
          <span class="badge badge-primary">${Utils.now().slice(0,19).replace('T',' ')}</span>
        </div>
      `:s==='failure'?`<div class="alert alert-danger">Payment declined. Try a different payment method or check card details.</div><button class="btn btn-warning mt-md" onclick="PaymentModule.processPayment('success')">↻ Retry with Success</button>`
      :s==='pending'?`<div class="alert alert-warning">Payment is pending confirmation. Check back in a few minutes.</div>`
      :`<div class="alert alert-danger">Request timed out after waiting too long. Check your connection.</div>`}
    `;
    Toast[s==='success'?'success':s==='failure'?'error':'warning'](`Payment ${s.toUpperCase()}`, `$${amount} via ${method}`);
  },

  addTxnLog(txnId, amount, method, status) {
    const tbody = document.getElementById('pay-txn-log');
    if(!tbody) return;
    const cls = {success:'success',failure:'danger',pending:'warning',timeout:'muted'};
    const row = document.createElement('tr');
    row.innerHTML=`<td class="font-mono text-xs">${txnId.slice(0,16)}…</td><td class="text-success font-bold">$${amount}</td><td>${method}</td><td><span class="badge badge-${cls[status]||'muted'}">${status}</span></td><td class="text-xs text-muted">${Utils.formatTime()}</td>`;
    tbody.prepend(row);
  },

  clearLog() { const b=document.getElementById('pay-txn-log'); if(b) b.innerHTML=''; },

  // Edge Cases
  async testDoubleClick() {
    Toast.info('Double Click Test','Clicking Pay Now twice rapidly...');
    this.processPayment(); await Utils.sleep(100); this.processPayment();
  },

  testNetworkFail() {
    Toast.error('Network Failure','Simulating connection drop during payment');
    const el=document.getElementById('pay-result-card'); if(el) el.style.display='';
    const proc=document.getElementById('pay-processing-anim'); if(proc) proc.style.display='block';
    setTimeout(()=>{ if(proc) proc.style.display='none'; const r=document.getElementById('pay-result-content'); if(r) r.innerHTML='<div class="alert alert-danger">🔌 <strong>Network Error</strong><br>Connection dropped mid-payment. Payment status unknown. Check with bank before retrying.</div>'; },3000);
    ActivityLog.add('error','Edge Case: Network failure during payment simulated');
  },

  testSuccessUIFail() {
    Toast.warning('UI Mismatch Scenario','Backend: SUCCESS — UI: shows FAILURE');
    const el=document.getElementById('pay-result-card'); if(el) el.style.display='';
    const proc=document.getElementById('pay-processing-anim'); if(proc) proc.style.display='block';
    setTimeout(()=>{ if(proc) proc.style.display='none'; const r=document.getElementById('pay-result-content'); if(r) r.innerHTML=`<div class="payment-status-badge failure"><span style="font-size:2rem">❌</span><div>PAYMENT FAILED</div><div style="font-size:0.8rem;opacity:0.7">Bug: Backend logged SUCCESS but UI shows FAILURE</div></div><div class="alert alert-warning mt-sm">🐛 Bug #PM-001: UI/Backend state mismatch — actual TXN: ${Utils.randTxnId()}</div>`; },2000);
    ActivityLog.add('error','Edge Case: Payment success/UI failure mismatch');
  },

  testFailBackendOK() {
    const txnId=Utils.randTxnId();
    Toast.error('Backend Mismatch','Backend: FAIL response — but TXN recorded');
    const el=document.getElementById('pay-result-card'); if(el) el.style.display='';
    const r=document.getElementById('pay-result-content'); if(r) r.innerHTML=`<div class="payment-status-badge failure"><span style="font-size:2rem">❌</span><div>PAYMENT FAILED</div></div><div class="alert alert-warning mt-sm">🐛 Backend returned 402 but TXN <strong>${txnId}</strong> is recorded in the database. Investigate before retrying!</div>`;
    ActivityLog.add('error',`Edge Case: Fail response but backend TXN ${txnId} recorded`);
  },

  async testDuplicate() {
    if(!this._lastTxnId) { await this.processPayment('success'); await Utils.sleep(1000); }
    Toast.warning('Duplicate Prevention Test',`Re-submitting TXN: ${this._lastTxnId}`);
    const r=document.getElementById('pay-result-content'); if(r) r.innerHTML=`<div class="alert alert-warning">⚠ Duplicate payment detected! TXN <strong>${this._lastTxnId}</strong> already processed. Request rejected to prevent double charge.</div>`;
    ActivityLog.add('warning',`Edge Case: Duplicate payment prevention — TXN: ${this._lastTxnId}`);
  },

  testZeroAmount() {
    document.getElementById('pay-amount').value='0';
    Toast.warning('Zero Amount','Attempting $0.00 payment — backend should reject');
    this.processPayment();
  },
};
