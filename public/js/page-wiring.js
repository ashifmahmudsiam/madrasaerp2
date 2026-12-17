(function () {
  const api = window.appApi;
  const toast = window.appToast || ((m)=>console.log(m));
  const path = location.pathname.replace(/\/$/, '') || '/dashboard';

  function q(sel, root=document) { return root.querySelector(sel); }
  function qa(sel, root=document) { return Array.from(root.querySelectorAll(sel)); }
  function val(sel, root=document) { const el = q(sel, root); return el ? el.value.trim() : ''; }
  function setText(sel, text) { const el = q(sel); if (el) el.textContent = text; }

  async function loadDashboard() {
    if (path !== '/dashboard' && path !== '/dashboard-submenu') return;
    try {
      const r = await api('/api/dashboard/summary', { method: 'GET', headers: {} });
      const s = r.summary || {};
      // best-effort: update any elements that show big numbers in stat cards
      // Many cards have .number/.count/h2/h3; we update by looking for labels
      const cards = qa('.card, .stat-card, .overview-card, .box, .info-card');
      cards.forEach(card => {
        const t = card.textContent || '';
        const numEl = card.querySelector('h2, h3, .count, .number, .value, .amount');
        if (!numEl) return;
        if (t.includes('শিক্ষার্থী') && s.students != null) numEl.textContent = s.students;
        else if (t.includes('শিক্ষক') && s.teachers != null) numEl.textContent = s.teachers;
        else if (t.includes('ইনভয়েস') && s.invoices != null) numEl.textContent = s.invoices;
        else if ((t.includes('বকেয়া') || t.includes('বাকি')) && s.totalDue != null) numEl.textContent = s.totalDue;
        else if ((t.includes('আদায়') || t.includes('পেমেন্ট')) && s.totalPaid != null) numEl.textContent = s.totalPaid;
      });
    } catch (e) { /* ignore */ }
  }

  function tableRows(items, cols) {
    return items.map((item, i) => `<tr>
      <td>${i+1}</td>
      ${cols.map(c => `<td>${item[c] ?? ''}</td>`).join('')}
      <td><button class="btn-del" data-id="${item.id}" style="cursor:pointer">মুছুন</button></td>
    </tr>`).join('');
  }

  async function bindList({resource, tableSel, cols, emptyMsg='কোনো তথ্য নেই'}) {
    const table = q(tableSel) || q('table');
    if (!table) return;
    const tbody = table.querySelector('tbody');
    if (!tbody) return;
    async function load() {
      try {
        const r = await api('/api/' + resource, { method: 'GET', headers: {} });
        const items = r.items || [];
        if (!items.length) { tbody.innerHTML = `<tr><td colspan="20" style="text-align:center">${emptyMsg}</td></tr>`; return; }
        // if table has existing static rows, replace with dynamic
        tbody.innerHTML = tableRows(items, cols);
        tbody.querySelectorAll('.btn-del').forEach(btn => {
          btn.addEventListener('click', async () => {
            if (!confirm('মুছে ফেলবেন?')) return;
            await api('/api/' + resource + '/' + btn.dataset.id, { method: 'DELETE' });
            toast('মুছে ফেলা হয়েছে');
            load();
          });
        });
      } catch (e) { console.warn('load failed', resource, e); }
    }
    load();
    return { reload: load };
  }

  function collectForm(form) {
    const data = {};
    qa('input,select,textarea', form).forEach(el => {
      const key = el.name || el.id || el.placeholder || el.getAttribute('data-field');
      if (!key) return;
      if (el.type === 'checkbox') data[key] = el.checked;
      else data[key] = el.value;
    });
    return data;
  }

  async function bindForm({resource, formSel, successMsg='সংরক্ষণ করা হয়েছে', redirect}) {
    const form = q(formSel) || q('form');
    if (!form) return;
    // avoid double-binding login
    if (path === '/login') return;
    form.addEventListener('submit', async (e) => {
      // only intercept if it looks like a data form (not search)
      const method = (form.getAttribute('method') || '').toLowerCase();
      if (method === 'get') return;
      e.preventDefault();
      const data = collectForm(form);
      data._page = path;
      try {
        await api('/api/' + resource, { method: 'POST', body: JSON.stringify(data) });
        toast(successMsg);
        if (redirect) location.href = redirect;
        else form.reset();
      } catch (err) { toast(err.message || 'ত্রুটি হয়েছে'); }
    });
  }

  async function wirePage() {
    await loadDashboard();

    // Students
    if (path === '/student-list') bindList({ resource: 'students', tableSel: 'table', cols: ['name','class','roll','phone','status'] });
    if (path === '/student-admission-form' || path === '/student-admission-fill') bindForm({ resource: 'students', successMsg: 'শিক্ষার্থী সংরক্ষণ হয়েছে', redirect: '/student-list' });
    if (path === '/student-promotion') bindList({ resource: 'students', tableSel: 'table', cols: ['name','class','roll','session'] });
    if (path === '/student-attendance' || path === '/student-attendance-2' || path === '/student-attendance-book') bindForm({ resource: 'attendance', successMsg: 'হাজিরা সংরক্ষণ হয়েছে' });
    if (path === '/attendance-report') bindList({ resource: 'attendance', tableSel: 'table', cols: ['date','class','student','status'] });
    if (path === '/admission-register') bindList({ resource: 'admissions', tableSel: 'table', cols: ['name','class','date','status'] });

    // Teachers
    if (path === '/teacher-staff-list') bindList({ resource: 'teachers', tableSel: 'table', cols: ['name','designation','phone','subject','status'] });
    if (path === '/teacher-add') bindForm({ resource: 'teachers', successMsg: 'শিক্ষক সংরক্ষণ হয়েছে', redirect: '/teacher-staff-list' });
    if (path === '/teacher-attendance') bindForm({ resource: 'teacher-attendance', successMsg: 'হাজিরা সংরক্ষণ হয়েছে' });
    if (path === '/teacher-salary') bindList({ resource: 'teachers', tableSel: 'table', cols: ['name','designation','salary','status'] });
    if (path === '/teacher-subjects') bindList({ resource: 'teachers', tableSel: 'table', cols: ['name','subject','class'] });
    if (path === '/teacher-tasks') bindForm({ resource: 'notifications', successMsg: 'কাজ সংরক্ষণ হয়েছে' });
    if (path === '/teacher-monthly-report') bindList({ resource: 'teacher-attendance', tableSel: 'table', cols: ['name','month','present','absent'] });

    // Academic
    if (path === '/class-management') { bindForm({ resource: 'classes', successMsg: 'ক্লাস সংরক্ষণ হয়েছে' }); bindList({ resource: 'classes', tableSel: 'table', cols: ['name','section','teacher'] }); }
    if (path === '/class-setup') { bindForm({ resource: 'classes', successMsg: 'শ্রেণী সংরক্ষণ হয়েছে' }); }
    if (path === '/subject-class-management') { bindForm({ resource: 'subjects', successMsg: 'বিষয় সংরক্ষণ হয়েছে' }); bindList({ resource: 'subjects', tableSel: 'table', cols: ['name','class','code'] }); }
    if (path === '/class-routine') bindForm({ resource: 'routines', successMsg: 'রুটিন সংরক্ষণ হয়েছে' });
    if (path === '/syllabus') bindForm({ resource: 'subjects', successMsg: 'সিলেবাস সংরক্ষণ হয়েছে' });
    if (path === '/notice-board') { bindForm({ resource: 'notices', successMsg: 'নোটিশ সংরক্ষণ হয়েছে' }); bindList({ resource: 'notices', tableSel: 'table', cols: ['title','date','status'] }); }
    if (path === '/academic-sessions') { bindForm({ resource: 'sessions', successMsg: 'সেশন সংরক্ষণ হয়েছে' }); bindList({ resource: 'sessions', tableSel: 'table', cols: ['name','start','end','status'] }); }
    if (path === '/homework') { bindForm({ resource: 'homework', successMsg: 'হোমওয়ার্ক সংরক্ষণ হয়েছে' }); bindList({ resource: 'homework', tableSel: 'table', cols: ['title','class','subject','dueDate'] }); }

    // Exams
    if (path === '/exam-management') { bindForm({ resource: 'exams', successMsg: 'পরীক্ষা সংরক্ষণ হয়েছে' }); bindList({ resource: 'exams', tableSel: 'table', cols: ['name','class','date','status'] }); }
    if (path === '/exam-enrollment') bindForm({ resource: 'exam-enrollments', successMsg: 'এনরোলমেন্ট সংরক্ষণ হয়েছে' });
    if (path === '/exam-routine') bindForm({ resource: 'exam-routines', successMsg: 'সময়সূচি সংরক্ষণ হয়েছে' });
    if (path === '/exam-marks-entry') bindForm({ resource: 'marks', successMsg: 'নম্বর সংরক্ষণ হয়েছে' });
    if (path === '/exam-result-sheet' || path === '/class-marksheet' || path === '/annual-marksheet' || path === '/grade-result' || path === '/result-search' || path === '/past-exam-info') bindList({ resource: 'results', tableSel: 'table', cols: ['student','exam','class','gpa','status'] });
    if (path === '/admit-card') bindList({ resource: 'exam-enrollments', tableSel: 'table', cols: ['student','exam','roll','class'] });
    if (path === '/question-papers') bindForm({ resource: 'exams', successMsg: 'প্রশ্নপত্র তথ্য সংরক্ষণ হয়েছে' });
    if (path === '/seat-plan') bindForm({ resource: 'exams', successMsg: 'সিট প্ল্যান সংরক্ষণ হয়েছে' });
    if (path === '/board-exam' || path === '/board-form-manage' || path === '/befaq-board-form') { bindForm({ resource: 'board-forms', successMsg: 'বোর্ড ফরম সংরক্ষণ হয়েছে' }); bindList({ resource: 'board-forms', tableSel: 'table', cols: ['name','board','year','status'] }); }

    // Fees & accounts
    if (path === '/fee-types' || path === '/fee-types-2') { bindForm({ resource: 'fee-types', successMsg: 'ফি ধরন সংরক্ষণ হয়েছে' }); bindList({ resource: 'fee-types', tableSel: 'table', cols: ['name','amount','frequency'] }); }
    if (path === '/invoice-fill' || path === '/invoice-custom' || path === '/invoice-bulk') { bindForm({ resource: 'invoices', successMsg: 'ইনভয়েস সংরক্ষণ হয়েছে' }); }
    if (path === '/due-fees' || path === '/fee-collection-report') bindList({ resource: 'invoices', tableSel: 'table', cols: ['student','month','amount','due','status'] });
    if (path === '/receipt-search') bindList({ resource: 'payments', tableSel: 'table', cols: ['receipt','student','amount','date'] });
    if (path === '/accounts-cashbook') { bindForm({ resource: 'expenses', successMsg: 'লেনদেন সংরক্ষণ হয়েছে' }); bindList({ resource: 'expenses', tableSel: 'table', cols: ['type','category','amount','date','note'] }); }
    if (path === '/muhasaba-entry') bindForm({ resource: 'income', successMsg: 'মুহাসাবা এন্ট্রি সংরক্ষণ হয়েছে' });
    if (path === '/muhasaba-report') bindList({ resource: 'income', tableSel: 'table', cols: ['date','category','amount','note'] });

    // Online admission
    if (path === '/online-admission') bindForm({ resource: 'admissions', successMsg: 'আবেদন জমা হয়েছে' });
    if (path === '/online-admission-manage') bindList({ resource: 'admissions', tableSel: 'table', cols: ['name','class','phone','date','status'] });
    if (path === '/online-admission-cancelled') bindList({ resource: 'admissions', tableSel: 'table', cols: ['name','class','phone','status'] });

    // Communication
    if (path === '/sms-management' || path === '/voice-sms') { bindForm({ resource: 'sms', successMsg: 'এসএমএস সংরক্ষণ হয়েছে' }); bindList({ resource: 'sms', tableSel: 'table', cols: ['to','message','date','status'] }); }
    if (path === '/notifications') { bindForm({ resource: 'notifications', successMsg: 'নোটিফিকেশন সংরক্ষণ হয়েছে' }); bindList({ resource: 'notifications', tableSel: 'table', cols: ['title','type','date'] }); }

    // Library
    if (path === '/library-books') { bindForm({ resource: 'books', successMsg: 'বই সংরক্ষণ হয়েছে' }); bindList({ resource: 'books', tableSel: 'table', cols: ['title','author','category','copies'] }); }
    if (path === '/library-categories') { bindForm({ resource: 'book-categories', successMsg: 'ক্যাটাগরি সংরক্ষণ হয়েছে' }); bindList({ resource: 'book-categories', tableSel: 'table', cols: ['name','description'] }); }
    if (path === '/library-issue') bindForm({ resource: 'book-issues', successMsg: 'ইস্যু সংরক্ষণ হয়েছে' });
    if (path === '/library-issued-list') bindList({ resource: 'book-issues', tableSel: 'table', cols: ['book','student','issueDate','returnDate','status'] });

    // Events
    if (path === '/events-dashboard') bindList({ resource: 'events', tableSel: 'table', cols: ['name','date','location','status'] });
    if (path === '/event-add') bindForm({ resource: 'events', successMsg: 'ইভেন্ট সংরক্ষণ হয়েছে', redirect: '/events-dashboard' });
    if (path === '/events-config') bindForm({ resource: 'settings', successMsg: 'কনফিগারেশন সংরক্ষণ হয়েছে' });

    // Others
    if (path === '/settings') bindForm({ resource: 'settings', successMsg: 'সেটিংস সংরক্ষণ হয়েছে' });
    if (path === '/donor-list') { bindForm({ resource: 'donors', successMsg: 'দাতা সংরক্ষণ হয়েছে' }); bindList({ resource: 'donors', tableSel: 'table', cols: ['name','phone','amount','date'] }); }
    if (path === '/certificate-create') bindForm({ resource: 'certificates', successMsg: 'প্রত্যয়ন পত্র তৈরি হয়েছে' });
    if (path === '/bulk-id-generation') bindList({ resource: 'students', tableSel: 'table', cols: ['name','class','roll','id'] });
    if (path === '/online-payment') bindList({ resource: 'payments', tableSel: 'table', cols: ['student','amount','method','date','status'] });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (path === '/login') return;
    wirePage().catch(console.error);
  });
})();
