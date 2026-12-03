import { escapeHtml as esc } from "./text.mjs";

const year = new Date().getFullYear();

function mail(app, subject) {
  const email = app.site.email || "contact@example.com";
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
}

function contactLinks(app, lang) {
  const items = lang === "ar"
    ? [
        ["تصحيح خبر أو الإبلاغ عن خطأ", "correction"],
        ["الاستفسار عن الرعاية والإعلان", "advertising"],
        ["طلبات الخصوصية", "privacy"],
        ["استفسار عام", "general"]
      ]
    : [
        ["Report a correction", "correction"],
        ["Advertising and sponsorship", "advertising"],
        ["Privacy request", "privacy"],
        ["General enquiry", "general"]
      ];
  return `<ul class="contact-list">${items.map(([label, subject]) =>
    `<li><a href="${mail(app, `Noor News — ${subject}`)}">${esc(label)}</a><span>${esc(app.site.email)}</span></li>`
  ).join("")}</ul>`;
}

function buildCopy(app) {
  return {
  about: {
    ar: {
      eyebrow: "من نحن",
      title: "موقع أخباري يجمع الخبر من مصدره",
      description: "تعرّف على نور نيوز: منصة مستقلة تجمع الأخبار الدينية والعالمية من مصادر رسمية، مع الإسناد الكامل لكل خبر.",
      lead: "نور نيوز منصة إخبارية مستقلة تجمع الأخبار الدينية والعالمية من مصادر رسمية موثوقة، وتعرض لكل خبر اسم المصدر وتاريخ النشر ورابط المقال الأصلي.",
      body: `
        <p>لا نكتب الأخبار بأنفسنا ولا ننسبها إلينا. دورنا هو اختيار ما يتصل بالشأن الديني من مصادر مهنية معروفة، وتنظيمه في واجهة عربية وإنجليزية واضحة وسهلة القراءة. كل بطاقة خبر تحمل اسم المصدر، وكل مقالة تعرض زرًا واضحًا للانتقال إلى النص الكامل على موقع المصدر.</p>
        <h2>ماذا ننشر؟</h2>
        <ul>
          <li>أخبار الأديان والمجتمعات المسلمة من هيئات إخبارية ومؤسسات دينية رسمية.</li>
          <li>مقالات شرعية وبحوثًا مختارة من منصات علمية معروفة، مع تمييزها عن الأخبار.</li>
          <li>تقارير ودراسات عن الدين والمجتمع من مراكز أبحاث موثوقة.</li>
        </ul>
        <h2>كيف نعمل؟</h2>
        <ol>
          <li>نستخدم خلاصات RSS الرسمية فقط، من نطاقات معتمدة مسبقًا.</li>
          <li>نفحص كل رابط خبر آليًا للتأكد من أنه يقع على نطاق المصدر نفسه.</li>
          <li>نستبعد المحتوى القديم أو غير المؤرخ أو غير اللائق إعلانيًا.</li>
          <li>نعرض مقتطفًا قصيرًا ونرسل القارئ إلى المصدر الأصلي.</li>
        </ol>
        <h2>ما لا نفعله</h2>
        <ul>
          <li>لا ننشر شائعات أو أخبارًا من مصادر مجهولة أو حسابات تواصل اجتماعي.</li>
          <li>لا نعيد نشر النص الكامل لأي مقال، ولا ننسبه إلى أنفسنا.</li>
          <li>لا نولّد أخبارًا بالذكاء الاصطناعي.</li>
          <li>لا نعرض إعلانات إباحية أو مراهنات أو كحول أو تبغ أو أسلحة.</li>
        </ul>
        <div class="callout">
          <strong>الاستقلالية:</strong> الموقع لا يتبع حزبًا أو طائفة أو جهة سياسية. معيارنا هو أهلية المصدر وقابلية التحقق، ولسنا بديلًا عن قراءة الخبر في سياقه الكامل.
        </div>
        <h2>هل وجدت خطأ؟</h2>
        <p>نرحب بالتصحيحات. أرسل لنا رابط الخبر على موقعنا ورابط المصدر مع وصف الخطأ، وسنراجع البلاغ بأسرع وقت. <a href="${mail(app, "Noor News — correction")}">راسل فريق التحرير</a>.</p>
      `
    },
    en: {
      eyebrow: "About",
      title: "A news site that keeps the story with its source",
      description: "Learn about Noor News: an independent site aggregating religion and world news from official sources, with full attribution.",
      lead: "Noor News is an independent news site that gathers religion and world news from official, trusted sources. Every story shows the source name, publication time and a link to the original article.",
      body: `
        <p>We do not write the news ourselves and we do not claim it as ours. Our job is to select religion-related reporting from established professional outlets and present it in a clear, readable Arabic and English interface. Every card names its source; every article page offers a prominent link to the full story on the publisher's site.</p>
        <h2>What we publish</h2>
        <ul>
          <li>Religion and Muslim-community news from news organisations and official religious institutions.</li>
          <li>Selected Sharia articles and research from established scholarly platforms, clearly marked as articles.</li>
          <li>Reports and studies on religion and society from credible research centres.</li>
        </ul>
        <h2>How we work</h2>
        <ol>
          <li>We use official RSS feeds only, from pre-approved domains.</li>
          <li>Every item link is automatically checked against the source domain.</li>
          <li>We exclude stale, undated or advertiser-unfriendly content.</li>
          <li>We show a short excerpt and send readers to the original source.</li>
        </ol>
        <h2>What we do not do</h2>
        <ul>
          <li>We do not publish rumours, anonymous sources or social-media claims.</li>
          <li>We do not republish full articles or present them as our own.</li>
          <li>We do not generate news with artificial intelligence.</li>
          <li>We do not serve adult, gambling, alcohol, tobacco or weapons advertising.</li>
        </ul>
        <div class="callout">
          <strong>Independence:</strong> Noor News is not aligned with any party, sect or political movement. Our standard is source credibility and verifiability. We are a discovery layer, not a replacement for reading the story in its original context.
        </div>
        <h2>Found a mistake?</h2>
        <p>We welcome corrections. Send the link to our page and the source link with a short description of the error. <a href="${mail(app, "Noor News — correction")}">Contact the editors</a>.</p>
      `
    }
  },
  methodology: {
    ar: {
      eyebrow: "الثقة",
      title: "منهجية التحقق من المصادر",
      description: "كيف يتحقق نور نيوز من المصادر والروابط قبل نشر أي خبر، وما هي حدود هذه المنهجية.",
      lead: "الثقة ليست شعارًا. كل خبر يمر بسلسلة فحوص آلية قبل ظهوره، وكل مصدر مدرج باسمه ونطاقه الرسمي وتاريخ آخر فحص.",
      body: `
        <h2>1. قائمة مصادر مغلقة</h2>
        <p>لا نضيف مصدرًا إلا بعد التحقق يدويًا من أن الخلاصة (RSS) رسمية وتابعة للمؤسسة نفسها. القائمة محفوظة في ملف الإعدادات، وأي مصدر غير مدرج لا يمكن أن يظهر على الموقع.</p>
        <h2>2. فحص نطاق الخلاصة</h2>
        <p>عند الجلب، نتحقق من النطاق النهائي للخلاصة بعد إعادة التوجيه. إذا انتقلت الخلاصة إلى نطاق غير معتمد، يُرفض المصدر بالكامل في تلك الدورة.</p>
        <h2>3. فحص نطاق رابط الخبر</h2>
        <p>كل رابط خبر يجب أن يقع على النطاق الرسمي للمصدر (أو أحد نطاقاته المعتمدة). هذا يمنع ظهور روابط تحويل أو مواقع منتحلة داخل بطاقات الأخبار.</p>
        <h2>4. التاريخ والحداثة</h2>
        <p>نستبعد الأخبار بلا تاريخ صالح، أو التي تعود إلى المستقبل، أو الأقدم من 30 يومًا للأخبار و120 يومًا للمقالات. هذا يمنع إعادة نشر مواد قديمة على أنها جديدة.</p>
        <h2>5. فلترة المحتوى</h2>
        <p>توجد قائمة حظر لمصطلحات الإباحة والمراهنات والكحول والتبغ والمخدرات. الهدف هو الحفاظ على بيئة محتوى لائقة للمعلنين وللقراء، وليس تقييد النقاش الديني المشروع.</p>
        <p>كما نستبعد العناوين والمقتطفات التي تشير صراحة إلى العري أو الإثارة أو الملابس الكاشفة. ولا نعرض أي صور من خلاصات الأخبار إطلاقًا، لأن الصورة لا يمكن التحقق من مضمونها آليًا. تعتمد البطاقات على تصميم بديل نظيف، ولا يمكن تفعيل الصور إلا لمصدر تمت مراجعته يدويًا.</p>
        <h2>6. منع التكرار</h2>
        <p>نستخدم الرابط الأساسي بعد إزالة معاملات التتبع، إضافة إلى بصمة نصية للعنوان، لمنع تكرار الخبر الواحد من المصدر نفسه أو من مصادر متعددة.</p>
        <h2>7. الإسناد الكامل</h2>
        <p>لا نعيد نشر النص الكامل. نعرض عنوان الخبر كما ورد، ومقتطفًا قصيرًا من وصف المصدر، ثم نرسل القارئ إلى المقال الأصلي. حقوق النشر تبقى لأصحابها.</p>
        <h2>8. حدود المنهجية</h2>
        <p>الفحص الآلي يتحقق من النطاق والتاريخ والتكرار، لكنه لا يستطيع التحقق من صحة كل تفصيل داخل الخبر. المسؤولية الأولى عن دقة التقرير تقع على المصدر. عند اكتشاف خطأ في اختيارنا أو في العنوان المنقول، نصححه ونشير إلى التصحيح.</p>
        <div class="callout"><strong>الذكاء الاصطناعي:</strong> لا نستخدم نماذج توليد النصوص لإنشاء أخبار أو نسب أقوال. أي ملخص معروض هو وصف المصدر نفسه بعد تنظيفه واختصاره.</div>
        <h2>9. الإعلانات</h2>
        <p>لا نسمح بفئات الإعلانات الإباحية أو المراهنات أو الكحول أو التبغ أو الأسلحة. عند استخدام Google AdSense نفعّل حظر الفئات في لوحة التحكم، إضافة إلى فلترة المحتوى على مستوى الموقع. <a href="${app.staticHref("advertising", "ar")}">اقرأ سياسة الإعلان</a>.</p>
        <h2>10. التصحيحات</h2>
        <p>أرسل بلاغ التصحيح مع رابط الصفحة ورابط المصدر إلى <a href="${mail(app, "Noor News — correction")}">${esc(app.site.email)}</a>. نراجع البلاغات يدويًا ونحدّث الصفحة عند ثبوت الخطأ.</p>
      `
    },
    en: {
      eyebrow: "Trust",
      title: "How we verify sources",
      description: "How Noor News verifies feeds and links before publishing, and the limits of that process.",
      lead: "Trust is not a slogan. Every story passes a series of automated checks, and every source is listed with its official domain and last-check time.",
      body: `
        <h2>1. A closed source list</h2>
        <p>We add a source only after manually confirming that its RSS feed is official and belongs to the institution itself. The list lives in the configuration file; an unlisted source cannot appear on the site.</p>
        <h2>2. Feed-domain check</h2>
        <p>We verify the feed's final hostname after redirects. If a feed redirects to an unapproved domain, the source is rejected for that run.</p>
        <h2>3. Story-link check</h2>
        <p>Every story link must sit on the source's official domain (or one of its approved domains). This prevents redirects and look-alike sites from appearing inside story cards.</p>
        <h2>4. Dates and freshness</h2>
        <p>We reject stories with no valid date, dates far in the future, or ages beyond 30 days for news and 120 days for articles. This prevents old material from being presented as new.</p>
        <h2>5. Content filtering</h2>
        <p>A blocklist covers adult content, gambling, alcohol, tobacco and drugs. The purpose is to keep the site suitable for readers and advertisers, not to restrict legitimate religious discussion.</p>
        <p>We also exclude headlines and excerpts that explicitly refer to nudity, sexualised imagery or revealing dress. Feed images are not published at all, because a photograph cannot be verified by text. Cards use a clean designed fallback, and images can only be enabled for a source that has been reviewed manually.</p>
        <h2>6. De-duplication</h2>
        <p>We use the canonical URL after stripping tracking parameters, plus a normalised title fingerprint, to prevent the same story from appearing twice.</p>
        <h2>7. Full attribution</h2>
        <p>We never republish the full text. We show the headline as published, a short excerpt from the source's own description, and a link to the original article. Copyright remains with the publisher.</p>
        <h2>8. Limits</h2>
        <p>Automated checks verify domain, date and duplication, but they cannot verify every factual detail inside a story. Primary responsibility for accuracy rests with the publisher. If we discover an error in our selection or in a transferred headline, we correct it and note the correction.</p>
        <div class="callout"><strong>Artificial intelligence:</strong> We do not use text-generation models to create news or invent quotes. Any summary shown is the source's own description, cleaned and shortened.</div>
        <h2>9. Advertising</h2>
        <p>We do not allow adult, gambling, alcohol, tobacco or weapons advertising. When using Google AdSense we block those categories in the dashboard, in addition to site-level content filtering. <a href="${app.staticHref("advertising", "en")}">Read the advertising policy</a>.</p>
        <h2>10. Corrections</h2>
        <p>Send a correction request with the page URL and the source URL to <a href="${mail(app, "Noor News — correction")}">${esc(app.site.email)}</a>. We review requests manually and update the page when an error is confirmed.</p>
      `
    }
  },
  privacy: {
    ar: {
      eyebrow: "الخصوصية",
      title: "سياسة الخصوصية",
      description: "كيف يتعامل نور نيوز مع البيانات وملفات تعريف الارتباط والإعلانات.",
      lead: "نصمم الموقع ليحتاج أقل قدر ممكن من البيانات. لا حسابات، ولا تتبع شخصي افتراضي، ولا بيع لبياناتك.",
      body: `
        <h2>ما نجمعه</h2>
        <p>لا نطلب تسجيلًا ولا نجمع أسماء أو بريدًا إلكترونيًا بشكل تلقائي. إذا راسلتنا، نحتفظ برسالتك ومعرف البريد فقط للرد ومعالجة طلبك.</p>
        <h2>سجلات الاستضافة</h2>
        <p>قد يحتفظ مزود الاستضافة (مثل GitHub Pages) بسجلات تقنية قياسية تشمل عنوان IP ونوع المتصفح ووقت الطلب، لأغراض الأمان وتشغيل الخدمة. لا نستخدم هذه السجلات لبناء ملفات شخصية.</p>
        <h2>الإعلانات وملفات تعريف الارتباط</h2>
        <p>عند تفعيل Google AdSense، قد تستخدم Google وشركاؤها ملفات تعريف الارتباط لعرض إعلانات مبنية على زياراتك السابقة لهذا الموقع أو مواقع أخرى. يمكنك إلغاء تخصيص الإعلانات من <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">إعدادات إعلانات Google</a>، ومعرفة المزيد من <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">صفحة شركاء Google</a>.</p>
        <p>لا نعرض إعلانات إباحية أو مراهنات أو كحول أو تبغ أو أسلحة، ونحظر هذه الفئات في إعدادات الشبكة الإعلانية.</p>
        <h2>الموافقة</h2>
        <p>لا نحمّل إعلانات Google قبل موافقتك. يمكنك رفض الإعلانات المخصصة أو سحب موافقتك في أي وقت من إعدادات المتصفح أو من رابط الخصوصية في التذييل. للحصول على موافقة متوافقة مع المنطقة الاقتصادية الأوروبية والمملكة المتحدة، يجب استخدام منصة موافقة معتمدة من Google داخل AdSense.</p>
        <h2>التحليلات</h2>
        <p>لا نستخدم أدوات تحليل تتبع افتراضيًا. إذا أضفت أداة تحليلات لاحقًا، سنحدّث هذه الصفحة ونوضح نوع البيانات وغرضها.</p>
        <h2>حقوقك</h2>
        <p>يمكنك طلب الوصول إلى بياناتك أو تصحيحها أو حذفها، أو الاعتراض على معالجتها، عبر <a href="${mail(app, "Noor News — privacy")}">${esc(app.site.email)}</a>. سنرد خلال مدة معقولة.</p>
        <h2>الأطفال</h2>
        <p>الموقع غير موجه لمن هم دون 13 عامًا، ولا نجمع بياناتهم عن قصد.</p>
        <h2>التغييرات</h2>
        <p>قد نحدّث هذه السياسة عند تغيير الخدمات. يسري النسخة المنشورة على هذه الصفحة من تاريخ آخر تحديث. آخر تحديث: ${year}.</p>
      `
    },
    en: {
      eyebrow: "Privacy",
      title: "Privacy policy",
      description: "How Noor News handles data, cookies and advertising.",
      lead: "We design the site to need as little data as possible. No accounts, no default personal tracking, and no selling your data.",
      body: `
        <h2>What we collect</h2>
        <p>We do not require registration and do not automatically collect names or email addresses. If you contact us, we keep your message and email address only to reply and handle your request.</p>
        <h2>Hosting logs</h2>
        <p>Our hosting provider (such as GitHub Pages) may keep standard technical logs including IP address, browser type and request time for security and service operation. We do not use those logs to build personal profiles.</p>
        <h2>Advertising and cookies</h2>
        <p>When Google AdSense is enabled, Google and its partners may use cookies to serve ads based on your prior visits to this or other websites. You can opt out of personalised advertising in <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">Google Ads Settings</a> and learn more on <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">Google's partner-sites page</a>.</p>
        <p>We do not serve adult, gambling, alcohol, tobacco or weapons advertising, and we block those categories in the ad network settings.</p>
        <h2>Consent</h2>
        <p>We do not load Google ads before you consent. You may decline personalised ads or withdraw consent at any time through your browser settings or the privacy link in the footer. For consent that complies with the EEA and UK rules, a Google-certified consent management platform must be configured inside AdSense.</p>
        <h2>Analytics</h2>
        <p>We do not use tracking analytics by default. If we add an analytics tool later, we will update this page and explain the data and purpose.</p>
        <h2>Your rights</h2>
        <p>You may request access, correction or deletion of your data, or object to processing, by emailing <a href="${mail(app, "Noor News — privacy")}">${esc(app.site.email)}</a>. We will respond within a reasonable period.</p>
        <h2>Children</h2>
        <p>The site is not directed at children under 13, and we do not knowingly collect their data.</p>
        <h2>Changes</h2>
        <p>We may update this policy when our services change. The version published on this page applies from the last-updated date. Last updated: ${year}.</p>
      `
    }
  },
  terms: {
    ar: {
      eyebrow: "الشروط",
      title: "شروط الاستخدام",
      description: "شروط استخدام موقع نور نيوز والمحتوى المعروض عليه.",
      lead: "باستخدامك الموقع فإنك توافق على هذه الشروط. المحتوى الإخباري ملك لأصحابه، ودورنا عرض مقتطف وإشارة إلى المصدر.",
      body: `
        <h2>الملكية الفكرية</h2>
        <p>العناوين والمقتطفات والصور المعروضة على الموقع مملوكة للمصادر الأصلية أو مرخصة لها. لا ندّعي ملكية الأخبار. اسم نور نيوز وشعاره وتصميم الموقع مملوكان لنا.</p>
        <h2>الاستخدام المسموح</h2>
        <p>يمكنك قراءة المحتوى ومشاركة روابط صفحاتنا. يُسمح بالاقتباس القصير مع الإشارة الواضحة إلى نور نيوز وإلى المصدر الأصلي. لا يجوز إعادة نشر المحتوى كاملًا أو استخدامه تجاريًا دون إذن.</p>
        <h2>الروابط الخارجية</h2>
        <p>روابط المصادر تنقلك إلى مواقع لا نتحكم فيها. لا نتحمل مسؤولية محتواها أو سياساتها، ويخضع استخدامك لها لشروطها الخاصة.</p>
        <h2>إخلاء المسؤولية</h2>
        <p>نبذل جهدًا معقولًا لعرض أخبار حديثة من مصادر موثوقة، لكننا لا نضمن دقة كل تفصيل أو استمرار توفر الروابط. الخبر يعبر عن مصدره، وليس بالضرورة عن رأينا. لا يُعد المحتوى نصيحة قانونية أو دينية شخصية.</p>
        <h2>التصحيحات</h2>
        <p>إذا وجدت خطأ، راسلنا مع الرابط والدليل. سنراجع البلاغ وقد نعدّل الصفحة أو نزيل الخبر إذا لزم الأمر.</p>
        <h2>حقوق النشر</h2>
        <p>إذا كنت مالك حقوق وتعتقد أن مقتطفًا يتجاوز الاستخدام العادل، راسلنا وسنراجع الطلب. نلتزم بإزالة المحتوى المخالف عند ثبوت الحق.</p>
        <h2>التعديلات</h2>
        <p>قد نحدّث هذه الشروط. استمرار استخدامك بعد النشر يعني موافقتك على النسخة المحدثة. آخر تحديث: ${year}.</p>
        <h2>الاتصال</h2>
        <p>لأي استفسار قانوني: <a href="${mail(app, "Noor News — legal")}">${esc(app.site.email)}</a>.</p>
      `
    },
    en: {
      eyebrow: "Terms",
      title: "Terms of use",
      description: "Terms for using Noor News and the content displayed on it.",
      lead: "By using the site you agree to these terms. News content belongs to its publishers; our role is to show an excerpt and point to the source.",
      body: `
        <h2>Intellectual property</h2>
        <p>Headlines, excerpts and images shown on the site belong to the original publishers or their licensors. We do not claim ownership of the news. The Noor News name, logo and site design are ours.</p>
        <h2>Permitted use</h2>
        <p>You may read the content and share links to our pages. Short quotation with clear credit to Noor News and the original source is permitted. Republishing the content in full or using it commercially without permission is not.</p>
        <h2>External links</h2>
        <p>Source links take you to sites we do not control. We are not responsible for their content or policies; your use of them is governed by their own terms.</p>
        <h2>Disclaimer</h2>
        <p>We make a reasonable effort to show recent stories from trusted sources, but we do not guarantee the accuracy of every detail or that links will remain available. A story reflects its publisher, not necessarily our view. Nothing here is personal legal or religious advice.</p>
        <h2>Corrections</h2>
        <p>If you find an error, contact us with the link and evidence. We will review the report and may update or remove the story if needed.</p>
        <h2>Copyright</h2>
        <p>If you own rights and believe an excerpt exceeds fair use, contact us and we will review the request. We will remove infringing content once a claim is established.</p>
        <h2>Changes</h2>
        <p>We may update these terms. Continued use after publication means you accept the updated version. Last updated: ${year}.</p>
        <h2>Contact</h2>
        <p>For legal enquiries: <a href="${mail(app, "Noor News — legal")}">${esc(app.site.email)}</a>.</p>
      `
    }
  },
  contact: {
    ar: {
      eyebrow: "تواصل",
      title: "تواصل معنا",
      description: "طرق التواصل مع فريق نور نيوز للتصحيحات والرعاية والخصوصية.",
      lead: "نقرأ كل رسالة. للتصحيحات، أرسل رابط الخبر على موقعنا ورابط المصدر مع وصف الخطأ.",
      body: `
        <h2>البريد الإلكتروني</h2>
        ${contactLinks(app, "ar")}
        <div class="callout">
          <strong>ملاحظة:</strong> لا نستقبل أخبارًا مجهولة المصدر أو مواد غير منشورة. نور نيوز مجمّع أخبار من مصادر معلنة، وليس غرفة أخبار تستقبل البلاغات الصحفية.
        </div>
        <h2>مدة الرد</h2>
        <p>نحاول الرد خلال 2–5 أيام عمل. بلاغات التصحيح العاجلة تُعطى أولوية.</p>
        <h2>الرعاية والإعلان</h2>
        <p>نرحب بالرعاة الذين يحترمون سياسة الإعلان. <a href="${app.staticHref("advertising", "ar")}">اقرأ السياسة</a> قبل التواصل.</p>
      `
    },
    en: {
      eyebrow: "Contact",
      title: "Contact us",
      description: "How to reach the Noor News team about corrections, sponsorship or privacy.",
      lead: "We read every message. For corrections, send our page link and the source link with a short description of the error.",
      body: `
        <h2>Email</h2>
        ${contactLinks(app, "en")}
        <div class="callout">
          <strong>Note:</strong> We do not accept anonymous news tips or unpublished material. Noor News is an aggregator of published, attributed reporting, not a newsroom receiving press submissions.
        </div>
        <h2>Response time</h2>
        <p>We aim to reply within 2–5 business days. Urgent correction requests are prioritised.</p>
        <h2>Advertising</h2>
        <p>We welcome sponsors who respect our advertising policy. <a href="${app.staticHref("advertising", "en")}">Read the policy</a> before contacting us.</p>
      `
    }
  },
  advertising: {
    ar: {
      eyebrow: "الإعلان",
      title: "سياسة الإعلان والرعاية",
      description: "معايير الإعلان في نور نيوز: لا إعلانات إباحية ولا مراهنات ولا كحول أو تبغ أو أسلحة.",
      lead: "نريد أن يبقى الموقع نظيفًا ومحترمًا. لذلك نضع قيودًا واضحة على نوع الإعلانات والرعايات المقبولة.",
      body: `
        <h2>ما لا نقبله</h2>
        <ul>
          <li>الإعلانات الإباحية أو المحتوى الجنسي.</li>
          <li>المراهنات والكازينوهات واليانصيب.</li>
          <li>الكحول والتبغ والفيب والمخدرات.</li>
          <li>الأسلحة والذخائر.</li>
          <li>الادعاءات الطبية المضللة أو الاحتيال المالي.</li>
        </ul>
        <h2>كيف نطبّق ذلك؟</h2>
        <p>على مستوى الموقع، توجد قائمة حظر للمصطلحات غير اللائقة. عند استخدام Google AdSense، نفعّل حظر فئات الكبار والمراهنات والكحول والتبغ والأسلحة من لوحة التحكم (Brand safety ← Blocking controls)، ونراجع مركز مراجعة الإعلانات بانتظام. لا يمكن ضمان كل إعلان فردي، لكننا نزيل أي إعلان مخالف يظهر لنا.</p>
        <h2>الرعاية</h2>
        <p>يُوسم المحتوى المدفوع بوضوح بكلمة «رعاية» أو «إعلان». لا نقبل رعاية تُخفي هوية المعلن أو تفرض تعديلًا على الأخبار.</p>
        <h2>الاستقلالية التحريرية</h2>
        <p>لا يؤثر المعلن أو الراعي في اختيار الأخبار أو ترتيبها أو عناوينها. الفصل بين الإعلان والتحرير شرط أساسي.</p>
        <h2>ملاحظة مهمة</h2>
        <p>قبول Google AdSense ليس مضمونًا، ويعتمد على مراجعة Google لجودة المحتوى والأصالة. هذه الصفحة توضح سياستنا ولا تضمن القبول.</p>
        <h2>للاستفسار</h2>
        <p>راسلنا على <a href="${mail(app, "Noor News — advertising")}">${esc(app.site.email)}</a> مع وصف الحملة والجهة والرابط.</p>
      `
    },
    en: {
      eyebrow: "Advertising",
      title: "Advertising and sponsorship policy",
      description: "Noor News advertising standards: no adult, gambling, alcohol, tobacco or weapons ads.",
      lead: "We want the site to stay clean and respectful, so we set clear limits on the advertising and sponsorship we accept.",
      body: `
        <h2>What we do not accept</h2>
        <ul>
          <li>Adult or sexual content.</li>
          <li>Gambling, casinos and lotteries.</li>
          <li>Alcohol, tobacco, vaping and drugs.</li>
          <li>Weapons and ammunition.</li>
          <li>Misleading medical claims or financial fraud.</li>
        </ul>
        <h2>How we enforce it</h2>
        <p>At site level, a blocklist covers unsuitable terms. When using Google AdSense, we block the adult, gambling, alcohol, tobacco and weapons categories in Brand safety → Blocking controls, and review the Ad review center regularly. No individual ad can be guaranteed in advance, but we remove any violating ad we see.</p>
        <h2>Sponsorship</h2>
        <p>Paid content is clearly labelled “Sponsored” or “Ad”. We do not accept sponsorship that hides the advertiser's identity or requires editorial changes to news.</p>
        <h2>Editorial independence</h2>
        <p>Advertisers and sponsors do not influence story selection, ordering or headlines. Separation between advertising and editorial is non-negotiable.</p>
        <h2>Important note</h2>
        <p>Google AdSense approval is not guaranteed and depends on Google's review of content quality and originality. This page explains our policy; it does not guarantee approval.</p>
        <h2>Enquiries</h2>
        <p>Email <a href="${mail(app, "Noor News — advertising")}">${esc(app.site.email)}</a> with the campaign, organisation and destination URL.</p>
      `
    }
  }
  };
}

export function staticPageCopy(app, page, lang) {
  const entry = buildCopy(app)[page]?.[lang];
  if (!entry) return null;
  return {
    ...entry,
    path: `${page}/`,
    altPath: `${lang === "ar" ? "en/" : ""}${page}/`
  };
}

export const STATIC_PAGES = ["about", "methodology", "privacy", "terms", "contact", "advertising"];
