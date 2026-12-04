export const COMMON = [
  ['phone','تلفن شخص','t','emergency','tel'],
  ['ec_name','نام تماس اضطراری','t','public','text'],
  ['ec_phone','شماره تماس اضطراری','t','public','tel']
];

export const TYPES = {
  person:{ico:'🩺',label:'پزشکی و سلامت',desc:'بیماری‌ها، داروها و حساسیت‌ها',f:[
    ['birth','تاریخ تولد','d','emergency','text'], ['blood','گروه خونی','t','emergency','text'],
    ['meds','داروها','a','emergency','text'], ['allergy','حساسیت‌ها','a','public','text'],
    ['doctor','پزشک معالج','t','emergency','text'], ['note','توضیحات اضطراری','a','emergency','text'],
    ['history','سوابق کامل پزشکی','a','private','text']
  ]},
  child:{ico:'🧒',label:'کودک و اختلالات ارتباطی',desc:'اوتیسم و نیازهای ارتباطی',f:[
    ['parent','نام والدین/مراقب','t','public','text'], ['talk','توانایی صحبت کردن','t','public','text'],
    ['comm','روش ارتباطی','a','public','text'], ['needs','نیازهای خاص','a','emergency','text'],
    ['sens','حساسیت‌های محیطی','a','emergency','text'], ['calm','عوامل آرامش‌بخش','a','public','text'],
    ['avoid','مواردی که باید پرهیز شود','a','public','text'], ['guide','دستورالعمل تعامل','a','public','text']
  ]},
  elder:{ico:'👵',label:'سالمند و نیازمند حمایت',desc:'مراقبت و اطلاعات تماس',f:[
    ['carer','نام مراقب','t','public','text'], ['needs','نیازهای حمایتی','a','emergency','text'],
    ['meds','داروها','a','emergency','text'], ['note','توضیحات','a','public','text'],
    ['address','آدرس منزل','a','private','text']
  ]},
  pet:{ico:'🐾',label:'حیوان خانگی',desc:'پروفایل، واکسن و گم‌شدن',f:[
    ['kind','نوع حیوان','t','public','text'], ['breed','نژاد','t','public','text'],
    ['age','سن','t','public','text'], ['vacc','واکسیناسیون','a','public','text'],
    ['health','بیماری‌ها/داروها','a','emergency','text'], ['food','حساسیت غذایی','t','emergency','text'],
    ['vet','دامپزشک','t','emergency','text'], ['behav','ویژگی‌های رفتاری','a','public','text']
  ]},
  item:{ico:'🎒',label:'وسایل و اموال',desc:'کیف، لپ‌تاپ، دوچرخه و …',f:[
    ['serial','شناسه اختیاری','t','private','text'], ['msg','پیام شخصی','a','public','text']
  ]}
};

export const DIS = ['دیابت','صرع و تشنج','بیماری قلبی','آسم','آلرژی شدید','فشار خون','بیماری کلیوی','بیماری خونی','بیماری عصبی','آلزایمر','بیماری خودایمنی','بیماری نادر','پیوند عضو','اختلال گفتاری/شنوایی'];
export const VL = {public:'عمومی', emergency:'اضطراری', private:'خصوصی'};
export const fieldsOf = t => [...TYPES[t].f, ...COMMON];