import os, re, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = ROOT / 'public' / 'pages'

ROUTE_MAP = {
    'ড্যাশবোর্ড': '/dashboard',
    'শিক্ষার্থী তালিকা': '/student-list',
    'ভর্তি তথ্য': '/student-admission-form',
    'শিক্ষার্থী ভর্তি ফরম': '/student-admission-form',
    'শিক্ষার্থী ভর্তি': '/student-admission-form',
    'নতুন ভর্তি': '/student-admission-form',
    'ভর্তি ফরম পূরন': '/student-admission-fill',
    'শিক্ষার্থী প্রোফাইল': '/student-list',
    'শিক্ষার্থী প্রমোশন': '/student-promotion',
    'শিক্ষার্থী হাজিরা': '/student-attendance',
    'শিক্ষার্থি হাজিরা': '/student-attendance',
    'হাজিরা বই': '/student-attendance-book',
    'হাজিরা রিপোর্ট': '/attendance-report',
    'ভর্তি রেজিস্টেশন খাতা': '/admission-register',
    'রেজিস্টেশন খাতা': '/admission-register',
    'অনলাইন ভর্তি আবেদন': '/online-admission-manage',
    'অনলাইন ভর্তি': '/online-admission',
    'বাতিলকৃত আবেদন': '/online-admission-cancelled',
    'বাতিলকৃত': '/online-admission-cancelled',
    'নিবন্ধিত শিক্ষক': '/teacher-staff-list',
    'শিক্ষক তালিকা': '/teacher-staff-list',
    'শিক্ষক ও স্টাফ': '/teacher-staff-list',
    'নতুন শিক্ষক': '/teacher-add',
    'শিক্ষকদের দৈনিক হাজিরা': '/teacher-attendance',
    'শিক্ষক বেতন তালিকা': '/teacher-salary',
    'শিক্ষক ও তাদের বিষয়': '/teacher-subjects',
    'শিক্ষকদের বিষয়': '/teacher-subjects',
    'শিক্ষকদের কাজের ব্যবস্থাপনা': '/teacher-tasks',
    'মাসিক কাজের রিপোর্ট': '/teacher-monthly-report',
    'ক্লাশ মেনেজমেন্ট': '/class-management',
    'ক্লাস মেনেজমেন্ট': '/class-management',
    'শ্রেনী ব্যবস্থাপনা': '/class-setup',
    'শ্রেণী ব্যবস্থাপনা': '/class-setup',
    'বিষয় ও শ্রেনী ব্যবস্থাপনা': '/subject-class-management',
    'বিষয় ও শ্রেণী': '/subject-class-management',
    'ক্লাস রুটিন': '/class-routine',
    'রুটিন মেনেজমেন্ট': '/class-routine',
    'পাঠ্য নেসাব': '/syllabus',
    'নোটিশ বোর্ড': '/notice-board',
    'শিক্ষাবর্ষ': '/academic-sessions',
    'একাডেমিক শিক্ষাবর্ষ': '/academic-sessions',
    'পরীক্ষা ব্যবস্থাপনা': '/exam-management',
    'পরীক্ষার্থী এনরোলমেন্ট': '/exam-enrollment',
    'এনরোলমেন্ট': '/exam-enrollment',
    'পরীক্ষার সময়সূচি': '/exam-routine',
    'সময়সূচি': '/exam-routine',
    'নম্বর প্রদান': '/exam-marks-entry',
    'পরিক্ষার নম্বর': '/exam-marks-entry',
    'রেজাল্ট সিট': '/exam-result-sheet',
    'পরীক্ষার রেজাল্ট': '/exam-result-sheet',
    'ক্লাসের সকল শিক্ষার্থীর মার্কশিট': '/class-marksheet',
    'বার্ষিক মার্কশিট': '/annual-marksheet',
    'মার্কশিট': '/class-marksheet',
    'প্রবেশপত্র': '/admit-card',
    'প্রশ্নপত্র': '/question-papers',
    'ফলাফল অনুসন্ধান': '/result-search',
    'গ্রেড ভিত্তিক রেজাল্ট': '/grade-result',
    'বিগত পরীক্ষার তথ্য': '/past-exam-info',
    'সিট প্ল্যান': '/seat-plan',
    'হল ব্যবস্থাপনা': '/seat-plan',
    'বোর্ড পরীক্ষা': '/board-exam',
    'বোর্ড ফরম ব্যবস্থাপনা': '/board-form-manage',
    'বোর্ড ফরম': '/board-form-manage',
    'বেফাক বোর্ড ফরম': '/befaq-board-form',
    "ফি'র ধরন ব্যবস্থাপনা": '/fee-types',
    'ফি ধরন ব্যবস্থাপনা': '/fee-types',
    'ফি ধরন': '/fee-types',
    'ইনভয়েস তথ্য পূরণ': '/invoice-fill',
    'একক কাস্টম ইনভয়েস': '/invoice-custom',
    'মাসিক বাল্ক ইনভয়েস': '/invoice-bulk',
    'বাল্ক ইনভয়েস': '/invoice-bulk',
    'বকেয়া ফি তালিকা': '/due-fees',
    'বাকয়া ফি': '/due-fees',
    'ফি আদায়': '/fee-collection-report',
    'বকেয়া রিপোর্ট': '/fee-collection-report',
    'রশিদ খুঁজুন': '/receipt-search',
    'হিসাব ব্যবস্থাপনা': '/accounts-cashbook',
    'ক্যাশবুক': '/accounts-cashbook',
    'মুহাসাবা এন্ট্রি': '/muhasaba-entry',
    'মুহাসাবা রিপোর্ট': '/muhasaba-report',
    'এসএমএস ব্যবস্থাপনা': '/sms-management',
    'এসএমএস': '/sms-management',
    'ভয়েস এসএমএস': '/voice-sms',
    'নোটিফিকেশন': '/notifications',
    'অ্যালার্ট': '/notifications',
    'বই ও কিতাব': '/library-books',
    'বইয়ের ক্যাটাগরি': '/library-categories',
    'ক্যাটাগরি': '/library-categories',
    'কিতাব ইস্যু করুন': '/library-issue',
    'কিতাব ইস্যু': '/library-issue',
    'চলমান ইস্যু': '/library-issued-list',
    'ফেরত ব্যবস্থাপনা': '/library-issued-list',
    'ইভেন্ট ম্যানেজমেন্ট': '/events-dashboard',
    'ইভেন্ট মডিউল': '/events-config',
    'নতুন ইভেন্ট': '/event-add',
    'সাধারণ ও সিকিউরিটি সেটিংস': '/settings',
    'সেটিংস': '/settings',
    'ওয়েবসাইট লিংক': '/website-link',
    'সাবস্ক্রিপশন': '/subscription',
    'রেফারেল ড্যাশবোর্ড': '/referral-dashboard',
    'টাকা উত্তোলন': '/referral-withdraw',
    'রেফারেল লিষ্ট': '/referral-list',
    'রেফারেল তালিকা': '/referral-list',
    'হেল্প ডেস্ক': '/help-desk',
    'অনলাইন পেমেন্ট': '/online-payment',
    'প্রত্যয়ন পত্র': '/certificate-create',
    'দাতা সদস্য': '/donor-list',
    'আইডি জেনারেশন': '/bulk-id-generation',
    'বাল্ক আইডি': '/bulk-id-generation',
    'হোমওয়ার্ক': '/homework',
    'লগআউট': '/login',
    'Logout': '/login',
}

# sort keys by length desc for best match
KEYS = sorted(ROUTE_MAP.keys(), key=len, reverse=True)

def norm(t):
    return re.sub(r'\s+', ' ', (t or '')).strip()

def pick_route(text):
    t = norm(text)
    for k in KEYS:
        if k in t:
            return ROUTE_MAP[k]
    return None

link_re = re.compile(r'(<a\b[^>]*href=")(#)(")([^>]*>)(.*?)(</a>)', re.IGNORECASE|re.DOTALL)

changed_files = 0
changed_links = 0
for p in sorted(PAGES.glob('*.html')):
    html = p.read_text(encoding='utf-8', errors='ignore')
    def repl(m):
        global changed_links
        text = re.sub(r'<[^>]+>', ' ', m.group(5))
        route = pick_route(text)
        if route:
            changed_links += 1
            return m.group(1) + route + m.group(3) + m.group(4) + m.group(5) + m.group(6)
        return m.group(0)
    new = link_re.sub(repl, html)
    if new != html:
        p.write_text(new, encoding='utf-8')
        changed_files += 1

print(f'Updated {changed_files} files, {changed_links} links')
