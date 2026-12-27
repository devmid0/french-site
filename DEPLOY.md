# النشر والصيانة

## 0) قبل أي حاجة

```bash
./scripts/sync-shared.sh
```

بينسخ `shared/assets/` و`shared/functions/` جوه `site/` و`staff/`. من غير الخطوة دي
المشروع هيتنشر من غير CSS/JS أو من غير API.

## 1) قاعدة البيانات (مرة واحدة)

```bash
wrangler d1 create mme-karima-db
wrangler d1 execute mme-karima-db --remote --file database/schema.sql
wrangler d1 execute mme-karima-db --remote --file database/seed-content.sql
```

لو القاعدة موجودة بالفعل (زي الحالة الحالية على حسابك) متعملش الخطوات دي تاني —
الموقع الشغال بيستخدم قاعدة فيها بيانات حقيقية. السكربتات دي للنسخ الجديدة بس.

## 2) كلمة سر المدرّسة

```bash
node scripts/set-password.mjs "كلمة السر الجديدة"
```

السكربت بيطبع أمر `wrangler d1 execute` جاهز، شغّله وهو بيحفظ الـhash بس
(SHA-256، زي الأصلي). مفيش كلمة سر مكتوبة في الريبو خالص.

كلمة السر بتتغير كمان من جوه لوحة المدرّسة: زر «كلمة السر» → تغيير.

## 3) ربط D1 بالمشروعين

في Cloudflare: المشروع → Settings → Functions → D1 database bindings،
اسم المتغير **`DB`** والقاعدة `mme-karima-db`. لازم تتعمل في المشروعين
(`mme-karima` و`mme-karima-staff`) وإلا الـAPI هيرجع خطأ 500.

مثال لملف إعداد محلي: شوف `wrangler.toml.example`.

## 4) النشر

```bash
wrangler pages deploy site  --project-name mme-karima
wrangler pages deploy staff --project-name mme-karima-staff
```

## 5) اختبار محلي قبل أي نشر

محتاج Node 22.5 أو أحدث (بيستخدم `node:sqlite`، بدون أي مكتبات خارجية):

```bash
node scripts/smoke-test.mjs
```

بيشغّل القاعدة من `database/*.sql` في الذاكرة ويجرب كل نقطة في الـAPI: المحتوى،
تسجيل طالب، النقاط، الترتيب، دخول المدرّسة، إضافة/مسح المحتوى، رفع PDF ورجوعه
بايت ببايت، تغيير كلمة السر، والمسارات الغلط.

## ملاحظات

- ملفات PDF بتتخزن في قاعدة D1 على أجزاء (`pdf_chunks`)، بحد أقصى 25 ميجا للملف.
- الـAPI بيرجع `401 {"error":"سجّل دخول الأول"}` لو الطلب من غير توكن مدرّسة،
  وبيرجع `404 {"error":"not found","route":"..."}` لأي مسار مش معروف.
