/* ===== أرقام الجلوس: مربع بحث مكان المساعد الذكي =====
   بيانات: ملف "أرقام جلوس فرقة أولى لغة عربية" (233 طالبًا — انتظام وانتساب) */
(function(){
'use strict';
var PROGS=["برنامج اللغة العربية وآدابها انتظام", "برنامج اللغة العربية وآدابها ( انتساب موجه )", "برنامج اللغة العربية وآدابها ( انتساب عادي )"], STATS=["مستجد", "مستجد فرصة واحدة", "باق للإعادة"];
var ROWS=[["ابراهيم محمد محمود ابراهيم الغرباوى","2660915","15001",0,0],["احمد رجب ابراهيم جمعه صابر","2621814","15002",0,0],["احمد محمد جابر السيد عبد الحميد","2660972","15003",0,0],["اسراء محمود محمد محمود ابوعيسى","2661032","15004",0,0],["اسماء احمد حلمى على أحمد","2661042","15005",0,0],["اسماء ربيع صابر صالح","2661045","15006",0,0],["اسماء عماد فوزى متولى حجازى","2661048","15007",0,0],["السيد رضا محمد محمد سيداحمد الشيمى","2662457","15008",0,0],["السيد محمود محمد عباس محمد فرغلى","2661074","15009",0,0],["امنية عبد الرحمن منير محمد على","2661081","15010",0,0],["اميره رشدى عبيد محمد","2661089","15011",0,0],["ايمان السيد على عبدالفتاح عثمان","2661111","15012",0,0],["ايمان سالم حسن حسن (ق ع)","2663225","15013",0,0],["ايمان سنوسى هيبه سليمان السنوسى","2661114","15014",0,0],["ايه السعيد حسن احمد الصباغ","2661126","15015",0,0],["ايه سالم ابراهيم عبدالهادى","2660106","15016",0,0],["ايه محمد سعيد محمد غازى شرابيه","2661133","15017",0,0],["اية محمد عبدالكريم عبدالمجيد","2661108","15018",0,0],["أيه محمد عوض احمد الغنيمى","2660908","15019",0,0],["بثينه مسعد احمد عطيه","2661136","15020",0,0],["تسنيم السعيد السعيد احمد شرف","2661166","15021",0,0],["تقى ابراهيم عبد الرسول الصاوى","2660144","15022",0,0],["جواهر سعيد محمد ابو على","2663279","15023",0,0],["حبيبه السيد فاروق فرج مسعود الشامى","2660194","15024",0,0],["حبيبه سعد محمد محمد فرجانى","2661232","15025",0,0],["حبيبة عبد الله محمد أحمد","2661220","15026",0,0],["حبيبة محمد سعيد عباس","2661221","15027",0,0],["حنين دسوقى عبد النبى عمر عبدالله","2661267","15028",0,0],["حنين رمضان لطفى حسن بسيونى","2660222","15029",0,0],["حنين فتح الله خميس يوسف الطويل","2661271","15030",0,0],["حنين محمد حامد منصور","2661273","15031",0,0],["خلود محمد على بحات","2661289","15032",0,0],["دنيا محمد عطيه السنوسى على","2661298","15033",0,0],["دينا هانى فتحى محمد محمود","2661302","15034",0,0],["رجب محمود على حسين بركات","2661312","15035",0,0],["رحمه حسن محمود عبدالقادر الصاوى","2661316","15036",0,0],["رحمه شحات شعبان عبد ربه حسن","2661319","15037",0,0],["رقيه سالمه صالح فتح الله حمادى","2661332","15038",0,0],["روان اسامه فؤاد حافظ السيد خليل","2660264","15039",0,0],["روان زيدان نشأت زيدان محمد مطر","2660268","15040",0,0],["روان ماهر محمد محى السيد","2661352","15041",0,0],["روضة الشناوى السيد سعد الشناوى","2661363","15042",0,0],["ريتاج محمود محمد احمد البحيري","2661375","15043",0,0],["زياد محمد سعيد محمود","2661406","15044",0,0],["سلمى فوزى احمد حسن عثمان","2660334","15045",0,0],["سماح خالد حسن عبد المتجلى","2661450","15046",0,0],["سمر فرحات شحاتة ابراهيم","2661451","15047",0,0],["شروق عالء محروس ضيف الله العقارى","2661479","15048",0,0],["شمس جمال صبحى الصافى نعمان؟","2661484","15049",0,0],["شمس محمد محمد شعبان عبد الحميد","2661487","15050",0,0],["شهد أحمد محمود محمد خطاب (ق ك)","2663232","15051",0,0],["شهد جمعه محمود محمد احمد","2661493","15052",0,0],["شهد خميس محمود محمد عباس","2661494","15053",0,0],["شهد عبدالرحيم جمعه حسن","2661499","15054",0,0],["شهد محمد ابراهيم يوسف بدوي البريري","2661504","15055",0,0],["شهد مسعود السعيد عبدالعزيز","2661509","15056",0,0],["صالح الدين عبيد دفين قاسى","2660382","15057",0,0],["طارق محمد على ابو السعود حسن","2661527","15058",0,0],["عائشة حسام نصر عبدالمطلب حسن","2661528","15059",0,0],["عبدالرحمن اسماعيل محمد اسماعيل خليل","2661565","15060",0,0],["عبد الرحمن خالد عبد اللطيف عبد الحميد شاهين","2661539","15061",0,0],["عبد الرحمن دومة عبد الحميد دومة حسن الخشاب","2662470","15062",0,0],["عبدالرحمن رضا عبدالله ابراهيم عطيه","2661568","15063",0,0],["عبد الله ميسر منيسى عبد الجواد رجب","2661561","15064",0,0],["عبير صبرى جمعة محمد ابراهيم","2661604","15065",0,0],["عصام خالد رجب محمد عبد الجليل","2661612","15066",0,0],["عالء محمد محمد محمد النجار","2661621","15067",0,0],["عمر محمد على ابراهيم خليفه","2661662","15068",0,0],["فاطمه بهجت سعد محمد محمد","2661694","15069",0,0],["فاطمه عبدالشافى عبدالواحد عبدالشافى دحيدح","2661695","15070",0,0],["فايزه احمد محمد كامل","2661703","15071",0,0],["فتحى احمد فتحى اسماعيل السباعى","2661704","15072",0,0],["فرحه شحاته السيد محمد","2661712","15073",0,0],["محمد السيد حسن محمد صوفان","2661786","15074",0,0],["محمد حسن حلمي عطيه","2660532","15075",0,0],["محمد حلمى يوسف ابراهيم أبوركبه","2661803","15076",0,0],["محمد حمدى عبد الهادى احمد جوده","2661805","15077",0,0],["محمد رمضان الصافى ابراهيم الخولى","2661813","15078",0,0],["محمد سعيد ابراهيم ابو المجد شاهين","2661822","15079",0,0],["محمد عصام السيد عبدالله محمد","2661844","15080",0,0],["محمد غانم يوسف ابراهيم ابو حالوه","2661856","15081",0,0],["محمد ناصر محمد ابراهيم (ن ق)","2662592","15082",0,0],["محمود جميل محمد محمد احمد فرج","2661899","15083",0,0],["مروان خيرى عبد الكريم الحصافى محمد","2661927","15084",0,0],["مريم احمد عباس عبد الغنى صالح","2661935","15085",0,0],["مريم احمد محمد احمد محمد البهنسى","2661936","15086",0,0],["مريم بشير محمد محمد شهاب","2661939","15087",0,0],["مريم رمضان السيد محمود محارم","2661943","15088",0,0],["مريم محمد سالم مصطفى","2661955","15089",0,0],["مريم محمد فرج عبد الرؤف غازى","2661963","15090",0,0],["ملك احمد امين عبد الظاهر شريف","2662010","15091",0,0],["ملك ضيف فتحى ابراهيم االنصارى","2662022","15092",0,0],["ملك عبدالعزيز فتحى عبدالصمد البرشومى","2662024","15093",0,0],["ملك محمد سعد محمد النعناعى","2662040","15094",0,0],["منار هادى عوض الله محمد عبدالجواد","2662051","15095",0,0],["منةالله ابراهيم مصطفى عبداللطيف","2662057","15096",0,0],["منى محمد اسماعيل على","2662086","15097",0,0],["مؤمن حمدي محمد فتح الدروي","2661736","15098",0,0],["مى ابراهيم على ابراهيم مبروك","2662093","15099",0,0],["مى انور عبداللطيف عبدالرازق خليفه","2662095","15100",0,0],["ناهد هانئ شعبان سعد محمد حسن","2662113","15101",0,0],["ندى على رمضان سليمان هارون","2662128","15102",0,0],["ندى محمد عادل محمد محمد كيشار","2662131","15103",0,0],["ندى محمود بسيونى سيد احمد عاشور","2662132","15104",0,0],["نور محمد ابراهيم احمد عبد العاطى النجار","2662145","15105",0,0],["نور نجاح انور احمد رمضان","2662491","15106",0,0],["نورهان سعيد ابراهيم سعد جمال الدين","2662159","15107",0,0],["هاجر السيد فاروق إبراهيم أحمد","2662165","15108",0,0],["هاجر معوض عبد الستار محمد","2662171","15109",0,0],["هايدى ابراهيم السيد إبراهيم أبو خليفة","2662173","15110",0,0],["وائل محمد عبده حسن عبده","2662191","15111",0,0],["وديع ربيع محمد محمد المرحومى","2662192","15112",0,0],["وئام محمد ابراهيم عبدالفتاح","2662190","15113",0,0],["ياسمين على ابراهيم على","2662205","15114",0,0],["ياسمين وليد عبدالفتاح محمد","2662210","15115",0,0],["يوسف اشرف محمود عبدالسالم هدهد","2660805","15116",0,0],["يوسف محمد احمد السيد احمد","2662278","15117",0,0],["يوسف مصطفى محمود عبد العزيز السيد","2662298","15118",0,0],["اسماء رمضان صبري عوض والى","2562173","15119",0,1],["أسماء سعد اسماعيل ابراهيم (خ ق)","2662589","15120",0,1],["الشيماء اشرف محمد احمد","2663261","15121",0,1],["زياد عزت اسماعيل على ابراهيم (خ ق)","2662590","15122",0,1],["شيماء أحمد صابر رمضان محمد (خ ق)","2662591","15123",0,1],["محمد حمدي بكر اسماعيل خلف (خ ق)","2663283","15124",0,1],["مروان احمد ابراهيم عبدالسميع احمد","2560509","15125",0,1],["ابراهيم محمد ابراهيم كامل بسيونى","2560790","15126",0,2],["احمد شكرى عزت عبدالكريم أحمد","2340059","15127",0,2],["احمد عبد الرازق صدقى عبد الرازق شاهين","2560795","15128",0,2],["احمد محمد عبدالعليم محمد خضر","2560797","15129",0,2],["احمد محمود محمد شهدى شهاوى","2560799","15130",0,2],["اكرامى محمد احمد محمد احمد محمود","2560802","15131",0,2],["بسمله عوض فرج محمد نصيب","2560820","15132",0,2],["جنى محمد عبدالعظيم احمد بدير","2560825","15133",0,2],["حبيبه اسماعيل عيد احمد خليفه","2560826","15134",0,2],["حسن محمد ابراهيم عبد السالم","2560830","15135",0,2],["روفيده سالمه عمر منصور عمر","2560839","15136",0,2],["زياد احمد عبدالمعطى عبدالسالم ابواحمد","2560842","15137",0,2],["زياد احمد محمد عمرو","2560843","15138",0,2],["زياد حميده فتحى حميده جغالن؟","2560844","15139",0,2],["شهد عالءالدين يوسف كمال","2560857","15140",0,2],["شهد محمد عطيه هنداوى عطيه","2560858","15141",0,2],["صهيب ابراهيم محمود حسن","2560029","15142",0,2],["عبدالرحمن احمد السيد يوسف","2560862","15143",0,2],["عبد الرحمن محمد محمد عبدالغنى ذكرى","2560861","15144",0,2],["عبدالعظيم طه عبدالعظيم عبدالقادر عبدالهادى","2560864","15145",0,2],["عبدالله محمد سعد عبدالله السيد الصعيدى","2560865","15146",0,2],["فارس كامل السيد كامل احمد","2560876","15147",0,2],["فاطمه محمود مصطفى محمود عامر","2560879","15148",0,2],["فرحه طلبه محمد شعبان فضل الله","2560881","15149",0,2],["لنا محمد احمد محمد السقيلى","2560882","15150",0,2],["محمد ابراهيم ابراهيم بدوى القلفاط","2560884","15151",0,2],["محمد حصافى فتح الله عبدالله المغربى؟","2520257","15152",0,2],["محمد صبري محمد عبد الحميد ابو زيد","2560888","15153",0,2],["محمد محمود احمد محمود دعببس؟","2560890","15154",0,2],["محمود هشام الصافى محمد عبد الدايم","2560898","15155",0,2],["مروان ايمن صالح محمد سنيط؟","2560899","15156",0,2],["مصطفى عبدالله فايز الشحات عبدالله مصطفى","2560905","15157",0,2],["يوسف عالء الدين ابوالعنين توفيق جبر","2560928","15158",0,2],["صابرين محمود توفيق المهدي","2523175","15159",0,0],["أحمد سعيد محمد محمود بدوي","2662550","15191",1,0],["احمد شاكر صالح على","2662307","15192",1,0],["أسامه زينهم ابراهيم محروس (ق م)","2662593","15193",1,0],["اسراء احمد محمد احمد الفالح","2662317","15194",1,0],["اسراء محمود محمد ابراهيم عشوب (ق م)","2662595","15195",1,0],["السيد وائل السيد رجب (ق م)","2662596","15196",1,0],["أمانى عصام جمال زايد أحمد (ق م)","2663211","15197",1,0],["إيمان سمير عبدالفتاح عسل (ق م)","2662594","15198",1,0],["بسمله سالمه حسن موسى (ق م)","2662714","15199",1,0],["بسمله محمد كمال ريحان (ق م)","2662597","15200",1,0],["بسمة عادل صالح فضل","24700319","15201",1,0],["ثومة منصور على عبدالتواب (ق م)","2662598","15202",1,0],["حسناء صبري سليمان عطية زيدان (ق م)","2663213","15203",1,0],["خديجة بشير حسن على نمير","2663194","15204",1,0],["رمضان محمد السيد محمد محمود (ق م)","2662600","15205",1,0],["ساره محمد عبدالعزيز محمد مبارك (ق م)","2662601","15206",1,0],["سميحه اسماعيل عبد الحميد محمد اسماعيل","2662551","15207",1,0],["سها أحمد محمود محمد حميده","2662602","15208",1,0],["عبدالرحمن رضا محمود عبدالله (ق م)","2662605","15209",1,0],["عبدالرحمن محمد صافي حكيم (ق م)","2662606","15210",1,0],["عبدالرحمن محمد عبدالنبى دخيل صالح","2662373","15211",1,0],["عبدالله عبدالعزيز السيد محمد (ق م)","2663174","15212",1,0],["عبدالله محروس عبدالله عبدالحاكم (ق م)","2663175","15213",1,0],["فاتن على فتحى على شاهين","2662552","15214",1,0],["فارس ماهر عبدالله الشيخ (ق م)","2662607","15215",1,0],["مازن عمرو عيد على على القاضى","2662394","15216",1,0],["محمود رمضان شعبان محمد (ق م)","2662609","15217",1,0],["محمود محمد ابراهيم شرف الدين (ق م)","2662610","15218",1,0],["مريم محمد السنوسى محمد (ق م)","2662611","15219",1,0],["ملك محمد فتحى محمود عبدالنبى خاطر","2662429","15220",1,0],["منار خميس عبد النبى السيد بدوي","2662553","15221",1,0],["منة الله محمود أحمد محمد عبدالله (ق م)","2662614","15222",1,0],["نور السيد محمد عبدالقادر","2662436","15223",1,0],["نورا هانى رمضان محمد","2662437","15224",1,0],["نورهان عاطف محسن كيالنى هنداوي (ق م)","2662617","15225",1,0],["هاله اشرف سليم عبد الجليل ابراهيم","2662440","15226",1,0],["هبه صبحي راغب راغب حجازي (ق م)","2662618","15227",1,0],["ياسين شاكر ابراهيم البشبيشى (ق م)","2662619","15228",1,0],["يوسف رضا عبده على عفيفى (ق م)","2662620","15229",1,0],["يوسف صبري حسنين حسنين (ق م)","2662621","15230",1,0],["يوسف صبري محمود على (ق م)","2662622","15231",1,0],["يونس سامى عبدالعزيز يونس (ق م)","2662623","15232",1,0],["اسراء على محمد ابراهيم","2560104","15233",1,1],["محمد محمود ابراهيم محمود","2560284","15234",1,1],["يحيى عبدالعزيز عبدالسميع عبدالعزيز","2560359","15235",1,1],["احمد ابراهيم احمد عبدالحميد","2560071","15236",1,2],["احمد ثروت على محمد السيد","2562532","15237",1,2],["احمد حسن السيد بخيت","2560931","15238",1,2],["احمد سالم محمد حسين غربال","2560932","15239",1,2],["احمد عالم محمود احمد","2560085","15240",1,2],["رشاد انور رشاد ابراهيم","2560159","15241",1,2],["زياد سامح عيد على المالح","2560937","15242",1,2],["عبدالرحمن ايمن عزت محمد","2560206","15243",1,2],["عبدالرحمن محمد محمد زين العابدين حسين يوسف","2560941","15244",1,2],["على ياسر عبدالمحسن ابراهيم","2560221","15245",1,2],["عمر شعبان ربيع عبد المقصود الشبشيرى","2560942","15246",1,2],["كريم جالل ابراهيم عبدالنبى","2560244","15247",1,2],["محمد ابراهيم نصر ابراهيم","2560247","15248",1,2],["محمود عبد الباسط محمود على","2560946","15249",1,2],["مريم محمد جميل محمد منصور","2560310","15250",1,2],["مصطفى احمد ابراهيم سليم","2560316","15251",1,2],["مصطفى عبدالواحد محمد عبدالواحد","2560318","15252",1,2],["نور محمد نورالدين على ابوطالب","2560951","15253",1,2],["يوسف سالم حامد السيد","2560363","15254",1,2],["طارق سعيد حسين عبدالرازق عبدة","24801312","15255",1,0],["عبد الرحمن محمد رمضان محمد مصطفى","24801315","15256",1,0],["مريم عبدالنبى محمد فراج كيالنى","24110927","15257",1,0],["إيمان بدر سعيد رجب (م ع)","2662663","15271",2,0],["مروة على محمود خميس أبو زيد (م ع)","2662682","15272",2,0],["منه الله أبوالمجد عبدالحافظ بدران (م ع)","2663220","15273",2,0],["هبه أحمد عبدالجواد الحلوانى (م ع)","2662694","15274",2,0],["ايمان محمد عبدالمطلب النشرتى","2560381","15275",2,2],["عال رزق محمد محمد على شعالن","2560409","15276",2,2],["كارم سعيد عبدالشافى ابراهيم","2560414","15277",2,2]];
var CARD_HTML='<span class="shortcut-icon" aria-hidden="true">🪑</span><b>أرقام الجلوس</b><span class="shortcut-caption">اكتب اسمك وهتلاقي رقم مقعدك وبياناتك</span><span class="shortcut-go">ابحث عن اسمك ←</span>';

/* ---------- تطبيع عربي متسامح ---------- */
var AR_DIGITS='٠١٢٣٤٥٦٧٨٩';
function norm(s){
  s=String(s==null?'':s);
  s=s.replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g,'');
  s=s.replace(/[\u0623\u0625\u0622\u0671\u0672\u0673]/g,'\u0627');
  s=s.replace(/\u0649/g,'\u064A').replace(/\u0626/g,'\u064A');
  s=s.replace(/\u0629/g,'\u0647');
  s=s.replace(/\u0624/g,'\u0648').replace(/\u0621/g,'');
  s=s.replace(/[\u0660-\u0669]/g,function(d){return String(AR_DIGITS.indexOf(d));});
  s=s.replace(/[\u06F0-\u06F9]/g,function(d){return String(d.charCodeAt(0)-0x06F0);});
  s=s.replace(/[^\u0621-\u064Aa-zA-Z0-9\s]/g,' ');
  return s.replace(/\s+/g,' ').trim().toLowerCase();
}
function squash(s){return s.replace(/ /g,'');}
function stripAl(t){return t.replace(/^\u0627\u0644/,'');}
function lev(a,b){
  if(a===b)return 0;
  var m=a.length,n=b.length,i,j,prev=[],cur=[];
  if(!m)return n; if(!n)return m;
  for(j=0;j<=n;j++)prev[j]=j;
  for(i=1;i<=m;i++){
    cur=[i];
    for(j=1;j<=n;j++){
      cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a.charAt(i-1)===b.charAt(j-1)?0:1));
    }
    prev=cur;
  }
  return prev[n];
}
/* ---------- البحث ---------- */
var IDX=ROWS.map(function(r){
  var nm=norm(r[0]);
  return {r:r,nm:nm,ns:squash(nm),nt:nm.split(' '),st:nm.split(' ').map(stripAl)};
});
function score(it,q){
  var qn=norm(q);
  if(!qn)return 0;
  var qs=squash(qn);
  if(/^[0-9]+$/.test(qs)){
    if(String(it.r[1])===qs||String(it.r[2])===qs)return 100;
    if(String(it.r[1]).indexOf(qs)===0||String(it.r[2]).indexOf(qs)===0)return 92;
    if(String(it.r[1]).indexOf(qs)>-1)return 60;
    return 0;
  }
  if(qs===it.ns)return 100;
  if(it.ns.indexOf(qs)===0)return 96;
  if(it.ns.indexOf(qs)>-1)return 88;
  var qt=qn.split(' ');
  if(qt.length>1&&qt.every(function(t){return it.nt.indexOf(t)>-1}))return 82;
  var qsAl=qt.map(stripAl);
  if(qsAl.every(function(t){return it.st.indexOf(t)>-1}))return 74;
  var d=lev(qs,it.ns), sim=1-d/Math.max(qs.length,it.ns.length);
  if(d<=2||sim>=0.84)return 40+sim*25;
  return 0;
}
function search(q){
  var out=[];
  for(var i=0;i<IDX.length;i++){
    var s=score(IDX[i],q);
    if(s>0)out.push({it:IDX[i],s:s});
  }
  out.sort(function(a,b){return b.s-a.s||intSeat(a)-intSeat(b);});
  return out;
}
function intSeat(x){return parseInt(x.it.r[2],10)||0;}

/* ---------- عرض ---------- */
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var PLACES=[[15001,15070,'ق 116 الدور الأول'],[15071,15140,'ق 118 الدور الأول'],[15141,15159,'مدرج الدور الأول يمين'],[15191,15211,'مدرج الدور الأول يمين'],[15212,15257,'مدرج الدور الأول وسط'],[15271,15277,'مدرج الدور الأول وسط']];
function placeFor(seat){
  var n=parseInt(seat,10);
  if(!n) return '';
  for(var i=0;i<PLACES.length;i++){ if(n>=PLACES[i][0]&&n<=PLACES[i][1]) return PLACES[i][2]; }
  return '';
}
function detail(r){
  return '<div class="seat-detail">'+
    '<div class="seat-seat"><small>رقم المقعد</small><b>'+esc(r[2])+'</b></div>'+(placeFor(r[2])?'<div class="seat-place-row" style="display:flex;align-items:center;justify-content:center;gap:8px;background:linear-gradient(115deg,#065F46,#059669);color:#fff;border-radius:12px;padding:8px 12px;margin:-6px 0 12px;font-weight:900"><span style="font-size:11.5px;opacity:.92">المكان</span><b style="font-size:15px">'+esc(placeFor(r[2]))+'</b></div>':'')+
    '<div class="seat-who"><small>الاسم</small><b>'+esc(r[0])+'</b></div>'+
    '<div class="seat-info">'+
      '<div><small>الكود</small><b>'+esc(r[1])+'</b></div>'+
      '<div><small>البرنامج</small><b>'+esc(PROGS[r[3]])+'</b></div>'+
      '<div><small>حالة القيد للترم الحالي</small><b>'+esc(STATS[r[4]])+'</b></div>'+
    '</div></div>';
}
function render(){
  var box=document.getElementById('seatBody');
  if(!box)return;
  var q=document.getElementById('seatQuery').value;
  if(!norm(q)){
    box.innerHTML='<div class="seat-hint">اكتب اسمك بالكامل أو جزء منه، وهتلاقي رقم مقعدك وكودك وبرنامجك.<br>تقدر تكتب الكود أو رقم المقعد كمان.<br><small>الملف فيه '+ROWS.length+' طالبًا.</small></div>';
    return;
  }
  var res=search(q);
  if(!res.length){
    var near=IDX.map(function(it){var s=score(it,q);return {it:it,s:s};});
    near=near.filter(function(x){return x.s>0;}).slice(0,3);
    box.innerHTML='<div class="seat-none">مفيش نتيجة بالاسم ده.<br><small>جرّب تكتب جزء من الاسم أو الكود أو رقم المقعد.</small></div>'+
      (near.length?'<div class="seat-alt"><small>يمكن تقصد:</small>'+near.map(function(x){return '<button type="button" class="seat-pick" onclick="seatPick(\''+x.it.r[2]+'\')">'+esc(x.it.r[0])+'</button>';}).join('')+'</div>':'');
    return;
  }
  if(res.length===1){
    box.innerHTML=detail(res[0].it.r)+'<div class="seat-more"><button type="button" class="seat-pick" onclick="seatClear()">بحث تاني</button></div>';
    return;
  }
  var shown=res.slice(0,12);
  box.innerHTML='<div class="seat-count"><small>'+res.length+' نتيجة — اختار اسمك:</small></div>'+
    shown.map(function(x){return '<button type="button" class="seat-row" onclick="seatPick(\''+x.it.r[2]+'\')"><span class="seat-row-name">'+esc(x.it.r[0])+'</span><span class="seat-row-seat">'+esc(x.it.r[2])+'</span></button>';}).join('')+
    (res.length>shown.length?'<div class="seat-none"><small>فيه نتايج أكتر — كمّل الاسم شوية.</small></div>':'');
}
function seatPick(seat){
  for(var i=0;i<ROWS.length;i++){
    if(ROWS[i][2]===seat){
      var box=document.getElementById('seatBody');
      var q=document.getElementById('seatQuery');
      q.value=ROWS[i][0];
      box.innerHTML=detail(ROWS[i])+'<div class="seat-more"><button type="button" class="seat-pick" onclick="seatClear()">بحث تاني</button></div>';
      box.scrollTop=0;
      return;
    }
  }
}
function seatClear(){
  var q=document.getElementById('seatQuery');
  q.value='';q.focus();render();
}
function seatOpen(){
  var m=document.getElementById('seatModal');
  if(!m)return;
  m.classList.remove('hidden');
  document.body.style.overflow='hidden';
  var q=document.getElementById('seatQuery');
  if(q){q.value='';setTimeout(function(){q.focus();},80);}
  render();
}
function seatClose(){
  var m=document.getElementById('seatModal');
  if(!m)return;
  m.classList.add('hidden');
  document.body.style.overflow='';
}

/* ---------- بناء الواجهة ---------- */
function build(){
  return; /* أرقام الجلوس اتشالت */
  var card=document.querySelector('.home-cards .assistant-card');
  var btn=document.createElement('button');
  btn.type='button';btn.className='contest-card seat-card';btn.innerHTML=CARD_HTML;
  btn.setAttribute('aria-label','أرقام الجلوس — ابحث باسمك');
  btn.addEventListener('click',seatOpen);
  if(card){card.parentNode.replaceChild(btn,card);}
  else{
    var host=document.querySelector('.home-cards');
    if(host&&!host.querySelector('.seat-card'))host.insertBefore(btn,host.firstChild);
  }
  var old=document.getElementById('assistantModal');
  if(old&&old.parentNode)old.parentNode.removeChild(old);
  window.aiOpen=function(){};
  window.aiClose=function(){};
  var st=document.createElement('style');
  st.textContent=[
   '.contest-card.seat-card{background:linear-gradient(115deg,#065F46,#059669 55%,#34D399);box-shadow:0 10px 25px rgba(5,150,105,.32)}',
   '.seat-shell{width:100%;max-width:540px;max-height:92vh;display:flex;flex-direction:column;background:#F8FAFC;border-radius:22px;overflow:hidden;direction:rtl;box-shadow:0 25px 50px rgba(0,0,0,.35)}',
   '.seat-head{display:flex;align-items:center;gap:10px;padding:13px 15px;background:linear-gradient(115deg,#064E3B,#059669);color:#fff}',
   '.seat-ico{width:40px;height:40px;border-radius:12px;background:rgba(255,255,255,.18);display:grid;place-items:center;font-size:22px;flex:0 0 auto}',
   '.seat-hd{flex:1;line-height:1.45}.seat-hd b{font-size:16px;display:block}.seat-hd small{font-size:11.5px;opacity:.92}',
   '.seat-x{width:34px;height:34px;border-radius:10px;border:none;background:rgba(255,255,255,.18);color:#fff;font-size:17px;font-weight:800;cursor:pointer}',
   '.seat-search{position:relative;padding:12px 14px;background:#fff;border-bottom:1px solid #E2E8F0}',
   '.seat-search input{width:100%;box-sizing:border-box;border:1.5px solid #CBD5E1;border-radius:14px;padding:12px 40px 12px 14px;font:inherit;font-size:15px;background:#F8FAFC;color:#0F172A;outline:none}',
   '.seat-search input:focus{border-color:#059669;background:#fff}',
   '.seat-clear{position:absolute;inset-inline-end:22px;top:50%;transform:translateY(-50%);border:none;background:transparent;color:#94A3B8;font-size:16px;cursor:pointer;padding:6px}',
   '.seat-body{flex:1;overflow-y:auto;padding:12px 14px 18px;display:flex;flex-direction:column;gap:10px;background:#F1F5F9}',
   '.seat-hint,.seat-none{background:#fff;border:1px dashed #CBD5E1;border-radius:14px;padding:14px;text-align:center;color:#475569;font-size:13.5px;line-height:1.9}',
   '.seat-count small,.seat-more small,.seat-alt small{display:block;margin:2px 0 6px;color:#64748B;font-size:12px}',
   '.seat-row{display:flex;align-items:center;gap:10px;width:100%;text-align:start;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:11px 13px;font:inherit;cursor:pointer;box-shadow:0 2px 6px rgba(15,23,42,.05)}',
   '.seat-row:hover{border-color:#059669}',
   '.seat-row-name{flex:1;font-weight:700;font-size:14px;color:#0F172A;line-height:1.6}',
   '.seat-row-seat{background:#ECFDF5;color:#047857;border-radius:9px;padding:4px 10px;font-weight:800;font-size:13px;white-space:nowrap}',
   '.seat-pick{display:block;width:100%;text-align:start;background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:9px 12px;margin-bottom:6px;font:inherit;font-size:13px;color:#0F172A;cursor:pointer}',
   '.seat-pick:hover{border-color:#059669}',
   '.seat-detail{background:#fff;border:1px solid #D1FAE5;border-radius:18px;padding:14px;box-shadow:0 6px 18px rgba(5,150,105,.10)}',
   '.seat-seat{display:flex;align-items:center;justify-content:space-between;gap:10px;background:linear-gradient(115deg,#065F46,#059669);color:#fff;border-radius:14px;padding:12px 15px;margin-bottom:12px}',
   '.seat-seat small{font-size:12px;opacity:.9}.seat-seat b{font-size:30px;letter-spacing:1px}.seat-detail.seat-img .seat-place-row{display:none!important}.seat-place-row{display:flex!important;align-items:center;justify-content:center;gap:8px;background:linear-gradient(115deg,#065F46,#059669);color:#fff;border-radius:12px;padding:8px 12px;margin:-6px 0 12px;font-weight:900}.seat-place-row span{font-size:11.5px;opacity:.92}.seat-place-row b{font-size:15px;letter-spacing:.3px}.seat-seat .seat-place small{font-size:10.5px;opacity:.9}.seat-seat .seat-place b{font-size:13px;letter-spacing:0;line-height:1.35}',
   '.seat-who small,.seat-info small{display:block;color:#64748B;font-size:11.5px;margin-bottom:2px}',
   '.seat-who b{font-size:16px;color:#0F172A;line-height:1.7}',
   '.seat-info{margin-top:12px;display:grid;gap:9px}',
   '.seat-info>div{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:9px 12px}',
   '.seat-info b{font-size:13.5px;color:#0F172A;line-height:1.6}',
   '.seat-foot{padding:9px 14px;background:#fff;border-top:1px solid #E2E8F0;color:#64748B;font-size:11.5px;line-height:1.7;text-align:center}',
   '.seat-auth-box{margin:12px 0 2px}',
   '.seat-auth-btn{width:100%;display:flex;align-items:center;gap:11px;background:#fff;border:1.5px solid #D1FAE5;border-radius:16px;padding:13px 15px;font:inherit;text-align:start;cursor:pointer;box-shadow:0 4px 14px rgba(5,150,105,.10)}',
   '.seat-auth-btn>span{font-size:22px;flex:0 0 auto}',
   '.seat-auth-btn b{display:block;font-size:15px;color:#065F46}',
   '.seat-auth-btn small{display:block;font-size:11.5px;color:#64748B;margin-top:2px}',
   '.seat-auth-btn:hover{border-color:#059669}',
   '@media(max-width:600px){.seat-shell{max-height:94dvh;border-radius:18px}.seat-seat b{font-size:26px}}'
  ].join('\n');
  document.head.appendChild(st);

  var wrap=document.createElement('div');
  wrap.innerHTML='<div id="seatModal" class="exam-modal hidden" style="z-index:170" role="dialog" aria-modal="true" aria-label="أرقام الجلوس">'+
   '<div class="seat-shell">'+
    '<div class="seat-head"><span class="seat-ico">🪑</span><div class="seat-hd"><b>أرقام الجلوس</b><small>اكتب اسمك وهتلاقي رقم مقعدك وبياناتك</small></div><button class="seat-x" type="button" onclick="seatClose()" aria-label="إغلاق">✕</button></div>'+
    '<div class="seat-search"><input id="seatQuery" type="search" autocomplete="off" placeholder="اكتب اسمك بالعربي..." aria-label="اكتب اسمك"><button class="seat-clear" type="button" onclick="seatClear()" aria-label="مسح">✕</button></div>'+
    '<div class="seat-body" id="seatBody"></div>'+
    '<div class="seat-foot">لو اسمك مش ظاهر جرّب جزء من الاسم أو الكود أو رقم المقعد</div>'+
   '</div></div>';
  var modal=wrap.firstChild;
  document.body.appendChild(modal);
  modal.addEventListener('click',function(e){if(e.target===modal)seatClose();});
  var inp=document.getElementById('seatQuery');
  var t=null;
  inp.addEventListener('input',function(){if(t)clearTimeout(t);t=setTimeout(render,110);});
  inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();render();}});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')seatClose();});
  window.seatOpen=seatOpen;window.seatClose=seatClose;window.seatPick=seatPick;window.seatClear=seatClear;
  window.__SEAT_ROWS=ROWS;window.__examPlaceFor=placeFor;

}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);
else build();
})();
