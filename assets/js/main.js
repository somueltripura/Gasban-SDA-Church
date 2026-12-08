/**
 * Gasban Seventh-day Adventist Church - Main JavaScript
 * Interactive Features, Bilingual (Bangla / English) i18n, Sabbath Countdown, 
 * Bible Verse Switcher, Gallery Filter & Modal, Prayer Form
 */

// Global State
let currentLanguage = localStorage.getItem('gasban_language') || 'bn';
let currentVerseIndex = 0;

/* ==========================================================================
   Bilingual i18n Dictionary (বাংলা / English)
   ========================================================================== */
const I18N_DICTIONARY = {
  bn: {
    // Utility Toolbar
    "util.location": "📍 গাছবান, খাগড়াছড়ি সদর",
    "util.phone": "📞 +৮৮০ ১৭০০-০০০০০০",
    "theme.dark": "🌙 <span>ডার্ক মোড</span>",
    "theme.light": "☀️ <span>লাইট মোড</span>",

    // Brand
    "brand.title": "গাছবান এসডিএ চার্চ",
    "brand.subtitle": "GASBAN SEVENTH-DAY ADVENTIST CHURCH",

    // Navigation
    "nav.home": "হোম",
    "nav.about": 'আমাদের সম্পর্কে <span class="dropdown-arrow"></span>',
    "nav.about.history": "আমাদের ইতিহাস (Our History)",
    "nav.about.beliefs": "বিশ্বাস ও মতবাদ - এসডিএ মূল বিশ্বাস",
    "nav.about.leadership": "নেতৃত্ব ও পালকবর্গ",
    "nav.about.mission": "মিশন ও ভিশন",
    "nav.worship": "উপাসনা ও সময়সূচী",
    "nav.worship.sabbath": "শনিবারের শাবার স্কুল",
    "nav.worship.divine": "প্রধান আরাধনা",
    "nav.worship.prayer": "সন্ধ্যা প্রার্থনা",
    "nav.worship.communion": "বিশেষ সেবা ও পবিত্র ভোজ",
    "nav.ministries": "কার্যক্রম ও সংঘ",
    "nav.church.member": "মন্ডলীর সদস্যবৃন্দ",
    "nav.ministries.youth": "যুব সংঘ",
    "nav.ministries.women": "নারী সংঘ",
    "nav.ministries.children": "শিশু বিভাগ/Sabbath School",
    "nav.ministries.music": "সঙ্গীত ও কোরাস দল",
    "nav.ministries.community": "সমাজসেবা ও স্বাস্থ্য বিভাগ",

    "nav.gallery": "গ্যালারি",
    "nav.gallery.photo": "ফটো গ্যালারি",
    "nav.gallery.video": "ভিডিও গ্যালারি",
    "nav.gallery.events": "Special Events & Christmas",
    "nav.gallery.baptism": "Baptism Moments",
    "nav.prayer": "প্রার্থনার আবেদন",
    "nav.contact": "যোগাযোগ",
    "nav.contact.leadership": "নেতৃবৃন্দের সাথে যোগাযোগ",
    "nav.contact.location": "চার্চের ঠিকানা ও ম্যাপ",
    "nav.contact.social": "সোশ্যাল মিডিয়া পেজ",

    // Hero Section
    "hero.pill": "✨ ৭ দিনের সাব্বাথ বিশ্রামবারে আপনার আগমন শুভ হোক",
    "hero.title": "ঈশ্বরের ভালোবাসায় যুক্ত, <span>বিশ্বাসে ও আশায় অটল থাকুন</span>",
    "hero.subtitle": "গাছবান সেভেন-ডে অ্যাডভেন্টিস্ট মণ্ডলী - শান্ত ও স্নিগ্ধ প্রাকৃতিক পাহাড়ি পরিবেশে জীবন্ত ঈশ্বরের উপাসনা, পবিত্র শাস্ত্র অধ্যয়ন এবং খ্রিস্টীয় ভ্রাতৃত্বের এক পবিত্র মিলনক্ষেত্র।",
    "hero.cta.worship": "<span>🕒</span> উপাসনার সময়সূচী",
    "hero.cta.live": "<span>📺</span> অনলাইন সভা ও লাইভ",
    "hero.cta.prayer": "<span>🕊️</span> প্রার্থনা অনুরোধ পাঠান",
    "hero.badge1.title": "পবিত্র বাইবেল কেন্দ্রিক",
    "hero.badge1.desc": "ঈশ্বরের অমোঘ বাক্যে আস্থা",
    "hero.badge2.title": "গ্রামীণ সম্প্রীতি",
    "hero.badge2.desc": "প্রকৃতির কোলে আন্তরিক সাহচর্য",
    "hero.badge3.title": "সাবাথ বিশ্রামবার",
    "hero.badge3.desc": "সৃষ্টিকর্তার পবিত্র বিশ্রামে মিলন",

    // Special Notice Bar
    "notice.title": "বিশেষ নোটিশ",
    "notice.text": "✝️ গাছবান সেভেন-ডে অ্যাডভেন্টিস্ট চার্চে আপনাকে স্বাগতম! &nbsp;&nbsp;•&nbsp;&nbsp; 🕊️ প্রতি শনিবার সকাল ৯:১৫ মিনিটে শাবার স্কুল এবং সকাল ১০:৩০ মিনিটে প্রধান আরাধনা অনুষ্ঠিত হয়। &nbsp;&nbsp;•&nbsp;&nbsp; 📖 পবিত্র সাবাথ পালন করুন এবং ঈশ্বরের অনুগ্রহে ধন্য হোন। &nbsp;&nbsp;•&nbsp;&nbsp; 🙏 যেকোনো প্রার্থনার আবেদনের জন্য আমাদের প্রার্থনা অনুরোধ ফর্মে যোগাযোগ করুন।",
    "christmas.notice.title": "আসন্ন বড়দিন",
    "christmas.notice.text": "🎄 শুভ বড়দিন আসছে! (Christmas Coming Soon) &nbsp;&nbsp;•&nbsp;&nbsp; ✨ আমাদের মুক্তিদাতা প্রভু যীশু খ্রিস্টের জন্মদিন উপলক্ষে গাছবান সেভেন-ডে অ্যাডভেন্টিস্ট চার্চে বিশেষ বড়দিন উৎসব, ক্যারল গান ও উপাসনা অনুষ্ঠান আসছে। &nbsp;&nbsp;•&nbsp;&nbsp; 🙏 আনন্দ, শান্তি ও ভালোবাসার এই শুভক্ষণে সবাই আমন্ত্রিত!",

    // Mission & Vision Page
    "mission.tag": "<span aria-hidden=\"true\">🎯</span> আমাদের লক্ষ্য ও উদ্দেশ্য",
    "mission.page.title": "মিশন ও ভিশন",
    "mission.page.desc": "গাছবান সেভেন-ডে অ্যাডভেন্টিস্ট চার্চের আত্মিক লক্ষ্য, উদ্দেশ্য এবং ভবিষ্যৎ দিকনির্দেশনা।",
    "mission.card.title": "আমাদের মিশন (Mission)",
    "mission.card.text": "খাগড়াছড়ির গাছবান ও আশপাশের সকল মানুষের মাঝে পবিত্র বাইবেলের সত্য, যীশু খ্রিস্টের নিঃশর্ত ভালোবাসা ও তাঁর শীঘ্র দ্বিতীয় আগমনের আশার বাণী পৌঁছে দেওয়া এবং পবিত্র সাবাথ পালন ও সেবামূলক কাজের মাধ্যমে প্রতিটি পরিবারকে আত্মিকভাবে গড়ে তোলা।",
    "mission.card.footer": "✝️ সুসমাচার প্রচার ও পরিবার গঠন",
    "vision.card.title": "আমাদের ভিশন (Vision)",
    "vision.card.text": "এমন একটি প্রাণবন্ত, প্রার্থনাশীল ও খ্রিস্টকেন্দ্রিক মণ্ডলী গড়ে তোলা, যেখানে প্রতিটি মানুষ ঈশ্বরের অনুগ্রহে সুস্থ, শান্তিপূর্ণ ও পবিত্র জীবনযাপন করবে এবং প্রভু যীশুর আগমনের জন্য প্রস্তুত থাকবে।",
    "vision.card.footer": "🙏 খ্রিস্টকেন্দ্রিক সুস্থ ও পবিত্র মণ্ডলী",
    "mission.verse.text": "“অতএব তোমরা গিয়া সমুদয় জাতিকে শিষ্য কর; পিতার ও পুত্রের ও পবিত্র আত্মার নামে তাহাদিগকে বাপ্তাইজ কর; আমি তোমাদিগকে যাহা যাহা আজ্ঞা করিয়াছি, সে সমস্ত পালন করিতে তাহাদিগকে শিক্ষা দেও।”",
    "mission.verse.ref": "— মথি ২৮:১৯-২০ (Matthew 28:19-20)",
    "mission.btn.back": "← হোমে ফিরে যান",
    "mission.btn.contact": "যোগাযোগ করুন →",

    // History Page
    "history.tag": "<span aria-hidden=\"true\">📜</span> ২৫+ বছরের বিশ্বাস ও সংগ্রামের গল্প",
    "history.page.title": "আমাদের ইতিহাস (Our History)",
    "history.page.desc": "পাহাড়ি আদিবাসী জনগোষ্ঠীর সংগ্রামময় সূচনা থেকে খ্রিস্টীয় বিশ্বাসে দৃঢ় হয়ে নিজেরাই মণ্ডলী পরিচালনার অনুপ্রেরণাদায়ী পথচলা।",
    "history.lead.badge": "⛰️ পাহাড়ের বুকে বিশ্বাসের যাত্রা",
    "history.lead.title": "অল্প কয়েকজন বিশ্বাসী থেকে আজকের প্রাণবন্ত মণ্ডলী",
    "history.lead.text": "খাগড়াছড়ির সবুজ পাহাড়ঘেরা গাছবান গ্রামে আমাদের যাত্রা শুরু হয়েছিল সীমাহীন সংগ্রাম, ত্যাগ আর অটুট প্রার্থনার মধ্য দিয়ে। দুর্গম পাহাড়ি পথ, অভাব-অনটন এবং সামাজিক প্রতিকূলতা সত্ত্বেও প্রথম প্রজন্মের পাহাড়ি আদিবাসী বিশ্বাসীরা পবিত্র বাইবেলের সত্যকে আঁকড়ে ধরেছিলেন। আজ সেই ছোট্ট বিশ্বাসের বীজ মহীরুহে পরিণত হয়েছে—যেখানে মণ্ডলীর বিশ্বাসীরাই নিজেদের প্রচেষ্টা, একতা ও ঈশ্বরের অনুগ্রহে গির্জা পরিচালনা করে আসছেন।",
    "history.p1.badge": "🌱 অধ্যায় ১ • শুরুর দিনগুলো",
    "history.p1.era": "প্রারম্ভিক সূচনা",
    "history.p1.title": "পাহাড়ি আদিবাসী সমাজে সুসমাচারের প্রথম আলো",
    "history.p1.text": "শুরুর দিকে গাছবানের পাহাড়ি আদিবাসী পরিবারগুলো প্রচলিত ঐতিহ্য ও কঠিন জীবনসংগ্রামের মাঝে বাস করত। যাতায়াত ব্যবস্থা ছিল অত্যন্ত দুর্গম, আর শিক্ষার সুযোগও ছিল সীমিত। এমন সময় ঈশ্বরের সেবক ও প্রচারকদের মাধ্যমে প্রথমবারের মতো যীশু খ্রিস্টের মুক্তির বাণী এবং সপ্তম দিনের পবিত্র সাবাথের সত্য এই গ্রামে পৌঁছে। অল্প কয়েকটি পরিবার হৃদয় উজাড় করে খ্রিস্টকে নিজেদের মুক্তিদাতা হিসেবে গ্রহণ করেন।",
    "history.p2.badge": "🔥 অধ্যায় ২ • সংগ্রাম ও অটল বিশ্বাস",
    "history.p2.era": "ত্যাগ ও পরীক্ষা",
    "history.p2.title": "ঝড়-বৃষ্টি ও প্রতিকূলতার মাঝেও থামেনি প্রার্থনা",
    "history.p2.text": "নতুন বিশ্বাস গ্রহণ করার পর পথটা সহজ ছিল না। তখন কোনো পাকা গির্জাঘর ছিল না—বাঁশ ও ছনের তৈরি ছোট্ট ঘর কিংবা বিশ্বাসীদের বাড়ির উঠানে মাদুর বিছিয়েই সাবাথ স্কুল ও আরাধনা হতো। জুমচাষ ও দৈনন্দিন কঠিন পরিশ্রমের পাশাপাশি অনেক সময় সমাজের ভুল বোঝাবুঝি ও আর্থিক কষ্টের মুখোমুখি হতে হয়েছে। তবুও শনিবারের পবিত্র উপাসনা এবং পারিবারিক প্রার্থনা থেকে তাঁরা এক পা-ও পিছপা হননি।",
    "history.p3.badge": "🧱 অধ্যায় ৩ • নিজ হাতে মণ্ডলী গড়ে তোলা",
    "history.p3.era": "একতা ও নেতৃত্ব",
    "history.p3.title": "নিজেদের শ্রমে গির্জা নির্মাণ ও স্বনির্ভর পরিচালনা",
    "history.p3.text": "বিশ্বাসীদের সংখ্যা বাড়তে থাকলে গ্রামের পাহাড়ি ভাই-বোনেরা একত্রিত হয়ে নিজ হাতে একটি স্থায়ী উপাসনালয় গড়ে তোলার স্বপ্ন দেখেন। কেউ বাঁশ-কাঠ সংগ্রহ করেছেন, কেউ স্বেচ্ছাশ্রম দিয়েছেন, আবার কেউ সামান্য উপার্জন থেকে দশমাংশ ও দান উৎসর্গ করেছেন। ধীরে ধীরে মণ্ডলীর ভেতর থেকেই প্রবীণ, ডিকন, সাবাথ স্কুল শিক্ষক, নারী ও যুব নেতৃত্ব গড়ে ওঠে—যাঁরা আজও অত্যন্ত দায়িত্বশীলতার সাথে চার্চের সমস্ত কার্যক্রম পরিচালনা করে আসছেন।",
    "history.p4.badge": "⛪ অধ্যায় ৪ • বর্তমান ও ভবিষ্যতের প্রত্যাশা",
    "history.p4.era": "২৫+ বছরের সাক্ষ্য",
    "history.p4.title": "পাহাড়ের বুকে ভালোবাসা ও আশার আলোকবর্তিকা",
    "history.p4.text": "আজ ২৫ বছরেরও বেশি সময় পর গাছবান সেভেন-ডে অ্যাডভেন্টিস্ট চার্চ একটি সুসংগঠিত খ্রিস্টীয় পরিবার। আমাদের শিশু বিভাগ, যুব সংঘ (AY), নারী সংঘ, সঙ্গীত দল ও সমাজসেবা কার্যক্রমের মাধ্যমে নতুন প্রজন্ম বাইবেলের শিক্ষায় বেড়ে উঠছে। পূর্বসূরিদের ত্যাগ ও সংগ্রাম আমাদের আজও প্রেরণা দেয় যেন আমরা প্রভু যীশুর দ্বিতীয় আগমন পর্যন্ত বিশ্বস্ততার সাথে তাঁর সেবা করে যাই।",
    "history.verse.text": "“এত দূর পর্য্যন্ত সদাপ্রভু আমাদিগকে সাহায্য করিয়াছেন।”",
    "history.verse.ref": "— ১ শমূয়েল ৭:১২ (1 Samuel 7:12)",
    "history.btn.back": "← হোমে ফিরে যান",
    "history.btn.mission": "মিশন ও ভিশন দেখুন →",

    // Sabbath Countdown & Daily Verse
    "countdown.title": "<span>⏳</span> পরবর্তী সাব্বাথ উপাসনা শুরু হতে বাকি",
    "countdown.badge": "শনিবার ৯:৩০ AM",
    "timer.days": "দিন",
    "timer.hours": "ঘণ্টা",
    "timer.mins": "মিনিট",
    "timer.secs": "সেকেন্ড",
    "verse.title": "<span>📖</span> আজকের অনুপ্রেরণাদায়ী বাইবেল বাণী",
    "verse.next": "🔄 নতুন বাক্য",
    "verse.copy": "📋 কপি",
    "verse.source": "পবিত্র বাইবেল",

    // Worship Services Section
    "worship.tag": "<span>⛪</span> উপাসনা ও আরাধনা",
    "worship.title": "পবিত্র সাব্বাথ ও সাপ্তাহিক উপাসনার সময়সূচী",
    "worship.desc": "সপ্তম দিনের সাব্বাথ বিশ্রামবারে ঈশ্বর আমাদের আমন্ত্রণ জানিয়েছেন তাঁর পবিত্র উপস্থিতিতে মিলিত হতে। আমাদের নিয়মিত আরাধনার সময়গুলো নিচে দেওয়া হলো:",
    "worship.card1.time": "<span>🕒</span> প্রতি শনিবার | সকাল ৯:৩০ - ১০:৪৫",
    "worship.card1.title": "সাব্বাথ স্কুল (Sabbath School)",
    "worship.card1.desc": "সমবেত স্তুতিগান, মিশন সংবাদ ও ছোট ছোট দলে বিভক্ত হয়ে প্রাণবন্ত বাইবেল আলোচনা ও পর্যালোচনা। শিশু থেকে বৃদ্ধ—সবার জন্য পৃথক ক্লাস রয়েছে।",
    "worship.card1.loc": "<span>📍 মূল হলরুম ও শ্রেণি কক্ষ</span>",
    "worship.card2.time": "<span>🕒</span> প্রতি শনিবার | সকাল ১১:০০ - ১২:৩০",
    "worship.card2.title": "প্রধান আরাধনা (Divine Service)",
    "worship.card2.desc": "ঈশ্বরের গৌরবার্থে হৃদয়স্পর্শী সমবেত উপাসনা, সমর্পণমূলক প্রার্থনা, বিশেষ সঙ্গীত পরিবেশনা এবং পালকীয় জীবনঘনিষ্ঠ শাস্ত্রীয় বাক্য প্রচার।",
    "worship.card2.loc": "<span>📍 চার্চের মূল স্যাংকচুয়ারি</span>",
    "worship.card3.time": "<span>🕒</span> প্রতি শনিবার | বিকাল ৩:৩০ - ৫:০০",
    "worship.card3.title": "যুব সংঘ সভা (AY Ministry)",
    "worship.card3.desc": "তরুণ-তরুণীদের উদ্যোগে আয়োজিত বিশেষ সঙ্গীতানুষ্ঠান, শাস্ত্রীয় কুইজ প্রতিযোগিতা, যুব বিতর্ক এবং খ্রিস্টীয় জীবন বিষয়ক মুক্ত আলোচনা।",
    "worship.card3.loc": "<span>📍 চার্চ প্রাংগণ ও হলরুম</span>",
    "worship.card4.time": "<span>🕒</span> প্রতি বুধবার | সন্ধ্যা ৭:০০ - ৮:০০",
    "worship.card4.title": "পারিবারিক প্রার্থনা সভা (Midweek Prayer)",
    "worship.card4.desc": "সপ্তাহের কাজের ব্যস্ততার মাঝে একত্রিত হয়ে পারিবারিক শান্তি, অসুস্থদের আরোগ্য এবং মণ্ডলীর আত্মিক বৃদ্ধির জন্য নিবেদিত প্রার্থনা সভা।",
    "worship.card4.loc": "<span>📍 সদস্যদের পারিবারিক বাসভবন / অনলাইন</span>",

    // About Section
    "about.exp.text": "বছরের বেশি সময় ধরে<br>খ্রিস্টের সুসমাচার প্রচার",
    "about.tag": "<span>🌱</span> আমাদের পরিচয় ও পথচলা",
    "about.title": "গ্রামের শান্ত পরিবেশে ঈশ্বরের ভালোবাসা ও শান্তির বার্তা",
    "about.p1": "গাছবান সেভেন-ডে অ্যাডভেন্টিস্ট (SDA) মণ্ডলী খাগড়াছড়ির সবুজ শ্যামল পাহাড়ের কোলে অবস্থিত একটি স্নেহময় খ্রিস্টীয় পরিবার। গ্রাম ও আশপাশের মানুষের মাঝে খ্রিস্টের নিঃশর্ত ভালোবাসা, মুক্তি এবং দ্বিতীয় আগমনের আনন্দময় আশা পৌঁছে দিতে আমরা অবিরাম কাজ করে যাচ্ছি।",
    "about.p2": "আমরা বিশ্বাস করি পবিত্র বাইবেল ঈশ্বরের প্রেরিত অভ্রান্ত বাক্য, এবং যীশু খ্রিস্টের আত্মত্যাগের মাধ্যমেই মানুষ পরিত্রাণ লাভ করে। সপ্তম দিনের বিশ্রামবার (শনিবার) ঈশ্বরের সৃষ্টি ও মুক্তির এক পবিত্র স্মারক যা আমরা ভক্তি সহকারে পালন করি।",
    "about.pillar1.title": "পবিত্র শাস্ত্র কেন্দ্রিক জীবন",
    "about.pillar1.desc": "বাইবেলের সত্য ও শিক্ষার পূর্ণ অনুগামী",
    "about.pillar2.title": "খ্রিস্টের দ্বিতীয় আগমন",
    "about.pillar2.desc": "প্রভুর শীঘ্র প্রত্যাবর্তনের চিরন্তন আশা",
    "about.pillar3.title": "স্বাস্থ্যকর জীবনযাত্রা",
    "about.pillar3.desc": "দেহ-মন-আত্মায় পবিত্র ও সুস্থ থাকা",
    "about.pillar4.title": "সমাজসেবা ও মানবকল্যাণ",
    "about.pillar4.desc": "গ্রামের আর্ত ও দুস্থদের পাশে থাকা",
    "about.btn": "আমাদের সাথে পরিচিত হোন →",
    "leaders.tag": "<span>👥</span> মণ্ডলীর সেবক ও নেতৃত্ব",
    "leaders.title": "আমাদের পালক ও নেতৃত্ব মণ্ডলী",
    "leaders.desc": "যাঁরা নিঃস্বার্থ সেবা ও প্রার্থনার মাধ্যমে মণ্ডলীকে আত্মিক পরিচর্যা এবং পরামর্শ প্রদান করে আসছেন:",
    "leader1.name": "পালক ও মণ্ডলীর প্রধান",
    "leader1.role": "চার্চ পালক (Church Pastor)",
    "leader1.bio": "আত্মিক পরামর্শদাতা ও নিয়মিত বাক্য প্রচারক। তাঁর আন্তরিক সান্নিধ্য সবার জন্য উন্মুক্ত।",
    "leader2.name": "হেড এল্ডার ও কমিটি",
    "leader2.role": "মণ্ডলীর প্রবীণ পরিষদ (Church Board)",
    "leader2.bio": "চার্চের সামগ্রিক সার্বিক শৃঙ্খলা, পারিবারিক কাউন্সিলিং ও প্রার্থনা সেবা পরিচালনা করেন।",
    "leader3.name": "যুব ও সঙ্গীত পরিচালক",
    "leader3.role": "AY Leader & Music Director",
    "leader3.bio": "গ্রামের কিশোর-কিশোরী ও তরুণদের খ্রিস্টীয় মূল্যবোধে গড়ে তোলা এবং চার্চের সঙ্গীত পরিচালনা করেন।",

    // Ministries Section
    "ministries.tag": "<span>🤝</span> আমাদের সংঘ ও বিভাগসমূহ",
    "ministries.title": "মণ্ডলীর সক্রিয় কার্যক্রম ও পরিচর্যা",
    "ministries.desc": "গাছবান চার্চের প্রতিটি বয়স ও শ্রেণির মানুষের আত্মিক বিকাশ এবং সেবামূলক কাজে অংশ নেওয়ার জন্য রয়েছে বিভিন্ন নিবেদিত বিভাগ:",
    "min1.title": "যুব পরিচর্যা সংঘ (Adventist Youth)",
    "min1.desc": "গ্রামের তরুণ প্রজন্মকে আত্মিক, শারীরিক ও মানসিকভাবে শক্তিশালী করতে নিয়মিত ক্যাম্পিং, বাইবেল কুইজ, নেতৃত্ব প্রশিক্ষণ ও সমাজসেবা প্রকল্প পরিচালনা করে।",
    "min1.tag1": "🎵 সঙ্গীত দল", "min1.tag2": "⛺ আউটডোর ক্যাম্প", "min1.tag3": "💡 যুব বিতর্ক",
    "min2.title": "শিশু ও কিশোর বিভাগ",
    "min2.desc": "ছোট ছোট সোনামণিদের গল্প, ছবি আঁকা, স্মৃতিপদ মুখস্থ এবং সুমধুর গানের মাধ্যমে যীশুর অপার ভালোবাসার সাথে পরিচয় করিয়ে দেওয়ার এক আনন্দময় পরিবেশ।",
    "min2.tag1": "🎨 আর্ট ও ক্রাফট", "min2.tag2": "📖 শিশু বাইবেল গল্প", "min2.tag3": "🎁 সাবাথ উপহার",
    "min3.title": "নারী সংঘ ও মাতৃত্ব পরিচর্যা",
    "min3.desc": "মণ্ডলীর মা ও বোনদের একত্রিত হয়ে প্রার্থনা, পারিবারিক সৌহার্দ্য রক্ষা, শিশুদের স্বাস্থ্যকর লালন-পালন ও গৃহস্থালি দক্ষতা উন্নয়নে সহায়তা প্রদান।",
    "min3.tag1": "🙏 বিশেষ প্রার্থনা দল", "min3.tag2": "🍲 পুষ্টিকর রান্না কর্মশালা", "min3.tag3": "❤️ হোম ভিজিট",
    "min4.title": "বাপ্তিস্ম ও সুসমাচার প্রচার",
    "min4.desc": "খ্রিস্টে নতুন জীবনের প্রতিজ্ঞায় আগ্রহী ভাই-বোনদের জন্য শাস্ত্রীয় বাপ্তিস্ম ক্লাসের আয়োজন এবং প্রকৃতির স্নিগ্ধ জলে পবিত্র নিমজ্জন বাপ্তিস্ম পরিচালনা।",
    "min4.tag1": "🌊 নদী বাপ্তিস্ম", "min4.tag2": "📜 বাপ্তিস্ম ক্লাস", "min4.tag3": "🕊️ নতুন জীবনের শপথ",
    "min5.title": "স্বাস্থ্য ও গ্রামীণ সমাজসেবা",
    "min5.desc": "অ্যাডভেন্টিস্ট স্বাস্থ্য বার্তা (NEWSTART) প্রচার, বিনামূল্যে প্রাথমিক চিকিৎসা পরামর্শ, সচেতনতা ক্যাম্প এবং দুর্যোগে ক্ষতিগ্রস্ত পরিবারের পাশে দাঁড়ানো।",
    "min5.tag1": "🩺 স্বাস্থ্য সচেতনতা", "min5.tag2": "🌾 দুস্থদের ত্রাণ সহায়তা", "min5.tag3": "🌿 নিরামিষ খাদ্য পরামর্শ",
    "min6.title": "কোরাস দল ও সঙ্গীত পরিচর্যা",
    "min6.desc": "সাব্বাথ সকাল ও বিশেষ উৎসবগুলোতে ঈশ্বরের মহিমা কীর্তনে সুমধুর সমবেত সঙ্গীত পরিবেশন এবং বাদ্যযন্ত্রে তরুণদের প্রশিক্ষণ প্রদান।",
    "min6.tag1": "🎼 বিশেষ গীতানুষ্ঠান", "min6.tag2": "🎸 বাদ্যযন্ত্র প্রশিক্ষণ", "min6.tag3": "🎄 ক্রিসমাস ক্যারল",

    // Live Stream Section
    "live.tag": "<span>🔴</span> অনলাইন সম্প্রচার",
    "live.title": "সাব্বাথ আরাধনার লাইভ স্ট্রিম ও প্রভুর বাণী",
    "live.desc": "যারা অসুস্থতা বা দূরত্বের কারণে চার্চে সশরীরে উপস্থিত হতে পারেন না, তারা অনলাইনেই আমাদের নিয়মিত সাবাথ সভা ও সঙ্গীতের সান্নিধ্য লাভ করতে পারেন:",
    "live.video.title": "সাব্বাথ সকালের প্রধান আরাধনা ও বাক্য প্রচার",
    "live.video.speaker": "বক্তা: চার্চ পালক | গাছবান মণ্ডলী",
    "live.playlist.header": "<span>📹</span> সাম্প্রতিক প্রভুর বাণী ও সঙ্গীতমালা",
    "live.sub.note": "📢 সরাসরি আমাদের ইউটিউব চ্যানেলে সাবস্ক্রাইব করতে ভিজিট করুন:",
    "live.channel.link": "গাছবান এসডিএ ইউটিউব চ্যানেল ↗",

    // Gallery Section
    "gallery.tag": "<span>📸</span> স্মৃতির অ্যালবাম",
    "gallery.title": "আমাদের মণ্ডলীর ফটো ও ভিডিও গ্যালারি",
    "gallery.desc": "সাব্বাথ উপাসনা, পবিত্র বাপ্তিস্ম, যুব উৎসব এবং সমাজসেবার স্মরণীয় কিছু মুহূর্তের জীবন্ত প্রতিচ্ছবি:",
    "gallery.filter.all": "সব ছবি (All)",
    "gallery.filter.worship": "উপাসনা ও আরাধনা",
    "gallery.filter.baptism": "পবিত্র বাপ্তিস্ম",
    "gallery.filter.youth": "যুব সংঘ ও ক্যাম্প",
    "gallery.filter.children": "শিশু সাবাথ স্কুল",

    // Prayer Section
    "prayer.tag": "<span>🕊️</span> আমরা আপনার জন্য প্রার্থনা করতে চাই",
    "prayer.title": "আপনার ভার প্রভুর চরণে সমর্পণ করুন",
    "prayer.desc": "আপনি বা আপনার পরিবারের কোনো সদস্য কি শারীরিক অসুস্থতা, মানসিক দুশ্চিন্তা বা কঠিন পরীক্ষার মধ্য দিয়ে যাচ্ছেন? গাছবান চার্চের প্রার্থনা দল নিয়মিতভাবে উপবাস ও একাগ্র প্রার্থনায় অংশ নেয়। আমাদের সাথে আপনার প্রার্থনার অনুরোধ নিঃসঙ্কোচে জানান।",
    "prayer.verse": "“কোন বিষয়ে ভাবিত হইও না, কিন্তু সর্ববিষয়ে প্রার্থনা ও নিবেদন দ্বারা ধন্যবাদ সহকারে তোমাদের যাঞ্চা সকল ঈশ্বরের কাছে জ্ঞাত হউক।”",
    "prayer.verse.ref": "— ফিলিপীয় ৪:৬",
    "prayer.confidential.note": "🔒 <strong>গোপনীয়তার নিশ্চয়তা:</strong> আপনি যদি চান, আপনার প্রার্থনার বিষয়টি সম্পূর্ণ গোপন রেখে শুধুমাত্র চার্চের পালক ও প্রার্থনা দলের মাঝে সীমিত রাখা হবে।",
    "prayer.form.title": "প্রার্থনা অনুরোধের ফর্ম",
    "prayer.form.name.label": "আপনার পূর্ণ নাম *",
    "prayer.form.name.ph": "তোমার নাম লিখুন",
    "prayer.form.phone.label": "মোবাইল নম্বর বা ইমেইল (ঐচ্ছিক)",
    "prayer.form.phone.ph": "যোগাযোগের জন্য (যদি চান)",
    "prayer.form.subj.label": "প্রার্থনার প্রধান বিষয় *",
    "prayer.form.subj.opt1": "শারীরিক সুস্থতা ও আরোগ্য",
    "prayer.form.subj.opt2": "পারিবারিক শান্তি ও আশীর্বাদ",
    "prayer.form.subj.opt3": "সন্তানের পড়াশোনা ও ভবিষ্যৎ",
    "prayer.form.subj.opt4": "আত্মিক বৃদ্ধি ও মুক্তি",
    "prayer.form.subj.opt5": "কাজে সফলতা ও আর্থিক সমস্যা",
    "prayer.form.subj.opt6": "বিশেষ ধন্যবাদ ও কৃতজ্ঞতা প্রকাশ",
    "prayer.form.subj.opt7": "অন্যান্য বিষয়",
    "prayer.form.details.label": "আপনার প্রার্থনার বিস্তারিত বিবরণ *",
    "prayer.form.details.ph": "আপনার যে সমস্যা বা বিষয়ের জন্য আমরা প্রার্থনা করব তা সহজ ভাষায় লিখুন...",
    "prayer.form.check": "এই অনুরোধটি শুধু চার্চ পালক ও প্রার্থনা দলের জন্য গোপন রাখুন",
    "prayer.form.submit": "<span>🙏</span> প্রার্থনার আবেদন জমা দিন",

    // Contact Section
    "contact.tag": "<span>📍</span> আমাদের অবস্থান",
    "contact.title": "চার্চের ঠিকানা ও যোগাযোগের মাধ্যম",
    "contact.desc": "গাছবান সেভেন-ডে অ্যাডভেন্টিস্ট চার্চে আপনাকে সাদর আমন্ত্রণ। যেকোনো প্রশ্ন বা তথ্যের জন্য আমাদের সাথে যোগাযোগ করতে পারেন:",
    "contact.card1.title": "চার্চের সঠিক অবস্থান",
    "contact.card1.desc": "গাছবান, খাগড়াছড়ি সদর উপজেলা,<br>খাগড়াছড়ি পার্বত্য জেলা, বাংলাদেশ।",
    "contact.card2.title": "সরাসরি ফোন করুন",
    "contact.card2.desc": "পালকীয় হেল্পলাইন: +৮৮০ ১৭০০-০০০০০০<br>মণ্ডলী সচিব: +৮৮০ ১৮০০-০০০০০০",
    "contact.card3.title": "ইমেইল ঠিকানা",
    "contact.card4.title": "সাক্ষাতের সময়",
    "contact.card4.desc": "শনিবার: সকাল ৯:০০ - বিকাল ৫:৩০<br>বুধবার: বিকাল ৫:০০ - রাত ৮:০০",
    "contact.form.title": "বার্তা বা মতামত জানান",
    "contact.form.name.ph": "আপনার নাম",
    "contact.form.msg.ph": "আপনার বার্তা বা প্রশ্ন...", 
    "contact.form.submit": "বার্তা পাঠান ✉️",

    // Footer
    "footer.desc": "গাছবান সেভেন-ডে অ্যাডভেন্টিস্ট মণ্ডলী একটি আত্মিক ও সমাজকল্যাণমূলক পরিবার, যা মানুষের মাঝে পরিত্রাণের আনন্দ ও অনন্ত জীবনের আশা ছড়িয়ে দিচ্ছে।",
    "footer.links.title": "প্রয়োজনীয় লিংক",
    "footer.links.about": "আমাদের সম্পর্কে",
    "footer.hours.title": "উপাসনার সময়",
    "footer.hours.card1": "<strong>সাব্বাথ স্কুল:</strong> শনিবার সকাল ৯:৩০",
    "footer.hours.card2": "<strong>প্রধান আরাধনা:</strong> শনিবার সকাল ১১:০০",
    "footer.hours.card3": "<strong>যুব সংঘ (AY):</strong> শনিবার বিকাল ৩:৩০",
    "footer.hours.card4": "<strong>পারিবারিক প্রার্থনা:</strong> বুধবার সন্ধ্যা ৭:০০",
    "footer.beliefs.title": "আমাদের মূল বিশ্বাস",
    "footer.beliefs.quote": "“যাঁহারা ঈশ্বরের আজ্ঞা ও যীশুর বিশ্বাস পালন করে, তাহাদের ধৈর্য্য এই স্থানে।”<br><span style=\"color: #F1C965; font-size: 0.8rem;\">— প্রকাশিত বাক্য ১৪:১২</span>",
    "footer.beliefs.sub": "Seventh-day Adventist World Church এর অংশ হিসেবে আমরা সমগ্র বিশ্বে সুসমাচার প্রচারের সহযাত্রী।",
    "footer.copy": "© 2026 Gasban SDA Church. Design & Development: <a href=\"https://www.facebook.com/somuel22\" target=\"_blank\">Coding with Somu</a>.",
    "footer.motto": "পবিত্র সাব্বাথ পালন করুন • ঈশ্বরের আশীর্বাদ আপনার সাথে থাকুক",

    // Toast & Alerts
    "toast.verseCopied": "বাইবেল বাণীটি সফলভাবে কপি হয়েছে!",
    "toast.verseCopyFail": "পদ কপি করা সম্ভব হয়নি।",
    "toast.prayerRequired": "অনুগ্রহ করে আপনার নাম এবং প্রার্থনার বিবরণ লিখুন।",
    "toast.prayerSuccess": "ধন্যবাদ! আপনার প্রার্থনার আবেদনটি গৃহীত হয়েছে। আমরা আপনার জন্য উপবাস ও প্রার্থনা করব।",
    "toast.contactRequired": "অনুগ্রহ করে নাম এবং বার্তা পূরণ করুন।",
    "toast.contactSuccess": "আপনার বার্তাটি পাঠানো হয়েছে। চার্চের পালক দল দ্রুত যোগাযোগ করবে।"
  },

  en: {
    // Utility Toolbar
    "util.location": "📍 Gasban, Khagrachhari Sadar",
    "util.phone": "📞 +880 1700-000000",
    "theme.dark": "🌙 <span>Dark Mode</span>",
    "theme.light": "☀️ <span>Light Mode</span>",

    // Brand
    "brand.title": "Gasban SDA Church",
    "brand.subtitle": "SEVENTH-DAY ADVENTIST CHURCH",

    // Navigation
    "nav.home": "Home",
    "nav.about": 'About Us <span class="dropdown-arrow"></span>',
    "nav.about.history": "Our History",
    "nav.about.beliefs": "Beliefs & Doctrines - SDA Core Beliefs",
    "nav.about.leadership": "Leadership & Pastors",
    "nav.about.mission": "Mission & Vision",
    "nav.worship": "Worship Schedule",
    "nav.worship.sabbath": "Saturday Sabbath School",
    "nav.worship.divine": "Divine Service",
    "nav.worship.prayer": "Evening Prayer",
    "nav.worship.communion": "Communion & Special Services",
    "nav.ministries": "Ministries",
    "nav.church.member": "Church Members",
    "nav.ministries.youth": "Youth Ministry",
    "nav.ministries.women": "Women's Ministry",
    "nav.ministries.children": " Sabbath School",
    "nav.ministries.music": "Music & Choir Ministry",
    "nav.ministries.community": "Community Service & Health",
    "nav.livestream": "Live Stream",
    "nav.gallery": "Gallery",
    "nav.gallery.photo": "Photo Gallery",
    "nav.gallery.video": "Video Gallery",
    "nav.gallery.events": "Special Events & Christmas",
    "nav.gallery.baptism": "Baptism Moments",
    "nav.prayer": "Prayer Request",
    "nav.contact": "Contact",
    "nav.contact.leadership": "Contact Leadership",
    "nav.contact.location": "Church Address & Map",
    "nav.contact.social": "Social Media Pages",

    // Hero Section
    "hero.pill": "✨ Blessed Sabbath! Welcome to our Seventh-day Adventist Church",
    "hero.title": "United in God's Love, <span>Firm in Faith and Hope</span>",
    "hero.subtitle": "Gasban Seventh-day Adventist Church—A sacred sanctuary worshipping the living God, studying the Holy Scriptures, and sharing Christian fellowship amidst tranquil green hills.",
    "hero.cta.worship": "<span>🕒</span> Worship Schedule",
    "hero.cta.live": "<span>📺</span> Online Service & Live",
    "hero.cta.prayer": "<span>🕊️</span> Send Prayer Request",
    "hero.badge1.title": "Bible-Centered",
    "hero.badge1.desc": "Grounded in God's Infallible Word",
    "hero.badge2.title": "Rural Harmony",
    "hero.badge2.desc": "Warm fellowship in nature",
    "hero.badge3.title": "Holy Sabbath",
    "hero.badge3.desc": "Rest & communion in the Creator",

    // Special Notice Bar
    "notice.title": "Special Notice",
    "notice.text": "✝️ Welcome to Gasban Seventh-day Adventist Church! &nbsp;&nbsp;•&nbsp;&nbsp; 🕊️ Sabbath School every Saturday at 9:15 AM & Divine Service at 10:30 AM. &nbsp;&nbsp;•&nbsp;&nbsp; 📖 Keep the Sabbath holy and blessed in the grace of the Lord. &nbsp;&nbsp;•&nbsp;&nbsp; 🙏 For any prayer requests, please feel free to reach out via our prayer request form.",
    "christmas.notice.title": "Christmas Coming Soon",
    "christmas.notice.text": "🎄 Christmas is Coming Soon! &nbsp;&nbsp;•&nbsp;&nbsp; ✨ Join us at Gasban Seventh-day Adventist Church for upcoming Christmas celebrations, joyful carols, and special worship services celebrating the birth of our Savior Jesus Christ. &nbsp;&nbsp;•&nbsp;&nbsp; 🙏 Everyone is warmly invited!",

    // Mission & Vision Page
    "mission.tag": "<span aria-hidden=\"true\">🎯</span> Our Purpose &amp; Direction",
    "mission.page.title": "Mission &amp; Vision",
    "mission.page.desc": "The spiritual mission, purpose, and future vision of Gasban Seventh-day Adventist Church.",
    "mission.card.title": "Our Mission",
    "mission.card.text": "To share the eternal gospel of Jesus Christ, His unconditional love, and the hope of His soon return with the people of Gasban and beyond, nurturing families spiritually through Sabbath worship and compassionate service.",
    "mission.card.footer": "✝️ Proclaiming the Gospel &amp; Nurturing Families",
    "vision.card.title": "Our Vision",
    "vision.card.text": "To build a vibrant, prayerful, Christ-centered church community where every person lives a healthy, peaceful, and faithful life in God’s grace, prepared for the second coming of Jesus.",
    "vision.card.footer": "🙏 A Healthy, Faithful, Christ-Centered Church",
    "mission.verse.text": "“Go therefore and make disciples of all the nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit, teaching them to observe all things that I have commanded you.”",
    "mission.verse.ref": "— Matthew 28:19-20",
    "mission.btn.back": "← Back to Home",
    "mission.btn.contact": "Contact Us →",

    // History Page
    "history.tag": "<span aria-hidden=\"true\">📜</span> 25+ Years of Faith &amp; Struggle",
    "history.page.title": "Our History",
    "history.page.desc": "The inspiring journey of our hill indigenous believers—from humble beginnings and hardship to faithfully leading and nurturing the church.",
    "history.lead.badge": "⛰️ A Journey of Faith in the Hills",
    "history.lead.title": "From a Few Believers to a Thriving Church Family",
    "history.lead.text": "Surrounded by the green hills of Gasban in Khagrachari, our journey began through deep struggle, sacrifice, and unwavering prayer. Despite remote mountain trails, financial hardship, and social challenges, the first generation of indigenous hill believers held firmly to biblical truth. Today, that small seed of faith has grown into a vibrant church family—guided and sustained by local believers through unity and God's grace.",
    "history.p1.badge": "🌱 Chapter 1 • Early Beginnings",
    "history.p1.era": "The First Light",
    "history.p1.title": "The Gospel Reaches the Hill Indigenous Community",
    "history.p1.text": "In the early days, the indigenous families of Gasban lived amid traditional customs and hard daily labor, with difficult mountain roads and limited access to education. It was during this time that dedicated servants of God brought the message of Jesus Christ's salvation and the seventh-day Sabbath to our village. A handful of families opened their hearts and accepted Christ as their Savior.",
    "history.p2.badge": "🔥 Chapter 2 • Struggle &amp; Steadfast Faith",
    "history.p2.era": "Trials &amp; Sacrifice",
    "history.p2.title": "Unbroken Prayer Through Storms and Hardship",
    "history.p2.text": "The path after accepting the new faith was not easy. There was no permanent church building—Sabbath School and worship were held in small bamboo-and-thatch huts or on mats spread in believers' courtyards. Alongside hill farming and daily toil, believers often faced misunderstanding and financial scarcity. Yet they never stepped back from Sabbath worship or family prayer.",
    "history.p3.badge": "🧱 Chapter 3 • Building Together",
    "history.p3.era": "Unity &amp; Local Leadership",
    "history.p3.title": "Building the Church and Leading It Together",
    "history.p3.text": "As the number of believers grew, the village brothers and sisters united around a shared dream to build a permanent house of worship. Some gathered bamboo and timber, others offered voluntary labor, and many gave tithes and offerings from their modest earnings. Over time, elders, deacons, Sabbath School teachers, and women's and youth leaders rose from within the congregation to faithfully shepherd the church.",
    "history.p4.badge": "⛪ Chapter 4 • Present &amp; Future Hope",
    "history.p4.era": "25+ Years of Testimony",
    "history.p4.title": "A Beacon of Love and Hope in the Hills",
    "history.p4.text": "More than 25 years later, Gasban Seventh-day Adventist Church stands as a well-organized Christian family. Through our Children's Ministry, Adventist Youth (AY), Women's Ministry, music teams, and community outreach, the new generation is growing in Scripture. The sacrifice and perseverance of our pioneers continue to inspire us to serve faithfully until Christ's return.",
    "history.verse.text": "“Thus far the Lord has helped us.”",
    "history.verse.ref": "— 1 Samuel 7:12",
    "history.btn.back": "← Back to Home",
    "history.btn.mission": "View Mission &amp; Vision →",

    // Sabbath Countdown & Daily Verse
    "countdown.title": "<span>⏳</span> Time Until Next Sabbath Worship",
    "countdown.badge": "Saturday 9:30 AM",
    "timer.days": "Days",
    "timer.hours": "Hours",
    "timer.mins": "Mins",
    "timer.secs": "Secs",
    "verse.title": "<span>📖</span> Today's Inspirational Scripture",
    "verse.next": "🔄 Next Verse",
    "verse.copy": "📋 Copy",
    "verse.source": "Holy Bible",

    // Worship Services Section
    "worship.tag": "<span>⛪</span> Worship & Services",
    "worship.title": "Holy Sabbath & Weekly Worship Schedule",
    "worship.desc": "On the holy seventh-day Sabbath, God calls us to gather in His presence. Our regular worship hours and meetings are listed below:",
    "worship.card1.time": "<span>🕒</span> Every Saturday | 9:30 AM - 10:45 AM",
    "worship.card1.title": "Sabbath School",
    "worship.card1.desc": "Congregational singing, worldwide mission reports, and interactive Bible lesson study in small group classes for children, youth, and adults.",
    "worship.card1.loc": "<span>📍 Main Hall & Classrooms</span>",
    "worship.card2.time": "<span>🕒</span> Every Saturday | 11:00 AM - 12:30 PM",
    "worship.card2.title": "Divine Service",
    "worship.card2.desc": "Heartfelt praise, corporate intercessory prayer, inspiring special hymns, and life-changing biblical sermons delivered by our pastor.",
    "worship.card2.loc": "<span>📍 Main Sanctuary</span>",
    "worship.card3.time": "<span>🕒</span> Every Saturday | 3:30 PM - 5:00 PM",
    "worship.card3.title": "Adventist Youth (AY) Ministry",
    "worship.card3.desc": "Dynamic youth fellowship, uplifting praise music, scripture quizzes, engaging discussions on Christian living, and outdoor mission work.",
    "worship.card3.loc": "<span>📍 Church Grounds & Hall</span>",
    "worship.card4.time": "<span>🕒</span> Every Wednesday | 7:00 PM - 8:00 PM",
    "worship.card4.title": "Midweek Prayer Meeting",
    "worship.card4.desc": "Pausing mid-week to seek God's presence, pray for the sick, family peace, and the spiritual revival of our community.",
    "worship.card4.loc": "<span>📍 Member Homes / Online</span>",

    // About Section
    "about.exp.text": "Years of Proclaiming<br>the Gospel of Christ",
    "about.tag": "<span>🌱</span> Our Identity & Journey",
    "about.title": "Proclaiming God's Love and Hope in a Peaceful Village",
    "about.p1": "Gasban Seventh-day Adventist Church is a welcoming Christian family nestled among the verdant hills of Khagrachhari. We are committed to sharing Christ's unconditional love, redemption, and the blessed hope of His second coming with all people.",
    "about.p2": "We believe that the Holy Bible is God's inspired word, and salvation is found solely through Jesus Christ. The seventh-day Sabbath (Saturday) is a divine memorial of Creation and Redemption which we observe with reverence and joy.",
    "about.pillar1.title": "Scripture-Centered Faith",
    "about.pillar1.desc": "Rooted in biblical truths & commandments",
    "about.pillar2.title": "Blessed Hope",
    "about.pillar2.desc": "Anticipating the imminent return of Christ",
    "about.pillar3.title": "Wholesome Living",
    "about.pillar3.desc": "Spiritual, mental & physical well-being",
    "about.pillar4.title": "Community Compassion",
    "about.pillar4.desc": "Serving our neighbours and those in need",
    "about.btn": "Get In Touch With Us →",
    "leaders.tag": "<span>👥</span> Church Servants & Leadership",
    "leaders.title": "Our Pastor & Church Leadership",
    "leaders.desc": "Dedicated leaders serving the congregation through prayer, spiritual counseling, and pastoral care:",
    "leader1.name": "Church Pastor",
    "leader1.role": "Pastor & Spiritual Guide",
    "leader1.bio": "Spiritual counselor and regular biblical speaker. Always ready to guide and welcome everyone with open arms.",
    "leader2.name": "Head Elder & Board",
    "leader2.role": "Church Board of Elders",
    "leader2.bio": "Guiding church administration, family counseling, visitation, and regular intercessory prayer ministries.",
    "leader3.name": "Youth & Music Director",
    "leader3.role": "AY Leader & Music Director",
    "leader3.bio": "Equipping children and youth with Christian values and leading our musical praise and choir ministries.",

    // Ministries Section
    "ministries.tag": "<span>🤝</span> Our Departments & Ministries",
    "ministries.title": "Active Church Ministries & Services",
    "ministries.desc": "Gasban Church offers active departments focused on spiritual growth, community outreach, and compassionate service for all generations:",
    "min1.title": "Adventist Youth Ministry (AY)",
    "min1.desc": "Empowering young men and women mentally, physically, and spiritually through outdoor camps, Bible bowls, leadership workshops, and community outreach.",
    "min1.tag1": "🎵 Praise Band", "min1.tag2": "⛺ Nature Camps", "min1.tag3": "💡 Youth Seminars",
    "min2.title": "Children's Ministry",
    "min2.desc": "Introducing children to Jesus through colorful Bible stories, memory verses, fun crafts, and inspiring songs in a joyful classroom atmosphere.",
    "min2.tag1": "🎨 Arts & Crafts", "min2.tag2": "📖 Storybooks", "min2.tag3": "🎁 Sabbath Gifts",
    "min3.title": "Women's Ministries",
    "min3.desc": "Uniting mothers and sisters for corporate prayer, healthy home-making skills, child rearing, and compassionate home visitations.",
    "min3.tag1": "🙏 Prayer Circle", "min3.tag2": "🍲 Healthy Cooking", "min3.tag3": "❤️ Home Visits",
    "min4.title": "Evangelism & Baptism",
    "min4.desc": "Conducting baptismal preparation classes for truth-seekers and solemn full-immersion baptism services in our clear mountain rivers.",
    "min4.tag1": "🌊 River Baptism", "min4.tag2": "📜 Bible Classes", "min4.tag3": "🕊️ New Life in Christ",
    "min5.title": "Health & Community Services",
    "min5.desc": "Promoting the NEWSTART health lifestyle, free health checkups, nutritional advice, and humanitarian relief for vulnerable village families.",
    "min5.tag1": "🩺 Health Awareness", "min5.tag2": "🌾 Relief Aid", "min5.tag3": "🌿 Plant-Based Diet",
    "min6.title": "Music & Choir Ministry",
    "min6.desc": "Leading congregational worship, choral anthems, Christmas carols, and training church youth in acoustic and keyboard instruments.",
    "min6.tag1": "🎼 Choral Music", "min6.tag2": "🎸 Instruments", "min6.tag3": "🎄 Christmas Carols",

    // Live Stream Section
    "live.tag": "<span>🔴</span> Online Broadcast",
    "live.title": "Sabbath Worship Live Stream & Sermons",
    "live.desc": "For those unable to attend in person due to health or distance, join our regular Sabbath service and sacred music online:",
    "live.video.title": "Sabbath Morning Divine Service & Sermon",
    "live.video.speaker": "Speaker: Church Pastor | Gasban SDA Church",
    "live.playlist.header": "<span>📹</span> Recent Sermons & Hymns",
    "live.sub.note": "📢 Subscribe directly to our YouTube Channel:",
    "live.channel.link": "Gasban SDA YouTube Channel ↗",

    // Gallery Section
    "gallery.tag": "<span>📸</span> Memory Album",
    "gallery.title": "Our Church Photo & Video Gallery",
    "gallery.desc": "Cherished glimpses of our Sabbath worship, outdoor river baptisms, youth fellowships, and community service:",
    "gallery.filter.all": "All Photos",
    "gallery.filter.worship": "Worship & Praise",
    "gallery.filter.baptism": "Holy Baptism",
    "gallery.filter.youth": "Youth & Camps",
    "gallery.filter.children": "Children Ministry",

    // Prayer Section
    "prayer.tag": "<span>🕊️</span> We Are Here to Pray for You",
    "prayer.title": "Cast Your Cares Upon the Lord",
    "prayer.desc": "Are you or your loved ones facing illness, anxiety, grief, or difficult trials? Our church prayer team fasts and prays regularly. Share your request with us with confidence.",
    "prayer.verse": "“Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.”",
    "prayer.verse.ref": "— Philippians 4:6",
    "prayer.confidential.note": "🔒 <strong>Confidentiality Assured:</strong> If requested, your prayer concern will remain strictly between the pastor and our dedicated intercessory prayer team.",
    "prayer.form.title": "Prayer Request Form",
    "prayer.form.name.label": "Full Name *",
    "prayer.form.name.ph": "Enter your full name",
    "prayer.form.phone.label": "Phone Number or Email (Optional)",
    "prayer.form.phone.ph": "For follow-up (if desired)",
    "prayer.form.subj.label": "Prayer Category *",
    "prayer.form.subj.opt1": "Physical Health & Healing",
    "prayer.form.subj.opt2": "Family Peace & Blessing",
    "prayer.form.subj.opt3": "Children's Education & Future",
    "prayer.form.subj.opt4": "Spiritual Growth & Salvation",
    "prayer.form.subj.opt5": "Employment & Financial Relief",
    "prayer.form.subj.opt6": "Thanksgiving & Praise Report",
    "prayer.form.subj.opt7": "Other Matters",
    "prayer.form.details.label": "Details of Your Prayer Request *",
    "prayer.form.details.ph": "Please describe your prayer need so we can uphold you before God...",
    "prayer.form.check": "Keep this request confidential between the pastor and prayer team",
    "prayer.form.submit": "<span>🙏</span> Submit Prayer Request",

    // Contact Section
    "contact.tag": "<span>📍</span> Our Location",
    "contact.title": "Church Address & Contact Info",
    "contact.desc": "You are warmly welcome to visit Gasban Seventh-day Adventist Church. For any inquiries, feel free to reach out to us:",
    "contact.card1.title": "Church Address",
    "contact.card1.desc": "Gasban, Khagrachhari Sadar Upazila,<br>Khagrachhari Hill Tracts, Bangladesh.",
    "contact.card2.title": "Direct Phone Line",
    "contact.card2.desc": "Pastoral Helpline: +880 1700-000000<br>Church Clerk: +880 1800-000000",
    "contact.card3.title": "Email Address",
    "contact.card4.title": "Visiting Hours",
    "contact.card4.desc": "Saturday: 9:00 AM - 5:30 PM<br>Wednesday: 5:00 PM - 8:00 PM",
    "contact.form.title": "Send a Message or Feedback",
    "contact.form.name.ph": "Your Name",
    "contact.form.msg.ph": "Your message or question...",
    "contact.form.submit": "Send Message ✉️",

    // Footer
    "footer.desc": "Gasban Seventh-day Adventist Church is a faith-filled Christian community dedicated to sharing the joy of salvation and the blessed hope of eternal life.",
    "footer.links.title": "Quick Links",
    "footer.links.about": "About Us",
    "footer.hours.title": "Worship Times",
    "footer.hours.card1": "<strong>Sabbath School:</strong> Saturday 9:30 AM",
    "footer.hours.card2": "<strong>Divine Service:</strong> Saturday 11:00 AM",
    "footer.hours.card3": "<strong>Youth Ministry (AY):</strong> Saturday 3:30 PM",
    "footer.hours.card4": "<strong>Prayer Meeting:</strong> Wednesday 7:00 PM",
    "footer.beliefs.title": "Fundamental Beliefs",
    "footer.beliefs.quote": "“Here is the patience of the saints: here are they that keep the commandments of God, and the faith of Jesus.”<br><span style=\"color: #F1C965; font-size: 0.8rem;\">— Revelation 14:12</span>",
    "footer.beliefs.sub": "As part of the Seventh-day Adventist World Church, we are dedicated to proclaiming the everlasting Gospel worldwide.",
    "footer.copy": "© 2026 Gasban Seventh-day Adventist Church | All rights reserved | Design & Development: <a href=\"https://www.facebook.com/somuel22\" target=\"_blank\">Code by Somu</a>.",
    "footer.motto": "Keep the Holy Sabbath • May God Bless You Abundantly",

    // Toast & Alerts
    "toast.verseCopied": "Bible scripture copied to clipboard!",
    "toast.verseCopyFail": "Could not copy verse.",
    "toast.prayerRequired": "Please enter your name and prayer request details.",
    "toast.prayerSuccess": "Thank you! Your prayer request has been received. Our prayer team will uphold you in prayer.",
    "toast.contactRequired": "Please enter your name and message.",
    "toast.contactSuccess": "Your message has been sent. Our church team will contact you shortly."
  }
};

/* ==========================================================================
   Bilingual Bible Verses
   ========================================================================== */
const BIBLE_VERSES = [
  {
    bn: {
      quote: "কারণ ঈশ্বর জগৎকে এমন প্রেম করিলেন যে, আপনার একজাত পুত্রকে দান করিলেন, যেন যে কেহ তাঁহাতে বিশ্বাস করে, সে বিনষ্ট না হয়, কিন্তু অনন্ত জীবন পায়।",
      ref: "যোহন ৩:১৬"
    },
    en: {
      quote: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.",
      ref: "John 3:16"
    }
  },
  {
    bn: {
      quote: "সদাপ্রভু আমার পালক, আমার কোনো অভাব হইবে না। তিনি আমাকে সবুজ তৃণক্ষেত্রে শয়ন করান, তিনি শান্ত জলের তীরে আমাকে চালিত করেন।",
      ref: "গীতসংহিতা ২৩:১-২"
    },
    en: {
      quote: "The Lord is my shepherd; I shall not want. He maketh me to lie down in green pastures: he leadeth me beside the still waters.",
      ref: "Psalm 23:1-2"
    }
  },
  {
    bn: {
      quote: "যিনি আমাকে শক্তি দেন, তাঁহাতে আমি সকলই করিতে পারি।",
      ref: "ফিলিপীয় ৪:১৩"
    },
    en: {
      quote: "I can do all things through Christ which strengtheneth me.",
      ref: "Philippians 4:13"
    }
  },
  {
    bn: {
      quote: "কিন্তু যাঁহারা সদাপ্রভুর অপেক্ষায় থাকে, তাহারা নূতন বল পাইবে; তাহারা ঈগল পক্ষীর ন্যায় ডানা মেলিয়া উঠিবে; তাহারা দৌড়াইবে কিন্তু ক্লান্ত হইবে না, তাহারা হাঁটিবে কিন্তু মূর্চ্ছিত হইবে না।",
      ref: "যিশাইয় ৪০:৩১"
    },
    en: {
      quote: "But they that wait upon the Lord shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.",
      ref: "Isaiah 40:31"
    }
  },
  {
    bn: {
      quote: "হে পরিশ্রান্ত ও ভারাক্রান্ত লোক সকল, আমার কাছে আইস, আমি তোমাদিগকে বিশ্রাম দিব।",
      ref: "মথি ১১:২৮"
    },
    en: {
      quote: "Come unto me, all ye that labour and are heavy laden, and I will give you rest.",
      ref: "Matthew 11:28"
    }
  },
  {
    bn: {
      quote: "তুমি সমস্ত চিত্তে সদাপ্রভুতে বিশ্বাস কর, তোমার নিজ বিবেচনায় নির্ভর করিও না; তোমার সমস্ত পথে তাঁহাকে স্বীকার কর, তাহাতে তিনি তোমার পথ সকল সরল করিবেন।",
      ref: "হিতোপদেশ ৩:৫-৬"
    },
    en: {
      quote: "Trust in the Lord with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.",
      ref: "Proverbs 3:5-6"
    }
  },
  {
    bn: {
      quote: "বিশ্রামদিন স্মরণ করিয়া তাহা পবিত্র রাখিবার জন্য যত্ন কর। ছয় দিন তুমি পরিশ্রম করিবে, ও তোমার সমস্ত কাজ করিবে; কিন্তু সপ্তম দিন তোমার ঈশ্বর সদাপ্রভুর উদ্দেশ্যে বিশ্রামবার।",
      ref: "যাত্রাপুস্তক ২০:৮-১০"
    },
    en: {
      quote: "Remember the sabbath day, to keep it holy. Six days shalt thou labour, and do all thy work: But the seventh day is the sabbath of the Lord thy God.",
      ref: "Exodus 20:8-10"
    }
  },
  {
    bn: {
      quote: "কারণ আমি তোমাদের বিষয়ে যে সংকল্প করিতেছি, তাহা আমিই জানি, তাহা মঙ্গলেরই সংকল্প, অমঙ্গলের নয়, যেন তোমাদিগকে ভবিষ্যৎ ও আশা প্রদান করি।",
      ref: "যিরমিয় ২৯:১১"
    },
    en: {
      quote: "For I know the thoughts that I think toward you, saith the Lord, thoughts of peace, and not of evil, to give you an expected end.",
      ref: "Jeremiah 29:11"
    }
  }
];

// Document Ready Initialization
document.addEventListener('DOMContentLoaded', () => {
  // 1. Hero Background Image Slideshow (initialize early so it always runs)
  initHeroSlideshow();

  // 2. Language Switcher (Bangla / English)
  initLanguageSwitcher();

  // 2. Dark/Light Theme Switcher
  initThemeToggle();

  // 3. Mobile Navigation Menu
  initMobileMenu();

  // 4. Announcement Bar Dismissal
  initAnnouncementBar();

  // 5. Sabbath Countdown Clock
  initSabbathCountdown();

  // 6. Daily Bible Verse Widget
  initBibleVerseWidget();

  // 7. Video Player & Playlist Switcher
  initVideoPlayer();

  // 8. Gallery Filter & Lightbox Modal
  initGallery();

  // 9. Prayer Request Form Submission
  initPrayerForm();

  // 10. Contact Form Submission
  initContactForm();

  // 11. Header Scroll Shadow & Back-to-Top Button
  initScrollFeatures();
});

/* ==========================================================================
   1. Language Switcher (বাংলা / English)
   ========================================================================== */
function initLanguageSwitcher() {
  const langBtns = document.querySelectorAll('.lang-btn');

  langBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const selectedLang = btn.dataset.lang;
      if (selectedLang !== currentLanguage) {
        setLanguage(selectedLang);
      }
    });
  });

  // Apply saved or default language on load
  setLanguage(currentLanguage);
}

function setLanguage(lang) {
  currentLanguage = lang;
  localStorage.setItem('gasban_language', lang);
  document.documentElement.setAttribute('lang', lang);

  // Update switcher buttons state
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });

  // Update all [data-i18n] text/html elements
  const dict = I18N_DICTIONARY[lang] || I18N_DICTIONARY.bn;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (dict[key] !== undefined) {
      el.innerHTML = dict[key];
    }
  });

  // Update all [data-i18n-placeholder] attributes
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    if (dict[key] !== undefined) {
      el.placeholder = dict[key];
    }
  });

  // Update theme toggle button label
  const themeBtn = document.getElementById('themeToggleBtn');
  const activeTheme = document.documentElement.getAttribute('data-theme') || 'light';
  if (themeBtn) updateThemeBtnIcon(themeBtn, activeTheme);

  // Update Bible Verse in current language
  if (typeof renderCurrentVerse === 'function') {
    renderCurrentVerse();
  }

  // Update Sabbath Timer digits
  if (typeof updateCountdownTimer === 'function') {
    updateCountdownTimer();
  }
}

/* ==========================================================================
   2. Theme Switcher (Light / Dark Mode)
   ========================================================================== */
function initThemeToggle() {
  const themeBtn = document.getElementById('themeToggleBtn');
  if (!themeBtn) return;

  const currentTheme = localStorage.getItem('gasban_theme') || 'light';
  document.documentElement.setAttribute('data-theme', currentTheme);
  updateThemeBtnIcon(themeBtn, currentTheme);

  themeBtn.addEventListener('click', () => {
    const activeTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('gasban_theme', newTheme);
    updateThemeBtnIcon(themeBtn, newTheme);
  });
}

function updateThemeBtnIcon(btn, theme) {
  const dict = I18N_DICTIONARY[currentLanguage] || I18N_DICTIONARY.bn;
  if (theme === 'dark') {
    btn.innerHTML = dict["theme.light"] || '☀️ <span>Light Mode</span>';
  } else {
    btn.innerHTML = dict["theme.dark"] || '🌙 <span>Dark Mode</span>';
  }
}

/* ==========================================================================
   3. Mobile Navigation Menu
   ========================================================================== */
function initMobileMenu() {
  const toggleBtn = document.getElementById('mobileMenuToggle');
  const navLinks = document.getElementById('navLinks');
  if (!toggleBtn || !navLinks) return;

  const resetDropdowns = () => {
    navLinks.querySelectorAll('.nav-dropdown').forEach(d => {
      d.classList.remove('open');
      const menu = d.querySelector('.dropdown-menu');
      if (menu) menu.classList.add('hidden');
    });
  };

  toggleBtn.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    toggleBtn.setAttribute('aria-expanded', isOpen);
    toggleBtn.innerHTML = isOpen ? '✕' : '☰';
    if (!isOpen) {
      resetDropdowns();
    }
  });

  // Toggle dropdown on click on mobile devices
  navLinks.querySelectorAll('.dropdown-toggle').forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      if (window.innerWidth <= 768) {
        e.preventDefault();
        e.stopPropagation();
        const parent = toggle.closest('.nav-dropdown');
        if (!parent) return;

        const menu = parent.querySelector('.dropdown-menu');
        const willOpen = !parent.classList.contains('open');

        // Close other open dropdowns (accordion style)
        navLinks.querySelectorAll('.nav-dropdown').forEach(d => {
          if (d !== parent) {
            d.classList.remove('open');
            const otherMenu = d.querySelector('.dropdown-menu');
            if (otherMenu) otherMenu.classList.add('hidden');
          }
        });

        // Toggle this dropdown
        parent.classList.toggle('open', willOpen);
        if (menu) {
          menu.classList.toggle('hidden', !willOpen);
        }
      }
    });
  });

  // Close nav on click regular link or dropdown item (not dropdown-toggle)
  navLinks.querySelectorAll('a:not(.dropdown-toggle)').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      toggleBtn.innerHTML = '☰';
      resetDropdowns();
    });
  });

  // Close on click outside
  document.addEventListener('click', (e) => {
    if (!navLinks.contains(e.target) && !toggleBtn.contains(e.target)) {
      navLinks.classList.remove('open');
      toggleBtn.innerHTML = '☰';
      resetDropdowns();
    }
  });
}

/* ==========================================================================
   4. Announcement Bar
   ========================================================================== */
function initAnnouncementBar() {
  const bar = document.getElementById('announcementBar');
  const closeBtn = document.getElementById('announcementClose');
  if (!bar || !closeBtn) return;

  if (sessionStorage.getItem('gasban_announcement_hidden') === 'true') {
    bar.style.display = 'none';
  }

  closeBtn.addEventListener('click', () => {
    bar.style.display = 'none';
    sessionStorage.setItem('gasban_announcement_hidden', 'true');
  });
}

/* ==========================================================================
   5. Sabbath Countdown Timer (পরবর্তী সাবাথ কাউন্টডাউন)
   ========================================================================== */
let updateCountdownTimer = null;

function initSabbathCountdown() {
  const daysEl = document.getElementById('timerDays');
  const hoursEl = document.getElementById('timerHours');
  const minsEl = document.getElementById('timerMins');
  const secsEl = document.getElementById('timerSecs');

  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

  function formatNumber(num) {
    if (currentLanguage === 'bn') {
      const bnNums = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
      return String(num).padStart(2, '0').split('').map(d => bnNums[d] || d).join('');
    }
    return String(num).padStart(2, '0');
  }

  function getNextSabbath() {
    const now = new Date();
    const target = new Date(now);
    const dayOfWeek = now.getDay(); // 0 is Sunday, 6 is Saturday
    
    let daysUntilSaturday = (6 - dayOfWeek + 7) % 7;
    // If today is Saturday and after 12:30 PM, target next week's Saturday
    if (dayOfWeek === 6 && (now.getHours() > 12 || (now.getHours() === 12 && now.getMinutes() >= 30))) {
      daysUntilSaturday = 7;
    }

    target.setDate(now.getDate() + daysUntilSaturday);
    target.setHours(9, 30, 0, 0);

    return target;
  }

  updateCountdownTimer = function() {
    const now = new Date();
    const nextSabbath = getNextSabbath();
    const diff = nextSabbath - now;

    if (diff <= 0) {
      daysEl.textContent = formatNumber(0);
      hoursEl.textContent = formatNumber(0);
      minsEl.textContent = formatNumber(0);
      secsEl.textContent = formatNumber(0);
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    daysEl.textContent = formatNumber(days);
    hoursEl.textContent = formatNumber(hours);
    minsEl.textContent = formatNumber(mins);
    secsEl.textContent = formatNumber(secs);
  };

  updateCountdownTimer();
  setInterval(updateCountdownTimer, 1000);
}

/* ==========================================================================
   6. Daily Bible Verse Widget (দৈনিক বাইবেল শাস্ত্রবাণী)
   ========================================================================== */
let renderCurrentVerse = null;

function initBibleVerseWidget() {
  const quoteEl = document.getElementById('dailyVerseQuote');
  const refEl = document.getElementById('dailyVerseRef');
  const nextBtn = document.getElementById('nextVerseBtn');
  const copyBtn = document.getElementById('copyVerseBtn');

  if (!quoteEl || !refEl) return;

  renderCurrentVerse = function() {
    const verseObj = BIBLE_VERSES[currentVerseIndex] || BIBLE_VERSES[0];
    const data = verseObj[currentLanguage] || verseObj.bn;
    quoteEl.style.opacity = '0';
    refEl.style.opacity = '0';
    setTimeout(() => {
      quoteEl.textContent = data.quote;
      refEl.textContent = data.ref;
      quoteEl.style.opacity = '1';
      refEl.style.opacity = '1';
    }, 150);
  };

  // Initial random verse or based on day of year
  currentVerseIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % BIBLE_VERSES.length;
  renderCurrentVerse();

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      currentVerseIndex = (currentVerseIndex + 1) % BIBLE_VERSES.length;
      renderCurrentVerse();
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const verseObj = BIBLE_VERSES[currentVerseIndex] || BIBLE_VERSES[0];
      const data = verseObj[currentLanguage] || verseObj.bn;
      const dict = I18N_DICTIONARY[currentLanguage] || I18N_DICTIONARY.bn;
      const churchLabel = currentLanguage === 'bn' ? 'গাছবান এসডিএ চার্চ' : 'Gasban SDA Church';
      const text = `"${data.quote}" — ${data.ref} (${churchLabel})`;

      navigator.clipboard.writeText(text).then(() => {
        showToast(dict["toast.verseCopied"] || 'Bible verse copied!');
      }).catch(() => {
        showToast(dict["toast.verseCopyFail"] || 'Could not copy verse.');
      });
    });
  }
}

/* ==========================================================================
   7. Live Stream & Video Section
   ========================================================================== */
function initVideoPlayer() {
  const playlistItems = document.querySelectorAll('.playlist-item');
  const playerTitle = document.getElementById('playerVideoTitle');
  const playerSpeaker = document.getElementById('playerVideoSpeaker');
  const playBtn = document.getElementById('playMainVideoBtn');
  const playerFrameContainer = document.getElementById('playerFrameContainer');

  playlistItems.forEach(item => {
    item.addEventListener('click', () => {
      playlistItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      const title = item.dataset.title;
      const speaker = item.dataset.speaker;
      const videoId = item.dataset.videoid;

      if (playerTitle) playerTitle.textContent = title;
      if (playerSpeaker) playerSpeaker.textContent = speaker;

      if (playerFrameContainer && videoId) {
        playerFrameContainer.innerHTML = `
          <iframe 
            width="100%" 
            height="100%" 
            src="https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1" 
            title="${title}" 
            frameborder="0" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
            allowfullscreen
            style="aspect-ratio: 16/9; width: 100%; border: none;">
          </iframe>
        `;
      }
    });
  });

  if (playBtn && playerFrameContainer) {
    playBtn.addEventListener('click', () => {
      playerFrameContainer.innerHTML = `
        <iframe 
          width="100%" 
          height="100%" 
          src="https://www.youtube-nocookie.com/embed/jfKfPfyJRdk?autoplay=1" 
          title="Gasban SDA Church Live Stream" 
          frameborder="0" 
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
          allowfullscreen
          style="aspect-ratio: 16/9; width: 100%; border: none;">
        </iframe>
      `;
    });
  }
}

/* ==========================================================================
   8. Gallery Filter & Lightbox Modal
   ========================================================================== */
function syncDynamicGallery() {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;

  try {
    const saved = localStorage.getItem('gasban_gallery_items');
    if (saved) {
      const items = JSON.parse(saved);
      const customItems = items.filter(item => typeof item.id === 'number' || !String(item.id).startsWith('def-'));
      customItems.forEach(item => {
        if (grid.querySelector(`[data-custom-id="${item.id}"]`)) return;

        const el = document.createElement('div');
        el.className = 'gallery-item';
        el.dataset.category = item.category || 'worship';
        el.dataset.customId = item.id;

        const img = document.createElement('img');
        img.src = item.image_url;
        img.alt = item.title;
        img.loading = 'lazy';

        const overlay = document.createElement('div');
        overlay.className = 'gallery-item-overlay';

        const h4 = document.createElement('h4');
        h4.textContent = item.title;

        const span = document.createElement('span');
        span.textContent = item.description || '';

        overlay.append(h4, span);
        el.append(img, overlay);
        grid.prepend(el);
      });
    }
  } catch {}
}

function initGallery() {
  syncDynamicGallery();
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const modal = document.getElementById('lightboxModal');
  const modalImg = document.getElementById('lightboxImg');
  const modalCaption = document.getElementById('lightboxCaption');
  const modalClose = document.getElementById('lightboxClose');

  if (!galleryItems.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      galleryItems.forEach(item => {
        if (filter === 'all' || item.dataset.category === filter) {
          item.style.display = 'block';
          item.style.animation = 'fadeIn 0.4s ease forwards';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      const title = item.querySelector('h4') ? item.querySelector('h4').textContent : '';
      const subtitle = item.querySelector('span') ? item.querySelector('span').textContent : '';

      if (modal && modalImg && img) {
        modalImg.src = img.src;
        modalImg.alt = img.alt;
        if (modalCaption) {
          modalCaption.textContent = title ? `${title} - ${subtitle}` : img.alt;
        }
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  if (modalClose && modal) {
    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) {
        closeModal();
      }
    });
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

/* ==========================================================================
   9. Prayer Request Form
   ========================================================================== */
function initPrayerForm() {
  const form = document.getElementById('prayerRequestForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const dict = I18N_DICTIONARY[currentLanguage] || I18N_DICTIONARY.bn;

    const name = form.querySelector('[name="prayerName"]').value.trim();
    const phone = form.querySelector('[name="prayerPhone"]').value.trim();
    const subject = form.querySelector('[name="prayerSubject"]').value;
    const details = form.querySelector('[name="prayerDetails"]').value.trim();
    const isConfidential = form.querySelector('[name="prayerConfidential"]').checked;

    if (!name || !details) {
      showToast(dict["toast.prayerRequired"] || 'Please enter required fields.');
      return;
    }

    const prayerRequests = JSON.parse(localStorage.getItem('gasban_prayers') || '[]');
    prayerRequests.unshift({
      name,
      phone,
      subject,
      details,
      isConfidential,
      date: new Date().toLocaleDateString(currentLanguage === 'bn' ? 'bn-BD' : 'en-US')
    });
    localStorage.setItem('gasban_prayers', JSON.stringify(prayerRequests.slice(0, 15)));

    form.reset();
    showToast(dict["toast.prayerSuccess"] || 'Prayer request submitted successfully.');
  });
}

/* ==========================================================================
   10. Contact Form
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const dict = I18N_DICTIONARY[currentLanguage] || I18N_DICTIONARY.bn;

    const name = form.querySelector('[name="contactName"]').value.trim();
    const message = form.querySelector('[name="contactMessage"]').value.trim();

    if (!name || !message) {
      showToast(dict["toast.contactRequired"] || 'Please enter required fields.');
      return;
    }

    form.reset();
    showToast(dict["toast.contactSuccess"] || 'Your message has been sent successfully.');
  });
}

/* ==========================================================================
   11. Scroll Shadow & Back to Top
   ========================================================================== */
function initScrollFeatures() {
  const header = document.querySelector('.site-header');
  const backToTopBtn = document.getElementById('backToTopBtn');

  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY;

    if (header) {
      if (scrollPos > 30) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }

    if (backToTopBtn) {
      if (scrollPos > 400) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    }
  });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

/* ==========================================================================
   12. Hero Background Image Slideshow
   ========================================================================== */
function initHeroSlideshow() {
  const heroSection = document.querySelector('.hero-section');
  const slides = Array.from(document.querySelectorAll('#heroSlideshow .hero-slide'));
  const dotsContainer = document.getElementById('heroSlideDots');

  if (!heroSection || slides.length === 0) return;

  if (slides.length === 1) {
    slides[0].classList.add('active');
    if (dotsContainer) dotsContainer.style.display = 'none';
    return;
  }

  let currentIndex = slides.findIndex(slide => slide.classList.contains('active'));
  if (currentIndex < 0) currentIndex = 0;

  let autoPlayTimer = null;
  const intervalMs = 4500;

  const dots = [];
  if (dotsContainer) {
    dotsContainer.innerHTML = '';
    slides.forEach((_, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'hero-slide-dot' + (index === currentIndex ? ' active' : '');
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Slide ${index + 1}`);
      dot.setAttribute('aria-selected', index === currentIndex ? 'true' : 'false');
      dot.addEventListener('click', () => {
        goToSlide(index);
        restartAutoPlay();
      });
      dotsContainer.appendChild(dot);
      dots.push(dot);
    });
  }

  function goToSlide(targetIndex) {
    const nextIndex = (targetIndex + slides.length) % slides.length;
    if (nextIndex === currentIndex) return;

    slides[currentIndex].classList.remove('active');
    if (dots[currentIndex]) {
      dots[currentIndex].classList.remove('active');
      dots[currentIndex].setAttribute('aria-selected', 'false');
    }

    currentIndex = nextIndex;
    slides[currentIndex].classList.add('active');
    if (dots[currentIndex]) {
      dots[currentIndex].classList.add('active');
      dots[currentIndex].setAttribute('aria-selected', 'true');
    }
  }

  function startAutoPlay() {
    stopAutoPlay();
    autoPlayTimer = setInterval(() => {
      goToSlide(currentIndex + 1);
    }, intervalMs);
  }

  function stopAutoPlay() {
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  }

  function restartAutoPlay() {
    startAutoPlay();
  }

  startAutoPlay();
}

/* ==========================================================================
   Toast Notification Helper
   ========================================================================== */
function showToast(message) {
  let toast = document.getElementById('siteToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'siteToast';
    toast.className = 'toast-msg';
    document.body.appendChild(toast);
  }

  toast.innerHTML = `<span>🕊️</span> <span>${message}</span>`;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 4500);
}
