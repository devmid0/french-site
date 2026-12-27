-- Mme Karima - Official Ministry Textbooks (Sec 1, Sec 2, Sec 3) + Complete Glossaire & Grammaire & Verbes
-- Safe to run once on mme-karima-db (deduplicates vocab cleanly via TEMP table)

-- 1) Official Ministry Textbooks (Sec 1, Sec 2, Sec 3)
INSERT INTO pdfs (title, unit, grade, kind, external_url, r2_key, size, chunks)
SELECT 'كتاب الوزارة — اللغة الفرنسية (الصف الأول الثانوي - الترم الأول)', 'كتاب المدرسة الرسمي', '1', 'book',
       'https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry1/Term1/StudentBook/Une_deuxieme_langue_francaise_Sec1_Tr1.pdf',
       'ext', 23820614, 0
WHERE NOT EXISTS (SELECT 1 FROM pdfs WHERE external_url LIKE '%Sec1_Tr1.pdf');

INSERT INTO pdfs (title, unit, grade, kind, external_url, r2_key, size, chunks)
SELECT 'كتاب الوزارة — اللغة الفرنسية (الصف الثاني الثانوي - الترم الأول)', 'كتاب المدرسة الرسمي', '2', 'book',
       'https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry2/Term1/StudentBook/Une_deuxieme_langue_francaise_Sec2_Tr1.pdf',
       'ext', 29456230, 0
WHERE NOT EXISTS (SELECT 1 FROM pdfs WHERE external_url LIKE '%Sec2_Tr1.pdf');

INSERT INTO pdfs (title, unit, grade, kind, external_url, r2_key, size, chunks)
SELECT 'كتاب الوزارة — اللغة الفرنسية (الصف الثالث الثانوي)', 'كتاب المدرسة الرسمي', '3', 'book',
       'https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry3/Term1/StudentBook/Une_deuxieme_langue_francaise_Sec3.pdf',
       'ext', 22108943, 0
WHERE NOT EXISTS (SELECT 1 FROM pdfs WHERE external_url LIKE '%Sec3.pdf');

-- 2) Official Verbs from Club@dos Plus 1/2/3
INSERT OR IGNORE INTO verbs (infinitive, ar, grp, grade, data) VALUES
('se lever', 'يستيقظ / ينهض', 'pronominal', '2', '{"present":{"je":"me lève","tu":"te lèves","il/elle":"se lève","nous":"nous levons","vous":"vous levez","ils/elles":"se lèvent"},"passe_compose":{"je":"me suis levé(e)","tu":"t''es levé(e)","il/elle":"s''est levé(e)","nous":"nous sommes levé(e)s","vous":"vous êtes levé(e)s","ils/elles":"se sont levé(e)s"},"futur":{"je":"me lèverai","tu":"te lèveras","il/elle":"se lèvera","nous":"nous lèverons","vous":"vous lèverez","ils/elles":"se lèveront"}}'),
('s''habiller', 'يرتدي ملابسه', 'pronominal', '2', '{"present":{"je":"m''habille","tu":"t''habilles","il/elle":"s''habille","nous":"nous habillons","vous":"vous habillez","ils/elles":"s''habillent"},"passe_compose":{"je":"me suis habillé(e)","tu":"t''es habillé(e)","il/elle":"s''est habillé(e)","nous":"nous sommes habillé(e)s","vous":"vous êtes habillé(e)s","ils/elles":"se sont habillé(e)s"},"futur":{"je":"m''habillerai","tu":"t''habilleras","il/elle":"s''habillera","nous":"nous habillerons","vous":"vous habillerez","ils/elles":"s''habilleront"}}'),
('acheter', 'يشتري', '1er (-er)', '2', '{"present":{"je":"achète","tu":"achètes","il/elle":"achète","nous":"achetons","vous":"achetez","ils/elles":"achètent"},"passe_compose":{"je":"ai acheté","tu":"as acheté","il/elle":"a acheté","nous":"avons acheté","vous":"avez acheté","ils/elles":"ont acheté"},"futur":{"je":"achèterai","tu":"achèteras","il/elle":"achètera","nous":"achèterons","vous":"achèterez","ils/elles":"achèteront"}}'),
('préférer', 'يفضّل', '1er (-er)', '1', '{"present":{"je":"préfère","tu":"préfères","il/elle":"préfère","nous":"préférons","vous":"préférez","ils/elles":"préfèrent"},"passe_compose":{"je":"ai préféré","tu":"as préféré","il/elle":"a préféré","nous":"avons préféré","vous":"avez préféré","ils/elles":"ont préféré"},"futur":{"je":"préférerai","tu":"préféreras","il/elle":"préférera","nous":"préférerons","vous":"préférerez","ils/elles":"préféreront"}}'),
('essayer', 'يجرّب / يقيس', '1er (-er)', '2', '{"present":{"je":"essaie","tu":"essaies","il/elle":"essaie","nous":"essayons","vous":"essayez","ils/elles":"essaient"},"passe_compose":{"je":"ai essayé","tu":"as essayé","il/elle":"a essayé","nous":"avons essayé","vous":"avez essayé","ils/elles":"ont essayé"},"futur":{"je":"essaierai","tu":"essaieras","il/elle":"essaiera","nous":"essaierons","vous":"essaierez","ils/elles":"essaieront"}}'),
('mettre', 'يرتدي / يضع', '3e (-re)', '2', '{"present":{"je":"mets","tu":"mets","il/elle":"met","nous":"mettons","vous":"mettez","ils/elles":"mettent"},"passe_compose":{"je":"ai mis","tu":"as mis","il/elle":"a mis","nous":"avons mis","vous":"avez mis","ils/elles":"ont mis"},"futur":{"je":"mettrai","tu":"mettras","il/elle":"mettra","nous":"mettrons","vous":"mettrez","ils/elles":"mettront"}}'),
('boire', 'يشرب', '3e (irreg)', '3', '{"present":{"je":"bois","tu":"bois","il/elle":"boit","nous":"buvons","vous":"buvez","ils/elles":"boivent"},"passe_compose":{"je":"ai bu","tu":"as bu","il/elle":"a bu","nous":"avons bu","vous":"avez bu","ils/elles":"ont bu"},"futur":{"je":"boirai","tu":"boiras","il/elle":"boira","nous":"boirons","vous":"boirez","ils/elles":"boiront"}}'),
('devoir', 'يجب أن', '3e (irreg)', '3', '{"present":{"je":"dois","tu":"dois","il/elle":"doit","nous":"devons","vous":"devez","ils/elles":"doivent"},"passe_compose":{"je":"ai dû","tu":"as dû","il/elle":"a dû","nous":"avons dû","vous":"avez dû","ils/elles":"ont dû"},"futur":{"je":"devrai","tu":"devras","il/elle":"devra","nous":"devrons","vous":"devrez","ils/elles":"devront"}}'),
('savoir', 'يعرف', '3e (irreg)', '3', '{"present":{"je":"sais","tu":"sais","il/elle":"sait","nous":"savons","vous":"savez","ils/elles":"savent"},"passe_compose":{"je":"ai su","tu":"as su","il/elle":"a su","nous":"avons su","vous":"avez su","ils/elles":"ont su"},"futur":{"je":"saurai","tu":"sauras","il/elle":"saura","nous":"saurons","vous":"saurez","ils/elles":"sauront"}}'),
('courir', 'يجري', '3e (irreg)', '3', '{"present":{"je":"cours","tu":"cours","il/elle":"court","nous":"courons","vous":"courez","ils/elles":"courent"},"passe_compose":{"je":"ai couru","tu":"as couru","il/elle":"a couru","nous":"avons couru","vous":"avez couru","ils/elles":"ont couru"},"futur":{"je":"courrai","tu":"courras","il/elle":"courra","nous":"courrons","vous":"courrez","ils/elles":"courront"}}');

-- 3) Official Précis de Grammaire from Sec 1, Sec 2, Sec 3
INSERT INTO grammar (ord, grade, title_ar, title_fr, body_ar, examples) VALUES
(17, '1', 'صفات الملكية (أولى ثانوي)', 'Les adjectifs possessifs',
 'للتعبير عن الملكية نستخدم: مع Je (mon مذكر، ma مؤنث، mes جمع)، مع Tu (ton, ta, tes)، مع Il/Elle (son, sa, ses)، مع Nous (notre, nos)، مع Vous (votre, vos)، مع Ils/Elles (leur, leurs). تنبيه مهم في الامتحان: الاسم المفرد المؤنث المبدوء بحرف متحرك أو h صامت يأخذ mon / ton / son بدلاً من ma / ta / sa.',
 '[["C''est mon stylo et ma trousse.","ده قلمي ومقلمتي."],["C''est mon amie Mona.","دي صاحبتي منى (مؤنث مبدوء بمتحرك)."],["Voici mes cahiers.","دي كراساتي."]]'),

(18, '1', 'تأنيث الأسماء والصفات (أولى ثانوي)', 'Le féminin des noms et adjectifs',
 'القاعدة العامة إضافة e في نهاية الكلمة المذكرة (bavard -> bavarde). الكلمات المنتهية بـ e تبقى كما هي (sympathique, timide, sociable). المنتهية بـ é نضيف e (ordonné -> ordonnée). المنتهية بـ f تحول إلى ve (sportif -> sportive). المنتهية بـ eux تحول إلى euse (sérieux -> sérieuse). الصفات marron و orange و sympa لا تتغير في التأنيث والجمع.',
 '[["Ali est bavard, Mona est bavarde.","علي رغاي، منى رغاية."],["Il est sportif, elle est sportive.","هو رياضي، هي رياضية."],["Des chaussures marron.","أحذية بني (تظل كما هي)."]]'),

(19, '1', 'جمع الأسماء والصفات (أولى ثانوي)', 'Le pluriel des noms et adjectifs',
 'القاعدة العامة إضافة s. الكلمات المنتهية بـ s أو x أو z تبقى كما هي في الجمع (un tapis -> des tapis, doux -> doux). المنتهية بـ eau نضيف x (un bureau -> des bureaux, beau -> beaux). المنتهية بـ al تحول إلى aux (un animal -> des animaux, génial -> géniaux). شواذ: un œil -> des yeux.',
 '[["J''ai un ami génial -> des amis géniaux.","عندي أصدقاء رائعون."],["Les bureaux sont grands.","المكاتب كبيرة."]]'),

(20, '1', 'أدوات الاستفهام الأساسية (أولى ثانوي)', 'L''interrogation',
 'Qui (من للعاقل)، Que / Qu''est-ce que (ماذا لغير العاقل)، Où (أين للمكان)، Quand (متى للزمان)، Comment (كيف للحال والاسم والوصف)، Combien de (كم للعدد)، Quel / Quelle / Quels / Quelles (ما / أي حسب نوع وعدد الاسم).',
 '[["Comment tu t''appelles ?","اسمك إيه؟"],["Quel âge as-tu ?","عندك كام سنة؟"],["Combien de frères as-tu ?","عندك كام أخ؟"]]'),

(21, '2', 'الأدوات المدغمة وصفات الإشارة (تانية ثانوي)', 'Articles contractés & Démonstratifs',
 'حروف الجر à و de تدغم مع le/les لتصبح: à+le=au، à+les=aux، de+le=du، de+les=des (ولا تدغم مع la و l''). صفات الإشارة: ce للمفرد المذكر المبدوء بساكن، cet للمفرد المذكر المبدوء بمتحرك أو h صامت، cette للمفرد المؤنث، ces للجمع بنوعيه.',
 '[["Je vais au gymnase et à la piscine.","أنا رايح الجيم وحمام السباحة."],["Cet anorak et cette chemise sont jolis.","الجاكيت ده والقميص ده حلوين."],["Ces baskets sont à la mode.","الكوتشي ده موضة."]]'),

(22, '2', 'أدوات التجزئة وظروف الكمية (تانية ثانوي)', 'Les articles partitifs & Quantité',
 'نستخدم du (مذكر)، de la (مؤنث)، de l'' (مبدوء بمتحرك)، des (جمع) قبل الأكل والشرب غير المحدد. وتتحول كلها إلى de / d'' في حالتين: عند النفي، وبعد ظروف الكمية مثل beaucoup de, un peu de, trop de, assez de.',
 '[["Je mange du pain et de la confiture.","باكل عيش ومربى."],["Je ne bois pas de café.","مش بشرب قهوة."],["Il boit beaucoup d''eau.","هو بيشرب مية كتير."]]'),

(23, '2', 'صيغة الأمر المثبت والمنفي (تانية ثانوي)', 'L''impératif',
 'يصاغ الأمر مع الضمائر tu, nous, vous بدون كتابة الضمير، ونحذف حرف s من نهاية أفعال المجموعة الأولى وفعل aller مع الضمير tu (إلا قبل en / y). في الفعل ذي الضميرين: في الإثبات يأتي الضمير بعد الفعل (lève-toi) وفي النفي يعود قبله (ne te lève pas).',
 '[["Tourne à droite et va tout droit.","لف يمين وامشي على طول."],["Lève-toi tôt ! Ne te couche pas tard !","اصحى بدري! متنامش متأخر!"]]'),

(24, '2', 'المقارنة والرد بـ Si (تانية ثانوي)', 'Le comparatif & Oui / Non / Si',
 'المقارنة بالصفة: plus / aussi / moins + صفة + que. بالاسم: plus de / autant de / moins de + اسم + que. بالفعل: فعل + plus / autant / moins + que. للرد بالإثبات على سؤال منفي نستخدم Si (بلى) بدلاً من Oui.',
 '[["La voiture est plus rapide que le vélo.","السيارة أسرع من العجلة."],["Tu ne sors pas ce soir ? — Si, je vais au club.","مش هتخرج الليلة؟ — بلى، رايح النادي."]]'),

(25, '3', 'الماضي المركب بالتفصيل (تالتة ثانوي)', 'Le passé composé',
 'يتكون الماضي المركب من تصريف المساعد (avoir أو être) في المضارع + اسم المفعول (participe passé). يأخذ المساعد être: أفعال الحركة الـ14 ومشتقاتها (aller, venir, arriver, partir, entrer, sortir, monter, descendre, naître, mourir, passer, rester, tomber, retourner) وكل الأفعال ذات الضميرين، مع تبعية اسم المفعول للفاعل في النوع والعدد.',
 '[["Hier, je suis allé(e) à la campagne.","أمس رحت الريف."],["Elles se sont levées tôt.","هم صحيوا بدري (بتبعية es)."],["Nous avons gagné le match.","احنا كسبنا الماتش."]]'),

(26, '3', 'أفعال الرياضة: faire vs jouer (تالتة ثانوي)', 'Faire de vs Jouer à / de',
 'فعل faire يأخذ أدوات التجزئة (du, de la, de l'', des) مع جميع الرياضات والأنشطة (وتتحول إلى de/d'' عند النفي). فعل jouer يأخذ حروف الجر المدغمة (au, à la, à l'', aux) مع الرياضات التي فيها كرة أو ألعاب ذهنية (ولا تتأثر بالنفي)، ويأخذ (du, de la, de l'', des) مع الآلات الموسيقية.',
 '[["Je fais du vélo et de la natation.","بمارس ركوب العجل والسباحة."],["Je ne fais pas de boxe.","مش بمارس ملاكمة."],["Il joue au football et du piano.","بيلعب كرة قدم وبيعزف بيانو."]]');

-- 4) Official Book Glossaire Vocabulary (Sec 1, Sec 2, Sec 3) via TEMP table
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.f.','une activité','نشاط' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une activité'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un adolescent','مراهق' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un adolescent'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','v.','adorer','يعشق' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('adorer'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.f.','une adresse','عنوان' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une adresse'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un âge','عمر / سن' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un âge'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un anniversaire','عيد ميلاد' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un anniversaire'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un après-midi','بعد الظهر' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un après-midi'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un arbre','شجرة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un arbre'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un art plastique','رسم / تربية فنية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un art plastique'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.f.','une bande dessinée (BD)','قصة مصورة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une bande dessinée (BD)'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un basket','كرة السلة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un basket'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','adj.','bavard','رغاي / ثرثار' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('bavard'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un billet','تذكرة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un billet'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','adj.','blond','أشقر' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('blond'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un bracelet brésilien','حظاظة / إسورة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un bracelet brésilien'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un bureau','مكتب' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un bureau'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un cadeau','هدية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un cadeau'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un caractère','شخصية / طبع' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un caractère'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un cartable','حقيبة مدرسية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un cartable'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un casque','خوذة / سماعة رأس' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un casque'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.f.','une chambre','غرفة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une chambre'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un chat','قط' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un chat'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un chiffre','رقم' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un chiffre'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un cinéma','سينما' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un cinéma'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un ciseau / des ciseaux','مقص' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un ciseau / des ciseaux'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un club','نادي' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un club'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un collège','مدرسة إعدادية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un collège'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.f.','une couleur','لون' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une couleur'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un crayon de couleur','قلم ألوان' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un crayon de couleur'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un cybercopain','صديق على الإنترنت' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un cybercopain'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.f.','une date','تاريخ' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une date'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','v.','détester','يكره' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('détester'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un drapeau','علم الدولة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un drapeau'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.f.','une école','مدرسة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une école'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','v.','écouter','يسمع' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('écouter'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un emploi du temps','جدول مواعيد' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un emploi du temps'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.f.','une fête','حفلة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une fête'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un feutre','قلم فلوماستر' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un feutre'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.f.','une fourniture scolaire','أدوات مدرسية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une fourniture scolaire'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','adj.','génial','عبقري / رائع' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('génial'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un goût','ميل / ذوق' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un goût'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.f.','une guitare','جيتار' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une guitare'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','v.','habiter','يسكن' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('habiter'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un hobby','هواية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un hobby'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.f.','une identité','هوية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une identité'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','adj.','impatient','غير صبور' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('impatient'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un judo','جودو' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un judo'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.f.','une journée','يوم / نهار' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une journée'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un kit','عدة / طقم أدوات' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un kit'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.f.','une maquette','نموذج مصغر (ماكيت)' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une maquette'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un mois','شهر' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un mois'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un nombre','عدد' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un nombre'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un objet','شيء / غرض' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un objet'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un ordinateur','كمبيوتر' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un ordinateur'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.f.','une passion','شغف / هواية مفضلة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une passion'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un pays','بلد' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un pays'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un pinceau','فرشاة رسم' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un pinceau'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un portable','موبايل' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un portable'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','v.','présenter','يقدم' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('présenter'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un prénom','الاسم الأول' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un prénom'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un quartier','حي سكني' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un quartier'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.f.','une raquette','مضرب' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une raquette'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un roman','رواية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un roman'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','adj.','romantique','رومانسي' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('romantique'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un skate','لوح تزلج' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un skate'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un sport','رياضة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un sport'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un surligneur','قلم تحديد' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un surligneur'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un taille-crayon','براية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un taille-crayon'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un théâtre','مسرح' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un théâtre'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un tube de colle','أنبوبة صمغ' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un tube de colle'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 1 ثانوي: المنهج الرسمي','1','n.m.','un voisin','جار' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un voisin'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un acier','صلب / فولاذ' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un acier'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un anorak','جاكيت شتوي بغطاء رأس' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un anorak'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un appareil photo','كاميرا تصوير' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un appareil photo'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un argent','فضة / نقود' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un argent'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une autoroute','طريق سريع' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une autoroute'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un ballon','كرة كبيرة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un ballon'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une banque','بنك' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une banque'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une boucle d''oreille','حلق (قرط)' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une boucle d''oreille'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un blouson','جاكيت قصير' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un blouson'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une boîte de nuit','نادي ليلي' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une boîte de nuit'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une botte','حذاء برقبة (بوت)' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une botte'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une boucherie','محل جزارة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une boucherie'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une bougie','شمعة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une bougie'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une boutique','بوتيك / محل ملابس' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une boutique'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un bracelet','إسورة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un bracelet'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une brume','ضباب خفيف' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une brume'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un cache-nez','كوفية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un cache-nez'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une casquette','كاب' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une casquette'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une ceinture','حزام' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une ceinture'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un centre commercial','مركز تجاري (مول)' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un centre commercial'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une chaîne','سلسلة / قناة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une chaîne'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une chaussette','شراب (جورب)' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une chaussette'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un chapeau','قبعة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un chapeau'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un chemin','طريق / ممر' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un chemin'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un cirque','سيرك' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un cirque'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une circulation','المرور' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une circulation'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un climat','مناخ' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un climat'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un coiffeur','كوافير / حلاق' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un coiffeur'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un collier','عقد (قلادة)' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un collier'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un continent','قارة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un continent'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un costume','بدلة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un costume'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un coton','قطن' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un coton'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un cuir','جلد طبيعي' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un cuir'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un défilé de mode','عرض أزياء' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un défilé de mode'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un déguisement','زي تنكري' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un déguisement'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un dentiste','طبيب أسنان' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un dentiste'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un dessinateur','رسام' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un dessinateur'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une écharpe','شال / إيشارب' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une écharpe'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une église','كنيسة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une église'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un embouteillage','زحمة مرور' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un embouteillage'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une entrée','مدخل / صالة دخول' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une entrée'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un escalier','سلم' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un escalier'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une étagère','رف' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une étagère'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une étoile','نجمة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une étoile'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un fauteuil','كرسي بذراعين (فوتيه)' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un fauteuil'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un feu d''artifice','ألعاب نارية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un feu d''artifice'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une fleur','زهرة / وردة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une fleur'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une forêt','غابة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une forêt'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un gant','جوانتي (قفاز)' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un gant'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un gâteau','جاتوه / تورتة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un gâteau'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un gilet','فيست / صديري' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un gilet'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un habitant','ساكن / مواطن' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un habitant'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un imperméable','معطف مطر' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un imperméable'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un infirmier','ممرض' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un infirmier'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un jardin','حديقة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un jardin'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un jean','بنطلون جينز' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un jean'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une laine','صوف' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une laine'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une lampe','أباجورة / لمبة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une lampe'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une lune','قمر' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une lune'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une lunette de soleil','نظارة شمس' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une lunette de soleil'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un maillot de bain','مايوه سباحة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un maillot de bain'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un manteau','بالطو' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un manteau'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une mer','بحر' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une mer'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un meuble','أثاث' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un meuble'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une montagne','جبل' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une montagne'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une moto','موتوسيكل' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une moto'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une neige','ثلج' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une neige'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un nuage','سحاب' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un nuage'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un or','ذهب' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un or'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un orage','عاصفة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un orage'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un ordinateur portable','لابتوب' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un ordinateur portable'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un parapluie','شمسية مطر' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un parapluie'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un passage piéton','ممر مشاة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un passage piéton'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une patinoire','ساحة تزلج على الجليد' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une patinoire'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un paysage','منظر طبيعي' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un paysage'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un peintre','رسام' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un peintre'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une piste cyclable','ممر للدراجات' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une piste cyclable'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une plage','شاطئ' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une plage'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un placard','دولاب حائط' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un placard'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un poissonnier','بائع سمك' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un poissonnier'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un pompier','رجل إطفاء' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un pompier'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un pont','كوبري / جسر' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un pont'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un poster','بوستر / ملصق' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un poster'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un pyjama','بيجامة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un pyjama'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un réveil','منبه' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un réveil'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un rideau','ستارة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un rideau'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un rond-point','دوران / ميدان' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un rond-point'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un sac à main','شنطة يد' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un sac à main'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une saison','فصل من فصول السنة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une saison'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une salle à manger','غرفة السفرة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une salle à manger'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une sandale','صندل' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une sandale'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un scooter','سكوتر' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un scooter'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une soirée','سهرة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une soirée'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un short','شورت' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un short'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une soie','حرير' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une soie'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un survêtement','تريننج رياضي' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un survêtement'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une table de chevet','كومودينو' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une table de chevet'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un tapis','سجادة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un tapis'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un tee-shirt','تيشيرت' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un tee-shirt'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un velours','قطيفة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un velours'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.f.','une veste','جاكيت بدلة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une veste'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un vétérinaire','طبيب بيطري' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un vétérinaire'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 2 ثانوي: المنهج الرسمي','2','n.m.','un volcan','بركان' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un volcan'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un abricot','مشمش' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un abricot'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un accueil','استقبال' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un accueil'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une alimentation','تغذية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une alimentation'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un aliment','مادة غذائية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un aliment'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un ananas','أناناس' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un ananas'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un âne','حمار' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un âne'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un animal','حيوان' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un animal'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un arbitre','حكم المباراة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un arbitre'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un arrêt de bus','محطة أتوبيس' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un arrêt de bus'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un avion','طائرة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un avion'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un badminton','تنس الريشة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un badminton'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une baguette','عيش فينو فرنسي' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une baguette'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une balade','نزهة / تمشية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une balade'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une balle','كرة صغيرة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une balle'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une banane','موزة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une banane'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une barque','قارب صغير' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une barque'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une bergerie','حظيرة أغنام' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une bergerie'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un beurre','زبدة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un beurre'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une boisson','مشروب' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une boisson'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un bonbon','بونبوني' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un bonbon'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une bouteille','زجاجة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une bouteille'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un boulevard','شارع واسع' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un boulevard'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un but','هدف (جول)' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un but'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une cacahuète','فول سوداني' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une cacahuète'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un canard','بطة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un canard'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un canyoning','رياضة النزول في الشلالات' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un canyoning'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une carotte','جزرة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une carotte'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une cerise','كريز' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une cerise'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un champignon','مشروم (عيش الغراب)' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un champignon'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un chocolat','شوكولاتة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un chocolat'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un citron','ليمون' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un citron'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un cochon','خنزير' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un cochon'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un concombre','خيار' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un concombre'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une confiture','مربى' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une confiture'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un coq','ديك' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un coq'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une courgette','كوسة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une courgette'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une course à pied','سباق الجري' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une course à pied'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un croissant','كرواسون' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un croissant'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une danse','الرقص' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une danse'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un deltaplane','الطيران الشراعي' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un deltaplane'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un dessert','التحلية (حلو بعد الأكل)' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un dessert'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une eau gazeuse','مياه غازية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une eau gazeuse'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une écurie','إسطبل خيول' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une écurie'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une épicerie','محل بقالة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une épicerie'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un équipement','معدات / أدوات رياضية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un équipement'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une équipe','فريق' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une équipe'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une équitation','الفروسية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une équitation'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une escalade','تسلق الجبال' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une escalade'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une escrime','المبارزة بالسيف' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une escrime'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une étable','حظيرة أبقار' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une étable'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une farine','دقيق' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une farine'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une fraise','فراولة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une fraise'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une framboise','توت أحمر' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une framboise'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une frite','بطاطس مقلية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une frite'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un fromage','جبنة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un fromage'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un gardien de but','حارس مرمى' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un gardien de but'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un goûter','تصبيرة العصر' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un goûter'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un handball','كرة اليد' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un handball'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un haricot vert','فاصوليا خضراء' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un haricot vert'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une huile','زيت' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une huile'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un yaourt','زبادي' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un yaourt'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un insecte','حشرة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un insecte'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un joueur','لاعب' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un joueur'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un karaté','كاراتيه' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un karaté'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un kimono','بدلة الكاراتيه والجودو' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un kimono'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un kiwi','كيوي' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un kiwi'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un lapin','أرنب' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un lapin'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une laitue','خس' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une laitue'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un légume','خضار' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un légume'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une lentille','عدس' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une lentille'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une limonade','ليمونادة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une limonade'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une lutte','المصارعة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une lutte'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un match','مباراة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un match'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un miel','عسل' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un miel'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un mouton','خروف' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un mouton'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une natation','السباحة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une natation'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une noisette','بندق' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une noisette'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un œuf','بيضة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un œuf'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un oignon','بصل' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un oignon'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une olive','زيتونة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une olive'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une orange','برتقالة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une orange'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un pamplemousse','جريب فروت' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un pamplemousse'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un panier','سلة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un panier'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un parapente','طيران شراعي بمظلة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un parapente'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une pastèque','بطيخة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une pastèque'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une pêche','خوخة / صيد' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une pêche'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une pétanque','لعبة الكرة الحديدية' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une pétanque'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une planche à voile','ركوب الأمواج' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une planche à voile'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une plongée','الغوص' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une plongée'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une poire','كمثرى' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une poire'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un poivron','فلفل رومي' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un poivron'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une pomme de terre','بطاطس' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une pomme de terre'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un potager','بستان خضار' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un potager'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un poulailler','عشة فراخ' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un poulailler'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un poussin','كتكوت' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un poussin'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un produit laitier','منتجات ألبان' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un produit laitier'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un rafting','التجديف في النهر' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un rafting'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un raisin','عنب' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un raisin'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un repas','وجبة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un repas'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un rugby','رجبي' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un rugby'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un saucisson','سجق' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un saucisson'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un saut à l''élastique','القفز بالحبل المطاطي' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un saut à l''élastique'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un sel','ملح' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un sel'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un sirop','شراب مركز' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un sirop'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un ski','تزلج على الجليد' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un ski'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un sport extrême','رياضة خطيرة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un sport extrême'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un stade','استاد / ملعب' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un stade'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un sucre','سكر' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un sucre'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un surf','ركوب الأمواج' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un surf'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une tartine','شريحة خبز بالزبدة والمربى' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une tartine'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un taureau','ثور' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un taureau'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un terrain','ملعب' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un terrain'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une tomate','طماطم' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une tomate'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un tournoi','بطولة / دوري' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un tournoi'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un tracteur','جرار زراعي' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un tracteur'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un tramway','ترام' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un tramway'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un vélo tout-terrain (VTT)','دراجة سباق الجبال' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un vélo tout-terrain (VTT)'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un vestiaire','غرفة تغيير الملابس' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un vestiaire'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une viande','لحمة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une viande'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.f.','une vigne','كرمة عنب' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('une vigne'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un volley-ball','كرة الطائرة' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un volley-ball'));
INSERT INTO vocab (theme, grade, pos, fr, ar) SELECT 'كتاب 3 ثانوي: المنهج الرسمي','3','n.m.','un voyagiste','منظم رحلات' WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE LOWER(fr)=LOWER('un voyagiste'));
