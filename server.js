const express = require('express');
const session = require('express-session');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: 'madrasaerp2-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax' }
}));

// --- simple JSON store helpers ---
function dataFile(name) {
  const safe = name.replace(/[^a-z0-9_-]/gi, '_');
  return path.join(DATA_DIR, safe + '.json');
}
function readData(name, fallback = []) {
  const f = dataFile(name);
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return fallback; }
}
function writeData(name, value) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(dataFile(name), JSON.stringify(value, null, 2));
}
function nextId(list) {
  return list.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;
}

const CANON_MAP = [
  ['name', /নাম|name|student|শিক্ষার্থী|teacher|শিক্ষক|দাতার নাম/],
  ['fatherName', /পিতার নাম|father/],
  ['motherName', /মাতার নাম|mother/],
  ['class', /শ্রেণী|শ্রেনী|ক্লাস|class|জামাত/],
  ['section', /শাখা|section|বিভাগ/],
  ['roll', /রোল|roll/],
  ['phone', /মোবাইল|ফোন|phone|mobile/],
  ['email', /ইমেইল|email/],
  ['address', /ঠিকানা|address/],
  ['date', /তারিখ|date/],
  ['amount', /পরিমাণ|টাকা|amount|ফি|বেতন|salary/],
  ['status', /স্ট্যাটাস|status|অবস্থা/],
  ['subject', /বিষয়|subject/],
  ['designation', /পদবি|designation/],
  ['session', /সেশন|session|শিক্ষাবর্ষ|year/],
  ['title', /শিরোনাম|title/],
  ['description', /বিবরণ|description|নোট|note|মন্তব্য/],
  ['due', /বকেয়া|due|বাকি/],
  ['total', /মোট|total/],
  ['idNo', /আইডি|id no|student id/],
  ['guardian', /অভিভাবক|guardian/],
  ['time', /সময়|time/],
  ['room', /কক্ষ|room|হল/],
  ['category', /ক্যাটাগরি|category|ধরন|type/],
  ['month', /মাস|month/],
];
function normalizeBody(body) {
  if (!body || typeof body !== 'object') return body;
  const out = { ...body };
  for (const [k, v] of Object.entries(body)) {
    if (['id','createdAt','updatedAt','_page'].includes(k)) continue;
    for (const [canon, re] of CANON_MAP) {
      if (re.test(k)) {
        if (out[canon] === undefined || out[canon] === '' ) out[canon] = v;
        break;
      }
    }
  }
  return out;
}

// --- auth ---
const DEFAULT_USER = { username: 'admin', password: 'admin', name: 'এডমিন', role: 'admin' };

function ensureDefaultUser() {
  const users = readData('users', null);
  if (!users) writeData('users', [ { id: 1, ...DEFAULT_USER } ]);
}
ensureDefaultUser();

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  const users = readData('users', [{ id: 1, ...DEFAULT_USER }]);
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return res.status(401).json({ ok: false, message: 'ভুল ইউজারনেম বা পাসওয়ার্ড' });
  req.session.user = { id: user.id, username: user.username, name: user.name, role: user.role };
  res.json({ ok: true, user: req.session.user });
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get('/api/auth/me', (req, res) => {
  if (!req.session.user) return res.status(401).json({ ok: false });
  res.json({ ok: true, user: req.session.user });
});

// auth guard for pages (except login and static assets)
const PUBLIC_PAGES = new Set(['/login', '/login.html', '/pages/login.html']);
app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  if (req.path.startsWith('/css/') || req.path.startsWith('/js/') || req.path.startsWith('/images/') || req.path.startsWith('/assets/')) return next();
  if (req.path === '/login' || req.path === '/login.html') return next();
  // allow the raw login source page
  if (req.path.endsWith('লগইন পেজ.html')) return next();
  if (req.session && req.session.user) return next();
  // for html pages, redirect to login
  if (req.accepts('html') && (req.path === '/' || req.path.endsWith('.html') || !path.extname(req.path))) {
    return res.redirect('/login');
  }
  return next();
});

// --- generic CRUD API factory ---
function crud(resource, defaults = []) {
  const r = express.Router();
  r.get('/', (req, res) => res.json({ ok: true, items: readData(resource, defaults) }));
  r.get('/:id', (req, res) => {
    const items = readData(resource, defaults);
    const item = items.find(x => String(x.id) === String(req.params.id));
    if (!item) return res.status(404).json({ ok: false, message: 'Not found' });
    res.json({ ok: true, item });
  });
  r.post('/', (req, res) => {
    const items = readData(resource, defaults);
    const body = normalizeBody(req.body || {});
    const item = { id: nextId(items), ...body, createdAt: new Date().toISOString() };
    items.push(item);
    writeData(resource, items);
    res.status(201).json({ ok: true, item });
  });
  r.put('/:id', (req, res) => {
    const items = readData(resource, defaults);
    const idx = items.findIndex(x => String(x.id) === String(req.params.id));
    if (idx === -1) return res.status(404).json({ ok: false, message: 'Not found' });
    const body = normalizeBody(req.body || {});
    items[idx] = { ...items[idx], ...body, id: items[idx].id, updatedAt: new Date().toISOString() };
    writeData(resource, items);
    res.json({ ok: true, item: items[idx] });
  });
  r.delete('/:id', (req, res) => {
    let items = readData(resource, defaults);
    const before = items.length;
    items = items.filter(x => String(x.id) !== String(req.params.id));
    if (items.length === before) return res.status(404).json({ ok: false, message: 'Not found' });
    writeData(resource, items);
    res.json({ ok: true });
  });
  return r;
}

// register resources
const resources = [
  'students','teachers','staff','classes','sections','subjects','sessions',
  'admissions','attendance','teacher-attendance','exams','exam-enrollments',
  'exam-routines','results','marks','fees','fee-types','invoices','payments',
  'expenses','income','books','book-categories','book-issues','events',
  'notices','homework','routines','sms','notifications','donors','certificates',
  'board-forms','holidays','settings'
];
resources.forEach(name => app.use('/api/' + name, crud(name)));

app.get('/api/health', (req,res)=>res.json({ok:true,service:'madrasaerp2'}));

// dashboard summary
app.get('/api/dashboard/summary', (req, res) => {
  const students = readData('students', []);
  const teachers = readData('teachers', []);
  const invoices = readData('invoices', []);
  const payments = readData('payments', []);
  const totalDue = invoices.reduce((s, i) => s + Number(i.due || 0), 0);
  const totalPaid = payments.reduce((s, p) => s + Number(p.amount || 0), 0);
  res.json({
    ok: true,
    summary: {
      students: students.length,
      teachers: teachers.length,
      invoices: invoices.length,
      totalDue,
      totalPaid
    }
  });
});

// static files
app.use(express.static(path.join(ROOT, 'public')));

// page routing convenience
app.get('/', (req, res) => res.redirect('/dashboard'));
app.get('/login', (req, res) => {
  res.sendFile(path.join(ROOT, 'public', 'pages', 'login.html'));
});
app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(ROOT, 'public', 'pages', 'dashboard.html'));
});

// fallback: serve html from public/pages by name
app.get('/:page', (req, res, next) => {
  const name = req.params.page;
  const direct = path.join(ROOT, 'public', 'pages', name.endsWith('.html') ? name : name + '.html');
  if (fs.existsSync(direct)) return res.sendFile(direct);
  next();
});

app.listen(PORT, HOST, () => {
  console.log(`MadrasaERP2 running at http://${HOST}:${PORT}`);
});
