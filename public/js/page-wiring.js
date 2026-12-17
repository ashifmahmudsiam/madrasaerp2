(function () {
  const api = window.appApi;
  const toast = window.appToast || ((m)=>console.log(m));
  const path = location.pathname.replace(/\/$/, '') || '/dashboard';

  function q(sel, root=document) { return root.querySelector(sel); }
  function qa(sel, root=document) { return Array.from(root.querySelectorAll(sel)); }
  function norm(t){ return (t||'').replace(/\s+/g,' ').trim(); }

  async function loadDashboard() {
    if (path !== '/dashboard' && path !== '/dashboard-submenu') return;
    try {
      const r = await api('/api/dashboard/summary', { method: 'GET', headers: {} });
      const s = r.summary || {};
      const cards = qa('.card, .stat-card, .overview-card, .box, .info-card, .metric, .summary-card');
      cards.forEach(card => {
        const t = norm(card.textContent);
        const numEl = card.querySelector('h1,h2,h3,h4,.count,.number,.value,.amount,strong');
        if (!numEl) return;
        if (t.match(/মোট শিক্ষার্থী|শিক্ষার্থী/ ) && s.students != null) numEl.textContent = s.students;
        else if (t.match(/শিক্ষক|স্টাফ/) && s.teachers != null) numEl.textContent = s.teachers;
        else if (t.match(/ইনভয়েস/) && s.invoices != null) numEl.textContent = s.invoices;
        else if (t.match(/বকেয়া|বাকি|Due/) && s.totalDue != null) numEl.textContent = s.totalDue;
        else if (t.match(/আদায়|পেমেন্ট|Paid/) && s.totalPaid != null) numEl.textContent = s.totalPaid;
      });
    } catch (e) { /* ignore */ }
  }

  function fieldKey(el) {
    if (el.name) return el.name;
    if (el.id) return el.id;
    if (el.dataset.field) return el.dataset.field;
    // try label
    const id = el.id;
    if (id) {
      const lab = document.querySelector(`label[for="${CSS.escape(id)}"]`);
      if (lab) return norm(lab.textContent);
    }
    const wrap = el.closest('.form-group, .field, .input-group, .form-row, div');
    if (wrap) {
      const lab = wrap.querySelector('label');
      if (lab) return norm(lab.textContent).replace(/[:*]/g,'').trim();
    }
    return el.placeholder || el.getAttribute('aria-label') || '';
  }

  const CANON = [
    ['name', /নাম|name|student|শিক্ষার্থী|teacher|শিক্ষক|দাতার নাম|কর্মচারী/],
    ['fatherName', /পিতার নাম|father/],
    ['motherName', /মাতার নাম|mother/],
    ['class', /শ্রেণী|শ্রেনী|ক্লাস|class|jamāt|জামাত/],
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
    ['title', /শিরোনাম|title|বিষয়বস্তু/],
    ['description', /বিবরণ|description|নোট|note|মন্তব্য/],
    ['due', /বকেয়া|due|বাকি/],
    ['total', /মোট|total/],
    ['idNo', /আইডি|id no|student id|ছাত্র আইডি/],
    ['guardian', /অভিভাবক|guardian/],
    ['gender', /লিঙ্গ|gender/],
    ['blood', /রক্ত|blood/],
    ['time', /সময়|time/],
    ['room', /কক্ষ|room|হল/],
    ['book', /বই|book|কিতাব/],
    ['category', /ক্যাটাগরি|category|ধরন|type/],
    ['month', /মাস|month/],
    ['invoice', /ইনভয়েস|invoice/],
    ['receipt', /রশিদ|receipt/],
  ];
  function canonicalKey(label) {
    const t = norm(label);
    for (const [k, re] of CANON) { if (re.test(t)) return k; }
    return t;
  }

  function collectForm(form) {
    const data = {};
    qa('input,select,textarea', form).forEach(el => {
      if (el.type === 'submit' || el.type === 'button') return;
      const raw = fieldKey(el);
      if (!raw) return;
      const key = canonicalKey(raw) || raw;
      let value;
      if (el.type === 'checkbox') value = el.checked;
      else if (el.type === 'radio') { if (!el.checked) return; value = el.value; }
      else value = el.value;
      // don't overwrite a non-empty canonical value with empty
      if (data[key] !== undefined && data[key] !== '' && (value === '' || value === false)) return;
      data[key] = value;
      // also keep original if different
      if (raw !== key && data[raw] === undefined) data[raw] = value;
    });
    return data;
  }

  function getHeaders(table) {
    const ths = qa('thead th, thead td, tr th', table);
    return ths.map(th => norm(th.textContent)).filter(Boolean);
  }

  function cellValue(item, header) {
    const h = header.toLowerCase();
    // direct match
    if (item[header] != null && item[header] !== '') return item[header];
    // common mappings
    const map = {
      'নাম':['name','student','studentName','নাম','শিক্ষার্থীর নাম'],
      'শিক্ষার্থীর নাম':['name','student','studentName'],
      'ক্লাস':['class','className','শ্রেণী','শ্রেনী'],
      'শ্রেণী':['class','className','শ্রেণী'],
      'রোল':['roll','rollNo','Roll'],
      'ফোন':['phone','mobile','phoneNumber','মোবাইল'],
      'মোবাইল':['phone','mobile'],
      'তারিখ':['date','createdAt','_pageDate'],
      'স্ট্যাটাস':['status','অবস্থা'],
      'অবস্থা':['status'],
      'বিষয়':['subject'],
      'পদবি':['designation'],
      'ঠিকানা':['address'],
      'পরিমাণ':['amount','total'],
      'টাকা':['amount','salary','total'],
      'বেতন':['salary','amount'],
      'ইমেইল':['email'],
      'সেশন':['session','year'],
      'বিভাগ':['section','group'],
      'আইডি':['idNo','studentId','id']
    };
    for (const [k, keys] of Object.entries(map)) {
      if (h.includes(k.toLowerCase()) || header.includes(k)) {
        for (const kk of keys) { if (item[kk] != null && item[kk] !== '') return item[kk]; }
      }
    }
    // fuzzy: find any item key that appears in header or vice versa
    for (const [k,v] of Object.entries(item)) {
      if (v == null || k === 'id' || k === 'createdAt' || k === 'updatedAt' || k === '_page') continue;
      if (header.includes(k) || k.includes(header)) return v;
    }
    return '';
  }

  async function bindList({resource, tableSel, cols, emptyMsg='কোনো তথ্য নেই', filterFn}) {
    const table = q(tableSel) || q('table');
    if (!table) return;
    const tbody = table.querySelector('tbody');
    if (!tbody) return;
    async function load() {
      try {
        const r = await api('/api/' + resource, { method: 'GET', headers: {} });
        let items = r.items || [];
        if (filterFn) items = items.filter(filterFn);
        if (!items.length) {
          const colCount = (table.querySelectorAll('thead th, thead td').length) || cols.length + 2;
          tbody.innerHTML = `<tr><td colspan="${colCount}" style="text-align:center;padding:16px">${emptyMsg}</td></tr>`;
          return;
        }
        const headers = getHeaders(table);
        tbody.innerHTML = items.map((item, i) => {
          if (headers.length > 0) {
            return `<tr>${headers.map((h, idx) => {
              const hl = h.toLowerCase();
              if (hl === '#' || hl === 'sl' || hl === 'ক্রমিক' || h === 'ক্রম') return `<td>${i+1}</td>`;
              if (hl.includes('action') || h.includes('কার্যক্রম') || h.includes('অ্যাকশন')) return `<td><button class="btn-del" data-id="${item.id}" style="cursor:pointer;border:none;background:#dc2626;color:#fff;padding:4px 8px;border-radius:4px;font-size:11px">মুছুন</button></td>`;
              const v = cellValue(item, h);
              return `<td>${v ?? ''}</td>`;
            }).join('')}</tr>`;
          }
          return `<tr><td>${i+1}</td>${cols.map(c=>`<td>${item[c]??''}</td>`).join('')}<td><button class="btn-del" data-id="${item.id}" style="cursor:pointer">মুছুন</button></td></tr>`;
        }).join('');
        tbody.querySelectorAll('.btn-del').forEach(btn => {
          btn.addEventListener('click', async () => {
            if (!confirm('মুছে ফেলবেন?')) return;
            try {
              await api('/api/' + resource + '/' + btn.dataset.id, { method: 'DELETE' });
              toast('মুছে ফেলা হয়েছে');
              load();
            } catch(e){ toast('মুছতে সমস্যা হয়েছে'); }
          });
        });
      } catch (e) { console.warn('load failed', resource, e); }
    }
    load();
    return { reload: load };
  }

  async function saveResource(resource, form, redirect) {
    const data = collectForm(form);
    data._page = path;
    // also add a sensible name/title fallback
    if (!data.name && !data.title) {
      const firstText = qa('input[type="text"],input:not([type])', form)[0];
      if (firstText && firstText.value) data.name = firstText.value.trim();
    }
    await api('/api/' + resource, { method: 'POST', body: JSON.stringify(data) });
    toast('সংরক্ষণ করা হয়েছে');
    if (redirect) location.href = redirect;
    else form.reset();
  }

  function bindForm({resource, formSel, successMsg='সংরক্ষণ করা হয়েছে', redirect}) {
    const form = q(formSel) || q('form');
    if (!form) return;
    if (path === '/login') return;
    const handler = async (e) => {
      if (e) e.preventDefault();
      try {
        const data = collectForm(form);
        data._page = path;
        if (!data.name && !data.title) {
          const firstText = qa('input[type="text"],input:not([type])', form)[0];
          if (firstText && firstText.value) data.name = firstText.value.trim();
        }
        await api('/api/' + resource, { method: 'POST', body: JSON.stringify(data) });
        toast(successMsg);
        if (redirect) location.href = redirect;
        else { try{ form.reset(); }catch{} }
      } catch (err) { toast(err.message || 'ত্রুটি হয়েছে'); }
    };
    form.addEventListener('submit', handler);
    // bind save-like buttons (including type=button)
    qa('button, input[type="button"], .btn, .btn-primary, .save-btn', form).forEach(btn => {
      const t = norm(btn.textContent || btn.value || '');
      if (/সংরক্ষণ|সেভ|Save|Submit|জমা|যোগ করুন|Add|আপডেট|Update/.test(t)) {
        if (btn.type === 'submit') return;
        btn.addEventListener('click', handler);
      }
    });

    // also bind save-like buttons that are not submit
    qa('button, .btn, .btn-primary, .save-btn', form.closest('main') || document).forEach(btn => {
      if (btn.type === 'submit') return;
      const t = norm(btn.textContent);
      if (/সংরক্ষণ|সেভ|Save|Submit|জমা|যোগ করুন|Add/.test(t)) {
        btn.addEventListener('click', async (e) => {
          if (btn.closest('form')) return; // form submit will handle
          e.preventDefault();
          try { await saveResource(resource, form, redirect); } catch(err){ toast(err.message || 'ত্রুটি হয়েছে'); }
        });
      }
    });
  }

  async function wirePage() {
    await loadDashboard();

    // Students
    if (path === '/student-list') bindList({ resource: 'students', tableSel: 'table', cols: ['name','class','roll','phone','status'] });
    if (path === '/student-admission-form' || path === '/student-admission-fill') bindForm({ resource: 'students', successMsg: 'শিক্ষার্থী সংরক্ষণ হয়েছে', redirect: '/student-list' });
    if (path === '/student-promotion') bindList({ resource: 'students', tableSel: 'table', cols: ['name','class','roll','session'] });
    if (path === '/student-attendance' || path === '/student-attendance-2' || path === '/student-attendance-book') { bindForm({ resource: 'attendance', successMsg: 'হাজিরা সংরক্ষণ হয়েছে' }); bindList({ resource: 'attendance', tableSel: 'table', cols: ['name','class','date','status'] }); }
    if (path === '/attendance-report') bindList({ resource: 'attendance', tableSel: 'table', cols: ['date','class','name','status'] });
    if (path === '/admission-register') bindList({ resource: 'students', tableSel: 'table', cols: ['name','class','date','status'] });

    // Teachers
    if (path === '/teacher-staff-list') bindList({ resource: 'teachers', tableSel: 'table', cols: ['name','designation','phone','subject','status'] });
    if (path === '/teacher-add') bindForm({ resource: 'teachers', successMsg: 'শিক্ষক/স্টাফ সংরক্ষণ হয়েছে', redirect: '/teacher-staff-list' });
    if (path === '/teacher-attendance') { bindForm({ resource: 'teacher-attendance', successMsg: 'হাজিরা সংরক্ষণ হয়েছে' }); bindList({ resource: 'teacher-attendance', tableSel: 'table', cols: ['name','date','status'] }); }
    if (path === '/teacher-salary') { bindList({ resource: 'teachers', tableSel: 'table', cols: ['name','designation','salary','status'] }); bindForm({ resource: 'teachers', successMsg: 'বেতন তথ্য সংরক্ষণ হয়েছে' }); }
    if (path === '/teacher-subjects') bindList({ resource: 'teachers', tableSel: 'table', cols: ['name','subject','class'] });
    if (path === '/teacher-tasks') { bindForm({ resource: 'notifications', successMsg: 'কাজ সংরক্ষণ হয়েছে' }); bindList({ resource: 'notifications', tableSel: 'table', cols: ['title','date','status'] }); }
    if (path === '/teacher-monthly-report') bindList({ resource: 'teacher-attendance', tableSel: 'table', cols: ['name','month','present','absent'] });

    // Academic
    if (path === '/class-management') { bindForm({ resource: 'classes', successMsg: 'ক্লাস সংরক্ষণ হয়েছে' }); bindList({ resource: 'classes', tableSel: 'table', cols: ['name','section','teacher'] }); }
    if (path === '/class-setup') { bindForm({ resource: 'classes', successMsg: 'শ্রেণী সংরক্ষণ হয়েছে' }); bindList({ resource: 'classes', tableSel: 'table', cols: ['name','section'] }); }
    if (path === '/subject-class-management') { bindForm({ resource: 'subjects', successMsg: 'বিষয় সংরক্ষণ হয়েছে' }); bindList({ resource: 'subjects', tableSel: 'table', cols: ['name','class','code'] }); }
    if (path === '/class-routine') { bindForm({ resource: 'routines', successMsg: 'রুটিন সংরক্ষণ হয়েছে' }); bindList({ resource: 'routines', tableSel: 'table', cols: ['class','day','subject','time'] }); }
    if (path === '/syllabus') { bindForm({ resource: 'subjects', successMsg: 'সিলেবাস সংরক্ষণ হয়েছে' }); bindList({ resource: 'subjects', tableSel: 'table', cols: ['name','class','book'] }); }
    if (path === '/notice-board') { bindForm({ resource: 'notices', successMsg: 'নোটিশ সংরক্ষণ হয়েছে' }); bindList({ resource: 'notices', tableSel: 'table', cols: ['title','date','status'] }); }
    if (path === '/academic-sessions') { bindForm({ resource: 'sessions', successMsg: 'সেশন সংরক্ষণ হয়েছে' }); bindList({ resource: 'sessions', tableSel: 'table', cols: ['name','start','end','status'] }); }
    if (path === '/homework') { bindForm({ resource: 'homework', successMsg: 'হোমওয়ার্ক সংরক্ষণ হয়েছে' }); bindList({ resource: 'homework', tableSel: 'table', cols: ['title','class','subject','dueDate'] }); }

    // Exams
    if (path === '/exam-management') { bindForm({ resource: 'exams', successMsg: 'পরীক্ষা সংরক্ষণ হয়েছে' }); bindList({ resource: 'exams', tableSel: 'table', cols: ['name','class','date','status'] }); }
    if (path === '/exam-enrollment') { bindForm({ resource: 'exam-enrollments', successMsg: 'এনরোলমেন্ট সংরক্ষণ হয়েছে' }); bindList({ resource: 'exam-enrollments', tableSel: 'table', cols: ['student','exam','roll','class'] }); }
    if (path === '/exam-routine') { bindForm({ resource: 'exam-routines', successMsg: 'সময়সূচি সংরক্ষণ হয়েছে' }); bindList({ resource: 'exam-routines', tableSel: 'table', cols: ['exam','subject','date','time'] }); }
    if (path === '/exam-marks-entry') bindForm({ resource: 'marks', successMsg: 'নম্বর সংরক্ষণ হয়েছে' });
    if (path === '/exam-result-sheet' || path === '/class-marksheet' || path === '/annual-marksheet' || path === '/grade-result' || path === '/result-search' || path === '/past-exam-info') bindList({ resource: 'results', tableSel: 'table', cols: ['student','exam','class','gpa','status'] });
    if (path === '/admit-card') bindList({ resource: 'exam-enrollments', tableSel: 'table', cols: ['student','exam','roll','class'] });
    if (path === '/question-papers') { bindForm({ resource: 'exams', successMsg: 'প্রশ্নপত্র তথ্য সংরক্ষণ হয়েছে' }); bindList({ resource: 'exams', tableSel: 'table', cols: ['name','class','subject','date'] }); }
    if (path === '/seat-plan') { bindForm({ resource: 'exams', successMsg: 'সিট প্ল্যান সংরক্ষণ হয়েছে' }); bindList({ resource: 'exams', tableSel: 'table', cols: ['exam','room','class'] }); }
    if (path === '/board-exam' || path === '/board-form-manage' || path === '/befaq-board-form') { bindForm({ resource: 'board-forms', successMsg: 'বোর্ড ফরম সংরক্ষণ হয়েছে' }); bindList({ resource: 'board-forms', tableSel: 'table', cols: ['name','board','year','status'] }); }

    // Fees & accounts
    if (path === '/fee-types' || path === '/fee-types-2') { bindForm({ resource: 'fee-types', successMsg: 'ফি ধরন সংরক্ষণ হয়েছে' }); bindList({ resource: 'fee-types', tableSel: 'table', cols: ['name','amount','frequency'] }); }
    if (path === '/invoice-fill' || path === '/invoice-custom' || path === '/invoice-bulk') { bindForm({ resource: 'invoices', successMsg: 'ইনভয়েস সংরক্ষণ হয়েছে' }); bindList({ resource: 'invoices', tableSel: 'table', cols: ['student','month','amount','due','status'] }); }
    if (path === '/due-fees' || path === '/fee-collection-report') bindList({ resource: 'invoices', tableSel: 'table', cols: ['student','month','amount','due','status'] });
    if (path === '/receipt-search') bindList({ resource: 'payments', tableSel: 'table', cols: ['receipt','student','amount','date'] });
    if (path === '/accounts-cashbook') { bindForm({ resource: 'expenses', successMsg: 'লেনদেন সংরক্ষণ হয়েছে' }); bindList({ resource: 'expenses', tableSel: 'table', cols: ['type','category','amount','date','note'] }); }
    if (path === '/muhasaba-entry') { bindForm({ resource: 'income', successMsg: 'মুহাসাবা এন্ট্রি সংরক্ষণ হয়েছে' }); bindList({ resource: 'income', tableSel: 'table', cols: ['date','category','amount','note'] }); }
    if (path === '/muhasaba-report') bindList({ resource: 'income', tableSel: 'table', cols: ['date','category','amount','note'] });

    // Online admission
    if (path === '/online-admission') bindForm({ resource: 'admissions', successMsg: 'আবেদন জমা হয়েছে' });
    if (path === '/online-admission-manage') bindList({ resource: 'admissions', tableSel: 'table', cols: ['name','class','phone','date','status'] });
    if (path === '/online-admission-cancelled') bindList({ resource: 'admissions', tableSel: 'table', cols: ['name','class','phone','status'], filterFn: (x)=> (x.status||'').toLowerCase().includes('cancel') || (x.status||'').includes('বাতিল') });

    // Communication
    if (path === '/sms-management' || path === '/voice-sms') { bindForm({ resource: 'sms', successMsg: 'এসএমএস সংরক্ষণ হয়েছে' }); bindList({ resource: 'sms', tableSel: 'table', cols: ['to','message','date','status'] }); }
    if (path === '/notifications') { bindForm({ resource: 'notifications', successMsg: 'নোটিফিকেশন সংরক্ষণ হয়েছে' }); bindList({ resource: 'notifications', tableSel: 'table', cols: ['title','type','date'] }); }

    // Library
    if (path === '/library-books') { bindForm({ resource: 'books', successMsg: 'বই সংরক্ষণ হয়েছে' }); bindList({ resource: 'books', tableSel: 'table', cols: ['title','author','category','copies'] }); }
    if (path === '/library-categories') { bindForm({ resource: 'book-categories', successMsg: 'ক্যাটাগরি সংরক্ষণ হয়েছে' }); bindList({ resource: 'book-categories', tableSel: 'table', cols: ['name','description'] }); }
    if (path === '/library-issue') { bindForm({ resource: 'book-issues', successMsg: 'ইস্যু সংরক্ষণ হয়েছে' }); bindList({ resource: 'book-issues', tableSel: 'table', cols: ['book','student','issueDate','status'] }); }
    if (path === '/library-issued-list') bindList({ resource: 'book-issues', tableSel: 'table', cols: ['book','student','issueDate','returnDate','status'] });

    // Events
    if (path === '/events-dashboard') bindList({ resource: 'events', tableSel: 'table', cols: ['name','date','location','status'] });
    if (path === '/event-add') bindForm({ resource: 'events', successMsg: 'ইভেন্ট সংরক্ষণ হয়েছে', redirect: '/events-dashboard' });
    if (path === '/events-config') bindForm({ resource: 'settings', successMsg: 'কনফিগারেশন সংরক্ষণ হয়েছে' });

    // Others
    if (path === '/settings') bindForm({ resource: 'settings', successMsg: 'সেটিংস সংরক্ষণ হয়েছে' });
    if (path === '/donor-list') { bindForm({ resource: 'donors', successMsg: 'দাতা সংরক্ষণ হয়েছে' }); bindList({ resource: 'donors', tableSel: 'table', cols: ['name','phone','amount','date'] }); }
    if (path === '/certificate-create') { bindForm({ resource: 'certificates', successMsg: 'প্রত্যয়ন পত্র তৈরি হয়েছে' }); bindList({ resource: 'certificates', tableSel: 'table', cols: ['name','type','date'] }); }
    if (path === '/bulk-id-generation') bindList({ resource: 'students', tableSel: 'table', cols: ['name','class','roll','id'] });
    if (path === '/online-payment') bindList({ resource: 'payments', tableSel: 'table', cols: ['student','amount','method','date','status'] });
    if (path === '/website-link') bindForm({ resource: 'settings', successMsg: 'লিংক সংরক্ষণ হয়েছে' });
    if (path === '/subscription') bindList({ resource: 'settings', tableSel: 'table', cols: ['plan','status','date'] });
    if (path === '/referral-dashboard' || path === '/referral-withdraw' || path === '/referral-list') bindList({ resource: 'settings', tableSel: 'table', cols: ['name','phone','amount','status'] });
    if (path === '/help-desk') { bindForm({ resource: 'notifications', successMsg: 'মেসেজ পাঠানো হয়েছে' }); bindList({ resource: 'notifications', tableSel: 'table', cols: ['title','date','status'] }); }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (path === '/login') return;
    wirePage().catch(console.error);
  });
})();
