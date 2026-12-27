-- Extra Thanawiya Amma Grammar & Quizzes (Grades 1, 2, 3)
-- Safe to run once after migrate-v2.sql

INSERT INTO grammar (ord, grade, title_ar, title_fr, body_ar, examples) VALUES
(13, '1', 'أدوات النكرة والمعرفة (أولى ثانوي)', 'Les articles définis et indéfinis',
 'أدوات النكرة (un للمذكر، une للمؤنث، des للجمع) بتيجي قبل الاسم غير المحدد. أدوات المعرفة (le, la, l'', les) بتيجي مع الحاجات المحددة أو مع أفعال الميول (aimer, adorer, préférer, détester). عند النفي، تتحول un/une/des إلى de/d'' ماعدا مع فعل être.',
 '[["J''ai un stylo rouge.","معايا قلم أحمر."],["Je n''ai pas de stylo.","معييش قلم."],["J''aime le français.","أنا بحب الفرنساوي."]]'),

(14, '2', 'حروف الجر مع المدن والدول والمستقبل القريب', 'Prépositions + Futur proche',
 'المدن تاخد à (ماعدا القاهرة والفيوم وسيناء تاخد au). الدول المؤنثة تاخد en، والمذكرة المبدوءة بساكن au، والجمع aux. المستقبل القريب بيتكون من تصريف aller في المضارع + المصدر.',
 '[["J''habite au Caire.","أنا ساكن في القاهرة."],["Je vais voyager en France.","هسافر فرنسا."],["Demain, nous allons réviser.","بكرة هنراجع."]]'),

(15, '3', 'الضمائر الشخصية (COD / COI / y / en)', 'Les pronoms personnels',
 'المفعول المباشر ياخد le, la, l'', les. المفعول غير المباشر العاقل المسبوق بـ à ياخد lui / leur. الضمير en بيحل محل مفعول مسبوق بأداة نكرة أو تجزئة أو عدد أو كمية. الضمير y بيحل محل مكان مسبوق بحرف جر أو شيء مسبوق بـ à.',
 '[["Tu manges des fruits ? - Oui, j''en mange.","بتاكل فاكهة؟ - أيوة باكل منها."],["Tu vas au club ? - Oui, j''y vais.","رايح النادي؟ - أيوة رايح هناك."],["Je lui téléphone ce soir.","هكلمه في التليفون بالليل."]]'),

(16, '3', 'النفي المركب والماضي الحديث', 'La négation & Passé récent',
 'في النفي: ne...pas (لا)، ne...plus (لم يعد)، ne...jamais (أبدًا لوجود toujours/souvent)، ne...rien (لا شيء لوجود quelque chose/tout)، ne...personne (لا أحد لوجود quelqu''un). الماضي الحديث: تصريف venir + de + المصدر (لسه حالًا).',
 '[["Je ne vais jamais au cinéma.","عمري ما بروح السينما."],["Je ne vois personne.","مش شايف حد."],["Le train vient d''arriver.","القطار لسه واصل حالًا."]]');

INSERT INTO quizzes (title, grade, questions) VALUES
('تحدي أولى ثانوي — التعارف والمدرسة', '1', '[
  {"q":"Dans mon sac à dos, il y a ___ trousse.","choices":["une","un","des","le"],"answer":0,"explain":"كلمة trousse (مقلمة) مفرد مؤنث فتاخد une."},
  {"q":"Je n''ai pas ___ cahiers.","choices":["de","des","du","les"],"answer":0,"explain":"عند النفي تتحول أداة النكرة des إلى de."},
  {"q":"معنى كلمة «la récréation» بالعربي:","choices":["الفسحة","السبورة","المكتبة","الواجب"],"answer":0,"explain":"la récréation = الفسحة في المدرسة."}
]'),
('تحدي تانية ثانوي — المدن والطقس', '2', '[
  {"q":"Mon oncle habite ___ Caire.","choices":["au","à","en","aux"],"answer":0,"explain":"القاهرة والفيوم وسيناء بتاخد au."},
  {"q":"En hiver, il ___ froid.","choices":["fait","est","a","va"],"answer":0,"explain":"للتعبير عن الطقس بنستخدم التعبير Il fait + صفة الجو."},
  {"q":"Demain, nous ___ visiter le musée.","choices":["allons","sommes","avons","faisons"],"answer":0,"explain":"المستقبل القريب بيتكون من aller في المضارع + المصدر."}
]'),
('تحدي تالتة ثانوي — الضمائر والأكل والرياضة', '3', '[
  {"q":"Tu bois du café ? — Oui, j''___ bois.","choices":["en","y","le","lui"],"answer":0,"explain":"المفعول مسبوق بأداة تجزئة du فنستخدم الضمير en."},
  {"q":"Le match vient ___ commencer.","choices":["de","à","en","pour"],"answer":0,"explain":"الماضي الحديث بيتكون من venir + de + المصدر."},
  {"q":"Pour jouer au tennis, il faut ___ raquette.","choices":["une","un","du","au"],"answer":0,"explain":"كلمة raquette (مضرب) مفرد مؤنث."}
]');
