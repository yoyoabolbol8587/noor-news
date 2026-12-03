# نور نيوز / Noor News

موقع أخباري مستقل ثنائي اللغة (العربية + الإنجليزية) متخصص في أخبار الأديان والعالم. The site **does not write news**: it aggregates headlines and short excerpts from a closed, manually-verified allowlist of official RSS feeds, names the source on every card, and sends the reader to the original article.

> **Project location:** `G:\NoorNews` — deliberately outside `G:\Playnite`.
>
> **Live site:** <https://yoyoabolbol8587.github.io/noor-news/>
> **Repository:** <https://github.com/yoyoabolbol8587/noor-news>
> **Contact:** contact.noornews@gmail.com

---

## 1. مبدأ الثقة / Trust model

أهم متطلب في المشروع هو أن تكون المصادر حقيقية وموثوقة. لذلك التصميم "فشل آمن" (fail-closed):

1. **قائمة مصادر مغلقة:** لا يظهر أي مصدر إلا إذا كان موجودًا في `config/sources.json`. لا يوجد اكتشاف تلقائي للمصادر، ولا بحث عشوائي في الخلاصات.
2. **تحقق يدوي مسبق:** كل خلاصة RSS تم فحصها يدويًا: الاستجابة، النطاق النهائي بعد التحويلات، عنوان القناة، صحة XML، روابط الأخبار، وتاريخ النشر.
3. **فحص نطاق الخلاصة:** إذا أعادت الخلاصة التوجيه إلى نطاق غير مذكور في `feedHosts`، يُرفض المصدر في تلك الدورة بالكامل.
4. **فحص نطاق رابط الخبر:** رابط كل خبر يجب أن يقع على `linkHosts` الخاص بالمصدر. أي رابط تحويل أو نطاق منتحل يُستبعد.
5. **فحص عنوان القناة:** مصادر مثل الألوكة تستخدم أكثر من خلاصة على نفس النطاق؛ لذلك يوجد `expectTitle` لمنع خلط قسم بآخر.
6. **طلبات متسلسلة لكل نطاق:** حتى لا تُخلط استجابات خلاصات متعددة على نفس المضيف (لوحظ هذا مع الألوكة).
7. **التاريخ والحداثة:** يُستبعد الخبر بلا تاريخ، أو بتاريخ مستقبلي، أو الأقدم من 30 يومًا للأخبار و120 يومًا للمقالات.
8. **منع التكرار:** توحيد الرابط وإزالة معاملات التتبع + بصمة للعنوان.
9. **الإسناد الكامل:** عنوان المصدر، وقت النشر، اسم المصدر، ورابط المقال الأصلي في كل صفحة. لا نعيد نشر النص الكامل.
10. **صفحة شفافية:** `sources/` تعرض حالة كل خلاصة وآخر فحص ورابطها الرسمي، وملف `data/sources-health.json`.
11. **فلترة الحياء:** تُستبعد العناوين والمقتطفات التي تشير صراحة إلى العري أو الإثارة أو الملابس الكاشفة. الصور من المصادر الإخبارية العامة معطلة، ولا تُعرض صورة من أي مصدر إذا تطابق نص الخبر أو رابط الصورة مع قائمة مؤشرات الحياء. الإعدادات في `config/content.json` تحت `modesty`، ويمكن تعطيل الصور لمصدر بعينه عبر `"images": false` في `config/sources.json`.

**ملاحظة صادقة:** لا يستطيع أي نظام آلي أن يضمن "صحة كل تفصيل" داخل تقرير صحفي. المسؤولية التحريرية الأولى تقع على المصدر. ما يضمنه هذا التصميم هو أن **لا يدخل الموقع مصدر غير معتمد، ولا رابط خارج نطاق المصدر، ولا خبر مؤرخ بخطأ واضح**. أي خطأ في الاختيار أو العنوان يُصحح يدويًا عبر البريد.

---

## 2. المصادر المعتمدة حاليًا

كل الروابط أدناه تم التحقق منها مباشرة قبل إعداد المشروع. التحديث الأخير: ديسمبر 2026.

| المصدر | الخلاصة | النطاق المسموح | اللغة | النوع |
|---|---|---|---|---|
| BBC Arabic | `https://feeds.bbci.co.uk/arabic/rss.xml` | `bbci.co.uk` → `bbc.com`, `bbc.co.uk` | ar | news |
| DW Arabic | `https://rss.dw.com/rdf/rss-ar-all` | `dw.com` | ar | news |
| France 24 Arabic | `https://www.france24.com/ar/rss` | `france24.com` | ar | news |
| Sky News Arabia | `https://www.skynewsarabia.com/rss` | `skynewsarabia.com` | ar | news |
| CNN Arabic | `https://arabic.cnn.com/rss` | `cnn.com` | ar | news |
| Al Hurra | `https://www.alhurra.com/rss` | `alhurra.com` | ar | news |
| Asharq Al-Awsat | `https://aawsat.com/feed` | `aawsat.com` | ar | news |
| Al Ghad | `https://alghad.com/rss` | `alghad.com` | ar | news |
| Alukah — Sharia | `https://www.alukah.net/RSS/Rss-Feeds.aspx?t=Sharia` | `alukah.net` | ar | article |
| Alukah — World Muslims | `https://www.alukah.net/RSS/Rss-Feeds.aspx?t=World_Muslims` | `alukah.net` | ar | article |
| Religion News Service | `https://religionnews.com/feed/` | `religionnews.com` | en | religion news |
| Vatican News | `https://www.vaticannews.va/en.rss.xml` | `vaticannews.va`, `vatican.va` | en | official |
| Christianity Today | `https://www.christianitytoday.com/feed/` | `christianitytoday.com` | en | religion news |
| The New Arab | `https://www.newarab.com/rss` | `newarab.com`, `alaraby.co.uk` | en | news |
| DW English | `https://rss.dw.com/rdf/rss-en-all` | `dw.com` | en | news |
| BBC World | `https://feeds.bbci.co.uk/news/world/rss.xml` | `bbci.co.uk` → `bbc.com` | en | news |
| Pew Research Center | `https://www.pewresearch.org/feed/` | `pewresearch.org` | en | research |
| MuslimMatters | `https://www.muslimmatters.org/feed/` | `muslimmatters.org` | en | articles |

### مصادر تم استبعادها

تم استبعاد مصادر بدت مناسبة ظاهريًا لكنها فشلت في الفحص من بيئة البناء أو كانت غير مستقرة: Al Arabiya (403), Al Jazeera (تعذر الاتصال من البيئة), Anadolu (403/حظر), The Guardian (403), Middle East Eye (حظر), About Islam وYaqeen (خلاصة قديمة جدًا), IslamWeb / IslamOnline / IslamWay (لا توجد خلاصة صالحة). **الاستبعاد لا يعني الحكم على المصدر، بل يعني أنه لا يمكن التحقق منه آليًا هنا.**

### إضافة مصدر جديد

1. تأكد أن الخلاصة رسمية من الموقع نفسه، وليست خلاصة طرف ثالث.
2. سجّل النطاق النهائي بعد `redirect` وكل نطاقات روابط الأخبار.
3. أضف المصدر إلى `config/sources.json` مع `name` باللغتين و`trust` باللغتين.
4. إذا كان الموقع يخدم أكثر من خلاصة على نفس النطاق، أضف `expectTitle`.
5. شغّل:

```bash
node scripts/build.mjs --verify-only
```

6. تأكد أن الحالة `OK` وعدد العناصر معقول، ثم شغّل البناء الكامل.

---

## 3. التشغيل محليًا

المشروع بدون حزم npm خارجية؛ Node.js 20 أو أحدث كافٍ.

```bash
cd G:\NoorNews
node scripts/build.mjs
node scripts/serve.mjs
```

ثم افتح `http://127.0.0.1:4173/`.

أوامر مفيدة:

```bash
node scripts/build.mjs --verify-only   # فحص كل الخلاصات بدون بناء الموقع
node scripts/build.mjs --offline      # بناء من data/articles.json المخزنة
node scripts/serve.mjs                # معاينة dist/
```

> `--offline` يتطلب وجود `data/articles.json` من بناء سابق (أو من كاش GitHub Actions). في أول تشغيل استخدم البناء العادي.

> على Windows إذا كان `npm.ps1` محظورًا، استخدم `node scripts/build.mjs` مباشرة كما في الأعلى.

---

## 4. النشر على GitHub Pages

1. أنشئ مستودعًا جديدًا فارغًا على GitHub، ثم من داخل `G:\NoorNews`:

```bash
git init -b main
git add .
git commit -m "Initial Noor News site"
git remote add origin https://github.com/USERNAME/REPO.git
git push -u origin main
```

استبدل `USERNAME/REPO` باسم حسابك واسم المستودع. لا ترفع مجلد `G:\Playnite`.

2. افتح **Settings → Pages → Build and deployment → Source** واختر **GitHub Actions**.
3. في `config/site.json`:
   - إذا تستعمل نطاقك الخاص: ضعه في `customDomain` مثل `"www.noornews.com"`، واترك `origin` كما هو أو حدّثه. سيُنشأ ملف `CNAME` تلقائيًا.
   - إذا تستعمل `username.github.io/repo`: لا تغير شيئًا؛ البناء يكتشف `GITHUB_REPOSITORY` ويضبط `origin` و`basePath` تلقائيًا.
   - بديل صريح: `NOOR_ORIGIN=https://...` و`NOOR_BASE_PATH=/repo/`.
4. ضع رمز التحقق في `googleSiteVerification` عند الحاجة.
5. حدّث `email` وروابط `social` و`newsletterUrl` إن وجدت.
6. ادفع التغييرات إلى فرع `main`. سيعمل الـ workflow تلقائيًا عند تغيير ملفات البناء، وكل ساعة (`17 * * * *`)، وعند الضغط على **Run workflow**.

الـ workflow:
- يجلب الخلاصات ويتحقق منها.
- يستعيد لقطة الأخبار السابقة من GitHub Actions cache (لمنع التكرار بين البناءات) بدل عمل commit كل ساعة.
- يبني الموقع في `dist/`.
- يرفع `dist/` كـ Pages artifact وينشره.
- يحفظ commit صغيرًا مرة واحدة كل أسبوع (لقطة `data/articles.json` و`data/sources-health.json`) لإبقاء الجدولة مفعّلة، لأن GitHub يعطّل الـ workflows المجدولة بعد 60 يومًا بلا نشاط في المستودع.

> مجلد `data/` مُولّد ومُدرج في `.gitignore`، والكاش يكفي بين الدورات. الـ workflow يضيف اللقطة الأسبوعية قسرًا بـ `git add -f`، وهي احتياط إضافي فقط.

> إن ظهر خطأ في صلاحيات الـ workflow، افتح **Settings → Actions → General → Workflow permissions** واختر **Read and write permissions**. هذا مطلوب فقط لحفظ اللقطة الأسبوعية؛ النشر نفسه يستخدم صلاحيات Pages المعلنة في الملف.

بعد النشر، أضف الموقع إلى **Google Search Console**، ثم أرسل `sitemap.xml` و`news-sitemap.xml`.

---

## 5. SEO جاهز في البناء

- `title` و`meta description` لكل صفحة بالعربية أو الإنجليزية.
- `canonical` و`hreflang` للصفحات المترجمة فعليًا. صفحات المقال لا تحصل على `hreflang` وهمي لأنها غير مترجمة.
- `og:*` و`twitter:card` وصورة OG مولّدة محليًا (`src/assets/og-image.png`).
- JSON-LD: `Organization`, `WebSite`, `ItemList`, `Article`, `BreadcrumbList`, `CollectionPage`.
- `sitemap.xml` و`news-sitemap.xml` و`rss-ar.xml` و`rss-en.xml` و`robots.txt`.
- `manifest.webmanifest` وأيقونات PWA.
- صفحة بحث سريعة تعمل من ملف JSON محلي، وصفحة `sources/` للشفافية.

ملاحظة: المحتوى مقتطفات من مصادر خارجية، لذا تقييم Google للأصالة يعتمد على الواجهة والتنظيم والإسناد. راجع قسم الإعلانات أدناه.

---

## 6. الإعلان والربحية

الإعلانات **معطلة افتراضيًا** في `config/monetization.json`.

### Google AdSense

1. بعد قبول الموقع في AdSense، ضع رقم العميل:

```json
"adsense": {
  "enabled": true,
  "client": "ca-pub-XXXXXXXXXXXXXXXX",
  "slots": {
    "home": "1234567890",
    "article": "1234567891",
    "sidebar": "1234567892"
  }
}
```

2. في لوحة AdSense: **Brand safety → Blocking controls** → احظر فئات: `Adult`, `Gambling`, `Alcohol`, `Tobacco`, `Weapons`, `Violence`.
3. راجع **Ad review center** دوريًا.
4. الموقع لا يحمّل سكربت AdSense قبل موافقة الزائر. الزائر يستطيع الرفض والمتابعة دون إعلانات مخصصة. للحصول على موافقة متوافقة مع EEA/UK داخل AdSense، استخدم CMP معتمد من Google — القسم موجود لكنه يحتاج إعدادًا خارجيًا عند طلبك.
5. عند ضبط العميل يُولّد `ads.txt` تلقائيًا.

**مهم:** قبول AdSense ليس مضمونًا، خصوصًا للمواقع المجمّعة. السياسة توضح التزامنا، ولا تضمن قرار Google. لا تعتمد على AdSense وحده.

### بدائل بدون إعلانات إباحية/مراهنات

- `affiliate[]` في `config/monetization.json`: روابط تسويق بالعمولة موسومة `rel="sponsored nofollow"` مع إفصاح واضح.
- `sponsor`: مساحة رعاية موسومة بوضوح، بدون تأثير على ترتيب الأخبار.
- لا توجد إعلانات pop-up ولا إعادة توجيه ولا وسائط تلقائية.

---

## 7. بنية المشروع

```text
NoorNews/
├── config/
│   ├── site.json            # الاسم، النطاق، الحدود، البريد، التوثيق
│   ├── sources.json         # المصادر المسموح بها فقط + نطاقات التحقق
│   ├── content.json         # كلمات الأهمية، التصنيفات، كلمات الحظر
│   └── monetization.json    # AdSense، affiliate، sponsor، سياسة الحظر
├── scripts/
│   ├── build.mjs            # جلب → تحقق → دمج → توليد كل الصفحات
│   ├── serve.mjs            # سيرفر معاينة محلي
│   └── lib/
│       ├── text.mjs         # تطبيع عربي، روابط، تواريخ، أمان HTML
│       ├── rss.mjs          # قارئ RSS/RDF/Atom بدون حزم
│       ├── fetcher.mjs      # جلب متوازٍ/متسلسل حسب النطاق + retries
│       ├── app.mjs          # نم البيانات المسطّحة للقوالب
│       ├── components.mjs   # بطاقات، ميتا، إعلانات، مشاركة
│       ├── pages.mjs        # الصفحات والتخطيط وJSON-LD
│       └── static-content.mjs # نصوص من نحن/المنهجية/الخصوصية/...
├── src/assets/              # CSS وJS والشعار والأيقونات وصورة OG
├── data/                    # مخزن الأخبار وصحة المصادر وفهارس البحث (مُنشأ)
├── dist/                    # الموقع النهائي (مُولّد، لا يعدّل يدويًا)
├── .github/workflows/deploy.yml
└── README.md
```

---

## 8. الفلترة والتصنيف

- `blockedKeywords` تغطي الإباحة والمراهنات والكحول والتبغ والمخدرات بالعربية والإنجليزية.
- التطبيع العربي يوحّد `أإآ` و`ة` و`ى` ويشيل التشكيل والتطويل، ثم يتعامل مع البادئات `وال/بال/فال/ال/و...` حتى لا تُفوَّت كلمة مثل «المساجد».
- الكلمات الغامضة مثل «حديث» و«شيخ» و«علماء» و«سنة» لوحدها لا تُستخدم كمفتاح أهمية لتقليل الإيجابيات الكاذبة.
- المصادر العامة (`relevance: general`) لا يُنشر منها إلا ما تطابق كلمات الدين/المجتمع المسلم/الأديان. المصادر الدينية المتخصصة تُقبل كل موادها بعد فحص الحظر والتاريخ.
- التصنيفات: القرآن، الحديث، الفقه، الحج، رمضان، المساجد، الشيوخ، حوار الأديان، المسلمون حول العالم، والافتراضي «أخبار دينية».

---

## 9. استكشاف الأخطاء

| المشكلة | السبب المحتمل | الحل |
|---|---|---|
| مصدر يظهر `error` في صفحة المصادر | الخلاصة غير متاحة مؤقتًا أو حظرت الطلب | شغّل `--verify-only`، ثم تحقق من الرابط في المتصفح |
| لا توجد أخبار عربية | مصادر الأخبار العامة لم تنشر مادة دينية في آخر 30 يومًا | طبيعي؛ أضف مصدرًا متخصصًا بعد التحقق |
| الروابط تفتح صفحة 404 على GitHub Pages | `basePath` غير مطابق لاسم المستودع | عيّن `NOOR_BASE_PATH=/repo/` أو استخدم نطاقًا مخصصًا |
| لا تظهر الإعلانات | AdSense معطل أو الموافقة غير ممنوحة أو الرقم غير صالح | راجع `monetization.json` ووحدة تخزين المتصفح `noor-ads-consent` |
| البحث لا يعمل | ملفات `data/search-*.json` غير منشورة | تأكد أن `dist/data/` مرفوعة وأن المسارات تبدأ بـ `basePath` |
| تكرار خبر | الرابط مختلف بحسب معاملات التتبع | `canonicalizeUrl` يزيل `utm_*` و`fbclid` وغيرها؛ أضف قاعدة جديدة عند ظهور حالة جديدة |

---

## 10. المتطلبات / Prerequisites

- Node.js ≥ 20 (تم الاختبار على v26.13.1).
- git (اختياري محليًا، مطلوب للـ workflow).
- لا توجد حزم npm، لا قاعدة بيانات، لا سيرفر مدفوع.

---

## 11. الحالة الحالية

- 18 مصدرًا موثقًا. البناء المحلي تحقق من 18/18، وقد ترفض بعض المصادر طلبات مراكز البيانات مؤقتًا (تظهر حالتها في صفحة المصادر).
- البناء يولّد صفحات عربية وإنجليزية + أرشيف وتصنيفات ومقالات وصفحات ثابتة.
- واجهة RTL/LTR، وضع ليلي، بحث فوري، بطاقات متجاوبة، صفحة مصادر، وسياسة خصوصية وإعلان كاملة.
- الإعلانات معطلة حتى تُضيف رقم AdSense وتوافق عليه.

---

## English quick start

```bash
cd G:\NoorNews
node scripts/build.mjs
node scripts/serve.mjs
# http://127.0.0.1:4173/
```

The site only publishes from a manually verified, closed source list. Every feed and every story link is host-checked. No full-text republishing, no AI-generated news, no adult/gambling/alcohol/tobacco/weapons ads. AdSense consent is gated and approval is not guaranteed.
