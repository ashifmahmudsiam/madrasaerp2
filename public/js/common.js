(function () {
  const ROUTE_MAP = {
    'ড্যাশবোর্ড': '/dashboard',
    'শিক্ষার্থী তালিকা': '/student-list',
    'ভর্তি তথ্য': '/student-admission-form',
    'শিক্ষার্থী ভর্তি ফরম': '/student-admission-form',
    'শিক্ষার্থী ভর্তি': '/student-admission-form',
    'ভর্তি ফরম পূরন': '/student-admission-fill',
    'শিক্ষার্থী প্রোফাইল': '/student-list',
    'শিক্ষার্থী প্রমোশন': '/student-promotion',
    'শিক্ষার্থী হাজিরা': '/student-attendance',
    'হাজিরা রিপোর্ট': '/attendance-report',
    'ভর্তি রেজিস্টেশন খাতা': '/admission-register',
    'অনলাইন ভর্তি': '/online-admission',
    'অনলাইন ভর্তি আবেদন': '/online-admission-manage',
    'বাতিলকৃত আবেদন': '/online-admission-cancelled',
    'শিক্ষক তালিকা': '/teacher-staff-list',
    'নতুন শিক্ষক': '/teacher-add',
    'শিক্ষকদের দৈনিক হাজিরা': '/teacher-attendance',
    'শিক্ষক বেতন তালিকা': '/teacher-salary',
    'শিক্ষকদের বিষয়': '/teacher-subjects',
    'শিক্ষকদের কাজ': '/teacher-tasks',
    'মাসিক কাজের রিপোর্ট': '/teacher-monthly-report',
    'ক্লাস মেনেজমেন্ট': '/class-management',
    'শ্রেনী ব্যবস্থাপনা': '/class-setup',
    'বিষয় ও শ্রেনী': '/subject-class-management',
    'ক্লাস রুটিন': '/class-routine',
    'পাঠ্য নেসাব': '/syllabus',
    'নোটিশ বোর্ড': '/notice-board',
    'শিক্ষাবর্ষ': '/academic-sessions',
    'পরীক্ষা ব্যবস্থাপনা': '/exam-management',
    'পরীক্ষার্থী এনরোলমেন্ট': '/exam-enrollment',
    'পরীক্ষার সময়সূচি': '/exam-routine',
    'নম্বর প্রদান': '/exam-marks-entry',
    'রেজাল্ট সিট': '/exam-result-sheet',
    'মার্কশিট': '/class-marksheet',
    'বার্ষিক মার্কশিট': '/annual-marksheet',
    'প্রবেশপত্র': '/admit-card',
    'প্রশ্নপত্র': '/question-papers',
    'ফলাফল অনুসন্ধান': '/result-search',
    'গ্রেড ভিত্তিক রেজাল্ট': '/grade-result',
    'বিগত পরীক্ষার তথ্য': '/past-exam-info',
    'সিট প্ল্যান': '/seat-plan',
    'বোর্ড পরীক্ষা': '/board-exam',
    'বোর্ড ফরম': '/board-form-manage',
    'বেফাক বোর্ড ফরম': '/befaq-board-form',
    'ফি ধরন': '/fee-types',
    'ইনভয়েস': '/invoice-fill',
    'কাস্টম ইনভয়েস': '/invoice-custom',
    'বাল্ক ইনভয়েস': '/invoice-bulk',
    'বকেয়া ফি': '/due-fees',
    'ফি আদায় রিপোর্ট': '/fee-collection-report',
    'রশিদ খুঁজুন': '/receipt-search',
    'হিসাব ব্যবস্থাপনা': '/accounts-cashbook',
    'ক্যাশবুক': '/accounts-cashbook',
    'মুহাসাবা এন্ট্রি': '/muhasaba-entry',
    'মুহাসাবা রিপোর্ট': '/muhasaba-report',
    'এসএমএস': '/sms-management',
    'ভয়েস এসএমএস': '/voice-sms',
    'নোটিফিকেশন': '/notifications',
    'বই ও কিতাব': '/library-books',
    'ক্যাটাগরি': '/library-categories',
    'কিতাব ইস্যু': '/library-issue',
    'চলমান ইস্যু': '/library-issued-list',
    'ইভেন্ট': '/events-dashboard',
    'নতুন ইভেন্ট': '/event-add',
    'সেটিংস': '/settings',
    'ওয়েবসাইট লিংক': '/website-link',
    'সাবস্ক্রিপশন': '/subscription',
    'রেফারেল': '/referral-dashboard',
    'হেল্প ডেস্ক': '/help-desk',
    'অনলাইন পেমেন্ট': '/online-payment',
    'প্রত্যয়ন পত্র': '/certificate-create',
    'দাতা সদস্য': '/donor-list',
    'আইডি জেনারেশন': '/bulk-id-generation',
    'হোমওয়ার্ক': '/homework',
  };

  function toast(msg) {
    let el = document.getElementById('app-toast');
    if (!el) { el = document.createElement('div'); el.id = 'app-toast'; document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2200);
  }
  window.appToast = toast;

  async function api(url, opts = {}) {
    const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', ...opts });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.message || 'Request failed'), { status: res.status, data });
    return data;
  }
  window.appApi = api;

  async function ensureAuth() {
    const isLogin = location.pathname === '/login' || location.pathname.endsWith('/login.html');
    try {
      const me = await api('/api/auth/me', { method: 'GET', headers: {} });
      if (isLogin) location.href = '/dashboard';
      window.currentUser = me.user;
      return me.user;
    } catch (e) {
      if (!isLogin) location.href = '/login';
      return null;
    }
  }

  function wireLogin() {
    const form = document.querySelector('form');
    const passInput = document.querySelector('input[type="password"]');
    const userInput = document.querySelector('input[type="text"], input[type="email"]');
    if (!form || !passInput) return;
    // toggle password icon
    const toggle = document.querySelector('.toggle-password');
    if (toggle) {
      toggle.addEventListener('click', () => {
        passInput.type = passInput.type === 'password' ? 'text' : 'password';
        toggle.classList.toggle('fa-eye');
        toggle.classList.toggle('fa-eye-slash');
      });
    }
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = userInput ? userInput.value.trim() : 'admin';
      const password = passInput.value;
      try {
        await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
        toast('লগইন সফল হয়েছে');
        location.href = '/dashboard';
      } catch (err) {
        toast(err.message || 'লগইন ব্যর্থ হয়েছে');
      }
    });
  }

  function normalizeText(t) { return (t || '').replace(/\s+/g, ' ').trim(); }

  function wireNav() {
    const links = document.querySelectorAll('a.nav-item, a.nav-sub-item, .nav-item, .nav-sub-item');
    links.forEach(a => {
      const text = normalizeText(a.textContent);
      if (!text) return;
      // exact match first
      let route = ROUTE_MAP[text];
      if (!route) {
        // partial match
        for (const [k, v] of Object.entries(ROUTE_MAP)) {
          if (text.includes(k) || k.includes(text)) { route = v; break; }
        }
      }
      if (route) {
        if (a.tagName === 'A') a.setAttribute('href', route);
        else a.addEventListener('click', () => location.href = route);
      }
      // logout
      if (text.includes('লগআউট') || text.includes('Logout')) {
        a.addEventListener('click', async (e) => {
          e.preventDefault();
          try { await api('/api/auth/logout', { method: 'POST' }); } catch {}
          location.href = '/login';
        });
        if (a.tagName === 'A') a.setAttribute('href', '/login');
      }
    });

    // mark active
    const current = location.pathname.replace(/\/$/, '') || '/dashboard';
    links.forEach(a => {
      const href = a.getAttribute && a.getAttribute('href');
      if (!href) return;
      const linkPath = href.replace(/\/$/, '');
      if (linkPath === current) a.classList.add('active');
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const isLogin = location.pathname === '/login' || location.pathname.endsWith('/login.html');
    if (isLogin) {
      wireLogin();
      // if already logged in, go dashboard
      try { const me = await api('/api/auth/me', { method: 'GET', headers: {} }); if (me && me.ok) location.href = '/dashboard'; } catch {}
      return;
    }
    await ensureAuth();
    wireNav();
  });
})();
