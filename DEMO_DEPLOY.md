# 🚀 نشر HITU كنسخة Demo على Vercel

النسخة دي بتشتغل **من غير أي باك إند** — كل البيانات وهمية بس واقعية، ومخزّنة في الذاكرة جوّه المتصفح.
يعني تقدر ترفعها على Vercel (استضافة ثابتة) وتشتغل كأنها النظام الحقيقي بالكامل: لوجين، داشبورد،
جدولة AI، LMS، تقارير… كله شغّال.

> الكود اللي بيعمل كده موجود في `apps/frontend/src/mocks/`. التفعيل تلقائي (مفيش إعداد مطلوب).

---

## ⚡ الطريقة الأسرع — Vercel CLI (من غير GitHub)

```bash
npm i -g vercel
cd apps/frontend
vercel --prod
```

أول مرة هيسألك تسجّل دخول وتأكّد إعدادات المشروع — وافق على الافتراضي. هيطلعلك لينك جاهز فوراً.

---

## 🔗 الطريقة التانية — من GitHub (الريبو)

1. ارفع الكود على الريبو (شوف قسم "الرفع على الريبو" تحت).
2. ادخل [vercel.com](https://vercel.com) → **New Project** → اختار ريبو `HITU1`.
3. **مهم جداً:** في إعداد المشروع، حدّد **Root Directory = `apps/frontend`**.
4. سيب الباقي زي ما هو (Vercel هيقرا `apps/frontend/vercel.json` تلقائياً) → **Deploy**.

مش محتاج تضيف أي Environment Variables — وضع الـ Demo شغّال افتراضياً.

---

## 🔐 حسابات التجربة (اللوجين)

اضغط على أي زر منهم في صفحة اللوجين، أو اكتب أي إيميل فيه الكلمة دي:

| الدور | الإيميل | الباسورد (أي حاجة تنفع) |
| --- | --- | --- |
| Admin | `admin@hitu.edu` | `Admin@1234` |
| Doctor | `doctor@hitu.edu` | `Doctor@1234` |
| Assistant | `assistant@hitu.edu` | `Assist@1234` |
| Student | `student@hitu.edu` | `Student@1234` |

> الباسورد مش بيتحقق منه في الـ Demo — أي قيمة تدخّلك. الدور بيتحدد من الإيميل.

---

## 🧪 محلياً (تجربة قبل النشر)

```bash
cd apps/frontend
npm install
npm run dev      # على http://localhost:5173
```

البناء للإنتاج:

```bash
npx vite build   # الناتج في apps/frontend/dist
```

---

## ⚙️ إيقاف وضع الـ Demo (لو ربطته بباك إند حقيقي بعدين)

حط متغير البيئة ده وقت البناء:

```
VITE_DEMO_MODE=false
```

ساعتها الفرونت هيرجع يكلّم الباك إند الحقيقي على `/api/v1` زي الأصل.

---

## 📁 الملفات اللي اتضافت/اتعدّلت لوضع الـ Demo

- `apps/frontend/src/mocks/` — الداتا الوهمية + الراوتر + التركيب (جديد)
- `apps/frontend/src/lib/utils.ts` و `exportUtils.ts` — كانوا ناقصين والمشروع مكنش بيـ build من غيرهم (جديد)
- `apps/frontend/src/services/api.ts` — تركيب الـ mock adapter (سطرين)
- `apps/frontend/src/main.tsx` — تشغيل الـ mocks (سطرين)
- `apps/frontend/src/pages/scheduler/TimetableViewer.tsx` — عرض أمتن للجدول (سطرين)
- `apps/frontend/vercel.json` — إعداد النشر + توجيه الـ SPA (جديد)
- `.gitignore` — تثبيت `/lib/` على الجذر بس (علشان `src/lib` يترفع)
