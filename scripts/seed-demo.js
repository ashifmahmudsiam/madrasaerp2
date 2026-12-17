const fs=require('fs'), path=require('path');
const dir=path.join(process.cwd(),'data');
fs.mkdirSync(dir,{recursive:true});
function seed(name, items){
  const f=path.join(dir,name+'.json');
  if(fs.existsSync(f)) { try{ const d=JSON.parse(fs.readFileSync(f,'utf8')); if(Array.isArray(d)&&d.length>0){ console.log('skip',name); return; } }catch{} }
  fs.writeFileSync(f, JSON.stringify(items,null,2));
  console.log('seeded',name);
}
const now=new Date().toISOString();
seed('students',[
  {id:1,name:'মোহাম্মদ আব্দুল্লাহ',class:'হিফজ ১ম বর্ষ',roll:'01',phone:'01711000001',guardian:'আব্দুর রহমান',address:'চট্টগ্রাম',status:'সক্রিয়',createdAt:now},
  {id:2,name:'আহমাদ হাসান',class:'নূরানী',roll:'02',phone:'01711000002',guardian:'মো. ইউসুফ',address:'ঢাকা',status:'সক্রিয়',createdAt:now},
  {id:3,name:'মুহাম্মদ ইউসুফ',class:'কিতাব বিভাগ',roll:'03',phone:'01711000003',guardian:'আবুল কাসেম',address:'কুমিল্লা',status:'সক্রিয়',createdAt:now}
]);
seed('teachers',[
  {id:1,name:'মাওলানা আবদুল করিম',designation:'প্রধান শিক্ষক',phone:'01811000001',subject:'আরবি',salary:'25000',status:'সক্রিয়',createdAt:now},
  {id:2,name:'হাফেজ সাইফুল ইসলাম',designation:'সহকারী শিক্ষক',phone:'01811000002',subject:'হিফজ',salary:'18000',status:'সক্রিয়',createdAt:now}
]);
seed('classes',[
  {id:1,name:'হিফজ ১ম বর্ষ',section:'ক',teacher:'হাফেজ সাইফুল ইসলাম',createdAt:now},
  {id:2,name:'নূরানী',section:'ক',teacher:'মাওলানা আবদুল করিম',createdAt:now}
]);
seed('subjects',[{id:1,name:'কুরআন',class:'হিফজ ১ম বর্ষ',code:'Q-101',createdAt:now},{id:2,name:'আরবি ব্যাকরণ',class:'কিতাব বিভাগ',code:'AR-201',createdAt:now}]);
seed('fee-types',[{id:1,name:'মাসিক বেতন',amount:'1500',frequency:'মাসিক',createdAt:now},{id:2,name:'ভর্তি ফি',amount:'3000',frequency:'এককালীন',createdAt:now}]);
seed('invoices',[{id:1,student:'মোহাম্মদ আব্দুল্লাহ',month:'জানুয়ারি ২০২৬',amount:'1500',due:'0',status:'পরিশোধিত',createdAt:now},{id:2,student:'আহমাদ হাসান',month:'জানুয়ারি ২০২৬',amount:'1500',due:'1500',status:'বকেয়া',createdAt:now}]);
seed('payments',[{id:1,receipt:'R-001',student:'মোহাম্মদ আব্দুল্লাহ',amount:'1500',date:'2026-01-10',method:'নগদ',status:'সম্পন্ন',createdAt:now}]);
seed('notices',[{id:1,title:'রমজান ছুটির নোটিশ',date:'2026-02-15',status:'প্রকাশিত',description:'আগামী রমজান মাসে মাদরাসা বন্ধ থাকবে।',createdAt:now}]);
seed('events',[{id:1,name:'বার্ষিক মাহফিল',date:'2026-03-01',location:'মাদরাসা মাঠ',status:'আসন্ন',createdAt:now}]);
seed('books',[{id:1,title:'কুরআনুল কারীম',author:'-',category:'কুরআন',copies:'20',createdAt:now}]);
seed('book-categories',[{id:1,name:'কুরআন',description:'কুরআন সংক্রান্ত বই',createdAt:now}]);
seed('donors',[{id:1,name:'আলহাজ্ব কামাল উদ্দিন',phone:'01911000001',amount:'50000',date:'2026-01-05',createdAt:now}]);
seed('sessions',[{id:1,name:'২০২৬',start:'2026-01-01',end:'2026-12-31',status:'চলমান',createdAt:now}]);
console.log('done');
