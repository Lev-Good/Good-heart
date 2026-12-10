# מדריך הפעלה מהירה — לב טוב דיגיטל v3

## 1. חיבור Supabase (בלוג, תמונות, אימוג'ים, תגובות והתראות)
1. צור פרויקט חדש ב-[supabase.com](https://supabase.com) (מסלול חינמי מספיק מעל ומעבר).
2. היכנס ל-**SQL Editor** והרץ את כל התוכן של הקובץ `supabase/schema.sql`.
3. היכנס ל-**Authentication → Users** וצור לעצמך משתמש מנהל (מייל + סיסמה) לכניסה ל-`admin.html`.
4. העתק מ-**Project Settings → API** את `Project URL` ואת `anon public key` והדבק אותם בקובץ `src/js/config.js`.

## 2. הפעלת התראות דפדפן (Web Push)
1. צור מפתחות VAPID בחינם (למשל באמצעות `npx web-push generate-vapid-keys`).
2. הדבק את ה-`Public Key` ב-`src/js/config.js` בשדה `vapidPublicKey`.
3. פרוס את ה-Edge Function ב-Supabase (`supabase/functions/send-push/index.ts`) והגדר לה את משתני הסביבה `VAPID_PUBLIC_KEY` ו-`VAPID_PRIVATE_KEY`.

## 3. הפעלת דוחות GA4 למייל (יומי / שבועי / חודשי)
1. ב-Google Cloud Console צור Service Account והורד קובץ JSON, ותן לו הרשאת **Viewer** בנכס ה-GA4 שלך (`G-EPXMHXC2SW`).
2. ב-GitHub Repo → **Settings → Secrets and variables → Actions** הוסף:
   - `GA4_PROPERTY_ID` (המספר של הנכס ב-GA4)
   - `GA4_SERVICE_ACCOUNT_JSON` (תוכן ה-JSON)
   - `RESEND_API_KEY` (מפתח חינמי מ-[resend.com](https://resend.com))
   - `REPORT_EMAIL_TO` (`mytovmail@gmail.com`)
