/**
 * TestSphere – Mock API Layer
 * js/api-mock.js
 *
 * Intercepts fetch() calls to /api/* and returns configurable mock responses.
 */

const MockAPI = (() => {

  /* ── Global Config (controlled by Environment module) ── */
  const config = {
    delay: { min: 100, max: 400 },   // ms
    errorRate: 0,                     // 0-1
    slowMode: false,                  // 3000ms forced delay
    environment: 'dev',               // dev | test | prod
    rateLimit: 60,                    // requests per minute
    // Feature flags (also accessible directly for env module)
    enableBugs: true,
    enableDelays: true,
    enableLogs: true,
    enableXSS: false,
    enableSQLi: true,
    enableRateLimit: true,
    maintenanceMode: false,
    // Legacy nested flags (kept for backward compat)
    flags: {
      enableBugs: true,
      enableDelays: true,
      enableXSSProtection: true,
      enableSQLiDetection: true,
      enableRateLimit: true,
    },
  };

  /* ── DB Simulation (in-memory) ── */
  const DB = {
    users: Utils.generateUsers(12),
    products: Utils.products.map((p, i) => ({ ...p, id: i + 1, stock: Utils.rand(0, 50), rating: (Utils.rand(35, 50) / 10).toFixed(1) })),
    orders: [],
    payments: [],
    logs: [],
    sessions: new Map(),
    auditLog: [],
    tokens: new Map(),
    failedAttempts: new Map(),

    addLog(level, message, module, meta = {}) {
      const entry = { ...Utils.generateLog(level, message, module), ...meta };
      this.logs.unshift(entry);
      if (this.logs.length > 500) this.logs.pop();
      return entry;
    },

    addAuditLog(action, entity, entityId, userId, details = {}) {
      const entry = {
        id: Utils.uuid(),
        action, entity, entityId,
        userId: userId || 'anonymous',
        details,
        timestamp: Utils.now(),
        ip: Utils.randIP(),
      };
      this.auditLog.unshift(entry);
      if (this.auditLog.length > 200) this.auditLog.pop();
      window.dispatchEvent(new CustomEvent('ts:audit', { detail: entry }));
      return entry;
    },
  };

  // Pre-populate some orders and payments
  DB.users.forEach(u => {
    const order = Utils.generateOrder(u.id);
    order.total = order.items.reduce((s, i) => s + i.qty * i.price, 0).toFixed(2);
    DB.orders.push(order);
    DB.payments.push({ ...Utils.generateTransaction(), orderId: order.id, userId: u.id });
  });

  // Seed some test accounts
  DB.users.push(
    { id: 1, name: 'Admin User', email: 'admin@testsphere.io', password: 'Admin@123', role: 'admin', status: 'active', createdAt: new Date().toISOString(), phone: '+1 (555) 000-0001', ip: '127.0.0.1' },
    { id: 2, name: 'QA Engineer', email: 'qa@testsphere.io', password: 'Test@1234', role: 'user', status: 'active', createdAt: new Date().toISOString(), phone: '+1 (555) 000-0002', ip: '127.0.0.1' }
  );

  /* ── Response builder ── */
  const respond = async (status, body, delay = null) => {
    const d = delay !== null ? delay : (
      config.slowMode ? Utils.rand(2500, 5000) :
      config.flags.enableDelays ? Utils.rand(config.delay.min, config.delay.max) : 50
    );
    if (d > 0) await Utils.sleep(d);
    const headers = {
      'Content-Type': 'application/json',
      'X-TestSphere-Env': config.environment,
      'X-Response-Time': `${d}ms`,
    };
    return new Response(JSON.stringify(body), { status, headers });
  };

  const ok = (data, delay) => respond(200, { success: true, data, timestamp: Utils.now() }, delay);
  const created = (data, delay) => respond(201, { success: true, data, timestamp: Utils.now() }, delay);
  const badRequest = (msg, errors = []) => respond(400, { success: false, error: 'Bad Request', message: msg, errors });
  const unauthorized = (msg = 'Unauthorized') => respond(401, { success: false, error: 'Unauthorized', message: msg });
  const forbidden = (msg = 'Forbidden') => respond(403, { success: false, error: 'Forbidden', message: msg });
  const notFound = (msg = 'Not found') => respond(404, { success: false, error: 'Not Found', message: msg });
  const serverError = (msg = 'Internal server error') => respond(500, { success: false, error: 'Internal Server Error', message: msg });
  const timeout = () => respond(408, { success: false, error: 'Request Timeout', message: 'The request timed out' }, 0);

  /* ── Token validator ── */
  const validateToken = (req) => {
    const auth = req.headers.get('Authorization') || '';
    const token = auth.replace('Bearer ', '').trim();
    if (!token) return null;
    if (Utils.jwtIsExpired(token)) return null;
    const payload = Utils.jwtDecode(token);
    return payload;
  };

  /* ── Rate limiting ── */
  const rateMap = new Map();
  const rateLimitCheck = (key, max = 20, windowMs = 60000) => {
    if (!config.flags.enableRateLimit) return false;
    const now = Date.now();
    if (!rateMap.has(key)) rateMap.set(key, []);
    const entries = rateMap.get(key).filter(t => now - t < windowMs);
    entries.push(now);
    rateMap.set(key, entries);
    return entries.length > max;
  };

  /* ── Random failure ── */
  const shouldFail = () => config.flags.enableBugs && Math.random() < config.errorRate;

  /* ── Route handlers ── */

  // POST /api/auth/login
  const handleLogin = async (req) => {
    const body = await req.json().catch(() => ({}));
    const { email, password, rememberMe } = body;

    // Input validation
    if (!email || !password) return badRequest('Email and password are required', ['email', 'password'].filter(f => !body[f]).map(f => ({ field: f, message: `${f} is required` })));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return badRequest('Invalid email format', [{ field: 'email', message: 'Enter a valid email address' }]);

    // SQLi detection
    if (config.flags.enableSQLiDetection && (Utils.isSQLInjection(email) || Utils.isSQLInjection(password))) {
      DB.addLog('ERROR', `SQL injection attempt detected from ${email}`, 'Auth');
      DB.addAuditLog('SQLI_ATTEMPT', 'auth', null, email, { email, query: password });
      return badRequest('Invalid input detected', [{ field: 'email', message: 'Malicious input detected and blocked' }]);
    }

    // Failed attempts tracking
    const attemptKey = email.toLowerCase();
    const attempts = DB.failedAttempts.get(attemptKey) || { count: 0, lockedUntil: null };
    if (attempts.lockedUntil && Date.now() < attempts.lockedUntil) {
      const remainingSec = Math.ceil((attempts.lockedUntil - Date.now()) / 1000);
      return respond(429, { success: false, error: 'Too Many Requests', message: `Account locked. Try again in ${remainingSec}s`, lockedFor: remainingSec });
    }

    // Find user
    const user = DB.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user || user.password !== password) {
      attempts.count = (attempts.count || 0) + 1;
      if (attempts.count >= 3) {
        attempts.lockedUntil = Date.now() + 30000; // 30s lockout
        attempts.count = 0;
        DB.failedAttempts.set(attemptKey, attempts);
        DB.addLog('ERROR', `Account locked after 3 failed attempts: ${email}`, 'Auth');
        DB.addAuditLog('ACCOUNT_LOCKED', 'user', email, email);
        return respond(429, { success: false, error: 'Too Many Requests', message: 'Account locked for 30 seconds after 3 failed attempts', lockedFor: 30 });
      }
      DB.failedAttempts.set(attemptKey, attempts);
      DB.addLog('WARN', `Failed login attempt for ${email} (attempt ${attempts.count})`, 'Auth');
      return respond(401, { success: false, error: 'Unauthorized', message: 'Invalid email or password', attemptsRemaining: 3 - attempts.count });
    }

    // Success
    DB.failedAttempts.delete(attemptKey);
    const token = Utils.jwtEncode({ userId: user.id, email: user.email, role: user.role, name: user.name });
    const sessionId = Utils.uuid();
    DB.sessions.set(sessionId, { userId: user.id, token, createdAt: Date.now(), rememberMe });
    DB.tokens.set(token, { userId: user.id, sessionId });
    DB.addLog('SUCCESS', `User logged in: ${email}`, 'Auth');
    DB.addAuditLog('LOGIN', 'user', user.id, user.id, { email, rememberMe });

    const { password: _, ...safeUser } = user;
    return ok({ user: safeUser, token, sessionId, expiresIn: 3600 });
  };

  // POST /api/auth/logout
  const handleLogout = async (req) => {
    const payload = validateToken(req);
    if (payload) {
      DB.addLog('INFO', `User logged out: ${payload.email}`, 'Auth');
      DB.addAuditLog('LOGOUT', 'user', payload.userId, payload.userId);
    }
    return ok({ message: 'Logged out successfully' });
  };

  // POST /api/auth/signup
  const handleSignup = async (req) => {
    const body = await req.json().catch(() => ({}));
    const { name, email, password, confirmPassword } = body;
    const errors = [];
    if (!name)          errors.push({ field: 'name', message: 'Name is required' });
    if (!email)         errors.push({ field: 'email', message: 'Email is required' });
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push({ field: 'email', message: 'Invalid email format' });
    if (!password)      errors.push({ field: 'password', message: 'Password is required' });
    else {
      const { level } = Utils.passwordStrength(password);
      if (level === 'weak') errors.push({ field: 'password', message: 'Password too weak. Use 8+ chars with uppercase, number, and special char' });
    }
    if (password !== confirmPassword) errors.push({ field: 'confirmPassword', message: 'Passwords do not match' });
    if (DB.users.find(u => u.email.toLowerCase() === email?.toLowerCase())) errors.push({ field: 'email', message: 'Email already registered' });

    if (errors.length) return badRequest('Validation failed', errors);

    const newUser = {
      id: Utils.rand(5000, 9999), name, email, password,
      role: 'user', status: 'active',
      createdAt: Utils.now(), phone: '', ip: Utils.randIP(),
    };
    DB.users.push(newUser);
    DB.addLog('SUCCESS', `New user registered: ${email}`, 'Auth');
    DB.addAuditLog('SIGNUP', 'user', newUser.id, newUser.id, { email });

    const { password: _, ...safeUser } = newUser;
    return created({ user: safeUser });
  };

  // GET /api/users
  const handleGetUsers = async (req, payload) => {
    if (!payload) return unauthorized();
    if (payload.role !== 'admin') return forbidden('Admin role required');
    const url = new URL(req.url, 'http://localhost');
    const page = parseInt(url.searchParams.get('page')) || 1;
    const limit = parseInt(url.searchParams.get('limit')) || 10;
    const search = (url.searchParams.get('search') || '').toLowerCase();
    const roleFilter = url.searchParams.get('role') || '';

    let users = DB.users.map(({ password: _, ...u }) => u);
    if (search) users = users.filter(u => u.name.toLowerCase().includes(search) || u.email.toLowerCase().includes(search));
    if (roleFilter) users = users.filter(u => u.role === roleFilter);
    const total = users.length;
    const paginated = users.slice((page - 1) * limit, page * limit);

    return ok({ users: paginated, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  };

  // GET /api/users/:id
  const handleGetUser = async (req, payload, id) => {
    if (!payload) return unauthorized();
    const user = DB.users.find(u => u.id === parseInt(id));
    if (!user) return notFound(`User ${id} not found`);
    if (payload.role !== 'admin' && payload.userId !== user.id) return forbidden();
    const { password: _, ...safeUser } = user;
    return ok({ user: safeUser });
  };

  // GET /api/products
  const handleGetProducts = async (req) => {
    if (rateLimitCheck('products')) return respond(429, { error: 'Rate limit exceeded' });
    const url = new URL(req.url, 'http://localhost');
    const category = url.searchParams.get('category') || '';
    let products = [...DB.products];
    if (category) products = products.filter(p => p.category === category);
    return ok({ products, total: products.length });
  };

  // POST /api/orders
  const handleCreateOrder = async (req, payload) => {
    if (!payload) return unauthorized();
    const body = await req.json().catch(() => ({}));
    const { items } = body;
    if (!items || !items.length) return badRequest('Order must contain at least one item');

    const order = {
      id: Utils.randOrderId(),
      userId: payload.userId,
      items, status: 'processing',
      createdAt: Utils.now(),
      total: items.reduce((s, i) => s + (i.price * (i.qty || 1)), 0).toFixed(2),
    };
    DB.orders.push(order);
    DB.addLog('SUCCESS', `Order created: ${order.id} for user ${payload.userId}`, 'Orders');
    DB.addAuditLog('CREATE_ORDER', 'order', order.id, payload.userId, { total: order.total });
    return created({ order });
  };

  // GET /api/orders
  const handleGetOrders = async (req, payload) => {
    if (!payload) return unauthorized();
    let orders = payload.role === 'admin' ? DB.orders : DB.orders.filter(o => o.userId === payload.userId);
    return ok({ orders, total: orders.length });
  };

  // POST /api/payment
  const handlePayment = async (req, payload) => {
    if (!payload) return unauthorized();
    const body = await req.json().catch(() => ({}));
    const { orderId, method, amount, simulateStatus, cardNumber, upiId } = body;

    if (!amount || amount <= 0) return badRequest('Invalid payment amount');
    if (!method) return badRequest('Payment method required');

    // Simulate specific status
    let status = simulateStatus || 'success';
    if (!['success', 'failure', 'pending', 'timeout'].includes(status)) status = 'success';

    if (status === 'timeout') {
      await Utils.sleep(Utils.rand(8000, 12000));
      return timeout();
    }

    // Card validation
    if (method === 'card' && cardNumber) {
      if (!Utils.luhn(cardNumber)) return badRequest('Invalid card number', [{ field: 'cardNumber', message: 'Card number failed Luhn check' }]);
    }

    const txnId = Utils.randTxnId();
    const txn = {
      id: txnId, orderId, method, amount, status,
      userId: payload.userId,
      createdAt: Utils.now(),
    };
    DB.payments.push(txn);
    DB.addLog(status === 'success' ? 'SUCCESS' : 'ERROR', `Payment ${status}: ${txnId} for $${amount}`, 'Payment');
    DB.addAuditLog(`PAYMENT_${status.toUpperCase()}`, 'payment', txnId, payload.userId, { amount, method, status });

    if (status === 'failure') {
      return respond(402, { success: false, error: 'Payment Failed', message: 'Payment was declined. Please try again.', transactionId: txnId });
    }
    return ok({ transactionId: txnId, status, amount, method, message: 'Payment processed successfully' });
  };

  // POST /api/otp/send
  const otpStore = new Map();
  const handleOTPSend = async (req, payload) => {
    if (!payload) return unauthorized();
    const { target } = await req.json().catch(() => ({}));
    const otp = String(Utils.rand(100000, 999999));
    otpStore.set(payload.userId, { otp, expiresAt: Date.now() + 120000 });
    DB.addLog('INFO', `OTP sent to ${target || payload.email}`, 'Auth');
    return ok({ message: 'OTP sent', maskedTarget: target ? target.replace(/./g, (c, i) => i < 3 ? c : '*') : '***@***.com', expiresIn: 120 });
  };

  // POST /api/otp/verify
  const handleOTPVerify = async (req, payload) => {
    if (!payload) return unauthorized();
    const { otp } = await req.json().catch(() => ({}));
    const stored = otpStore.get(payload.userId);
    if (!stored) return badRequest('No OTP requested. Please request a new one.');
    if (Date.now() > stored.expiresAt) { otpStore.delete(payload.userId); return badRequest('OTP expired. Please request a new one.'); }
    if (stored.otp !== String(otp)) return respond(400, { success: false, error: 'Invalid OTP', message: 'OTP does not match', attemptsRemaining: 2 });
    otpStore.delete(payload.userId);
    DB.addLog('SUCCESS', `OTP verified for user ${payload.userId}`, 'Auth');
    return ok({ message: 'OTP verified successfully', verified: true });
  };

  // GET /api/logs
  const handleGetLogs = async (req, payload) => {
    if (!payload) return unauthorized();
    if (payload.role !== 'admin') return forbidden();
    const url = new URL(req.url, 'http://localhost');
    const level = url.searchParams.get('level') || '';
    const module = url.searchParams.get('module') || '';
    let logs = [...DB.logs];
    if (level) logs = logs.filter(l => l.level === level);
    if (module) logs = logs.filter(l => l.module === module);
    return ok({ logs: logs.slice(0, 100), total: logs.length });
  };

  // GET /api/audit
  const handleGetAudit = async (req, payload) => {
    if (!payload) return unauthorized();
    if (payload.role !== 'admin') return forbidden();
    return ok({ auditLog: DB.auditLog.slice(0, 100) });
  };

  // GET /api/transactions
  const handleGetTransactions = async (req, payload) => {
    if (!payload) return unauthorized();
    let payments = payload.role === 'admin' ? DB.payments : DB.payments.filter(p => p.userId === payload.userId);
    return ok({ transactions: payments, total: payments.length });
  };

  // GET /api/perf/slow — deliberately slow
  const handleSlowEndpoint = async (req) => {
    const url = new URL(req.url, 'http://localhost');
    const delay = parseInt(url.searchParams.get('delay')) || 3000;
    const payload = url.searchParams.get('size') || 'small';
    const sizes = { small: 10, medium: 100, large: 1000, xl: 5000 };
    const count = sizes[payload] || 10;
    const data = Array.from({ length: count }, (_, i) => Utils.generateUser());
    return respond(200, { success: true, data, count, generatedAt: Utils.now() }, delay);
  };

  // GET /api/perf/flaky — random failures
  const handleFlakyEndpoint = async (req) => {
    const failChance = 0.4;
    if (Math.random() < failChance) return serverError('Intermittent server failure (simulated)');
    return ok({ message: 'Flaky endpoint responded successfully', random: Math.random() });
  };

  // GET /api/dashboard/stats
  const handleDashboardStats = async (req, payload) => {
    if (!payload) return unauthorized();
    const total = DB.orders.length;
    const passed = DB.payments.filter(p => p.status === 'success').length;
    const failed = DB.payments.filter(p => p.status === 'failed').length;
    const pending = DB.payments.filter(p => p.status === 'pending').length;
    return ok({
      summary: { totalOrders: total, successPayments: passed, failedPayments: failed, pendingPayments: pending, totalUsers: DB.users.length, totalRevenue: DB.payments.filter(p=>p.status==='success').reduce((s,p)=>s+parseFloat(p.amount||0),0).toFixed(2) },
      recentActivity: DB.logs.slice(0, 20),
      transactions: DB.payments.slice(0, 10),
    });
  };

  /* ── Request router ── */
  const ROUTES = [
    { method: 'POST', pattern: /^\/api\/auth\/login$/, handler: (r) => handleLogin(r) },
    { method: 'POST', pattern: /^\/api\/auth\/logout$/, handler: (r) => handleLogout(r) },
    { method: 'POST', pattern: /^\/api\/auth\/signup$/, handler: (r) => handleSignup(r) },
    { method: 'GET',  pattern: /^\/api\/users$/, handler: (r, p) => handleGetUsers(r, p) },
    { method: 'GET',  pattern: /^\/api\/users\/(\d+)$/, handler: (r, p, m) => handleGetUser(r, p, m[1]) },
    { method: 'GET',  pattern: /^\/api\/products$/, handler: (r) => handleGetProducts(r) },
    { method: 'POST', pattern: /^\/api\/orders$/, handler: (r, p) => handleCreateOrder(r, p) },
    { method: 'GET',  pattern: /^\/api\/orders$/, handler: (r, p) => handleGetOrders(r, p) },
    { method: 'POST', pattern: /^\/api\/payment$/, handler: (r, p) => handlePayment(r, p) },
    { method: 'POST', pattern: /^\/api\/otp\/send$/, handler: (r, p) => handleOTPSend(r, p) },
    { method: 'POST', pattern: /^\/api\/otp\/verify$/, handler: (r, p) => handleOTPVerify(r, p) },
    { method: 'GET',  pattern: /^\/api\/logs$/, handler: (r, p) => handleGetLogs(r, p) },
    { method: 'GET',  pattern: /^\/api\/audit$/, handler: (r, p) => handleGetAudit(r, p) },
    { method: 'GET',  pattern: /^\/api\/transactions$/, handler: (r, p) => handleGetTransactions(r, p) },
    { method: 'GET',  pattern: /^\/api\/perf\/slow$/, handler: (r) => handleSlowEndpoint(r) },
    { method: 'GET',  pattern: /^\/api\/perf\/flaky$/, handler: () => handleFlakyEndpoint() },
    { method: 'GET',  pattern: /^\/api\/dashboard\/stats$/, handler: (r, p) => handleDashboardStats(r, p) },
  ];

  /* ── Intercept fetch ── */
  const _originalFetch = window.fetch.bind(window);

  window.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : input.url;

    // Only intercept /api/* paths
    if (!url.startsWith('/api/')) return _originalFetch(input, init);

    const method = (init.method || 'GET').toUpperCase();
    const reqUrl = new URL(url, 'http://localhost');
    const pathname = reqUrl.pathname;

    // Build fake Request
    const headers = new Headers(init.headers || {});
    const req = new Request(`http://localhost${url}`, { method, headers, body: init.body });

    // Validate token for protected routes
    const payload = validateToken(req);

    // Route matching
    for (const route of ROUTES) {
      if (route.method !== method) continue;
      const match = pathname.match(route.pattern);
      if (match) {
        try {
          if (shouldFail()) return serverError('Random simulated failure');
          const res = await route.handler(req, payload, match);
          DB.addLog('INFO', `${method} ${pathname} → ${res.status}`, 'API');
          // Clone response to log
          const clone = res.clone();
          window.dispatchEvent(new CustomEvent('ts:apicall', { detail: { method, url: pathname, status: res.status, timestamp: Utils.now() } }));
          return clone;
        } catch (err) {
          DB.addLog('ERROR', `${method} ${pathname} threw: ${err.message}`, 'API');
          return serverError(err.message);
        }
      }
    }

    // 404
    return notFound(`Endpoint ${method} ${pathname} not found`);
  };

  /* ── Public API ── */
  const resetDB = () => {
    DB.orders.length = 0;
    DB.payments.length = 0;
    DB.logs.length = 0;
    DB.auditLog.length = 0;
    DB.sessions.clear();
    DB.tokens.clear();
    DB.failedAttempts.clear();
    // Re-seed
    DB.users.slice(0, 12).forEach(u => {
      const order = Utils.generateOrder(u.id);
      order.total = order.items.reduce((s, i) => s + i.qty * i.price, 0).toFixed(2);
      DB.orders.push(order);
      DB.payments.push({ ...Utils.generateTransaction(), orderId: order.id, userId: u.id });
    });
    DB.addLog('INFO', 'Database reset by test data module', 'System');
  };

  return {
    config,
    DB,
    setDelay: (min, max) => { config.delay.min = min; config.delay.max = max; },
    setErrorRate: (rate) => { config.errorRate = Math.min(1, Math.max(0, rate)); },
    setSlowMode: (on) => { config.slowMode = on; },
    setEnvironment: (env) => { config.environment = env; },
    setFlag: (flag, value) => { config.flags[flag] = value; config[flag] = value; },
    getDB: () => DB,
    resetDB,
  };
})();
