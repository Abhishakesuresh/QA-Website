/** Module 7 – E2E Flow */
const E2EFlowModule = {
  _step: 0,
  _cart: [],
  _order: null,
  _txnId: null,

  steps: ['Login','Products','Cart','Checkout','Payment','Invoice'],

  init(container) {
    this._step = 0; this._cart = []; this._order = null; this._txnId = null;
    container.innerHTML = `
      <div class="module-content">
        <div class="module-header">
          <div class="module-badge">🔄 Module 7</div>
          <h2>End-to-End Flow</h2>
          <p>Full user journey: Login → Browse → Cart → Checkout → Payment → Invoice. Validate data consistency across steps.</p>
        </div>
        <div class="card mb-lg">
          <div class="stepper" id="e2e-stepper" role="list" aria-label="E2E test steps">
            ${this.steps.map((s,i) => `
              <div class="step-item ${i===0?'active':''}" id="step-item-${i}" role="listitem" aria-label="Step ${i+1}: ${s}">
                <div class="step-circle">${i+1}</div>
                <div class="step-label">${s}</div>
              </div>
            `).join('')}
          </div>
        </div>
        <div id="e2e-content"></div>
        <div class="card mt-lg">
          <div class="card-header"><div class="card-title">📋 Validation Log</div></div>
          <div id="e2e-log" class="flex flex-col gap-xs"></div>
        </div>
      </div>
    `;
    this.renderStep();
  },

  log(type, msg) {
    const el = document.getElementById('e2e-log');
    if(!el) return;
    const div = document.createElement('div');
    div.className = `log-entry ${type}`;
    div.innerHTML = `<span>${type==='success'?'✅':type==='error'?'❌':'ℹ️'}</span><div><div style="font-size:0.82rem">${msg}</div><div class="log-entry-meta">${Utils.formatTime()}</div></div>`;
    el.appendChild(div);
    el.scrollTop = el.scrollHeight;
  },

  updateStepper() {
    this.steps.forEach((_,i) => {
      const el = document.getElementById(`step-item-${i}`);
      if(!el) return;
      el.className = `step-item ${i < this._step ? 'completed' : i === this._step ? 'active' : ''}`;
      el.querySelector('.step-circle').textContent = i < this._step ? '✓' : i+1;
    });
  },

  renderStep() {
    this.updateStepper();
    const container = document.getElementById('e2e-content');
    if(!container) return;
    const renders = [this.renderLogin, this.renderProducts, this.renderCart, this.renderCheckout, this.renderPayment, this.renderInvoice];
    if(renders[this._step]) renders[this._step].call(this, container);
  },

  renderLogin(c) {
    const user = Auth.getUser();
    c.innerHTML = `
      <div class="card e2e-step-content">
        <div class="card-header"><div class="card-title">🔑 Step 1: Authentication</div></div>
        ${user ? `
          <div class="alert alert-success mb-md">✅ Already authenticated as <strong>${user.name}</strong> (${user.role})</div>
          <div class="grid grid-2 gap-sm text-sm">
            <div class="flex flex-col gap-xs">
              <div class="flex justify-between"><span class="text-muted">Name</span><span>${user.name}</span></div>
              <div class="flex justify-between"><span class="text-muted">Email</span><span>${user.email}</span></div>
              <div class="flex justify-between"><span class="text-muted">Role</span><span class="badge badge-primary">${user.role}</span></div>
              <div class="flex justify-between"><span class="text-muted">Session ID</span><span class="font-mono text-xs">${Auth.getSessionId()?.slice(0,12)}…</span></div>
            </div>
          </div>
          <div class="card-footer">
            <button class="btn btn-primary" onclick="E2EFlowModule.nextStep()">Continue to Products →</button>
          </div>
        ` : `
          <div class="alert alert-warning mb-md">⚠ Not authenticated. Please log in to continue.</div>
          <div class="form-group"><label class="form-label" for="e2e-email">Email</label><input type="email" id="e2e-email" class="form-input" value="qa@testsphere.io" /></div>
          <div class="form-group"><label class="form-label" for="e2e-pw">Password</label><input type="password" id="e2e-pw" class="form-input" value="Test@1234" /></div>
          <button class="btn btn-primary" onclick="E2EFlowModule.doLogin()">Sign In & Continue</button>
        `}
      </div>
    `;
    if(user) this.log('success', `Step 1 OK: Authenticated as ${user.name} (${user.email})`);
  },

  async doLogin() {
    const email = document.getElementById('e2e-email')?.value;
    const pw = document.getElementById('e2e-pw')?.value;
    const res = await Auth.login(email, pw);
    if(res.ok) { this.log('success','Step 1 OK: Login succeeded'); this.nextStep(); }
    else { this.log('error','Step 1 FAIL: ' + res.data.message); Toast.error('Login Failed', res.data.message); }
  },

  renderProducts(c) {
    const prods = Utils.products;
    c.innerHTML = `
      <div class="card e2e-step-content">
        <div class="card-header"><div class="card-title">🛍️ Step 2: Browse Products</div>
          <span class="badge badge-info">${prods.length} items</span>
        </div>
        <div class="product-grid" id="product-grid">
          ${prods.map((p,i) => `
            <div class="product-card" id="prod-${i}" onclick="E2EFlowModule.addToCart(${i})" role="button" tabindex="0" aria-label="Add ${p.name} to cart" onkeydown="if(event.key==='Enter')this.click()">
              <div class="product-emoji">${p.emoji}</div>
              <div class="product-name">${p.name}</div>
              <div class="product-price">$${p.price}</div>
              <div class="product-category text-muted">${p.category}</div>
            </div>
          `).join('')}
        </div>
        <div class="card-footer">
          <span class="text-muted text-sm" id="cart-count-label">No items in cart</span>
          <button class="btn btn-primary" id="proceed-cart-btn" onclick="E2EFlowModule.nextStep()" disabled>Proceed to Cart →</button>
        </div>
      </div>
    `;
    this.log('info', 'Step 2: Product catalog loaded, select items');
  },

  addToCart(idx) {
    const p = Utils.products[idx];
    const existing = this._cart.find(c => c.name === p.name);
    if(existing) existing.qty++;
    else this._cart.push({ ...p, qty:1 });
    const el = document.getElementById(`prod-${idx}`);
    if(el) el.classList.add('in-cart');
    const label = document.getElementById('cart-count-label');
    const btn = document.getElementById('proceed-cart-btn');
    if(label) label.textContent = `${this._cart.reduce((s,c)=>s+c.qty,0)} item(s) in cart`;
    if(btn) btn.disabled = this._cart.length === 0;
    Toast.success('Added to Cart', p.name);
    this.log('info', `Added: ${p.name} (qty: ${existing?.qty||1})`);
  },

  renderCart(c) {
    const total = this._cart.reduce((s,i)=>s+i.price*i.qty,0).toFixed(2);
    c.innerHTML = `
      <div class="card e2e-step-content">
        <div class="card-header"><div class="card-title">🛒 Step 3: Review Cart</div></div>
        ${this._cart.length === 0 ? `<div class="alert alert-warning">Cart is empty. Go back to add items.</div>` : `
          <div id="cart-items">
            ${this._cart.map((item, i) => `
              <div class="cart-item" id="cart-item-${i}">
                <span style="font-size:1.5rem">${item.emoji}</span>
                <div class="flex-1">
                  <div class="font-bold text-sm">${item.name}</div>
                  <div class="text-muted text-xs">${item.category}</div>
                </div>
                <div class="cart-qty">
                  <button class="qty-btn" onclick="E2EFlowModule.changeQty(${i},-1)">−</button>
                  <span class="font-mono" id="qty-${i}">${item.qty}</span>
                  <button class="qty-btn" onclick="E2EFlowModule.changeQty(${i},1)">+</button>
                </div>
                <span class="text-success font-bold">$${(item.price*item.qty).toFixed(2)}</span>
              </div>
            `).join('')}
          </div>
          <div class="cart-total-row"><span>Grand Total</span><span class="text-success font-bold text-lg" id="cart-total">$${total}</span></div>
        `}
        <div class="card-footer">
          <button class="btn btn-ghost" onclick="E2EFlowModule._step=1;E2EFlowModule.renderStep()">← Back</button>
          <button class="btn btn-primary" onclick="E2EFlowModule.nextStep()" ${this._cart.length===0?'disabled':''}>Checkout →</button>
        </div>
      </div>
    `;
    if(this._cart.length>0) this.log('success', `Step 3 OK: Cart has ${this._cart.length} item(s), total $${total}`);
  },

  changeQty(idx, delta) {
    this._cart[idx].qty = Math.max(1, this._cart[idx].qty + delta);
    const qel = document.getElementById(`qty-${idx}`); if(qel) qel.textContent = this._cart[idx].qty;
    const total = this._cart.reduce((s,i)=>s+i.price*i.qty,0).toFixed(2);
    const tel = document.getElementById('cart-total'); if(tel) tel.textContent = `$${total}`;
  },

  renderCheckout(c) {
    c.innerHTML = `
      <div class="card e2e-step-content">
        <div class="card-header"><div class="card-title">📋 Step 4: Checkout Details</div></div>
        <div class="grid grid-2 gap-lg">
          <div>
            <h4 class="mb-md">Shipping Information</h4>
            <div class="form-group"><label class="form-label">Full Name <span class="required">*</span></label><input type="text" id="co-name" class="form-input" value="${Auth.getUser()?.name||''}" /></div>
            <div class="form-group"><label class="form-label">Email <span class="required">*</span></label><input type="email" id="co-email" class="form-input" value="${Auth.getUser()?.email||''}" /></div>
            <div class="form-group"><label class="form-label">Address <span class="required">*</span></label><input type="text" id="co-addr" class="form-input" placeholder="123 Main Street" /></div>
            <div class="grid grid-2 gap-sm">
              <div class="form-group"><label class="form-label">City</label><input type="text" id="co-city" class="form-input" placeholder="New York" /></div>
              <div class="form-group"><label class="form-label">Zip</label><input type="text" id="co-zip" class="form-input" placeholder="10001" /></div>
            </div>
          </div>
          <div>
            <h4 class="mb-md">Order Summary</h4>
            ${this._cart.map(i=>`<div class="flex justify-between text-sm mb-xs"><span>${i.emoji} ${i.name} ×${i.qty}</span><span class="text-success">$${(i.price*i.qty).toFixed(2)}</span></div>`).join('')}
            <hr class="divider" />
            <div class="flex justify-between font-bold"><span>Total</span><span class="text-success">$${this._cart.reduce((s,i)=>s+i.price*i.qty,0).toFixed(2)}</span></div>
          </div>
        </div>
        <div class="card-footer">
          <button class="btn btn-ghost" onclick="E2EFlowModule._step=2;E2EFlowModule.renderStep()">← Back</button>
          <button class="btn btn-primary" onclick="E2EFlowModule.confirmCheckout()">Confirm Order →</button>
        </div>
      </div>
    `;
    this.log('info', 'Step 4: Enter checkout details');
  },

  async confirmCheckout() {
    const name = document.getElementById('co-name')?.value?.trim();
    const email = document.getElementById('co-email')?.value?.trim();
    const addr = document.getElementById('co-addr')?.value?.trim();
    if(!name||!email||!addr) { Toast.warning('Incomplete', 'Fill all required fields'); return; }
    const res = await fetch('/api/orders', { method:'POST', headers:{...Auth.authHeader(),'Content-Type':'application/json'}, body: JSON.stringify({ items: this._cart }) });
    const data = await res.json();
    if(data.success) {
      this._order = data.data.order;
      this.log('success', `Step 4 OK: Order created — ${this._order.id}, total $${this._order.total}`);
      this.nextStep();
    } else {
      this.log('error', 'Step 4 FAIL: ' + data.message);
      Toast.error('Order Failed', data.message);
    }
  },

  renderPayment(c) {
    const total = this._order?.total || this._cart.reduce((s,i)=>s+i.price*i.qty,0).toFixed(2);
    c.innerHTML = `
      <div class="card e2e-step-content">
        <div class="card-header"><div class="card-title">💳 Step 5: Payment</div></div>
        <div class="grid grid-2 gap-lg">
          <div>
            <div class="payment-tabs">
              <button class="payment-tab active" onclick="E2EFlowModule.payTab('card',this)">💳 Card</button>
              <button class="payment-tab" onclick="E2EFlowModule.payTab('upi',this)">📱 UPI</button>
            </div>
            <div id="pay-card-form">
              <div class="form-group"><label class="form-label">Card Number</label><input type="text" id="e2e-card" class="form-input" value="4111111111111111" maxlength="19" placeholder="1234 5678 9012 3456" oninput="this.value=this.value.replace(/\D/g,'').replace(/(.{4})/g,'$1 ').trim()" /></div>
              <div class="grid grid-2 gap-sm">
                <div class="form-group"><label class="form-label">Expiry</label><input type="text" id="e2e-expiry" class="form-input" value="12/28" placeholder="MM/YY" /></div>
                <div class="form-group"><label class="form-label">CVV</label><input type="text" id="e2e-cvv" class="form-input" value="123" maxlength="4" placeholder="123" /></div>
              </div>
              <div class="form-group"><label class="form-label">Cardholder Name</label><input type="text" id="e2e-holder" class="form-input" value="${Auth.getUser()?.name||''}" /></div>
            </div>
            <div id="pay-upi-form" style="display:none">
              <div class="upi-icon">📱</div>
              <div class="form-group"><label class="form-label">UPI ID</label><input type="text" id="e2e-upi" class="form-input upi-id-input" placeholder="yourname@upi" /></div>
            </div>
            <div class="form-group mt-md">
              <label class="form-label">OTP Verification</label>
              <div class="otp-input-group" id="otp-group"></div>
              <button class="btn btn-ghost btn-sm" onclick="E2EFlowModule.sendOTP()">Send OTP</button>
              <span id="otp-status" class="text-muted text-xs ml-sm"></span>
            </div>
          </div>
          <div>
            <div class="card" style="background:var(--bg-tertiary)">
              <div class="text-sm text-muted mb-sm">Amount Due</div>
              <div class="text-3xl font-bold text-success">$${total}</div>
              <div class="text-xs text-muted mt-xs">Order: ${this._order?.id||'—'}</div>
            </div>
            <div class="mt-md">
              <div class="text-sm text-muted mb-sm">Simulate Status</div>
              <div class="flex gap-sm flex-wrap">
                ${['success','failure','pending','timeout'].map(s=>`<button class="btn btn-ghost btn-sm" onclick="document.getElementById('pay-simulate').value='${s}'">${s}</button>`).join('')}
              </div>
              <input type="hidden" id="pay-simulate" value="success" />
            </div>
          </div>
        </div>
        <div id="pay-processing" class="payment-processing"><div class="processing-ring"></div><div class="font-bold">Processing Payment…</div><div class="text-muted text-sm">Please do not close this window</div></div>
        <div class="card-footer">
          <button class="btn btn-ghost" onclick="E2EFlowModule._step=3;E2EFlowModule.renderStep()">← Back</button>
          <button class="btn btn-primary" id="pay-now-btn" onclick="E2EFlowModule.doPayment()">Pay Now $${total}</button>
        </div>
      </div>
    `;
    this.initOTPInputs();
    this.log('info', `Step 5: Payment for $${total}`);
  },

  payTab(tab, btn) {
    document.getElementById('pay-card-form').style.display = tab==='card'?'':'none';
    document.getElementById('pay-upi-form').style.display = tab==='upi'?'':'none';
    document.querySelectorAll('.payment-tab').forEach(b=>b.classList.remove('active'));
    if(btn) btn.classList.add('active');
  },

  initOTPInputs() {
    const group = document.getElementById('otp-group');
    if(!group) return;
    for(let i=0;i<6;i++) {
      const inp = document.createElement('input');
      inp.type='text'; inp.maxLength=1; inp.className='otp-digit'; inp.setAttribute('aria-label',`OTP digit ${i+1}`);
      inp.addEventListener('input', e => {
        if(e.target.value) { inp.classList.add('filled'); inp.nextElementSibling?.focus(); }
      });
      inp.addEventListener('keydown', e => { if(e.key==='Backspace'&&!inp.value) inp.previousElementSibling?.focus(); });
      group.appendChild(inp);
    }
  },

  async sendOTP() {
    const res = await fetch('/api/otp/send', { method:'POST', headers:{...Auth.authHeader(),'Content-Type':'application/json'}, body: JSON.stringify({ target: Auth.getUser()?.email }) });
    const data = await res.json();
    const status = document.getElementById('otp-status');
    if(data.success) {
      const db = MockAPI.getDB ? MockAPI.getDB() : null;
      const otp = db?.sessions ? '123456' : '123456';
      if(status) status.textContent = 'OTP sent! (For testing, use: 123456)';
      Toast.success('OTP Sent!', 'Use code: 123456 (demo)');
    } else Toast.error('OTP Failed', data.message);
  },

  async doPayment() {
    const btn = document.getElementById('pay-now-btn');
    const proc = document.getElementById('pay-processing');
    if(btn._loading) { Toast.warning('Already Processing','Do not double-click!'); return; }
    btn._loading = true; btn.disabled = true;
    if(proc) proc.classList.add('visible');

    const cardNum = document.getElementById('e2e-card')?.value.replace(/\s/g,'');
    const method = document.getElementById('pay-upi-form')?.style.display==='block'?'upi':'card';
    const simulate = document.getElementById('pay-simulate')?.value || 'success';
    const total = this._order?.total || '0';

    const res = await fetch('/api/payment', { method:'POST', headers:{...Auth.authHeader(),'Content-Type':'application/json'}, body: JSON.stringify({ orderId:this._order?.id, method, amount:parseFloat(total), cardNumber:cardNum, simulateStatus:simulate }) });
    const data = await res.json();

    if(proc) proc.classList.remove('visible');
    btn._loading = false; btn.disabled = false;

    if(data.success) {
      this._txnId = data.data.transactionId;
      this.log('success', `Step 5 OK: Payment ${data.data.status} — TXN: ${this._txnId}`);
      Toast.success('Payment Successful!', `TXN: ${this._txnId}`);
      this.nextStep();
    } else {
      this.log('error', `Step 5 FAIL: ${data.message}`);
      Toast.error('Payment Failed', data.message);
    }
  },

  renderInvoice(c) {
    const order = { id: this._order?.id||Utils.randOrderId(), items: this._cart };
    const html = Utils.generateInvoiceHTML(order, Auth.getUser());
    c.innerHTML = `
      <div class="card e2e-step-content">
        <div class="card-header"><div class="card-title">🧾 Step 6: Invoice & Download</div></div>
        <div class="alert alert-success mb-md">🎉 <strong>E2E Flow Complete!</strong> All 6 steps passed successfully.</div>
        <div class="grid grid-2 gap-lg mb-md">
          <div class="flex flex-col gap-sm">
            <div class="flex justify-between"><span class="text-muted">Order ID</span><span class="font-mono">${this._order?.id||'—'}</span></div>
            <div class="flex justify-between"><span class="text-muted">Transaction ID</span><span class="font-mono text-xs">${this._txnId||'—'}</span></div>
            <div class="flex justify-between"><span class="text-muted">Total</span><span class="text-success font-bold">$${this._order?.total||'0'}</span></div>
            <div class="flex justify-between"><span class="text-muted">Status</span><span class="badge badge-success">PAID</span></div>
          </div>
          <div class="flex gap-sm flex-col">
            <button class="btn btn-primary" onclick="E2EFlowModule.downloadInvoice('${this._order?.id}')">⬇ Download Invoice (HTML)</button>
            <button class="btn btn-secondary" onclick="E2EFlowModule.downloadCSV('${this._order?.id}')">⬇ Download Receipt (CSV)</button>
            <button class="btn btn-ghost" onclick="E2EFlowModule.restart()">↻ Restart E2E Flow</button>
          </div>
        </div>
        <div class="text-sm font-bold mb-sm">Validation Summary:</div>
        <div id="e2e-summary"></div>
      </div>
    `;
    this.log('success', 'Step 6 OK: Invoice generated, E2E flow complete!');
    ActivityLog.add('success', 'E2E Flow completed: Login→Products→Cart→Checkout→Payment→Invoice');
    document.getElementById('e2e-summary').innerHTML = ['Authentication','Product selection','Cart management','Checkout form','Payment processing','Invoice generation'].map(s=>`<div class="test-result-row"><span class="status-dot success"></span><span class="test-result-name">${s}</span><span class="badge badge-success">PASS</span></div>`).join('');
  },

  downloadInvoice(orderId) {
    const order = { id: orderId||Utils.randOrderId(), items: this._cart };
    Utils.downloadText(`invoice_${orderId||'order'}.html`, Utils.generateInvoiceHTML(order, Auth.getUser()), 'text/html');
    Toast.success('Invoice Downloaded');
  },

  downloadCSV(orderId) {
    const rows = this._cart.map(i=>({ name:i.name, qty:i.qty, price:i.price, total:(i.qty*i.price).toFixed(2) }));
    Utils.downloadText(`receipt_${orderId||'order'}.csv`, Utils.generateCSV(['name','qty','price','total'],rows), 'text/csv');
    Toast.success('Receipt Downloaded');
  },

  nextStep() {
    if(this._step < this.steps.length - 1) { this._step++; this.renderStep(); }
  },

  restart() { this._step=0; this._cart=[]; this._order=null; this._txnId=null; this.renderStep(); Toast.info('Restarted','E2E flow reset'); document.getElementById('e2e-log').innerHTML=''; },
};
