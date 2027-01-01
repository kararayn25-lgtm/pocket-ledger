/* ================= App guide (More › Guide): about, features, how-to, khums, privacy, terms, help — searchable chapters ================= */
Object.assign(I18N.en, {
  gdT: 'App guide',
  gdS: 'Search the guide…',
  gdOpenAll: 'Open all',
  gdCloseAll: 'Close all',
  gdNone: 'Nothing found.',
  gdGo: 'Open it',
  gdKhLink: '📖 Khums rules & how it is calculated',
  gdVer: 'Version {0}'
});
Object.assign(I18N.ar, {
  gdT: 'دليل البرنامج',
  gdS: 'ابحث في الدليل…',
  gdOpenAll: 'فتح الكل',
  gdCloseAll: 'إغلاق الكل',
  gdNone: 'لا توجد نتائج.',
  gdGo: 'افتحها',
  gdKhLink: '📖 قواعد الخمس وطريقة الاحتساب',
  gdVer: 'الإصدار {0}'
});
MSECS.unshift(['guide', '📖', 'gdT', '--s4']);
const SISTANI = {
  ar: 'سماحة آية الله العظمى السيد علي الحسيني السيستاني (دام ظله)',
  en: 'His Eminence Grand Ayatollah Sayyid Ali al-Husseini al-Sistani (may his shade last)'
};
/* go: [tab, sub] to jump to the place in the app */
const GD = {
  ar: [
    {
      id: 'about',
      ic: '👋',
      t: 'ما هو Walletti',
      b: `<p><b>Walletti</b> مدير أموال شخصي يعمل <b>بالكامل على هاتفك</b>: بلا حساب، بلا خوادم، وبلا إنترنت.</p>
  <ul><li>🔒 بياناتك لا تغادر جهازك إلا إذا صدّرتها أنت.</li><li>🌍 عربي كامل من اليمين لليسار، وإنجليزي.</li><li>📱 أندرويد، وآيفون، والمتصفح — بنفس البيانات عبر النسخ الاحتياطي أو المزامنة.</li><li>💸 مجاني، وبلا إعلانات أو تتبّع.</li></ul>`
    },
    {
      id: 'start',
      ic: '🚀',
      t: 'البدء السريع',
      b: `<ol><li>اختر <b>اللغة والعملة الرئيسية</b> عند أول فتح.</li><li>من <b>الحسابات</b> أضف حساباتك (نقد، مصرف، بطاقة) برصيدها الافتتاحي.</li><li>اضغط <b>＋</b> لإضافة أول مصروف — اكتب جملة مثل «غداء 7500» أو تكلّم 🎙️ أو صوّر الإيصال 📸.</li><li>من <b>المزيد › الأمان</b> ضع رمز دخول، ومن <b>النسخ الاحتياطي</b> احفظ نسخة دورية.</li><li>لحساب الخمس: <b>الحسابات › الخمس</b> وحدّد رأس سنتك.</li></ol>`,
      go: ['tx']
    },
    {
      id: 'feat',
      ic: '✨',
      t: 'المميزات والإمكانيات',
      b: `
  <h4>➕ الإدخال</h4><ul><li>دخل، مصروف، ونقل بين الحسابات مع الرسوم واختلاف العملة.</li><li>جملة سريعة، إدخال صوتي داخلي، ومسح الإيصال (المبلغ، التاريخ، المتجر، الأصناف) مع كشف الإيصال المكرر.</li><li>اقتراح الفئة من الملاحظة، تقسيم المعاملة على فئات، صور، وسوم، وصف، ضمان المنتج.</li><li>قوالب، ومعاملات متكررة، وكم ساعة عمل يكلّفك المصروف.</li></ul>
  <h4>📒 المعاملات</h4><ul><li>عرض يومي، تقويم، أسبوعي، شهري، وملاحظات؛ بحث وتصفية.</li><li>السحب يميناً ويساراً، الضغط المطوّل، والتحديد المتعدد؛ وتراجع بعد الحذف.</li></ul>
  <h4>📊 الإحصائيات</h4><ul><li>دونات وأعمدة للفئات مع شرح أي رقم بالضغط عليه.</li><li>تحليلات وتنبيه للمصروف غير المعتاد، قائمة تسوّق ذكية، ومقارنة أسعار الأصناف بين المتاجر.</li><li>تقرير شهري PDF، تصدير Excel، وتوقّع نهاية الشهر.</li></ul>
  <h4>🏦 الحسابات والثروة</h4><ul><li>مجموعات حسابات وعملات متعددة، وصافي الثروة مع النقد والأصول والديون.</li><li><b>الأصول</b>: ذهب، فضة، نقد، عقار، أرض، سيارة، استثمار — بتفاصيلها، وتقييم تلقائي أو يدوي للذهب والدولار، وبيع وشراء من خلال النقل.</li><li><b>الخمس</b>: لكل فرد من الأسرة، برأس سنة هجري.</li></ul>
  <h4>🤝 القروض · 🎯 الميزانية</h4><ul><li>جدول أقساط بفائدة ثابتة أو متناقصة، ودفعات وتذكير.</li><li>ميزانيات، ظروف، تقريب المصروف للادخار، تقويم الفواتير، أهداف وتحدّيات.</li></ul>
  <h4>⚙️ أخرى</h4><ul><li>ملفات شخصية منفصلة (شخصي / عمل)، رسائل المصرف، ومزامنة.</li><li>رمز دخول، بصمة أو وجه، تشفير، ونسخ احتياطي مشفّر.</li><li>ويدجت، زر في الإشعارات، اختصارات Siri، 100 أيقونة، وتخصيص الإيماءات والمظهر.</li></ul>`
    },
    {
      id: 'how',
      ic: '🧭',
      t: 'طريقة الاستخدام',
      b: `
  <details><summary>📸 مسح إيصال</summary><p>في نموذج المعاملة اضغط «صوّر الإيصال». يمكنك تصوير الإيصال الطويل على أجزاء. راجع المبلغ والأصناف قبل الحفظ؛ التطبيق يتعلّم من تصحيحاتك.</p></details>
  <details><summary>🎙️ الإدخال الصوتي</summary><p>اضغط الميكروفون وقل مثلاً «صرفت خمسة وعشرين ألف بنزين». إن ظهر رمز مثل <code>#5</code> فهو سبب الخطأ — أرسله للدعم.</p></details>
  <details><summary>👆 السحب والضغط المطوّل</summary><p>اسحب أي معاملة أو حساب أو قرض أو أصل لليمين أو اليسار لإجراء سريع، أو اضغط مطوّلاً لكل الإجراءات. غيّر الأزرار من المزيد › الإيماءات.</p></details>
  <details><summary>🤝 القروض بين الحسابات</summary><p>عند التحويل بين حسابين فعّل <b>قرض بين الحسابات</b>: الحساب المستلم يصبح مديناً للمرسل. كل حساب يعرض <b>مجموع المال</b> = النقد فيه + ما أقرضه − ما اقترضه، وتحت اسمه النقد والقروض. في صفحة الحساب ترى لكل حساب آخر ما له أو عليه، مع زر «استرداد» أو «سداد»، ويُقبل السداد الجزئي. التحويل بالعكس مع تفعيل المفتاح يُحسب سداداً تلقائياً. بين حسابات الشخص نفسه لا يتغير مجموعه، وبين أفراد العائلة يُحسب لكل فرد ما له وما عليه، ومنه الخمس.</p></details>
  <details><summary>🔀 ترتيب التبويبات</summary><p>من <b>الإعدادات › المظهر › ترتيب التبويبات</b>: استخدم ▲ ▼ لوضع أي تبويب سفلي قبل أو بعد غيره، واضغط قائمة التبويبات الفرعية تحت كل تبويب لترتيبها وتغيير أسمائها. يمكنك أيضاً الضغط مطوّلاً على أي تبويب فرعي. زر «افتراضي» يعيد كل شيء كما كان.</p></details>
  <details><summary>📎 مرفقات الأصول</summary><p>في نموذج الأصل أو صفحة تفاصيله اضغط <b>إضافة صورة</b> لتصوير أو اختيار صورة الإيصال أو الأصل نفسه أو مستند (سند، عقد، ضمان). اختر نوع الصور قبل الإضافة، أو اضغط عنوان الصورة لتغييره، واضغط الصورة لتكبيرها. الصور تبقى على جهازك فقط وتُشفَّر برمز القفل وتدخل في النسخة الاحتياطية. صور معاملة الشراء تظهر معها تلقائياً.</p></details>
  <details><summary>📈 مقارنة الأشهر والسنوات</summary><p>في <b>الإحصائيات › مقارنة</b>: اختر «شهري» أو «سنوي»، ثم <b>الفترة</b> و<b>مقارنة مع</b>. يظهر بجانب كل رقم (صافي الثروة، النقد، الأصول، الالتزامات، الدخل والمصروف) الفرق ▲/▼ ونسبته، وفي التفاصيل «كان X» لكل حساب وأصل. زر <b>جدول</b> يعرض الأشهر أو السنوات جنباً إلى جنب، واضغط أي صف لفتح تلك الفترة. تبويب الحسابات يعرض الأرقام الحالية فقط. أرصدة الحسابات في الماضي دقيقة؛ قيم الأصول تُحفظ كل شهر من الآن، وما قبل ذلك تقديري بسعر اليوم ومعلَّم بـ ≈.</p></details>
  <details><summary>📊 الحسابات: الكلي · النقد · الأصول · الخمس</summary><p><b>الكلي</b> يجمع النقد والأصول والديون لك والالتزامات، مع المؤشرات وتطوّر الثروة وتوزيعها على أفراد العائلة. اضغط أي رقم لترى تفاصيله وطريقة حسابه. <b>النقد</b> فيه تبويب لكل فرد. لتغيير أسماء التبويبات وترتيبها: اضغط مطوّلاً على أي تبويب، أو زر «ترتيب وتسمية التبويبات» أسفل الكلي.</p></details>
  <details><summary>💳 بطاقة مع كاش معي</summary><p>عدّل الحساب (مثلاً «Card») وفعّل «بطاقة مع كاش منفصل معي». كل تحويل وارد إليه يُحسب <b>كاشاً معك</b> إلا إذا علّمت «أُودع فعلاً في البطاقة». المصروف يُخصم من البطاقة، أو من الكاش إن علّمت «دُفع من الكاش». صفحة الحساب تعرض: المجموع · في البطاقة فعلاً · الكاش معك، مع أزرار الإيداع والسحب والضبط. اضغط «الكاش معك» لترى كل بند.</p></details>
  <details><summary>💎 إضافة أصل</summary><p>الحسابات › الأصول › إضافة أصل. اختر النوع واملأ التفاصيل والحساب التابع له. لشراء أصل من حساب: معاملة نقل › «إلى» › 💎 شراء أصل جديد.</p></details>
  <details><summary>💱 الأسعار والعملات</summary><p>في الأصول › الأسعار: اجعل الدولار والذهب يدوياً أو تلقائياً، واستعمل «إضافة / طرح %» لتقريب سعر البورصة المحلية.</p></details>
  <details><summary>🎯 الميزانية والظروف</summary><p>حدّد مبلغاً لكل فئة؛ في الظروف انقل المبالغ بين الفئات، وفعّل تقريب المصروف ليُدّخر الفرق في هدف.</p></details>
  <details><summary>💾 النسخ الاحتياطي والنقل لهاتف جديد</summary><p>المزيد › النسخ الاحتياطي › إنشاء نسخة بكلمة سر. في الهاتف الجديد: استعادة من ملف. احتفظ بالملف خارج الهاتف (مثلاً على حاسوبك).</p></details>`
    },
    {
      id: 'khums',
      ic: '🕌',
      t: 'الخمس',
      b: `
  <div class="gdnote">تُتّبع في هذا التطبيق فتوى <b>${''}SIST</b>. التطبيق حاسبة تساعدك على الضبط، وليس فتوى؛ وعند الشك يُرجع إلى مكتب سماحته أو وكيله.</div>
  <h4>📖 القواعد المتّبعة</h4><ol>
   <li>الخمس <b>20%</b> مما يبقى عند رأس السنة من أرباح السنة: الراتب، وربح العمل والتجارة، والهدية على الأحوط وجوباً.</li>
   <li>لا خمس في <b>الإرث</b> المعتاد، ولا في <b>المهر</b>.</li>
   <li>ما يُستعمل من <b>المؤونة</b> — بيت السكن، السيارة، الذهب المعتاد للزينة، الأثاث — لا خمس فيه.</li>
   <li>ما اشتُري بمال <b>غير مخمّس</b> ولم يُستعمل حتى رأس السنة يُخمّس بقيمته، ثم تُخمّس <b>الزيادة فقط</b> في السنوات التالية.</li>
   <li>ما اشتُري بمال <b>مخمّس</b>: تُخمّس زيادة قيمته فقط. (وفي الإعدادات خيار «عند البيع فقط» لمن يرى ذلك بعد سؤال الوكيل.)</li>
   <li><b>ديون مؤونة السنة</b> تُطرح — وأنت تختار كل دين.</li>
   <li>الخمس الذي لم يُدفع <b>دَين</b>، فلا يُحسب ضمن فائض السنة التالية.</li>
   <li>يُقسم الخمس نصفين: <b>سهم الإمام</b> (عليه السلام) و<b>سهم السادة</b>.</li></ol>
  <h4>🧮 طريقة الاحتساب</h4><div class="gdcalc">
   <div><span>🏦 النقد في الحسابات المشمولة (رصيدها يوم رأس السنة)</span></div>
   <div><span>− المال المخمّس سابقاً</span></div><div><span>− الواردات المعفاة (إرث، مهر، مال مخمّس، أو الوسم #مخمس)</span></div>
   <div><span>− خمس سنوات سابقة لم يُدفع</span></div><div class="t"><span>= فائض النقد (لا يقلّ عن صفر)</span></div>
   <div><span>+ خمس الأصول غير المستخدمة</span></div><div><span>− الديون التي اخترت طرحها</span></div>
   <div class="t"><span>= المبلغ الخاضع للخمس × 20% = الخمس</span></div></div>
  <h4>💎 الأصول</h4><table class="gdtab"><tr><th>الاستعمال</th><th>اشتُري بـ</th><th>ما يُخمّس</th></tr>
   <tr><td>مستخدم (مؤونة)</td><td>أي مال</td><td>لا شيء</td></tr><tr><td>غير مستخدم</td><td>مال غير مخمّس</td><td>كامل القيمة مرة، ثم الزيادة</td></tr>
   <tr><td>غير مستخدم</td><td>مال مخمّس</td><td>الزيادة فقط</td></tr><tr><td>غير مستخدم</td><td>مختلط</td><td>الجزء غير المخمّس + الزيادة</td></tr></table>
  <h4>📝 مثال</h4><p>في حساباتك 12 مليون، منها 9 ملايين مخمّسة من السنة الماضية ← فائض النقد 3 ملايين. عندك ذهب غير ملبوس اشتريته بمال غير مخمّس قيمته مليونان، وعليك دين مؤونة 500 ألف اخترت طرحه.<br>الخاضع = 3 + 2 − 0.5 = <b>4.5 مليون</b> ← الخمس = <b>900 ألف</b> (450 ألف لكل سهم).<br>بعد الاعتماد يصبح المخمّس: 12 − 0.9 − 0.5 = 10.6 مليون، ويصير الذهب «مخمّساً» بقيمة مليونين.</p>
  <h4>🔁 خطوات العمل كل سنة</h4><ol><li>اضبط رأس السنة بالهجري، وأكّد التاريخ الميلادي حسب رؤية الهلال.</li><li>حدّد الحسابات المشمولة، ومالك كل حساب (أنت أو فرد من الأسرة).</li><li>حدّد لكل أصل: الاستعمال ومصدر المال.</li><li>اختر الديون التي تُطرح والواردات المعفاة.</li><li>يوم رأس السنة اضغط «اعتماد» — يُحفظ الكشف ويُحدَّث المخمّس وحالة الأصول.</li><li>سجّل الدفع (كاملاً أو أقساطاً، لكل سهم)، وصدّر كشف PDF للوكيل.</li></ol>
  <h4>🔔 التذكير</h4><p>قبل شهر، وقبل أسبوع، ويوم رأس السنة — حتى تصرف ما تحتاجه من المؤونة قبل الموعد.</p>`,
      go: ['accounts', 'khums']
    },
    {
      id: 'privacy',
      ic: '🔐',
      t: 'الخصوصية',
      b: `<ul><li>كل البيانات محفوظة <b>في هاتفك فقط</b> (IndexedDB)، ويمكن تشفيرها برمز الدخول.</li><li>لا حسابات، لا خوادم، لا إعلانات، ولا أدوات تتبّع أو إحصاء.</li><li>الإنترنت يُستعمل فقط إذا فعّلت <b>التحديث التلقائي للأسعار</b>: يُنزَّل السعر فقط ولا يُرسل أي شيء عنك.</li><li>مسح الإيصالات والإدخال الصوتي يتمّان على الجهاز.</li><li>النسخ الاحتياطي والمزامنة ملفات تملكها أنت وتحدد مكانها.</li><li>لحذف كل شيء: المزيد › النسخ الاحتياطي › مسح كل البيانات.</li></ul><p><a href="privacy.html" target="_blank">سياسة الخصوصية الكاملة</a></p>`
    },
    {
      id: 'terms',
      ic: '📜',
      t: 'شروط الاستخدام والأحكام العامة',
      b: `<ol><li>يُقدَّم التطبيق «كما هو» للاستخدام الشخصي والعائلي، مجاناً.</li><li>أنت المسؤول عن صحة ما تُدخله وعن الاحتفاظ بنسخ احتياطية؛ فقدان الهاتف بلا نسخة يعني فقدان البيانات.</li><li>الحسابات والتقارير والتوقعات أدوات مساعدة، وليست استشارة مالية أو محاسبية أو ضريبية.</li><li>حساب الخمس مبني على فتوى SIST كما فهمها المطوّر؛ والمرجع في الحكم الشرعي مكتب سماحته ووكلاؤه.</li><li>أسعار الصرف والذهب التلقائية من مصادر مجانية عامة وقد تختلف عن سعر السوق المحلي.</li><li>قراءة الإيصالات والصوت قد تخطئ؛ راجع المبلغ قبل الحفظ.</li><li>يُمنع استخدام التطبيق في ما يخالف القانون.</li></ol>`
    },
    {
      id: 'help',
      ic: '🛠️',
      t: 'حل المشاكل',
      b: `
  <details><summary>«التطبيق غير مثبت» على أندرويد</summary><p>احذف أي نسخة قديمة بتوقيع مختلف، وفعّل «تثبيت تطبيقات غير معروفة» لمدير الملفات، وتأكّد من وجود مساحة كافية.</p></details>
  <details><summary>الصوت لا يعمل</summary><p>تأكد من إذن الميكروفون، ومن تنزيل لغة الكلام في إعدادات الهاتف. إن ظهر رمز مثل <code>#5</code> أرسله للدعم.</p></details>
  <details><summary>الاهتزاز لا يعمل</summary><p>أندرويد: فعّل «اهتزاز اللمس» في الإعدادات › الصوت والاهتزاز. الآيفون: يعمل في iOS 18 أو أحدث.</p></details>
  <details><summary>الأسعار لا تتحدث</summary><p>شغّل الإنترنت واضغط «تحديث الآن» في الأصول › الأسعار. إن فشل، تبقى آخر أسعارك.</p></details>
  <details><summary>نسيت رمز الدخول</summary><p>إن فعّلت البصمة أو الوجه فادخل بها. وإلا فلا يمكن فتح البيانات المشفّرة — لذلك احتفظ بنسخة احتياطية.</p></details>`
    }
  ],
  en: [
    {
      id: 'about',
      ic: '👋',
      t: 'What is Walletti',
      b: `<p><b>Walletti</b> is a personal money manager that runs <b>entirely on your phone</b>: no account, no servers, no internet needed.</p><ul><li>🔒 Your data never leaves the device unless you export it.</li><li>🌍 Full Arabic (right-to-left) and English.</li><li>📱 Android, iPhone and the browser.</li><li>💸 Free — no ads, no tracking.</li></ul>`
    },
    {
      id: 'start',
      ic: '🚀',
      t: 'Quick start',
      b: `<ol><li>Pick your <b>language and main currency</b>.</li><li>In <b>Accounts</b>, add your accounts with their opening balance.</li><li>Tap <b>＋</b> for your first expense — type “lunch 7500”, speak 🎙️ or scan the receipt 📸.</li><li>In <b>More › Security</b> set a passcode; in <b>Backup</b> save a copy regularly.</li><li>For khums: <b>Accounts › Khums</b> and set your year head.</li></ol>`,
      go: ['tx']
    },
    {
      id: 'feat',
      ic: '✨',
      t: 'Features',
      b: `<h4>➕ Entry</h4><ul><li>Income, expense and transfers with fees and currencies.</li><li>Quick sentence, built-in voice, receipt scanning (amount, date, shop, items) with duplicate detection.</li><li>Category suggestions, split, photos, tags, warranty, templates, repeating items, hours-of-work.</li></ul>
  <h4>📒 Transactions</h4><ul><li>Daily, calendar, weekly, monthly and notes views; search and filters.</li><li>Swipe, hold menu, multi-select and undo.</li></ul>
  <h4>📊 Stats</h4><ul><li>Donut and bars with tap-to-explain, insights, smart shopping list, item price comparison.</li><li>Monthly PDF report, Excel export, month-end forecast.</li></ul>
  <h4>🏦 Accounts & wealth</h4><ul><li>Groups, multiple currencies, net worth with cash, assets and debts.</li><li><b>Assets</b> with details, auto/manual gold and dollar prices, buy through a transfer, sell.</li><li><b>Khums</b> for each family member with a Hijri year head.</li></ul>
  <h4>🤝 Loans · 🎯 Budget</h4><ul><li>Instalment schedules, payments and reminders.</li><li>Budgets, envelopes, round-up savings, bills calendar, goals and challenges.</li></ul>
  <h4>⚙️ More</h4><ul><li>Profiles, bank SMS, sync, passcode, fingerprint/face, encryption, encrypted backups, widgets, Siri, 100 icons.</li></ul>`
    },
    {
      id: 'how',
      ic: '🧭',
      t: 'How to',
      b: `<details><summary>📸 Scan a receipt</summary><p>In the entry form tap “Scan receipt”. Long receipts can be shot in parts. Check the amount and items before saving.</p></details>
  <details><summary>🎙️ Voice</summary><p>Tap the mic and say e.g. “spent 25,000 fuel”. A code like <code>#5</code> tells support what failed.</p></details>
  <details><summary>👆 Swipe & hold</summary><p>Swipe any row left or right for quick actions, or hold for all of them. Change them in More › Gestures.</p></details>
  <details><summary>🤝 Loans between accounts</summary><p>When transferring between two accounts, turn on <b>Loan between accounts</b>: the receiving account then owes the sender. Each account shows its <b>total money</b> = cash in it + what it lent − what it borrowed, with the cash and loans under its name. The account page lists every other account it owes or is owed by, with "Get it back" or "Pay back"; part payments are fine. A transfer the other way with the switch on counts as paying back. Between one person's own accounts their total does not change; between family members each person's share, and khums, includes what they owe or are owed.</p></details>
  <details><summary>🔀 Tabs order</summary><p>In <b>Settings › Appearance › Tabs order</b>: use ▲ ▼ to put any bottom tab before or after another, and tap the sub-tab list under a tab to move and rename its sub-tabs. You can also long-press any sub-tab. "Default" puts everything back.</p></details>
  <details><summary>📎 Asset attachments</summary><p>In the asset form or its details, tap <b>Add photo</b> to take or pick a photo of the receipt, the item itself or a document (deed, contract, warranty). Pick the type before adding, or tap a photo's label to change it; tap the photo to enlarge it. Photos stay on your device, are encrypted with your passcode and go into backups. Photos of the purchase transaction show with them automatically.</p></details>
  <details><summary>📈 Compare months and years</summary><p>In <b>Statistics › Compare</b>: pick Monthly or Yearly, then the <b>Period</b> and what to <b>Compare with</b>. Every number (net worth, cash, assets, liabilities, income and spending) shows the change ▲/▼ and its %, and the details show "was X" for each account and asset. <b>Table</b> lists months or years side by side; tap a row to open that period. The Accounts tab shows today's figures only. Past account balances are exact; asset values are saved every month from now on, earlier ones are estimated at today's value and marked ≈.</p></details>
  <details><summary>📊 Accounts: Overview · Cash · Assets · Khums</summary><p><b>Overview</b> adds up cash, assets, money owed to you and liabilities, with indicators, the net-worth trend and a split per family member. Tap any number to see its details and how it is worked out. <b>Cash</b> has a tab for each family member. To rename or reorder the tabs: long-press any tab, or use “Arrange & rename tabs” at the bottom of Overview.</p></details>
  <details><summary>💳 Card with cash in hand</summary><p>Edit the account (e.g. “Card”) and switch on “Card with separate cash in hand”. Every transfer into it counts as <b>cash with you</b> unless you tick “Really deposited to the card”. Spending comes off the card, or off the cash if you tick “Paid from the cash with me”. The account page shows Total · On the card · Cash with you, with put / take / set buttons. Tap “Cash with you” to see every item.</p></details>
  <details><summary>💎 Add an asset</summary><p>Accounts › Assets › Add asset. To buy one from an account: a transfer › “To” › 💎 Buy a new asset.</p></details>
  <details><summary>💾 Backup & a new phone</summary><p>More › Backup › Create backup with a password; on the new phone, restore from that file.</p></details>`
    },
    {
      id: 'khums',
      ic: '🕌',
      t: 'Khums',
      b: `<div class="gdnote">This app follows the rulings of <b>SIST</b>. It is a calculator to help you, not a fatwa; when in doubt ask his office or wakeel.</div>
  <h4>📖 Rules used</h4><ol><li>Khums is <b>20%</b> of what is left at the year head from the year’s earnings — salary, profit, and gifts as an obligatory precaution.</li><li>No khums on usual <b>inheritance</b> or on <b>mahr</b>.</li><li>What you use as <b>provision</b> — home, car, customary jewellery, furniture — has no khums.</li><li>Bought with <b>un-khumsed</b> money and unused at the year head: khums on its value, then only on the <b>increase</b>.</li><li>Bought with <b>khumsed</b> money: only the increase (Settings has “only when sold”).</li><li><b>Debts for this year’s provision</b> are deducted — you choose each debt.</li><li>Unpaid khums is a <b>debt</b> and is kept out of next year’s surplus.</li><li>Khums is split into the <b>Imam’s share</b> and the <b>Sadah’s share</b>.</li></ol>
  <h4>🧮 How it is calculated</h4><div class="gdcalc"><div><span>🏦 Cash in the counted accounts on the year head</span></div><div><span>− money already khumsed</span></div><div><span>− exempt income (inheritance, mahr, #khumsed)</span></div><div><span>− earlier khums not paid</span></div><div class="t"><span>= cash surplus (not below zero)</span></div><div><span>+ khums on unused assets</span></div><div><span>− debts you chose to deduct</span></div><div class="t"><span>= subject to khums × 20% = khums</span></div></div>
  <h4>💎 Assets</h4><table class="gdtab"><tr><th>Use</th><th>Bought with</th><th>Khums on</th></tr><tr><td>Used</td><td>any</td><td>nothing</td></tr><tr><td>Not used</td><td>un-khumsed</td><td>whole value once, then the increase</td></tr><tr><td>Not used</td><td>khumsed</td><td>the increase</td></tr><tr><td>Not used</td><td>mixed</td><td>un-khumsed part + increase</td></tr></table>
  <h4>🔁 Every year</h4><ol><li>Set the Hijri year head and confirm the Gregorian date.</li><li>Choose the counted accounts and each account’s owner.</li><li>Set each asset’s use and source of money.</li><li>Pick deductible debts and exempt income.</li><li>On the year head tap “Close” — the statement is saved and balances updated.</li><li>Record payments (in full or in parts, per share) and export the PDF.</li></ol>`,
      go: ['accounts', 'khums']
    },
    {
      id: 'privacy',
      ic: '🔐',
      t: 'Privacy',
      b: `<ul><li>All data stays <b>on your phone</b> and can be encrypted with your passcode.</li><li>No accounts, servers, ads or trackers.</li><li>The internet is used only if you turn on <b>automatic prices</b> — just the price is downloaded.</li><li>Receipt reading and voice run on the device.</li><li>Erase everything: More › Backup › Erase all data.</li></ul><p><a href="privacy.html" target="_blank">Full privacy policy</a></p>`
    },
    {
      id: 'terms',
      ic: '📜',
      t: 'Terms of use',
      b: `<ol><li>Provided “as is”, free, for personal and family use.</li><li>You are responsible for what you enter and for keeping backups.</li><li>Figures, reports and forecasts are aids, not financial, accounting or tax advice.</li><li>The khums calculation follows SIST as understood by the developer; his office and wakeels are the reference.</li><li>Automatic rates come from free public sources and may differ from your local market.</li><li>Receipt and voice reading can be wrong — check before saving.</li></ol>`
    },
    {
      id: 'help',
      ic: '🛠️',
      t: 'Troubleshooting',
      b: `<details><summary>“App not installed”</summary><p>Remove an older copy with a different signature, allow installs from your file manager, and free some space.</p></details><details><summary>Voice doesn’t work</summary><p>Allow the microphone and download the speech language in the phone’s settings.</p></details><details><summary>No vibration</summary><p>Android: turn on “Touch feedback”. iPhone: needs iOS 18 or later.</p></details><details><summary>Forgot the passcode</summary><p>Use fingerprint/face if enabled; otherwise encrypted data can’t be opened — keep a backup.</p></details>`
    }
  ]
};
const gdList = () =>
  (GD[L()] || GD.en).map(c => Object.assign({}, c, {b: c.b.replace(/SIST/g, SISTANI[L()] || SISTANI.en)}));
function guideCardHTML() {
  const l = gdList();
  return `<div class="card" data-sec="guide"><h3>📖 ${T('gdT')}</h3><div class="gdwrap">
   <input class="i" id="gdQ" type="search" placeholder="${T('gdS')}" autocomplete="off">
   <div class="chips gdchips">${l.map(c => `<span class="chip" data-gdc="${c.id}">${c.ic} ${esc(c.t)}</span>`).join('')}</div>
   <div class="row" style="justify-content:flex-end;gap:6px;margin-bottom:6px"><button class="btn ghost sm" id="gdAll">${T('gdOpenAll')}</button><button class="btn ghost sm" id="gdNo">${T('gdCloseAll')}</button></div>
   ${l.map(c => `<details class="gdch" id="gd_${c.id}" data-gd="${c.id}"><summary><span class="gdi">${c.ic}</span><b>${esc(c.t)}</b><span class="gdar">›</span></summary><div class="gdb">${c.b}${c.go ? `<div class="row" style="margin-top:10px"><button class="btn sm" data-gdgo="${c.go.join('|')}">${T('gdGo')} ›</button></div>` : ''}</div></details>`).join('')}
   <div class="muted" id="gdEmpty" style="display:none;padding:10px 2px">${T('gdNone')}</div>
   <div class="muted" style="text-align:center;font-size:12px;margin-top:10px">Walletti · ${T('gdVer', APPV)}</div></div></div>`;
}
function guideBind() {
  const m = $('main');
  if (!$('gdQ')) return;
  const chs = [...m.querySelectorAll('.gdch')];
  chs.forEach(d =>
    d.addEventListener('toggle', () => {
      if (d.open) haptic('light');
    })
  );
  m.querySelectorAll('[data-gdc]').forEach(
    c =>
      (c.onclick = () => {
        const d = $('gd_' + c.dataset.gdc);
        if (!d) return;
        d.open = true;
        d.scrollIntoView({behavior: 'smooth', block: 'start'});
        d.classList.remove('flash');
        void d.offsetWidth;
        d.classList.add('flash');
      })
  );
  $('gdAll').onclick = () => chs.forEach(d => (d.open = true));
  $('gdNo').onclick = () => chs.forEach(d => (d.open = false));
  m.querySelectorAll('[data-gdgo]').forEach(
    b =>
      (b.onclick = () => {
        const [t, s] = b.dataset.gdgo.split('|');
        U.moreSec = null;
        U.tab = t;
        if (t === 'accounts') {
          U.acctView = null;
          if (s) U.accSub = s;
        }
        render();
        window.scrollTo(0, 0);
      })
  );
  const strip = x => (typeof arNorm === 'function' ? arNorm(x) : x);
  $('gdQ').oninput = () => {
    const q = $('gdQ').value.trim();
    let any = false;
    chs.forEach(d => {
      d.querySelectorAll('mark.gdh').forEach(k => k.replaceWith(k.textContent));
      d.normalize();
      if (!q) {
        d.style.display = '';
        return;
      }
      const hit = strip(d.textContent.toLowerCase()).includes(strip(q.toLowerCase()));
      d.style.display = hit ? '' : 'none';
      if (hit) {
        any = true;
        d.open = true;
        gdMark(d.querySelector('.gdb'), q);
      }
    });
    $('gdEmpty').style.display = q && !any ? '' : 'none';
  };
  if (U.gdOpen) {
    const d = $('gd_' + U.gdOpen);
    U.gdOpen = null;
    if (d) {
      d.open = true;
      setTimeout(() => d.scrollIntoView({behavior: 'smooth', block: 'start'}), 120);
    }
  }
}
/* highlight plain-text matches (exact spelling) */
function gdMark(el, q) {
  if (!el || q.length < 2) return;
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const hits = [];
  let n;
  const ql = q.toLowerCase();
  while ((n = w.nextNode())) {
    if (n.nodeValue.toLowerCase().includes(ql)) hits.push(n);
  }
  hits.slice(0, 40).forEach(t => {
    const i = t.nodeValue.toLowerCase().indexOf(ql);
    const r = document.createRange();
    r.setStart(t, i);
    r.setEnd(t, i + q.length);
    const mk = document.createElement('mark');
    mk.className = 'gdh';
    try {
      r.surroundContents(mk);
    } catch (e) {}
  });
}
function openGuide(ch) {
  U.tab = 'more';
  U.moreSec = 'guide';
  U.gdOpen = ch || null;
  render();
  window.scrollTo(0, 0);
}
