/**
 * TestSphere – Shared Utilities
 * js/utils.js
 */

const Utils = (() => {

  /* ── UUID Generator ── */
  const uuid = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  };

  /* ── Random helpers ── */
  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const coin = (p = 0.5) => Math.random() < p;

  /* ── Timestamp ── */
  const now = () => new Date().toISOString();
  const formatTime = (date = new Date()) =>
    date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const formatDate = (date = new Date()) =>
    date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const formatDateTime = (date = new Date()) => `${formatDate(date)} ${formatTime(date)}`;

  /* ── Fake names / data ── */
  const firstNames = ['Alex', 'Jordan', 'Sam', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Avery', 'Quinn', 'Drew',
    'Priya', 'Rohan', 'Anika', 'Dev', 'Zara', 'Marcus', 'Elena', 'Liam', 'Sofia', 'Kai'];
  const lastNames = ['Chen', 'Patel', 'Smith', 'Johnson', 'Kim', 'Garcia', 'Nguyen', 'Lee', 'Müller', 'Singh',
    'Woods', 'Torres', 'Park', 'Yamamoto', 'Okonkwo', 'Dubois', 'Santos', 'Novak', 'Ivanov', 'Hassan'];
  const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'company.io', 'dev.net', 'test.org'];
  const products = [
    { name: 'Wireless Earbuds Pro', price: 79.99, category: 'Electronics', emoji: '🎧' },
    { name: 'Smart Watch Ultra', price: 249.99, category: 'Electronics', emoji: '⌚' },
    { name: 'Laptop Stand Premium', price: 49.99, category: 'Accessories', emoji: '💻' },
    { name: 'Mechanical Keyboard', price: 129.99, category: 'Electronics', emoji: '⌨️' },
    { name: 'USB-C Hub 7-in-1', price: 39.99, category: 'Accessories', emoji: '🔌' },
    { name: 'Webcam 4K', price: 89.99, category: 'Electronics', emoji: '📷' },
    { name: 'Desk Lamp LED', price: 34.99, category: 'Home', emoji: '💡' },
    { name: 'Noise Canceling Mic', price: 59.99, category: 'Audio', emoji: '🎙️' },
    { name: 'Monitor 27" 4K', price: 399.99, category: 'Electronics', emoji: '🖥️' },
    { name: 'Ergonomic Mouse', price: 44.99, category: 'Accessories', emoji: '🖱️' },
    { name: 'SSD 1TB External', price: 89.99, category: 'Storage', emoji: '💾' },
    { name: 'Cable Management Kit', price: 19.99, category: 'Accessories', emoji: '🗂️' },
  ];

  const randFirstName = () => pick(firstNames);
  const randLastName = () => pick(lastNames);
  const randName = () => `${randFirstName()} ${randLastName()}`;
  const randEmail = (name) => {
    const n = (name || randName()).toLowerCase().replace(' ', '.');
    return `${n}${rand(1, 99)}@${pick(domains)}`;
  };
  const randPhone = () => `+1 (${rand(200,999)}) ${rand(100,999)}-${rand(1000,9999)}`;
  const randTxnId = () => `TXN-${uuid().toUpperCase().slice(0,8)}-${Date.now().toString(36).toUpperCase()}`;
  const randOrderId = () => `ORD-${rand(10000, 99999)}`;
  const randIP = () => `${rand(1,255)}.${rand(0,255)}.${rand(0,255)}.${rand(1,255)}`;
  const randUserAgent = () => pick([
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_3) AppleWebKit/605.1.15 Safari/605.1.15',
    'Mozilla/5.0 (X11; Linux x86_64) Gecko/20100101 Firefox/124.0',
  ]);

  const generateUser = (role = null) => {
    const fn = randFirstName(), ln = randLastName();
    const roles = ['user', 'user', 'user', 'admin', 'tester'];
    return {
      id: rand(1000, 9999),
      name: `${fn} ${ln}`,
      email: randEmail(`${fn} ${ln}`),
      role: role || pick(roles),
      status: pick(['active', 'active', 'active', 'inactive', 'suspended']),
      createdAt: new Date(Date.now() - rand(0, 365 * 24 * 3600000)).toISOString(),
      phone: randPhone(),
      ip: randIP(),
    };
  };

  const generateUsers = (n = 10) => Array.from({ length: n }, () => generateUser());

  const generateOrder = (userId) => ({
    id: randOrderId(),
    userId: userId || rand(1000, 9999),
    items: Array.from({ length: rand(1, 4) }, () => {
      const p = pick(products);
      return { ...p, qty: rand(1, 3), id: rand(100, 999) };
    }),
    status: pick(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
    createdAt: new Date(Date.now() - rand(0, 30 * 24 * 3600000)).toISOString(),
    total: null,
  });

  const generateTransaction = () => {
    const statuses = ['success', 'success', 'success', 'failed', 'pending'];
    return {
      id: randTxnId(),
      amount: (rand(50, 5000) / 10).toFixed(2),
      currency: 'USD',
      status: pick(statuses),
      method: pick(['card', 'upi', 'netbanking', 'wallet']),
      createdAt: new Date(Date.now() - rand(0, 7 * 24 * 3600000)).toISOString(),
      ip: randIP(),
    };
  };

  const generateLog = (level, message, module = 'System') => ({
    id: uuid(),
    level,
    message,
    module,
    timestamp: now(),
    ip: randIP(),
    userAgent: randUserAgent(),
  });

  /* ── JWT Simulation ── */
  const jwtEncode = (payload) => {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const body = btoa(JSON.stringify({ ...payload, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600 }));
    const sig = btoa(`sig-${uuid().slice(0, 8)}`).replace(/=/g, '');
    return `${header}.${body}.${sig}`;
  };

  const jwtDecode = (token) => {
    try {
      const [, body] = token.split('.');
      return JSON.parse(atob(body));
    } catch {
      return null;
    }
  };

  const jwtIsExpired = (token) => {
    const payload = jwtDecode(token);
    if (!payload) return true;
    return payload.exp < Math.floor(Date.now() / 1000);
  };

  /* ── SQL Injection patterns ── */
  const sqliPatterns = [
    /('\s*(OR|AND)\s*'?\d+'\s*=\s*'?\d+)/i,
    /(--\s*$|;\s*(DROP|DELETE|UPDATE|INSERT|SELECT|EXEC|EXECUTE|UNION|TRUNCATE)\b)/i,
    /(\bOR\b\s+\d+\s*=\s*\d+)/i,
    /('.*--)/,
    /(\/\*.*\*\/)/,
    /(\bUNION\b.*\bSELECT\b)/i,
    /(\bEXEC\b|\bEXECUTE\b)/i,
    /(xp_\w+)/i,
    /('\s*;\s*(DROP|DELETE)\s+TABLE)/i,
  ];

  const isSQLInjection = (str) => sqliPatterns.some(p => p.test(str));

  /* ── XSS patterns ── */
  const xssPatterns = [
    /<script[\s\S]*?>[\s\S]*?<\/script>/i,
    /javascript:/i,
    /on\w+\s*=/i,
    /<img[^>]+src\s*=\s*['"]\s*javascript:/i,
    /eval\s*\(/i,
    /document\.(cookie|write|location)/i,
    /window\.(location|open)/i,
  ];
  const isXSS = (str) => xssPatterns.some(p => p.test(str));

  /* ── Luhn algorithm (card validation) ── */
  const luhn = (num) => {
    const digits = num.replace(/\D/g, '').split('').reverse().map(Number);
    const sum = digits.reduce((acc, d, i) => {
      if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; }
      return acc + d;
    }, 0);
    return sum % 10 === 0;
  };

  /* ── JSON syntax highlighter ── */
  const highlightJSON = (json) => {
    if (typeof json !== 'string') json = JSON.stringify(json, null, 2);
    return json
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, match => {
        let cls = 'json-number';
        if (/^"/.test(match)) {
          cls = /:$/.test(match) ? 'json-key' : 'json-string';
        } else if (/true|false/.test(match)) {
          cls = 'json-bool';
        } else if (/null/.test(match)) {
          cls = 'json-null';
        }
        return `<span class="${cls}">${match}</span>`;
      });
  };

  /* ── Download helpers ── */
  const downloadText = (filename, content, mimeType = 'text/plain') => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const generateCSV = (headers, rows) => {
    const escape = v => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [headers.map(escape).join(',')];
    rows.forEach(row => lines.push(Object.values(row).map(escape).join(',')));
    return lines.join('\n');
  };

  const generateInvoiceHTML = (order, user) => `
    <!DOCTYPE html><html><head><meta charset="UTF-8">
    <title>Invoice - ${order.id}</title>
    <style>body{font-family:Arial,sans-serif;margin:40px;color:#1a1d2e}
    .header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:32px;padding-bottom:24px;border-bottom:2px solid #6366f1}
    .logo{font-size:24px;font-weight:900;color:#6366f1}.subtitle{color:#6b7280;font-size:14px}
    table{width:100%;border-collapse:collapse;margin:24px 0}th{background:#f3f4f6;text-align:left;padding:12px;font-size:13px;color:#4b5563}
    td{padding:12px;border-bottom:1px solid #e5e7eb;font-size:14px}.total-row{font-weight:700;font-size:16px}
    .meta{color:#6b7280;font-size:14px}.status{color:#10b981;font-weight:700}</style></head>
    <body>
    <div class="header">
      <div><div class="logo">🔬 TestSphere</div><div class="subtitle">Advanced Testing Playground</div></div>
      <div class="meta"><strong>INVOICE</strong><br>${order.id}<br>${new Date().toLocaleDateString()}</div>
    </div>
    <div><strong>Bill To:</strong><br>${user?.name || 'QA Engineer'}<br>${user?.email || 'qa@testsphere.io'}</div>
    <table>
      <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
      <tbody>
        ${order.items.map(i => `<tr><td>${i.emoji} ${i.name}</td><td>${i.qty}</td><td>$${parseFloat(i.price).toFixed(2)}</td><td>$${(i.qty * i.price).toFixed(2)}</td></tr>`).join('')}
        <tr class="total-row"><td colspan="3" style="text-align:right">Grand Total</td><td>$${order.items.reduce((s,i)=>s+i.qty*i.price,0).toFixed(2)}</td></tr>
      </tbody>
    </table>
    <p class="status">✅ Payment Successful</p>
    <p class="meta">Transaction ID: ${randTxnId()}</p>
    <p class="meta" style="margin-top:32px;font-size:12px">This is a simulated invoice generated by TestSphere for QA practice purposes.</p>
    </body></html>
  `;

  /* ── Wait / delay ── */
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  /* ── Format bytes ── */
  const formatBytes = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  /* ── Copy to clipboard ── */
  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const el = document.createElement('textarea');
      el.value = text; el.style.position = 'fixed'; el.style.opacity = '0';
      document.body.appendChild(el); el.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(el);
      return ok;
    }
  };

  /* ── sanitize (strip HTML) ── */
  const sanitize = (str) => String(str).replace(/[<>"'&]/g, c => ({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));

  /* ── Debounce ── */
  const debounce = (fn, delay) => {
    let timer;
    return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
  };

  /* ── Password strength analyser ── */
  const passwordStrength = (pw) => {
    let score = 0;
    const checks = {
      length: pw.length >= 8,
      upper: /[A-Z]/.test(pw),
      lower: /[a-z]/.test(pw),
      digit: /\d/.test(pw),
      special: /[!@#$%^&*()_+\-=\[\]{};':"|,.<>?/\\`~]/.test(pw),
      longEnough: pw.length >= 12,
    };
    score += checks.length ? 1 : 0;
    score += checks.upper ? 1 : 0;
    score += checks.lower ? 1 : 0;
    score += checks.digit ? 1 : 0;
    score += checks.special ? 1 : 0;
    score += checks.longEnough ? 1 : 0;
    let level = 'weak', label = 'Weak';
    if (score >= 5) { level = 'strong'; label = 'Strong'; }
    else if (score >= 3) { level = 'medium'; label = 'Moderate'; }
    return { score, level, label, checks };
  };

  return {
    uuid, rand, pick, coin, now, sleep,
    formatTime, formatDate, formatDateTime,
    randName, randEmail, randPhone, randTxnId, randOrderId, randIP, randUserAgent,
    generateUser, generateUsers, generateOrder, generateTransaction, generateLog,
    jwtEncode, jwtDecode, jwtIsExpired,
    isSQLInjection, isXSS, luhn,
    highlightJSON, downloadText, generateCSV, generateInvoiceHTML,
    formatBytes, copyToClipboard, sanitize, debounce, passwordStrength,
    products, firstNames, lastNames,
  };
})();
