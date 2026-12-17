import os, re, json, hashlib, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'public' / 'pages_src'
OUT_PAGES = ROOT / 'public' / 'pages'
OUT_CSS = ROOT / 'public' / 'css' / 'pages'
MANIFEST = ROOT / 'data' / 'pages-manifest.json'

OUT_PAGES.mkdir(parents=True, exist_ok=True)
OUT_CSS.mkdir(parents=True, exist_ok=True)
MANIFEST.parent.mkdir(parents=True, exist_ok=True)

SLUGS = {
    'লগইন পেজ.html': 'login',
    'dashboard1.html': 'dashboard',
    'dashboard_with_submanu.html': 'dashboard-submenu',
    'homework.html': 'homework',
    'class রুটিন মেনেজমেন্ট.html': 'class-routine',
    'ক্লাশ মেনেজমেন্ট.html': 'class-management',
    'শ্রেনী ব্রবস্থাপনা.html': 'class-setup',
    'বিষয় ও শ্রেনী ব্যবস্থাপনা.html': 'subject-class-management',
    'পাঠ্য নেসাব.html': 'syllabus',
    'নোটিশ বোর্ড ব্যবস্থাপনা.html': 'notice-board',
    'একাডেমিক শিক্ষাবর্ষ ব্যস্থাপনা.html': 'academic-sessions',
    'শিক্ষার্থি ভর্তি ফরম.html': 'student-admission-form',
    'শিক্ষার্থি ভর্তি ফরম পূরন.html': 'student-admission-fill',
    'শিক্ষার্থী তালিকা.html': 'student-list',
    'শিক্ষার্থি প্রমোশন.html': 'student-promotion',
    'শিক্ষাথি হাজিরা.html': 'student-attendance',
    'শিক্ষার্থি হাজিরা.html': 'student-attendance-2',
    'শিক্ষার্থী হাজিরা বই.html': 'student-attendance-book',
    'হাজিরা রিপোর্ট.html': 'attendance-report',
    'ভর্তি রেজিস্টেশন খাতা.html': 'admission-register',
    'অনলাই ভর্তি.html': 'online-admission',
    'অনলাইন ভর্তি আবেদন ব্যবস্থাপনা.html': 'online-admission-manage',
    'অনলাইন ভর্তি  বাতিলকৃত.html': 'online-admission-cancelled',
    'নতুন শিক্ষক যোগ করুন.html': 'teacher-add',
    'নিবন্ধিত শিক্ষক ও স্টাফ তালিকা.html': 'teacher-staff-list',
    'শিক্ষকদের দৈনিক হাজিরা.html': 'teacher-attendance',
    'শিক্ষক বেতন তালিকা.html': 'teacher-salary',
    'শিক্ষক ও তাদের বিষয়সমূ.html': 'teacher-subjects',
    'শিক্ষকদের কাজের ব্যবস্থাপনা.html': 'teacher-tasks',
    'শিক্ষকদের মাসিক কাজের রিপোর্ট.html': 'teacher-monthly-report',
    'পরীক্ষা ব্যবস্থাপনা.html': 'exam-management',
    'পরীক্ষার্থী এনরোলমেন্ট.html': 'exam-enrollment',
    'পরীক্ষার সময়সূচি.html': 'exam-routine',
    'পরিক্ষার নম্বর প্রদান.html': 'exam-marks-entry',
    'পরীক্ষার রেজাল্ট সিট.html': 'exam-result-sheet',
    'ক্লাসের সকল শিক্ষার্থীর মার্কশিট.html': 'class-marksheet',
    'বার্ষিক মার্কশিট.html': 'annual-marksheet',
    'প্রবেশপত্র.html': 'admit-card',
    'প্রশ্নপত্র ব্যবস্থাপনা.html': 'question-papers',
    'ফলাফল অনুসন্ধান.html': 'result-search',
    'গ্রেড ভিত্তিক রেজাল্ট.html': 'grade-result',
    'বিগত পরীক্ষার তথ্য.html': 'past-exam-info',
    'সিট প্ল্যান ও হল ব্যবস্থাপনা.html': 'seat-plan',
    'বোর্ড পরীক্ষা.html': 'board-exam',
    'বোর্ড ফরম ব্যবস্থাপনা.html': 'board-form-manage',
    'বেফাক বোর্ড ফরম তৈরী.html': 'befaq-board-form',
    'ফি ধরন ব্যবস্থাপনা.html': 'fee-types',
    "ফি'র ধরন ব্যবস্থাপনা.html": 'fee-types-2',
    'ইনভয়েস তথ্য পূরণ করুন.html': 'invoice-fill',
    'একক কাস্টম ইনভয়েস তৈরি.html': 'invoice-custom',
    'মাসিক বাল্ক ইনভয়েস জেনারেট.html': 'invoice-bulk',
    'বাকয়া ফি তালিকা ও কালেকশন.html': 'due-fees',
    'ফি আদায় ও বকেয়া রিপোর্ট.html': 'fee-collection-report',
    'রশিদ খুঁজুন.html': 'receipt-search',
    'হিসাব ব্যবস্থাপনা ও ক্যাশবুক.html': 'accounts-cashbook',
    'মুহাসাবা এন্টি.html': 'muhasaba-entry',
    'মুহাসাবা রিপোর্ট.html': 'muhasaba-report',
    'এসএমএস ব্যবস্থাপনা ও অটোমেশন.html': 'sms-management',
    'ভয়েস এসএমএস.html': 'voice-sms',
    'নোটিফিকেশন ও অ্যালার্ট ব্যবস্থাপনা.html': 'notifications',
    'বই ও কিতাব ব্যবস্থাপনা.html': 'library-books',
    'বইয়ের ক্যাটাগরি ব্যবস্থাপনা.html': 'library-categories',
    'কিতাব ইস্যু করুন.html': 'library-issue',
    'চলমান ইস্যু ও ফেরত ব্যবস্থাপনা.html': 'library-issued-list',
    'ইভেন্ট ম্যানেজমেন্ট ড্যাশবোর্ড.html': 'events-dashboard',
    'ইভেন্ট মডিউল কনফিগারেশ.html': 'events-config',
    'নতুন ইভেন্ট যোগ করুন.html': 'event-add',
    'সাধারণ ও সিকিউরিটি সেটিংস.html': 'settings',
    'আপনার মাদরাসার ওয়েবসাইট লিংক.html': 'website-link',
    'বর্তমান সাবস্ক্রিপশন.html': 'subscription',
    'রেফারেল ড্যাশবোর্ড.html': 'referral-dashboard',
    'রেফারেল ড্যাশবোর্ড টাকা উত্তলন.html': 'referral-withdraw',
    'রেফারেল লিষ্ট.html': 'referral-list',
    'হেল্প ডেস্ক.html': 'help-desk',
    'অনলাইন পেমেন্ট.html': 'online-payment',
    'প্রত্যয়ন পত্র তৈরি করুন.html': 'certificate-create',
    'দাতা সদস্য তালিকা.html': 'donor-list',
    'বাল্ক আইডি জেনারেশন.html': 'bulk-id-generation',
}

def slugify(name):
    if name in SLUGS:
        return SLUGS[name]
    base = os.path.splitext(name)[0]
    h = hashlib.md5(base.encode()).hexdigest()[:8]
    return 'page-' + h

manifest = []
for fname in sorted(os.listdir(SRC)):
    if not fname.endswith('.html'):
        continue
    slug = slugify(fname)
    html = (SRC / fname).read_text(encoding='utf-8', errors='ignore')
    styles = re.findall(r'<style[^>]*>(.*?)</style>', html, flags=re.DOTALL|re.IGNORECASE)
    css_content = '\n\n'.join(s.strip() for s in styles if s.strip())
    if css_content:
        (OUT_CSS / f'{slug}.css').write_text(css_content + '\n', encoding='utf-8')
        html = re.sub(r'\s*<style[^>]*>.*?</style>\s*', '\n', html, flags=re.DOTALL|re.IGNORECASE)
    inject = f'  <link rel="stylesheet" href="/css/common.css">\n  <link rel="stylesheet" href="/css/pages/{slug}.css">'
    if '</head>' in html:
        html = html.replace('</head>', inject + '\n</head>', 1)
    else:
        html = inject + '\n' + html
    js_tag = '  <script src="/js/common.js" defer></script>'
    if '</body>' in html:
        html = html.replace('</body>', js_tag + '\n</body>', 1)
    else:
        html = html + '\n' + js_tag
    (OUT_PAGES / f'{slug}.html').write_text(html, encoding='utf-8')
    manifest.append({'source': fname, 'slug': slug, 'page': f'/pages/{slug}.html', 'route': f'/{slug}'})
MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')
print(f'Built {len(manifest)} pages')
