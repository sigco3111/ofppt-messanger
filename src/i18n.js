// Localization (English / Arabic / Korean) + Canvas2D text renderer for non-Latin scripts (RTL Arabic, LTR Korean) for Messenger

const STORAGE_KEY = "messenger_lang";
const VALID_LANGS = new Set(["en", "ar", "ko"]);

function readInitialLang() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && VALID_LANGS.has(saved)) return saved;
    return "ko";
  } catch {
    // Ignore storage access errors
  }
  return "en";
}

let currentLang = typeof window !== "undefined" ? readInitialLang() : "en";
const listeners = new Set();

function syncDocumentLang() {
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.lang = currentLang;
    document.documentElement.classList.toggle("is-arabic", currentLang === "ar");
  }
}

syncDocumentLang();

export function getLang() {
  return currentLang;
}

export function isArabic() {
  return currentLang === "ar";
}

export function setLang(lang) {
  if (!VALID_LANGS.has(lang) || lang === currentLang) return;
  currentLang = lang;
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Ignore storage errors
  }
  syncDocumentLang();
  listeners.forEach((cb) => {
    try {
      cb(currentLang);
    } catch (err) {
      console.warn("Language listener error:", err);
    }
  });
}

const LANG_CYCLE = ["en", "ar", "ko"];

export function toggleLang() {
  const idx = LANG_CYCLE.indexOf(currentLang);
  setLang(LANG_CYCLE[(idx + 1) % LANG_CYCLE.length]);
  return currentLang;
}

export function onLanguageChange(cb) {
  if (typeof cb !== "function") return () => {};
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function getCreditText() {
  if (currentLang === "ar") {
    return "أُعيد إنشاؤه بواسطة El Mehdi Khalda باستخدام متصفح Gravity و Google AI Studio (Gemini 4 Hydrogen)";
  }
  if (currentLang === "ko") {
    return "El Mehdi Khalda가 Gravity 브라우저와 Google AI Studio(Gemini 4 Hydrogen)로 재제작";
  }
  return "Re-created by El Mehdi Khalda using Gravity browser and Google AI Studio (Gemini 4 Hydrogen)";
}

export function containsArabic(str) {
  return typeof str === "string" && /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(str);
}

export function containsKorean(str) {
  return typeof str === "string" && /[\uAC00-\uD7A3\u3130-\u318F\u1100-\u11FF\uA960-\uA97F\uD7B0-\uD7FF]/.test(str);
}

// Text in a script the bundled bitmap fonts cannot render: route through the Canvas2D renderer
export function needsCanvasText(str) {
  return containsArabic(str) || containsKorean(str);
}

// Complete English -> Arabic translation dictionary covering every menu label,
// intro monologue, zone title, quest, NPC name, NPC dialogue, checklist, and end screen.
const TRANSLATIONS_RAW = {
  // Menu button & intro
  "ENTER": "دخول",
  "ENTER ": "دخول",
  "BEGIN": "ابدأ",
  "MESSENGER": "الرسّال",
  "Looks like I slept in... I better start today's deliveries.":
    "يبدو أنني نمتُ طويلاً... من الأفضل أن أبدأ توصيلات اليوم.",
  "I've got five on the list. Hopefully they're easy to find.":
    "لديّ خمس توصيلات في القائمة. آمل أن يكون العثور عليها سهلاً.",
  "Alright, I better get going.":
    "حسناً، يجدر بي الانطلاق الآن.",

  // Zone titles
  "Main Square": "الساحة الرئيسية",
  "Capital Corp.": "شركة كابيتال",
  "Smelly Falls": "الشلالات الكريهة",
  "Red Cliff House": "بيت الجرف الأحمر",
  "The Forest": "الغابة",
  "Lucero Graveyard": "مقبرة لوسيرو",
  "Man's Cave": "كهف الرجل",
  "Mountain Temple": "معبد الجبل",
  "Scully's Beach": "شاطئ سكالي",

  // Quest UI labels & shared strings
  "CHECKLIST:": "قائمة المهام:",
  "Next Up": "المهمة التالية",
  "next up": "المهمة التالية",
  "Package Received": "تم استلام الطرد",
  "Completed": "مكتمل",
  "CONGRATULATIONS! ANOTHER SUCCESSFUL DELIVERY COMPLETED":
    "تهانينا! اكتملت عملية توصيل ناجحة أخرى",
  "Unnamed NPC": "شخصية غير معروفة",
  "No dialog text provided": "لا يوجد نص حوار",
  "No quest text provided": "لا يوجد نص مهمة",
  "GO BACK TO THE MAN IN THE CAVE AND DELIVER THE CLOTHES":
    "عُد إلى الرجل في الكهف وأوصِل إليه الملابس",

  // Quest 1: Falling off the corporate ladder
  "Falling off the corporate ladder": "السقوط من السلم الوظيفي",
  "Thank god you're here! I sent a letter to my boss earlier, but I need to get it back before he sees it...":
    "الحمد لله أنك هنا! أرسلتُ رسالة إلى مديري قبل قليل، لكن عليّ استعادتها قبل أن يراها...",
  "He lives at the red cliff house. Do you think he's read it yet?":
    "إنه يسكن في بيت الجرف الأحمر. هل تظن أنه قرأها بالفعل؟",
  "Find the red cliff house and get the letter back":
    "ابحث عن بيت الجرف الأحمر واستعد الرسالة",
  "One of my employees wrote this? I can't believe it... this... is...":
    "أحد موظفيّ كتب هذا؟ لا أصدق ذلك... هذا... هذا...",
  "...hilarious. Wow, he's really roasting me. Maybe he's manager material after all...":
    "...مضحك جداً! يا إلهي، إنه يسخر مني بذكاء. ربما يصلح ليكون مديراً بعد كل شيء...",
  "Can you take this note back to him? He works in the main square.":
    "هل يمكنك إعادة هذه الملاحظة إليه؟ إنه يعمل في الساحة الرئيسية.",
  "TAKE THE BOSS'S NOTE TO THE OFFICE WORKER IN THE MAIN SQUARE":
    "أوصِل ملاحظة المدير إلى موظف المكتب في الساحة الرئيسية",
  "I'm getting... promoted?": "هل سأحصل على... ترقية؟",
  "Wow, who would have known that acting on my lowest instincts would help me advance in the corporate world.":
    "يا للعجب! من كان يظن أن التصرف باندفاع سيساعدني على الصعود في عالم الشركات.",

  // Quest 2: A man who's hiding from something
  "A man who's hiding from something": "رجل يختبئ من شيء ما",
  "Hey there! Can you please take this postcard to my wife? She sells flowers in the main square.":
    "مرحباً! هل يمكنك إيصال هذه البطاقة البريدية إلى زوجتي؟ إنها تبيع الزهور في الساحة الرئيسية.",
  "I'd give it to her myself but I... uh... have a bad knee at the moment...":
    "كنتُ سأعطيها إياها بنفسي، لكن... آه... ركبتي تؤلمني هذه الأيام...",
  "TAKE THE CAVE MAN'S POSTCARD TO THE WOMAN IN THE MAIN SQUARE":
    "أوصِل البطاقة البريدية لرجل الكهف إلى المرأة في الساحة الرئيسية",
  "Oh, a postcard from my husband!": "أوه، بطاقة بريدية من زوجي!",
  "He's on an overseas business trip at the moment, visiting all kinds of exotic places!":
    "إنه في رحلة عمل خارج البلاد حالياً، يزور شتى الأماكن الغريبة!",
  "Look, between you and me, I know he's living in a cave in the forest... I hope his midlife crisis passes soon...":
    "اسمع، بيني وبينك، أعلم أنه يعيش في كهف بالغابة... آمل أن تمر أزمة منتصف العمر هذه قريباً...",
  "Would you mind bringing him these clean clothes? Don't say they're from me. Just tell him he won a prize.":
    "هل تمانع في إيصال هذه الملابس النظيفة إليه؟ لا تقل إنها مني، فقط أخبره أنه ربح جائزة.",
  "TAKE THE CLEAN CLOTHES TO THE MAN IN THE CAVE":
    "أوصِل الملابس النظيفة إلى الرجل في الكهف",
  "Wow, another prize?": "واو، جائزة أخرى؟",
  "Just in time, too. I'm down to my last pair of underwear.":
    "في الوقت المناسب تماماً، لم يتبقّ لي سوى قطعة واحدة من الملابس الداخلية.",

  // Quest 3: Scientists and mixed-up deliveries
  "Scientists and mixed-up deliveries": "علماء وطرود مختلطة",
  "Hey, can you help me with something? We're short on staff lately and, well, some of our mail went to the wrong address by mistake...":
    "مرحباً، هل يمكنك مساعدتي في أمر ما؟ نعاني نقصاً في الموظفين مؤخراً، وبعض بريدنا ذهب إلى العنوان الخطأ بالصدفة...",
  "Go find Doctor Frieb and see if he's received any packages lately. He lives at the base of the mountain temple.":
    "اذهب وابحث عن الدكتور فريب وتأكد إن كان قد استلم أي طرود مؤخراً. إنه يسكن عند سفح معبد الجبل.",
  "FIND DOCTOR FRIEB AT THE BASE OF THE MOUNTAIN TEMPLE":
    "ابحث عن الدكتور فريب عند سفح معبد الجبل",
  'Hello! Yes, I opened some mail by mistake earlier. A "planet gravity data analysis", or something...':
    'مرحباً! نعم، فتحتُ بريداً بالخطأ قبل قليل. "تحليل بيانات جاذبية الكوكب"، أو شيء من هذا القبيل...',
  "They probably mixed me up with Doctor Frebi at Capital Corp...":
    "لا بد أنهم خلطوا بيني وبين الدكتورة فريبي في شركة كابيتال...",
  "...wait, does that mean MY ORDER went to Dr Frebi? Oh no!!!":
    "...انتظر، هل يعني ذلك أن طلبي ذهب إلى د. فريبي؟ يا إلهي!!!",
  "I... uh... ordered the wrong thing anyway... Tell her I don't need it anymore...":
    "أنا... آه... طلبتُ الشيء الخطأ على أي حال... أخبرها أنني لم أعد بحاجة إليه...",
  "TAKE THE GRAVITY DATA ANALYSIS TO DOCTOR FREBI, AT CAPITAL CORP":
    "أوصِل تحليل بيانات الجاذبية إلى الدكتورة فريبي في شركة كابيتال",
  "Oh hey, you work for the delivery company? I've been meaning to talk to you guys...":
    "أوه مرحباً، هل تعمل لدى شركة التوصيل؟ كنتُ أرغب في التحدث إليكم...",
  "Do you know why I received 63 packets of instant noodles? Was that meant to go to the grocery store or something?":
    "هل تعلم لماذا استلمتُ 63 عبوة من النودلز الفورية؟ هل كانت مخصصة للبقالة أم ماذا؟",
  "You don't know anything about that? Oh well. Thanks for the package.":
    "لا تعرف شيئاً عن ذلك؟ حسناً لا بأس. شكراً على الطرد.",

  // Quest 4: An offering to the mountain temple
  "An offering to the mountain temple": "قربان إلى معبد الجبل",
  "Excuse me, could you please take this offering up to the mountain temple for me?":
    "عفواً، هل يمكنك صعود هذا القربان إلى معبد الجبل من أجلي؟",
  "I have trouble making it up the slope by myself these days.":
    "أجد صعوبة في تسلق المنحدر وحدي هذه الأيام.",
  "TAKE THE OLD WOMAN'S OFFERING TO THE MOUNTAIN TEMPLE":
    "أوصِل قربان المرأة العجوز إلى معبد الجبل",
  "Oh, pastries and sake?": "أوه، معجنات وشراب الساكي؟",
  "My favourite.": "المفضلان لديّ.",

  // Quest 5: A note lost at sea
  "A note lost at sea": "رسالة ضائعة في البحر",
  "Check this out! I was diving for oysters earlier and found these old lock boxes buried in the sand.":
    "انظر إلى هذا! كنتُ أغوص بحثاً عن المحار قبل قليل ووجدتُ هذه الصناديق القديمة مدفونة في الرمل.",
  "One of them had a letter inside. It's a bit wet, but I can make out the name Dave at the top.":
    "كان في أحدها رسالة. إنها مبللة قليلاً، لكنني أستطيع قراءة اسم ديف في الأعلى.",
  "Pretty crazy huh? I know a guy called Dave. Do you think it could be the same one?":
    "أمر مذهل أليس كذلك؟ أعرف شخصاً يُدعى ديف. هل تظن أنه نفس الشخص؟",
  "He's probably down at smelly falls, if you want to take it to him.":
    "من المحتمل أنه هناك عند الشلالات الكريهة، إذا أردتَ إيصالها إليه.",
  "TAKE THE MYSTERY LETTER TO DAVE AT SMELLY FALLS":
    "أوصِل الرسالة الغامضة إلى ديف عند الشلالات الكريهة",
  "A letter for me? From under the sea? The one who wrote it... is me!":
    "رسالة لي؟ من تحت البحر؟ الشخص الذي كتبها... هو أنا!",
  "Let's see what I wrote to myself all those years ago...":
    "دعني أرى ما كتبتُه لنفسي قبل كل تلك السنوات...",
  '"Dear Future Dave..."': '"عزيزي ديف المستقبلي..."',
  '"Keep practicing every day..."': '"واصل التدرب كل يوم..."',
  '"Get plenty of sunshine..."': '"احصل على الكثير من أشعة الشمس..."',
  '"Take care of your hair. Let it grow wild and free. Your hair is your soul and the most defining feature of your personality."':
    '"اعتنِ بشعرك. اتركه ينمو بحرية وانطلاق. شعرك هو روحك وأكثر ما يميز شخصيتك."',
  "Well...": "حسناً...",
  "...two out of three ain't bad.": "...اثنتان من ثلاث ليستا سيئتين.",

  // NPC Names
  "Walking Man": "الرجل الماشي",
  "Office Worker": "موظف المكتب",
  "Shop Keeper": "صاحب المتجر",
  "Cave Man": "رجل الكهف",
  "Boss": "المدير",
  "Flower Lady": "بائعة الزهور",
  "Young Kid": "الفتى الصغير",
  "Hacker Girl": "فتاة البرمجة",
  "Factory Worker": "عامل المصنع",
  "Tengo": "تينغو",
  "Doctor Frebi": "الدكتورة فريبي",
  "Getave": "غيتاف",
  "Pale Man": "الرجل الشاحب",
  "Doctor Frieb": "الدكتور فريب",
  "Captain Steve": "الكابتن ستيف",
  "Mountain Guy": "رجل الجبل",
  "Old Woman": "المرأة العجوز",
  "Dave the Musician": "ديف الموسيقي",
  "Fox": "الثعلب",
  "Owl": "البومة",

  // NPC Idle & Bubble dialogues
  "Sorry, I'm on my lunch break.": "عذراً، أنا في استراحة الغداء.",
  "Senior associate executive chief vice director...": "نائب المدير التنفيذي المساعد الأول...",
  "It has a nice ring to it, don't you think?": "له وقع رائع، ألا توافقني؟",
  "Have you seen my daughter? I thought she'd be home by now...":
    "هل رأيتَ ابنتي؟ ظننتُ أنها ستكون في المنزل الآن...",
  "Maybe I should just call in sick...": "ربما عليّ الاتصال لأخذ إجازة مرضية...",
  "Oh my...": "يا إلهي...",
  "Tulips can take a while to bloom.": "قد يستغرق تفتح أزهار التوليب بعض الوقت.",
  "I think I hear my dad calling...": "أظن أنني أسمع أبي ينادي...",
  "Hello.": "مرحباً.",
  "Have you heard of a thing called three.js?": "هل سمعتَ عن شيء يُدعى three.js؟",
  "Well... I suppose most people don't know about 3D experiences.":
    "حسناً... أفترض أن معظم الناس لا يعرفون عن التجارب ثلاثية الأبعاد.",
  "They're an art form that combines creativity and technology.":
    "إنها شكل فني يجمع بين الإبداع والتقنية.",
  "It's like painting, but with code!": "الأمر يشبه الرسم، ولكن بالكود البرمجي!",
  "Shipments in... shipments out...": "شحنات تدخل... وشحنات تخرج...",
  "The new guy is late again.": "الموظف الجديد متأخر مجدداً.",
  "We'll need to build here... here... and also here...":
    "سنحتاج إلى البناء هنا... وهنا... وهنا أيضاً...",
  "I think I've seen you somewhere before...": "أظن أنني رأيتُك في مكان ما من قبل...",
  "Let's see... First I'll need to calculate the radius of the bike tire...":
    "لنرَ... أولاً عليّ حساب نصف قطر إطار الدراجة...",
  "Come on... open up...": "هيا... انفتح...",
  "Do you hear that sound? Silence...": "هل تسمع ذلك الصوت؟ إنه الصمت...",
  "I mean, there's the wind chimes too, but it's mostly silence...":
    "أعني، هناك أجراس الرياح أيضاً، لكنه في الغالب صمت...",
  "Thank you for delivering my offering.": "شكراً لك على إيصال قرباني.",
  "Have you heard this one before?": "هل سمعتَ هذه المقطوعة من قبل؟",
  "hello there": "أهلاً بك",
  "how are you?": "كيف حالك؟",

  // End screen
  "YOU MADE IT!": "لقد فعلتها!",
  "YOU FINISHED ALL THE DELIVERIES!": "لقد أنهيتَ جميع التوصيلات!",
  "STAY AND EXPLORE THE WORLD, OR REFRESH YOUR BROWSER TO START AGAIN.":
    "ابقَ واستكشف العالم، أو أعد تحميل المتصفح للبدء من جديد.",
  "CREATED IN 2025 BY VICENTE LUCENDO AND MICHAEL SUNGAILA. MUSIC BY KEVIN COLOMBIN.":
    "صُنع عام 2025 بواسطة فيسنتي لوسيندو ومايكل سونغايلا. الموسيقى لـ كيفن كولومبين.",
  ">CONTINUE": "> متابعة",
  "continue": "متابعة",
  "Seems like WebGL2 is not supported by your browser 😰 Please update it to access the experience.":
    "يبدو أن متصفحك لا يدعم WebGL2 😰 يرجى تحديثه للاستمتاع بالتجربة.",

  // Vehicles & Hang Glider
  "Fly UFO": "قيادة الصحن الطائر",
  "Exit UFO": "النزول من الصحن الطائر",
  "Board Boat": "ركوب القارب",
  "Exit Boat": "النزول من القارب",
  "Ride Bicycle": "ركوب الدراجة",
  "Exit Bicycle": "النزول من الدراجة",
  "Drive": "قيادة",
  "Deploy Glider": "فتح المظلة الشراعية",
  "Stow Glider": "إغلاق المظلة الشراعية",
  "Fly": "طيران",
  "Steer": "توجيه",
  "Up": "صعود",
  "Down": "هبوط",
  "Exit": "نزول",
  "Jump": "قفز",
  "Glider": "مظلة",
  "Space": "مسافة",
  "Ctrl": "Ctrl",
};


// Complete English -> Korean translation dictionary (same keys as TRANSLATIONS_RAW).
const TRANSLATIONS_KO = {
  "ENTER": "입장",
  "ENTER ": "입장",
  "BEGIN": "시작",
  "MESSENGER": "메신저",
  "Looks like I slept in... I better start today's deliveries.": "늦잠을 자버렸네... 오늘 배달을 시작해야겠어.",
  "I've got five on the list. Hopefully they're easy to find.": "목록에 다섯 건이 있어. 찾기 쉬우면 좋을 텐데.",
  "Alright, I better get going.": "좋아, 이제 출발해야겠다.",
  "Main Square": "중앙 광장",
  "Capital Corp.": "캐피털 코퍼레이션",
  "Smelly Falls": "냄새나는 폭포",
  "Red Cliff House": "붉은 절벽 집",
  "The Forest": "숲",
  "Lucero Graveyard": "루세로 공동묘지",
  "Man's Cave": "남자의 동굴",
  "Mountain Temple": "산속 사원",
  "Scully's Beach": "스컬리 해변",
  "CHECKLIST:": "체크리스트:",
  "Next Up": "다음 임무",
  "next up": "다음 임무",
  "Package Received": "소포 전달 완료",
  "Completed": "완료",
  "CONGRATULATIONS! ANOTHER SUCCESSFUL DELIVERY COMPLETED": "축하합니다! 또 한 건의 배달을 무사히 마쳤습니다",
  "Unnamed NPC": "이름 없는 NPC",
  "No dialog text provided": "대화 내용이 없습니다",
  "No quest text provided": "퀘스트 내용이 없습니다",
  "GO BACK TO THE MAN IN THE CAVE AND DELIVER THE CLOTHES": "동굴의 남자에게 돌아가 옷을 전달하세요",
  "Falling off the corporate ladder": "승진 사다리에서 추락",
  "Thank god you're here! I sent a letter to my boss earlier, but I need to get it back before he sees it...": "마침 와주셨네요! 아까 상사에게 편지를 보냈는데, 그분이 보기 전에 도로 찾아와야 해요...",
  "He lives at the red cliff house. Do you think he's read it yet?": "그분은 붉은 절벽 집에 살아요. 벌써 읽었을까요?",
  "Find the red cliff house and get the letter back": "붉은 절벽 집을 찾아 편지를 되찾으세요",
  "One of my employees wrote this? I can't believe it... this... is...": "내 직원이 이걸 썼다고? 믿을 수 없군... 이건... 정말...",
  "...hilarious. Wow, he's really roasting me. Maybe he's manager material after all...": "...웃기는군. 와, 나를 제대로 까는데. 어쩌면 관리자감일지도 모르겠어...",
  "Can you take this note back to him? He works in the main square.": "이 쪽지를 그에게 전해주겠나? 그는 중앙 광장에서 일하네.",
  "TAKE THE BOSS'S NOTE TO THE OFFICE WORKER IN THE MAIN SQUARE": "상사의 쪽지를 중앙 광장의 회사원에게 전달하세요",
  "I'm getting... promoted?": "제가... 승진한다고요?",
  "Wow, who would have known that acting on my lowest instincts would help me advance in the corporate world.": "와, 저속한 본능대로 행동하는 게 회사에서 출세하는 데 도움이 될 줄 누가 알았겠어요.",
  "A man who's hiding from something": "무언가로부터 숨는 남자",
  "Hey there! Can you please take this postcard to my wife? She sells flowers in the main square.": "저기요! 이 엽서를 제 아내에게 전해주시겠어요? 아내는 중앙 광장에서 꽃을 팔아요.",
  "I'd give it to her myself but I... uh... have a bad knee at the moment...": "직접 주고 싶지만 제가... 어... 요즘 무릎이 안 좋아서요...",
  "TAKE THE CAVE MAN'S POSTCARD TO THE WOMAN IN THE MAIN SQUARE": "동굴 남자의 엽서를 중앙 광장의 여성에게 전달하세요",
  "Oh, a postcard from my husband!": "어머, 남편이 보낸 엽서네요!",
  "He's on an overseas business trip at the moment, visiting all kinds of exotic places!": "지금 해외 출장 중이에요. 온갖 이국적인 곳을 돌아다니고 있대요!",
  "Look, between you and me, I know he's living in a cave in the forest... I hope his midlife crisis passes soon...": "있잖아요, 우리끼리 얘기지만, 그 사람이 숲속 동굴에 살고 있다는 거 알아요... 중년의 위기가 빨리 지나가면 좋겠네요...",
  "Would you mind bringing him these clean clothes? Don't say they're from me. Just tell him he won a prize.": "이 깨끗한 옷을 그에게 가져다줄래요? 제가 준 거라고는 말하지 말고, 그냥 상품에 당첨됐다고 해요.",
  "TAKE THE CLEAN CLOTHES TO THE MAN IN THE CAVE": "깨끗한 옷을 동굴의 남자에게 전달하세요",
  "Wow, another prize?": "와, 또 상품이요?",
  "Just in time, too. I'm down to my last pair of underwear.": "때마침 잘 됐네요. 속옷이 마지막 한 장 남았거든요.",
  "Scientists and mixed-up deliveries": "과학자들과 뒤바뀐 배달",
  "Hey, can you help me with something? We're short on staff lately and, well, some of our mail went to the wrong address by mistake...": "저기, 좀 도와주시겠어요? 요즘 일손이 부족한 탓에, 그만 우편물 일부가 잘못된 주소로 가버렸어요...",
  "Go find Doctor Frieb and see if he's received any packages lately. He lives at the base of the mountain temple.": "프리브 박사를 찾아가서 최근에 소포를 받았는지 확인해주세요. 산속 사원 기슭에 살고 있어요.",
  "FIND DOCTOR FRIEB AT THE BASE OF THE MOUNTAIN TEMPLE": "산속 사원 기슭에서 프리브 박사를 찾으세요",
  "Hello! Yes, I opened some mail by mistake earlier. A \"planet gravity data analysis\", or something...": "안녕하세요! 네, 아까 실수로 우편물을 뜯어봤어요. \"행성 중력 데이터 분석\"인가 뭔가였죠...",
  "They probably mixed me up with Doctor Frebi at Capital Corp...": "아마 캐피털 코퍼레이션의 프레비 박사와 저를 헷갈린 거예요...",
  "...wait, does that mean MY ORDER went to Dr Frebi? Oh no!!!": "...잠깐, 그럼 제 주문 물건이 프레비 박사에게 갔다는 건가요? 맙소사!!!",
  "I... uh... ordered the wrong thing anyway... Tell her I don't need it anymore...": "저... 어... 어차피 잘못 주문한 거예요... 이제 필요 없다고 전해주세요...",
  "TAKE THE GRAVITY DATA ANALYSIS TO DOCTOR FREBI, AT CAPITAL CORP": "중력 데이터 분석을 캐피털 코퍼레이션의 프레비 박사에게 전달하세요",
  "Oh hey, you work for the delivery company? I've been meaning to talk to you guys...": "어, 안녕하세요, 배달 회사에서 일하시나요? 여러분께 할 말이 있었는데...",
  "Do you know why I received 63 packets of instant noodles? Was that meant to go to the grocery store or something?": "제가 왜 즉석 면 63개를 받았는지 아세요? 그거 식료품점으로 가야 할 거 아니었나요?",
  "You don't know anything about that? Oh well. Thanks for the package.": "모르신다고요? 뭐 어쩔 수 없죠. 소포는 고마워요.",
  "An offering to the mountain temple": "산속 사원에 바치는 공물",
  "Excuse me, could you please take this offering up to the mountain temple for me?": "실례해요, 이 공물을 산속 사원에 올려다 주시겠어요?",
  "I have trouble making it up the slope by myself these days.": "요즘은 혼자서 그 언덕을 오르기가 힘들어요.",
  "TAKE THE OLD WOMAN'S OFFERING TO THE MOUNTAIN TEMPLE": "할머니의 공물을 산속 사원에 전달하세요",
  "Oh, pastries and sake?": "오, 과자랑 사케인가요?",
  "My favourite.": "제가 제일 좋아하는 거예요.",
  "A note lost at sea": "바다에서 길 잃은 편지",
  "Check this out! I was diving for oysters earlier and found these old lock boxes buried in the sand.": "이것 좀 보세요! 아까 굴을 캐려고 잠수했다가 모래에 묻힌 이 오래된 금고 상자들을 발견했어요.",
  "One of them had a letter inside. It's a bit wet, but I can make out the name Dave at the top.": "그중 하나에 편지가 들어 있었어요. 좀 젖었지만 맨 위에 데이브라는 이름이 읽혀요.",
  "Pretty crazy huh? I know a guy called Dave. Do you think it could be the same one?": "신기하죠? 저는 데이브라는 사람을 알거든요. 같은 사람일까요?",
  "He's probably down at smelly falls, if you want to take it to him.": "전해주고 싶다면 아마 냄새나는 폭포에 있을 거예요.",
  "TAKE THE MYSTERY LETTER TO DAVE AT SMELLY FALLS": "수수께끼의 편지를 냄새나는 폭포의 데이브에게 전달하세요",
  "A letter for me? From under the sea? The one who wrote it... is me!": "저에게 온 편지라고요? 바다 밑에서요? 그걸 쓴 사람은... 바로 저예요!",
  "Let's see what I wrote to myself all those years ago...": "그 오랜 세월 전에 제가 저에게 뭐라고 썼는지 볼까요...",
  "\"Dear Future Dave...\"": "\"미래의 데이브에게...\"",
  "\"Keep practicing every day...\"": "\"매일 꾸준히 연습할 것...\"",
  "\"Get plenty of sunshine...\"": "\"햇볕을 충분히 쬘 것...\"",
  "\"Take care of your hair. Let it grow wild and free. Your hair is your soul and the most defining feature of your personality.\"": "\"머리카락을 소중히 할 것. 자유롭게 마음껏 기를 것. 머리카락은 네 영혼이자 네 개성을 가장 잘 보여주는 부분이니까.\"",
  "Well...": "음...",
  "...two out of three ain't bad.": "...셋 중 둘이면 나쁘지 않지.",
  "Walking Man": "걷는 남자",
  "Office Worker": "회사원",
  "Shop Keeper": "가게 주인",
  "Cave Man": "동굴 남자",
  "Boss": "상사",
  "Flower Lady": "꽃집 아주머니",
  "Young Kid": "어린 꼬마",
  "Hacker Girl": "해커 소녀",
  "Factory Worker": "공장 직원",
  "Tengo": "텐고",
  "Doctor Frebi": "프레비 박사",
  "Getave": "게타브",
  "Pale Man": "창백한 남자",
  "Doctor Frieb": "프리브 박사",
  "Captain Steve": "스티브 선장",
  "Mountain Guy": "산속 남자",
  "Old Woman": "할머니",
  "Dave the Musician": "음악가 데이브",
  "Fox": "여우",
  "Owl": "부엉이",
  "Sorry, I'm on my lunch break.": "죄송해요, 점심시간이에요.",
  "Senior associate executive chief vice director...": "선임 수석 전무 상무 부이사장...",
  "It has a nice ring to it, don't you think?": "듣기 좋지 않나요?",
  "Have you seen my daughter? I thought she'd be home by now...": "제 딸을 보셨나요? 지금쯤 집에 왔어야 하는데...",
  "Maybe I should just call in sick...": "그냥 아프다고 연락할까...",
  "Oh my...": "어머나...",
  "Tulips can take a while to bloom.": "튤립은 피는 데 시간이 좀 걸려요.",
  "I think I hear my dad calling...": "아빠가 부르는 소리가 들리는 것 같아요...",
  "Hello.": "안녕하세요.",
  "Have you heard of a thing called three.js?": "three.js라는 걸 들어보셨나요?",
  "Well... I suppose most people don't know about 3D experiences.": "음... 대부분의 사람들은 3D 체험이 뭔지 모르는 것 같아요.",
  "They're an art form that combines creativity and technology.": "그건 창의성과 기술이 결합된 예술 형식이에요.",
  "It's like painting, but with code!": "그림 그리기와 같아요, 다만 코드로요!",
  "Shipments in... shipments out...": "화물 들어오고... 화물 나가고...",
  "The new guy is late again.": "신입이 또 늦네요.",
  "We'll need to build here... here... and also here...": "여기에... 여기에... 그리고 여기에도 지어야겠어...",
  "I think I've seen you somewhere before...": "어디선가 본 것 같은데...",
  "Let's see... First I'll need to calculate the radius of the bike tire...": "음... 먼저 자전거 타이어의 반지름을 계산해야겠어...",
  "Come on... open up...": "제발... 열려라...",
  "Do you hear that sound? Silence...": "저 소리 들리세요? 고요함이에요...",
  "I mean, there's the wind chimes too, but it's mostly silence...": "풍경 소리도 있긴 하지만, 대부분은 고요함이죠...",
  "Thank you for delivering my offering.": "공물을 전해줘서 고마워요.",
  "Have you heard this one before?": "이 곡 들어보셨나요?",
  "hello there": "안녕하세요",
  "how are you?": "어떻게 지내세요?",
  "YOU MADE IT!": "해냈어요!",
  "YOU FINISHED ALL THE DELIVERIES!": "모든 배달을 완료했어요!",
  "STAY AND EXPLORE THE WORLD, OR REFRESH YOUR BROWSER TO START AGAIN.": "계속 머물며 세계를 탐험하거나, 브라우저를 새로고침해서 다시 시작하세요.",
  "CREATED IN 2025 BY VICENTE LUCENDO AND MICHAEL SUNGAILA. MUSIC BY KEVIN COLOMBIN.": "2025년 비센테 루센도와 마이클 선가일라 제작. 음악 케빈 콜롬뱅.",
  ">CONTINUE": ">계속",
  "continue": "계속",
  "Seems like WebGL2 is not supported by your browser 😰 Please update it to access the experience.": "브라우저가 WebGL2를 지원하지 않는 것 같아요 😰 체험하려면 업데이트해주세요.",
  "Fly UFO": "UFO 조종",
  "Exit UFO": "UFO 내리기",
  "Board Boat": "보트 타기",
  "Exit Boat": "보트 내리기",
  "Ride Bicycle": "자전거 타기",
  "Exit Bicycle": "자전거 내리기",
  "Drive": "운전",
  "Deploy Glider": "글라이더 펴기",
  "Stow Glider": "글라이더 접기",
  "Fly": "비행",
  "Steer": "조향",
  "Up": "상승",
  "Down": "하강",
  "Exit": "내리기",
  "Jump": "점프",
  "Glider": "글라이더",
  "Space": "스페이스",
  "Ctrl": "Ctrl",
};

// Build case-insensitive normalized maps so .toUpperCase() calls or spacing variations still resolve
function buildNormalizedMap(raw) {
  const map = new Map();
  Object.entries(raw).forEach(([key, val]) => {
    map.set(key, val);
    map.set(key.trim().toLowerCase(), val);
    map.set(key.trim().replace(/\s+/g, " ").toLowerCase(), val);
  });
  return map;
}

const NORMALIZED_MAPS = {
  ar: buildNormalizedMap(TRANSLATIONS_RAW),
  ko: buildNormalizedMap(TRANSLATIONS_KO),
};

export function t(text, forceArabic = false) {
  if (typeof text !== "string" || !text.length) return text;
  const lang = forceArabic ? "ar" : currentLang;
  const map = NORMALIZED_MAPS[lang];
  if (!map) return text;

  if (map.has(text)) return map.get(text);
  const norm = text.trim().replace(/\s+/g, " ").toLowerCase();
  if (map.has(norm)) return map.get(norm);
  return text;
}

export function getTranslationKeys() {
  return Object.keys(TRANSLATIONS_RAW);
}

// Parse rich formatting tags used in checklist / endScreen: {#size(N)}, {#colorf(r,g,b,a)}, {#strike(true/false)}
const TAG_SPLIT_REGEX = /(\{#[\s\S]*?\})/g;

function parseTaggedParagraphs(inputText, baseSize, baseColor) {
  let curSize = baseSize;
  let curColor = baseColor || "#0f0f0f";
  let curStrike = false;

  const paragraphs = [[]];
  const tokens = String(inputText || "").split(TAG_SPLIT_REGEX);

  for (const token of tokens) {
    if (!token) continue;
    if (token.startsWith("{#") && token.endsWith("}")) {
      const inner = token.slice(2, -1);
      const cmds = inner.split(";");
      for (const rawCmd of cmds) {
        const cmd = rawCmd.trim();
        if (!cmd) continue;
        const sizeMatch = cmd.match(/^size\(([^)]+)\)$/i);
        if (sizeMatch) {
          const parsed = parseFloat(sizeMatch[1]);
          if (Number.isFinite(parsed) && parsed > 0) curSize = parsed;
          continue;
        }
        const colorfMatch = cmd.match(/^colorf\(([^)]+)\)$/i);
        if (colorfMatch) {
          const parts = colorfMatch[1].split(",").map((n) => parseFloat(n.trim()));
          if (parts.length >= 3 && parts.every(Number.isFinite)) {
            const r = Math.round(Math.max(0, Math.min(1, parts[0])) * 255);
            const g = Math.round(Math.max(0, Math.min(1, parts[1])) * 255);
            const b = Math.round(Math.max(0, Math.min(1, parts[2])) * 255);
            const a = parts.length >= 4 && Number.isFinite(parts[3]) ? parts[3] : 1;
            curColor = `rgba(${r}, ${g}, ${b}, ${a})`;
          }
          continue;
        }
        const strikeMatch = cmd.match(/^strike\(([^)]+)\)$/i);
        if (strikeMatch) {
          curStrike = strikeMatch[1].trim().toLowerCase() === "true";
        }
      }
      continue;
    }

    const lines = token.split("\n");
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) {
        paragraphs.push([]);
      }
      if (lines[i].length > 0) {
        paragraphs[paragraphs.length - 1].push({
          text: lines[i],
          size: curSize,
          color: curColor,
          strike: curStrike,
        });
      } else if (paragraphs[paragraphs.length - 1].length === 0) {
        // Carry active size on empty line so blank line height matches {#size(...)}
        paragraphs[paragraphs.length - 1]._emptySize = curSize;
      }
    }
  }

  return paragraphs;
}

const ARABIC_FONT_FAMILY = `"Cairo", "Noto Sans Arabic", "Geeza Pro", "Tahoma", system-ui, sans-serif`;
const KOREAN_FONT_FAMILY = `"Noto Sans KR", "Malgun Gothic", "Apple SD Gothic Neo", "Nanum Gothic", system-ui, sans-serif`;

function makeFontDecl(fontPx, bold = true, rtl = true) {
  const family = rtl ? ARABIC_FONT_FAMILY : KOREAN_FONT_FAMILY;
  return `${bold ? "700" : "600"} ${fontPx.toFixed(2)}px ${family}`;
}

/**
 * Renders Arabic (RTL) or Korean (LTR) text onto a high-DPI Canvas2D matching Messenger's
 * meshText coordinate origin, boundingBox, and _fontMetrics layout conventions.
 */
export function renderArabicTextToCanvas(options = {}) {
  const {
    text = "",
    size = 1,
    width = 15,
    color = "#ffffff",
    align = "left",
    lineHeight = 1.2,
    shadow = false,
    shadowX = 0.05,
    shadowY = 0.05,
    shadowColor = "#000000",
    font = "",
    name = "",
  } = options;

  // Arabic renders RTL with Arabic fonts; other non-Latin scripts (Korean) render LTR
  const rtl = containsArabic(text);

  const isWorldSpace = size < 8;
  const dpr =
    typeof window !== "undefined" ? Math.min(3, Math.max(2, window.devicePixelRatio || 2)) : 2;
  const pxPerWorld = isWorldSpace
    ? Math.min(2048, (64 * dpr) / Math.max(0.05, size))
    : dpr;

  const isZoneTitle = font === "planet.font" || String(name).startsWith("Title:");
  const isButton = font === "heading.font" && isWorldSpace;
  const isChecklist = String(name).toLowerCase().includes("checklist");
  const boldWeight = font === "heading.font" || isZoneTitle || isChecklist || isButton;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  const maxWidthWorld = Math.max(size, width || 15);
  const maxWidthPx = maxWidthWorld * pxPerWorld;
  const parsedParagraphs = parseTaggedParagraphs(text, size, color);

  // Word-wrap each paragraph to fit within maxWidthPx
  const visualLines = [];
  for (const para of parsedParagraphs) {
    if (para.length === 0) {
      visualLines.push({
        runs: [],
        plainText: "",
        maxSize: para._emptySize || size,
        color,
        strike: false,
        widthPx: 0,
      });
      continue;
    }

    // Merge consecutive runs sharing identical formatting before wrapping
    const mergedRuns = [];
    for (const run of para) {
      const prev = mergedRuns[mergedRuns.length - 1];
      if (
        prev &&
        prev.size === run.size &&
        prev.color === run.color &&
        prev.strike === run.strike
      ) {
        prev.text += run.text;
      } else {
        mergedRuns.push({ ...run });
      }
    }

    // Word-wrap by tokens across runs
    let curLineRuns = [];
    let curLineWidth = 0;

    const flushLine = () => {
      if (curLineRuns.length === 0) return;
      const trimmedLast = curLineRuns[curLineRuns.length - 1].text.replace(/\s+$/, "");
      curLineRuns[curLineRuns.length - 1].text = trimmedLast;
      let w = 0;
      let maxS = size;
      let plain = "";
      for (const r of curLineRuns) {
        ctx.font = makeFontDecl(r.size * pxPerWorld, boldWeight, rtl);
        w += ctx.measureText(r.text).width;
        if (r.size > maxS) maxS = r.size;
        plain += r.text;
      }
      visualLines.push({
        runs: curLineRuns,
        plainText: plain,
        maxSize: maxS,
        color: curLineRuns[0].color,
        strike: curLineRuns.every((r) => r.strike),
        widthPx: w,
      });
      curLineRuns = [];
      curLineWidth = 0;
    };

    for (const run of mergedRuns) {
      ctx.font = makeFontDecl(run.size * pxPerWorld, boldWeight, rtl);
      const words = run.text.split(/(\s+)/);
      for (const token of words) {
        if (!token) continue;
        const isSpace = /^\s+$/.test(token);
        if (isSpace && curLineRuns.length === 0) continue;

        const tokW = ctx.measureText(token).width;
        if (!isSpace && curLineRuns.length > 0 && curLineWidth + tokW > maxWidthPx * 0.96) {
          flushLine();
        }
        const prev = curLineRuns[curLineRuns.length - 1];
        if (
          prev &&
          prev.size === run.size &&
          prev.color === run.color &&
          prev.strike === run.strike
        ) {
          prev.text += token;
        } else {
          curLineRuns.push({
            text: token,
            size: run.size,
            color: run.color,
            strike: run.strike,
          });
        }
        curLineWidth += tokW;
      }
    }
    flushLine();
  }

  if (visualLines.length === 0) {
    visualLines.push({
      runs: [],
      plainText: "",
      maxSize: size,
      color,
      strike: false,
      widthPx: 0,
    });
  }

  // Compute exact pixel/world bounds
  const outlineWorld = isZoneTitle ? size * 0.08 : 0;
  const shadowAbsX = shadow ? Math.abs(shadowX) * size : 0;
  const shadowAbsY = shadow ? Math.abs(shadowY) * size : 0;
  const padWorldX = Math.max(size * 0.14, outlineWorld + shadowAbsX + size * 0.06);
  const padWorldTop = Math.max(size * 0.12, outlineWorld + size * 0.08);
  const padWorldBottom = Math.max(size * 0.18, outlineWorld + shadowAbsY + size * 0.08);

  const longestLineWorld = visualLines.reduce(
    (acc, l) => Math.max(acc, l.widthPx / pxPerWorld),
    size * 0.5,
  );

  // Checklist fills width so RTL items right-align cleanly inside the card
  const contentWidthWorld = isChecklist
    ? Math.max(longestLineWorld, maxWidthWorld)
    : longestLineWorld;
  const quadWWorld = contentWidthWorld + (isChecklist ? 0 : padWorldX * 2);

  const effLineHeight = Math.max(lineHeight || 1.15, 1.24);
  const ascentRatio = 0.88;
  const descentRatio = 0.34;

  // Baseline positions in world coordinates: line 0 baseline sits at y = 0
  let curYWorld = 0;
  for (let i = 0; i < visualLines.length; i++) {
    visualLines[i].baselineYWorld = curYWorld;
    if (i < visualLines.length - 1) {
      const stepWorld = visualLines[i + 1].maxSize * effLineHeight;
      curYWorld -= stepWorld;
    }
  }

  const firstSize = visualLines[0].maxSize;
  const lastLine = visualLines[visualLines.length - 1];
  const maxYWorld = firstSize * ascentRatio + padWorldTop;
  const minYWorld = lastLine.baselineYWorld - lastLine.maxSize * descentRatio - padWorldBottom;
  const quadHWorld = Math.max(0.001, maxYWorld - minYWorld);

  const minXWorld = align === "center" ? -quadWWorld * 0.5 : 0;
  const maxXWorld = align === "center" ? quadWWorld * 0.5 : quadWWorld;

  const canvasW = Math.min(4096, Math.max(4, Math.ceil(quadWWorld * pxPerWorld)));
  const canvasH = Math.min(4096, Math.max(4, Math.ceil(quadHWorld * pxPerWorld)));
  canvas.width = canvasW;
  canvas.height = canvasH;

  ctx.clearRect(0, 0, canvasW, canvasH);
  ctx.direction = rtl ? "rtl" : "ltr";
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const drawXAlign = align === "center" ? "center" : rtl ? "right" : "left";
  ctx.textAlign = drawXAlign;

  const drawAnchorX =
    drawXAlign === "center"
      ? canvasW * 0.5
      : rtl
        ? canvasW - (isChecklist ? size * 0.04 : padWorldX) * pxPerWorld
        : (isChecklist ? size * 0.04 : padWorldX) * pxPerWorld;

  for (const line of visualLines) {
    if (!line.plainText) continue;
    const canvasY = (maxYWorld - line.baselineYWorld) * pxPerWorld;
    const fontPx = line.maxSize * pxPerWorld;
    ctx.font = makeFontDecl(fontPx, boldWeight, rtl);

    const drawTextPiece = (txt, x, y, fillStyle, isShadowPass = false) => {
      if (isZoneTitle && !isShadowPass) {
        ctx.strokeStyle = "#455762";
        ctx.lineWidth = Math.max(2, fontPx * 0.14);
        ctx.strokeText(txt, x, y);
      }
      ctx.fillStyle = fillStyle;
      ctx.fillText(txt, x, y);
    };

    const singleRun = line.runs.length <= 1;
    const lineColor = singleRun ? line.runs[0]?.color || color : color;

    if (shadow) {
      const sx = shadowX * line.maxSize * pxPerWorld;
      const sy = shadowY * line.maxSize * pxPerWorld;
      drawTextPiece(line.plainText, drawAnchorX + sx, canvasY + sy, shadowColor, true);
    }

    if (singleRun) {
      drawTextPiece(line.plainText, drawAnchorX, canvasY, lineColor, false);
    } else {
      // Multi-style line: draw runs in reading order (RTL: right-to-left, LTR: left-to-right)
      let cursorX = drawAnchorX;
      ctx.textAlign = rtl ? "right" : "left";
      for (const run of line.runs) {
        const rFontPx = run.size * pxPerWorld;
        ctx.font = makeFontDecl(rFontPx, boldWeight, rtl);
        drawTextPiece(run.text, cursorX, canvasY, run.color, false);
        cursorX += (rtl ? -1 : 1) * ctx.measureText(run.text).width;
      }
      ctx.textAlign = drawXAlign;
    }

    if (line.strike) {
      const strikeY = canvasY - fontPx * 0.31;
      const lineW = Math.min(canvasW - 4, line.widthPx);
      const xEnd =
        drawXAlign === "center"
          ? canvasW * 0.5 + lineW * 0.5
          : rtl
            ? drawAnchorX
            : drawAnchorX + lineW;
      const xStart = xEnd - lineW;
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = Math.max(2, fontPx * 0.085);
      ctx.beginPath();
      ctx.moveTo(xStart, strikeY);
      ctx.lineTo(xEnd, strikeY);
      ctx.stroke();
    }
  }

  return {
    canvas,
    minX: minXWorld,
    maxX: maxXWorld,
    minY: minYWorld,
    maxY: maxYWorld,
    width: quadWWorld,
    height: quadHWorld,
    fontMetrics: {
      size,
      lineHeight: effLineHeight,
      lines: visualLines.length,
      ascent: maxYWorld / Math.max(0.001, size),
      descent: 0,
    },
  };
}
