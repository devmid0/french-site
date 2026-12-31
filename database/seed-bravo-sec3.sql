-- Bravo! 3e année secondaire — Comprehensive Vocabulary, Verbs, Grammar, Quizzes & Book Entry (Grade 3 ONLY)
-- Safe idempotent inserts (no duplicates on re-run)

-- ============================================================================
-- 1. BOOK ENTRY (external Google Drive link because file is 52.4 MB)
-- ============================================================================
INSERT INTO pdfs (title, unit, grade, kind, external_url, r2_key, size, chunks)
SELECT 'كتاب برافو (BRAVO!) — تالتة ثانوي الشرح والتدريبات', 'المنهج كامل (4 وحدات)', '3', 'book',
       'https://drive.google.com/file/d/1W-0M1hsl53g97-HhyYvh6_kW6nphLiqR/view', 'ext', 52398927, 0
WHERE NOT EXISTS (SELECT 1 FROM pdfs WHERE grade = '3' AND title LIKE '%برافو%');

-- ============================================================================
-- 2. VOCABULARY (Grade 3 — Organized by Bravo Themes)
-- ============================================================================

-- Theme: برافو: الرياضة وأماكنها ومعداتها (U1)
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.m', 'un entraîneur', 'مدرب', 'L''entraîneur dirige le match.', 'المدرب يدير المباراة.'
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un entraîneur'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.m', 'un arbitre', 'حكم المباراة', 'L''arbitre siffle la fin du match.', 'الحكم يطلق صافرة نهاية المباراة.'
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un arbitre'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.m', 'un gardien de but', 'حارس مرمى', 'Le gardien de but arrête le ballon.', 'حارس المرمى يصد الكرة.'
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un gardien de but'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.m', 'un équipement', 'أداة / معدة رياضية', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un équipement'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.m', 'un résultat', 'نتيجة', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un résultat'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.m', 'un athlète', 'لاعب رياضي (ألعاب قوى)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un athlète'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.m', 'un vestiaire', 'غرفة تغيير الملابس', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un vestiaire'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.m.pl', 'les gradins', 'المدرجات', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('les gradins'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.f', 'une équipe', 'فريق', 'Notre équipe gagne le tournoi.', 'فريقنا يفوز بالبطولة.'
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('une équipe'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.f', 'une stratégie', 'خطة لعب', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('une stratégie'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.f', 'une compétition', 'منافسة / مسابقة', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('une compétition'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.f', 'une serviette', 'منشفة / فوطة', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('une serviette'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'v', 'encourager', 'يشجع', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('encourager'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'v', 'marquer un but', 'يسجل هدفاً', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('marquer un but'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'v', 'siffler', 'يطلق الصافرة', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('siffler'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'v', 's''entraîner', 'يتدرب', 'Je m''entraîne trois fois par semaine.', 'أتدرب ثلاث مرات أسبوعياً.'
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('s''entraîner'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'exp', 'être en forme', 'يكون في كامل لياقته', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('être en forme'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.m', 'un gymnase', 'صالة الألعاب الرياضية (الجيمانزيوم)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un gymnase'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.m', 'un court de tennis', 'ملعب التنس', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un court de tennis'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.m', 'un hippodrome', 'مضمار سباق الخيل', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un hippodrome'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.f', 'une patinoire', 'ساحة تزلج على الجليد', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('une patinoire'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.f', 'une piste', 'مضمار / تراك الجري والسباق', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('une piste'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.f', 'une balle', 'كرة صغيرة (تنس/بينج)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('une balle'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.m', 'un volant', 'كرة تنس الريشة', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un volant'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.m', 'un kimono', 'بدلة الكاراتيه أو الجودو', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un kimono'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.m', 'un filet', 'شبكة (تنس / كرة طائرة)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un filet'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.m', 'un maillot de bain', 'مايوه سباحة', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un maillot de bain'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.f', 'une corde', 'حبل (تسلق الجبال)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('une corde'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.f', 'une raquette', 'مضرب (تنس / ريشة)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('une raquette'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.f.pl', 'des baskets', 'حذاء رياضي', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('des baskets'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الرياضة وأماكنها', '3', 'n.m.pl', 'des patins à glace', 'حذاء التزلج على الجليد', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('des patins à glace'));

-- Theme: برافو: الألعاب الرياضية (U1)
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الألعاب الرياضية', '3', 'n.m', 'le cyclisme', 'ركوب الدراجات', 'Il fait du cyclisme le matin.', 'يمارس ركوب الدراجات صباحاً.'
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le cyclisme'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الألعاب الرياضية', '3', 'n.m', 'le VTT', 'ركوب الدراجات في الطرق الوعرة', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le VTT'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الألعاب الرياضية', '3', 'n.m', 'le tir à l''arc', 'الرماية بالقوس والسهم', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le tir à l''arc'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الألعاب الرياضية', '3', 'n.f', 'la pétanque', 'لعبة الكرات الحديدية', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('la pétanque'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الألعاب الرياضية', '3', 'n.f', 'la randonnée', 'رياضة المشي والتنزه لمسافات طويلة', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('la randonnée'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الألعاب الرياضية', '3', 'n.f', 'la voile', 'المراكب الشراعية', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('la voile'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الألعاب الرياضية', '3', 'n.f', 'la planche à voile', 'التزلج على الأمواج بلوح شراعي', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('la planche à voile'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الألعاب الرياضية', '3', 'n.f', 'la plongée', 'الغوص / الغطس', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('la plongée'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الألعاب الرياضية', '3', 'n.f', 'la lutte', 'المصارعة', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('la lutte'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الألعاب الرياضية', '3', 'n.f', 'la boxe', 'الملاكمة', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('la boxe'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الألعاب الرياضية', '3', 'n.f', 'l''escrime', 'المبارزة بالسلاح (الشيش)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('l''escrime'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الألعاب الرياضية', '3', 'n.m', 'le deltaplane', 'ركوب الطائرات الشراعية', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le deltaplane'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الألعاب الرياضية', '3', 'n.m', 'le canyoning', 'عبور الوديان', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le canyoning'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الألعاب الرياضية', '3', 'n.m', 'le kitesurf', 'التزلج على الماء بطائرة ورقية', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le kitesurf'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الألعاب الرياضية', '3', 'n.m', 'le parachutisme', 'القفز بالمظلات', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le parachutisme'));

-- Theme: برافو: المأكولات والسوبرماركت (U2)
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'n.m', 'un rayon', 'قسم في السوبرماركت', 'Ce rayon vend des produits laitiers.', 'هذا القسم يبيع منتجات الألبان.'
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un rayon'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'n.m.pl', 'les ingrédients', 'المكونات / المقادير', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('les ingrédients'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'n.f', 'une liste des courses', 'قائمة المشتروات', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('une liste des courses'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'n.f', 'la farine', 'الدقيق', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('la farine'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'n.f', 'une spécialité', 'طبق تشتهر به منطقة معينة', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('une spécialité'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'adj', 'surgelé(e)', 'مجمد', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('surgelé(e)'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'adj', 'frais (fraîche)', 'طازج', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('frais (fraîche)'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'adj', 'bon marché', 'رخيص الثمن', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('bon marché'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'n.m', 'un demi-kilo', 'نصف كيلو', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un demi-kilo'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'n.f', 'une livre', 'نصف كيلو (وحدة وزن) / جنيه', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('une livre'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'n.m', 'un morceau', 'قطعة', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un morceau'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'v', 'mélanger', 'يخلط', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('mélanger'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'v', 'ajouter', 'يضيف', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('ajouter'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'v', 'cuisiner', 'يطبخ / يطهو', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('cuisiner'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'v', 'coûter', 'يتكلف', 'Combien coûte ce gâteau ?', 'كم يتكلف هذا الجاتوه؟'
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('coûter'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'v', 'contenir', 'يحتوي على', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('contenir'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'n.m.pl', 'les produits laitiers', 'منتجات الألبان', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('les produits laitiers'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'n.m.pl', 'les produits de la mer', 'منتجات بحرية (أسماك وجمبري)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('les produits de la mer'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'n.f.pl', 'des crevettes', 'جمبري', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('des crevettes'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المأكولات والسوبرماركت', '3', 'n.m', 'le saucisson', 'السجق', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le saucisson'));

-- Theme: برافو: الريف والحيوانات (U3)
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.m', 'un fermier', 'مزارع / فلاح', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un fermier'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.m', 'un champ', 'حقل', 'Il travaille dans le champ.', 'يعمل في الحقل.'
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un champ'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.m', 'un pré', 'مرعى', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un pré'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.m', 'un potager', 'بستان خضروات وفواكه', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un potager'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.f', 'une vigne', 'كرمة (حقل عنب)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('une vigne'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.m', 'le taureau', 'الثور', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le taureau'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.f', 'la jument', 'الفرس (أنثى الحصان)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('la jument'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.m', 'le poulain', 'المهر (صغير الحصان)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le poulain'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.f', 'l''écurie', 'الإسطبل (مكان الحصان)', 'Le cheval vit dans l''écurie.', 'يعيش الحصان في الإسطبل.'
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('l''écurie'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.f', 'l''étable', 'الحظيرة / الزريبة (مكان البقرة)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('l''étable'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.m', 'le clapier', 'جحر الأرانب', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le clapier'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.m', 'le poulailler', 'عشة الدواجن', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le poulailler'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.f', 'la bergerie', 'حظيرة الأغنام', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('la bergerie'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.m', 'un poussin', 'كتكوت', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un poussin'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.f', 'la brebis', 'النعجة (أنثى الخروف)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('la brebis'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.m', 'l''agneau', 'الحمل (صغير الخروف)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('l''agneau'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.f', 'la chèvre', 'المعزة', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('la chèvre'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.m', 'un moustique', 'بعوضة / ناموسة', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un moustique'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.m', 'le bruit', 'الضوضاء', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le bruit'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.m', 'le calme', 'الهدوء', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le calme'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'n.m', 'l''air pur', 'الهواء النقي', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('l''air pur'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'v', 'élever', 'يربي (الحيوانات)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('élever'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'v', 'nourrir', 'يطعم / يغذي', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('nourrir'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'v', 'se baigner', 'يستحم / يسبح', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('se baigner'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الريف والحيوانات', '3', 'v', 'déguster', 'يتذوق', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('déguster'));

-- Theme: برافو: وسائل المواصلات (U4 L1)
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: وسائل المواصلات', '3', 'n.m', 'un passager', 'راكب / مسافر', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un passager'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: وسائل المواصلات', '3', 'n.m', 'un trajet', 'مسار الرحلة / خط السير', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un trajet'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: وسائل المواصلات', '3', 'n.m', 'un arrêt', 'محطة توقف (أوتوبيس)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un arrêt'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: وسائل المواصلات', '3', 'n.f', 'une ceinture de sécurité', 'حزام الأمان', 'Attachez la ceinture de sécurité.', 'اربطوا حزام الأمان.'
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('une ceinture de sécurité'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: وسائل المواصلات', '3', 'n.m', 'un casque', 'خوذة أمان', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un casque'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: وسائل المواصلات', '3', 'n.m', 'un port', 'ميناء', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un port'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: وسائل المواصلات', '3', 'n.f.pl', 'des horaires', 'مواعيد', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('des horaires'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: وسائل المواصلات', '3', 'v', 'se déplacer', 'يتنقل', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('se déplacer'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: وسائل المواصلات', '3', 'v', 'naviguer', 'يبحر', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('naviguer'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: وسائل المواصلات', '3', 'adj', 'bondé(e)', 'مزدحم جداً', 'Le métro est bondé le matin.', 'المترو مزدحم صباحاً.'
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('bondé(e)'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: وسائل المواصلات', '3', 'adj', 'aérien(ne)', 'جوي (نقل جوي)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('aérien(ne)'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: وسائل المواصلات', '3', 'adj', 'maritime', 'بحري', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('maritime'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: وسائل المواصلات', '3', 'adj', 'ferroviaire', 'خاص بالسكك الحديدية', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('ferroviaire'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: وسائل المواصلات', '3', 'exp', 'à l''heure', 'في الميعاد المحدد', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('à l''heure'));

-- Theme: برافو: المهن والمحلات (U4 L2)
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المهن والمحلات', '3', 'n.m', 'un boulanger', 'خبّاز', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un boulanger'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المهن والمحلات', '3', 'n.f', 'une boulangerie', 'مخبز', 'On achète la baguette à la boulangerie.', 'نشتري الخبز من المخبز.'
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('une boulangerie'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المهن والمحلات', '3', 'n.m', 'un boucher', 'جزار', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un boucher'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المهن والمحلات', '3', 'n.f', 'une boucherie', 'محل جزارة', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('une boucherie'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المهن والمحلات', '3', 'n.m', 'un épicier', 'بقال', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un épicier'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المهن والمحلات', '3', 'n.m', 'un poissonnier', 'بائع السمك', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un poissonnier'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المهن والمحلات', '3', 'n.f', 'une poissonnerie', 'محل أسماك', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('une poissonnerie'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المهن والمحلات', '3', 'n.m', 'un pâtissier', 'حلواني', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un pâtissier'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المهن والمحلات', '3', 'n.m', 'un libraire', 'بائع الكتب', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un libraire'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المهن والمحلات', '3', 'n.f', 'une librairie', 'مكتبة لبيع الكتب والأدوات', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('une librairie'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المهن والمحلات', '3', 'n.m', 'un pharmacien', 'صيدلي', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un pharmacien'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المهن والمحلات', '3', 'n.m', 'un fruitier', 'فاكهاني', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un fruitier'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المهن والمحلات', '3', 'n.m', 'un client', 'زبون / عميل', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un client'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: المهن والمحلات', '3', 'n.m.pl', 'des achats', 'مشتريات', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('des achats'));

-- Theme: برافو: الجسم والصحة والأحاسيس (U4 L3)
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.m', 'le ventre', 'البطن', 'J''ai mal au ventre.', 'بطني يؤلمني.'
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le ventre'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.m', 'le dos', 'الظهر', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le dos'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.m', 'le bras', 'الذراع', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le bras'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.m', 'le pied', 'القدم', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le pied'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.m', 'le genou', 'الركبة', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le genou'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.m', 'le coude', 'الكوع', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('le coude'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.m', 'l''estomac', 'المعدة', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('l''estomac'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.f', 'la tête', 'الرأس', 'Elle a mal à la tête.', 'رأسها يؤلمها.'
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('la tête'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.f', 'la gorge', 'الحلق / الحنجرة', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('la gorge'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.f', 'la jambe', 'الساق', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('la jambe'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.f', 'la main', 'اليد', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('la main'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.f', 'l''épaule', 'الكتف', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('l''épaule'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.m.pl', 'les yeux', 'العيون (المفرد l''œil)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('les yeux'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.f.pl', 'les dents', 'الأسنان', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('les dents'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.f.pl', 'les oreilles', 'الأذنان', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('les oreilles'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.m', 'un médicament', 'دواء', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un médicament'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.f', 'la fièvre', 'الحمّى / السخونية', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('la fièvre'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.f', 'la grippe', 'الإنفلونزا', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('la grippe'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'n.m', 'un dentiste', 'طبيب أسنان', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('un dentiste'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'v', 'consulter', 'يستشير (الطبيب)', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('consulter'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'v', 'examiner', 'يكشف على / يفحص', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('examiner'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'v', 'prescrire', 'يكتب روشتة / يصف علاجاً', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('prescrire'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'v', 'soigner', 'يعالج', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('soigner'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'exp', 'avoir froid', 'يشعر بالبرد', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('avoir froid'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'exp', 'avoir chaud', 'يشعر بالحر', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('avoir chaud'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'exp', 'avoir faim', 'يشعر بالجوع', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('avoir faim'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'exp', 'avoir soif', 'يشعر بالعطش', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('avoir soif'));
INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar)
SELECT 'برافو: الجسم والصحة والأحاسيس', '3', 'exp', 'avoir peur', 'يشعر بالخوف', '', ''
WHERE NOT EXISTS (SELECT 1 FROM vocab WHERE grade='3' AND LOWER(fr)=LOWER('avoir peur'));

-- ============================================================================
-- 3. VERBS (Grade 3 Bravo!)
-- ============================================================================
INSERT OR IGNORE INTO verbs (infinitive, ar, grp, grade, data) VALUES
('vivre', 'يعيش', '3e (irreg)', '3', '{"present":{"je":"vis","tu":"vis","il/elle":"vit","nous":"vivons","vous":"vivez","ils/elles":"vivent"},"passe_compose":{"je":"ai vécu","tu":"as vécu","il/elle":"a vécu","nous":"avons vécu","vous":"avez vécu","ils/elles":"ont vécu"},"futur":{"je":"vivrai","tu":"vivras","il/elle":"vivra","nous":"vivrons","vous":"vivrez","ils/elles":"vivreront"}}'),
('vouloir', 'يريد', '3e (irreg)', '3', '{"present":{"je":"veux","tu":"veux","il/elle":"veut","nous":"voulons","vous":"voulez","ils/elles":"veulent"},"passe_compose":{"je":"ai voulu","tu":"as voulu","il/elle":"a voulu","nous":"avons voulu","vous":"avez voulu","ils/elles":"ont voulu"},"futur":{"je":"voudrai","tu":"voudras","il/elle":"voudra","nous":"voudrons","vous":"voudrez","ils/elles":"voudront"}}'),
('devoir', 'يجب أن', '3e (irreg)', '3', '{"present":{"je":"dois","tu":"dois","il/elle":"doit","nous":"devons","vous":"devez","ils/elles":"doivent"},"passe_compose":{"je":"ai dû","tu":"as dû","il/elle":"a dû","nous":"avons dû","vous":"avez dû","ils/elles":"ont dû"},"futur":{"je":"devrai","tu":"devras","il/elle":"devra","nous":"devrons","vous":"devrez","ils/elles":"devront"}}'),
('ouvrir', 'يفتح', '3e (-ir)', '3', '{"present":{"je":"ouvre","tu":"ouvres","il/elle":"ouvre","nous":"ouvrons","vous":"ouvrez","ils/elles":"ouvrent"},"passe_compose":{"je":"ai ouvert","tu":"as ouvert","il/elle":"a ouvert","nous":"avons ouvert","vous":"avez ouvert","ils/elles":"ont ouvert"},"futur":{"je":"ouvrirai","tu":"ouvriras","il/elle":"ouvrira","nous":"ouvrirons","vous":"ouvrirez","ils/elles":"ouvriront"}}'),
('conduire', 'يقود سيارة', '3e (irreg)', '3', '{"present":{"je":"conduis","tu":"conduis","il/elle":"conduit","nous":"conduisons","vous":"conduisez","ils/elles":"conduisent"},"passe_compose":{"je":"ai conduit","tu":"as conduit","il/elle":"a conduit","nous":"avons conduit","vous":"avez conduit","ils/elles":"ont conduit"},"futur":{"je":"conduirai","tu":"conduiras","il/elle":"conduira","nous":"conduirons","vous":"conduirez","ils/elles":"conduiront"}}'),
('dormir', 'ينام', '3e (-ir)', '3', '{"present":{"je":"dors","tu":"dors","il/elle":"dort","nous":"dormons","vous":"dormez","ils/elles":"dorment"},"passe_compose":{"je":"ai dormi","tu":"as dormi","il/elle":"a dormi","nous":"avons dormi","vous":"avez dormi","ils/elles":"ont dormi"},"futur":{"je":"dormirai","tu":"dormiras","il/elle":"dormira","nous":"dormirons","vous":"dormirez","ils/elles":"dormiront"}}'),
('acheter', 'يشتري', '1er (-er)', '3', '{"present":{"je":"achète","tu":"achètes","il/elle":"achète","nous":"achetons","vous":"achetez","ils/elles":"achètent"},"passe_compose":{"je":"ai acheté","tu":"as acheté","il/elle":"a acheté","nous":"avons acheté","vous":"avez acheté","ils/elles":"ont acheté"},"futur":{"je":"achèterai","tu":"achèteras","il/elle":"achètera","nous":"achèterons","vous":"achèterez","ils/elles":"achèteront"}}'),
('vendre', 'يبيع', '3e (-re)', '3', '{"present":{"je":"vends","tu":"vends","il/elle":"vend","nous":"vendons","vous":"vendez","ils/elles":"vendent"},"passe_compose":{"je":"ai vendu","tu":"as vendu","il/elle":"a vendu","nous":"avons vendu","vous":"avez vendu","ils/elles":"ont vendu"},"futur":{"je":"vendrai","tu":"vendras","il/elle":"vendra","nous":"vendrons","vous":"vendrez","ils/elles":"vendront"}}'),
('connaître', 'يعرف', '3e (irreg)', '3', '{"present":{"je":"connais","tu":"connais","il/elle":"connaît","nous":"connaissons","vous":"connaissez","ils/elles":"connaissent"},"passe_compose":{"je":"ai connu","tu":"as connu","il/elle":"a connu","nous":"avons connu","vous":"avez connu","ils/elles":"ont connu"},"futur":{"je":"connaîtrai","tu":"connaîtras","il/elle":"connaîtra","nous":"connaîtrons","vous":"connaîtrez","ils/elles":"connaîtront"}}');

UPDATE verbs SET data = '{"present":{"je":"vis","tu":"vis","il/elle":"vit","nous":"vivons","vous":"vivez","ils/elles":"vivent"},"passe_compose":{"je":"ai vécu","tu":"as vécu","il/elle":"a vécu","nous":"avons vécu","vous":"avez vécu","ils/elles":"ont vécu"},"futur":{"je":"vivrai","tu":"vivras","il/elle":"vivra","nous":"vivrons","vous":"vivrez","ils/elles":"vivront"}}' WHERE infinitive='vivre' AND grade='3';

-- ============================================================================
-- 4. GRAMMAR RULES (Grade 3 Bravo! Complete Units 1-4)
-- ============================================================================
INSERT INTO grammar (ord, grade, title_ar, title_fr, body_ar, examples)
SELECT 10, '3', 'برافو (و1): صيغة الأمر والاستخدامات (L''impératif)', 'L''impératif',
'نصرّف الفعل في المضارع مع (tu / nous / vous) ونحذف الضمائر، ونحذف حرف (s) مع الضمير tu في أفعال المجموعة الأولى (-er) وفعل aller وأفعال مثل ouvrir/offrir/couvrir. في الأمر المثبت للفعل ذو الضميرين يتحول te إلى toi بعد الفعل، وفي النفي يعود قبل الفعل. لاحظ الشواذ: être (sois, soyons, soyez) و avoir (aie, ayons, ayez) و savoir (sache, sachons, sachez).',
'[["Passe le ballon au gardien !","مرر الكرة للحارس!"],["Prépare-toi bien !","استعد جيداً!"],["Ne vous couchez pas tard !","لا تناموا متأخراً!"],["Monsieur, ouvrez votre sac, s''il vous plaît.","يا سيدي، افتح حقيبتك من فضلك."]]'
WHERE NOT EXISTS (SELECT 1 FROM grammar WHERE grade='3' AND title_ar LIKE '%صيغة الأمر%');

INSERT INTO grammar (ord, grade, title_ar, title_fr, body_ar, examples)
SELECT 11, '3', 'برافو (و1): الرد على السؤال المنفي (Oui / Non / Si)', 'Oui, Non, Si',
'لما يكون السؤال مثبت: نستخدم Oui للإثبات و Non للرفض. أما لما يكون السؤال منفي (يحتوي على ne ... pas): نستخدم Si (بلى) لو بنثبت الكلام، و Non لو بنرفض الكلام.',
'[["Tu vas au club ? - Oui, j''y vais.","هل تذهب للنادي؟ - نعم، أذهب."],["Tu ne fais pas de sport ? - Si, je fais du tennis.","ألا تمارس الرياضة؟ - بلى، أمارس التنس."],["Il ne joue pas ? - Non, il est fatigué.","ألا يلعب؟ - لا، هو متعب."]]'
WHERE NOT EXISTS (SELECT 1 FROM grammar WHERE grade='3' AND title_ar LIKE '%السؤال المنفي%');

INSERT INTO grammar (ord, grade, title_ar, title_fr, body_ar, examples)
SELECT 12, '3', 'برافو (و1): التعبير عن الإلزام (L''obligation)', 'devoir / il faut',
'نعبر عن الإلزام والضرورة بعدة طرق أشهرها: تصريف فعل devoir + المصدر، أو il faut + المصدر (لغير العاقل)، أو صيغة الأمر، أو être obligé(e) de + المصدر، أو avoir + اسم + à + المصدر.',
'[["Tu dois mettre tes gants.","يجب أن ترتدي قفازاتك."],["Il faut faire ces devoirs.","يجب عمل هذه الواجبات."],["Tu es obligé de partir tôt.","أنت مضطر أن ترحل مبكراً."],["Tu as des devoirs à faire.","لديك واجبات يجب عملها."]]'
WHERE NOT EXISTS (SELECT 1 FROM grammar WHERE grade='3' AND title_ar LIKE '%الإلزام%');

INSERT INTO grammar (ord, grade, title_ar, title_fr, body_ar, examples)
SELECT 13, '3', 'برافو (و2): أدوات التجزئة مع المأكولات والمشروبات', 'Les articles partitifs',
'تُستخدم أدوات التجزئة للتعبير عن كمية غير محددة: du للمذكر الساكن، de la للمؤنث الساكن، de l'' للمتحرك أو h صامتة، des للجمع. وتتحول كلها إلى de / d'' عند النفي (ما عدا فعل être وأفعال الميول aimer/préférer/adorer/détester فتأخذ le/la/les).',
'[["Je mange du poisson.","آكل سمكاً."],["Elle boit de l''eau.","هي تشرب ماءً."],["Je ne bois pas de café.","أنا لا أشرب قهوة."],["J''aime beaucoup le fromage.","أحب الجبن كثيراً."]]'
WHERE NOT EXISTS (SELECT 1 FROM grammar WHERE grade='3' AND title_ar LIKE '%أدوات التجزئة%');

INSERT INTO grammar (ord, grade, title_ar, title_fr, body_ar, examples)
SELECT 14, '3', 'برافو (و2): التعبير عن الكميات المحددة وغير المحددة', 'Les quantités',
'الكميات المحددة تستخدم الأعداد والعبوات (un litre de / un kilo de / une bouteille de / un morceau de) متبوعة دائماً بحرف الجر الثابت (de / d'') بدون إدغام. أما ظروف الكمية غير المحددة (un peu de / beaucoup de / assez de / trop de / plus de / moins de / autant de) فتأخذ de/d'' قبل الاسم، ولا تأخذ de مع الفعل أو أفعال الميول.',
'[["Je voudrais deux kilos de pommes.","أريد كيلوين من التفاح."],["Il mange assez de viande.","هو يأكل ما يكفي من اللحم."],["J''achète un peu de fromage.","أشتري القليل من الجبن."],["Je mange beaucoup.","آكل كثيراً."]]'
WHERE NOT EXISTS (SELECT 1 FROM grammar WHERE grade='3' AND title_ar LIKE '%الكميات المحددة%');

INSERT INTO grammar (ord, grade, title_ar, title_fr, body_ar, examples)
SELECT 15, '3', 'برافو (و2): صيغة المقارنة (Le comparatif)', 'plus / aussi / moins ... que',
'للمقارنة بين الصفات: plus/aussi/moins + صفة تتبع الفاعل + que (لكن بعد c''est الصفة دايماً مفرد مذكر). مع الأسماء: plus de / autant de / moins de + اسم + que. ومع الأفعال: فعل + plus que / autant que / moins que.',
'[["Le train est plus rapide que le bus.","القطار أسرع من الأتوبيس."],["La robe, c''est plus long que la jupe.","الفستان، هذا أطول من الجيبة."],["Il y a moins de bus qu''au Caire.","يوجد أتوبيسات أقل مما في القاهرة."],["Les enfants jouent plus que les adultes.","الأطفال يلعبون أكثر من الكبار."]]'
WHERE NOT EXISTS (SELECT 1 FROM grammar WHERE grade='3' AND title_ar LIKE '%المقارنة%');

INSERT INTO grammar (ord, grade, title_ar, title_fr, body_ar, examples)
SELECT 16, '3', 'برافو (و3): جمع الأسماء والصفات (Le pluriel)', 'Le pluriel',
'تُجمع الأسماء والصفات عادة بإضافة s. الكلمات المنتهية بـ s أو x تبقى كما هي (des brebis / des prix / heureux). والكلمات المنتهية بـ eau نضيف لها x في الجمع مثل un agneau -> des agneaux، والصفات beau/nouveau تصبح beaux/nouveaux.',
'[["un agneau -> des agneaux","خروف صغير -> خراف صغيرة"],["un chevreau -> des chevreaux","جدي -> جديان"],["un beau cheval -> de beaux chevaux","حصان جميل -> أحصنة جميلة"]]'
WHERE NOT EXISTS (SELECT 1 FROM grammar WHERE grade='3' AND title_ar LIKE '%جمع الأسماء والصفات%');

INSERT INTO grammar (ord, grade, title_ar, title_fr, body_ar, examples)
SELECT 17, '3', 'برافو (و3): النفي الكلي والجزئي (La forme négative)', 'ne ... plus / jamais / rien / personne',
'غير النفي العادي (ne ... pas)، بنستخدم كلمات نفي جزئي حسب معنى الجملة: encore -> ne...plus (لم يعد)، toujours / souvent / déjà / parfois -> ne...jamais (أبداً)، quelque chose / tout -> ne...rien (لا شيء)، quelqu''un / tout le monde -> ne...personne (لا أحد). وكلمة sans يأتي بعدها المصدر بدون ne.',
'[["Il va encore au lycée ? - Non, il n''y va plus.","هل ما زال يذهب للثانوية؟ - لا، لم يعد يذهب."],["Tu sors toujours ? - Non, je ne sors jamais.","هل تخرج دائماً؟ - لا، لا أخرج أبداً."],["Tu manges quelque chose ? - Non, je ne mange rien.","هل تأكل شيئاً؟ - لا، لا آكل شيئاً."],["Je vois quelqu''un ? - Non, je ne vois personne.","هل ترى أحداً؟ - لا، لا أرى أحداً."]]'
WHERE NOT EXISTS (SELECT 1 FROM grammar WHERE grade='3' AND title_ar LIKE '%النفي الكلي والجزئي%');

INSERT INTO grammar (ord, grade, title_ar, title_fr, body_ar, examples)
SELECT 18, '3', 'برافو (و4): وسائل المواصلات وحروف الجر المناسبة', 'Les moyens de transport',
'بنستخدم (en) قبل وسائل المواصلات المغلقة التي نركب بداخلها بدون أداة (en train, en voiture, en avion). ونستخدم (à) قبل الوسائل المكشوفة أو التي نمتطيها (à vélo, à moto, à pied, à cheval). أما أفعال prendre / attendre / aimer فتأخذ أداة معرفة (le, la, les)، وفعل monter يأخذ dans + محدد، وفعل descendre يأخذ de من الوسيلة أو à عند المكان.',
'[["Je vais au lycée en bus ou à pied.","أذهب للمدرسة بالأتوبيس أو مشياً."],["Nous prenons le métro.","نحن نركب المترو."],["Il monte dans le train.","هو يركب القطار."],["Je descends à la station Ramsès.","أنزل في محطة رمسيس."]]'
WHERE NOT EXISTS (SELECT 1 FROM grammar WHERE grade='3' AND title_ar LIKE '%وسائل المواصلات%');

INSERT INTO grammar (ord, grade, title_ar, title_fr, body_ar, examples)
SELECT 19, '3', 'برافو (و4): الضمير الشخصي (y) وحرف الجر (chez)', 'Le pronom y & chez',
'نستخدم chez + اسم عاقل أو ضمير توكيد (chez le médecin, chez moi). أما الأماكن فتأخذ (à / au / à la / à l'' / aux). الضمير الشخصي (y) يحل محل مكان مسبوق بحرف جر مثل à / dans / chez / sur (ما عدا de فنستخدم en)، ويوضع قبل الفعل المصرف (أو المصدر إن وجد فعلين).',
'[["Tu vas au club ? - Oui, j''y vais.","هل تذهب للنادي؟ - نعم، أذهب إليه."],["Il va chez le dentiste ? - Oui, il y va.","هل يذهب لطبيب الأسنان؟ - نعم، يذهب عنده."],["Nous sommes en France, nous y restons.","نحن في فرنسا وسنبقى هناك."]]'
WHERE NOT EXISTS (SELECT 1 FROM grammar WHERE grade='3' AND title_ar LIKE '%الضمير الشخصي (y)%');

INSERT INTO grammar (ord, grade, title_ar, title_fr, body_ar, examples)
SELECT 20, '3', 'برافو (و4): التعبير عن الألم (avoir mal à + أعضاء الجسم)', 'avoir mal à + le corps',
'نستخدم التعبير avoir mal + (au / à la / à l'' / aux) حسب نوع عضو الجسم: au للمذكر الساكن (au ventre, au dos, au pied)، à la للمؤنث الساكن (à la tête, à la gorge, à la jambe)، à l'' للمبدوء بمتحرك (à l''estomac, à l''épaule)، aux للجمع (aux yeux, aux dents, aux oreilles).',
'[["J''ai mal au ventre.","لدي ألم في البطن."],["Elle a mal à la tête.","هي عندها صداع."],["Tu as mal aux dents ?","هل تؤلمك أسنانك؟"]]'
WHERE NOT EXISTS (SELECT 1 FROM grammar WHERE grade='3' AND title_ar LIKE '%أعضاء الجسم%');

-- ============================================================================
-- 5. QUIZZES (Grade 3 Bravo! Practice Exams)
-- ============================================================================
INSERT INTO quizzes (title, grade, questions)
SELECT 'امتحان برافو — الوحدة 1 (الرياضة والأمر والإلزام)', '3',
'[{"q":"Mon petit, ....... tes leçons !","choices":["Étudie","Étudies","Étudiez","Étudient"],"answer":0,"explain":"في الأمر مع المجموعة الأولى نحذف الـ s مع الضمير tu: Étudie."},{"q":"Tu ne vas pas au club ce soir ? - ......., à 20 heures.","choices":["Si","Oui","Non","Pas"],"answer":0,"explain":"السؤال منفي والإجابة مثبتة، إذاً نستخدم Si (بلى)."},{"q":"Il fait ....... natation chaque vendredi.","choices":["de la","de","la","à la"],"answer":0,"explain":"فعل faire مع رياضة مفرد مؤنث (la natation) يأخذ de la."},{"q":"Monsieur, ....... votre sac, s''il vous plaît !","choices":["ouvrez","ouvre","ouvres","ouvrons"],"answer":0,"explain":"مع Monsieur و votre نستخدم الأمر مع الضمير vous للاحترام."},{"q":"L''entraîneur dirige les joueurs ....... terrain.","choices":["sur le","dans","à","en"],"answer":0,"explain":"اللاعبون والمدرب يلعبون على أرض الملعب sur le terrain."}]'
WHERE NOT EXISTS (SELECT 1 FROM quizzes WHERE grade='3' AND title LIKE '%امتحان برافو — الوحدة 1%');

INSERT INTO quizzes (title, grade, questions)
SELECT 'امتحان برافو — الوحدة 2 (التجزئة والكميات والمقارنة)', '3',
'[{"q":"Je veux un ....... de gâteau.","choices":["morceau","litre","kilo","bouteille"],"answer":0,"explain":"الجاتوه يتقطع إلى قطع un morceau de gâteau."},{"q":"Habiba et Bassant ont beaucoup ....... amies.","choices":["d''","des","de la","de"],"answer":0,"explain":"بعد ظروف الكمية (beaucoup) نستخدم de / d'' الثابتة، و amies تبدأ بمتحرك."},{"q":"Le métro fait ....... bruit que le train.","choices":["autant de","aussi","autant","plus"],"answer":0,"explain":"هنا نقارن باسم (bruit) فنستخدم autant de ... que."},{"q":"Elle ne boit pas ....... café le matin.","choices":["de","du","de la","des"],"answer":0,"explain":"عند النفي تتحول أدوات التجزئة إلى de."},{"q":"La robe, c''est plus ....... que la jupe.","choices":["long","longue","longs","longues"],"answer":0,"explain":"بعد التعبير c''est تأتي الصفة دائماً مفرد مذكر."}]'
WHERE NOT EXISTS (SELECT 1 FROM quizzes WHERE grade='3' AND title LIKE '%امتحان برافو — الوحدة 2%');

INSERT INTO quizzes (title, grade, questions)
SELECT 'امتحان برافو — الوحدة 3 و 4 (الماضي والنفي والمواصلات و y)', '3',
'[{"q":"Le cheval vit dans .......","choices":["l''écurie","l''étable","le poulailler","le clapier"],"answer":0,"explain":"الحصان يعيش في الإسطبل l''écurie."},{"q":"Tu manges quelque chose ? - Non, je ne mange .......","choices":["rien","jamais","plus","personne"],"answer":0,"explain":"quelque chose تُنفى باستخدام ne ... rien."},{"q":"Hier, mes amis ....... partis à Alexandrie.","choices":["sont","ont","vont","étaient"],"answer":0,"explain":"فعل partir يأخذ المساعد être في الماضي المركب مع تبعية الجمع s."},{"q":"Tu vas chez le dentiste ? - Oui, j''....... vais.","choices":["y","en","lui","le"],"answer":0,"explain":"المكان المسبوق بـ chez يُستبدل بالضمير الشخصي y."},{"q":"J''ai mal ....... dents aujourd''hui.","choices":["aux","au","à la","à l''"],"answer":0,"explain":"dents جمع فتأخذ aux قبلها."}]'
WHERE NOT EXISTS (SELECT 1 FROM quizzes WHERE grade='3' AND title LIKE '%امتحان برافو — الوحدة 3 و 4%');
