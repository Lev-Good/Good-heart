/**
 * סקריפט דוחות GA4 Data API למייל — לב טוב דיגיטל
 * מופעל אוטומטית ע"י GitHub Actions (יומי / שבועי / חודשי)
 *
 * משתני סביבה נדרשים (GitHub Secrets):
 * - GA4_PROPERTY_ID: מזהה הנכס המספרי ב-GA4 (למשל 123456789)
 * - GA4_SERVICE_ACCOUNT_JSON: תוכן קובץ ה-JSON של Google Cloud Service Account
 * - REPORT_EMAIL_TO: כתובת המייל ליעד (ברירת מחדל: mytovmail@gmail.com)
 * - RESEND_API_KEY: מפתח API של Resend (או SMTP) לשליחת המייל
 * - REPORT_PERIOD: daily | weekly | monthly
 */

import { BetaAnalyticsDataClient } from '@google-analytics/data';

const period = process.env.REPORT_PERIOD || 'weekly';
const propertyId = process.env.GA4_PROPERTY_ID;
const serviceAccountJson = process.env.GA4_SERVICE_ACCOUNT_JSON;
const emailTo = process.env.REPORT_EMAIL_TO || 'mytovmail@gmail.com';
const resendApiKey = process.env.RESEND_API_KEY;

if (!propertyId || !serviceAccountJson) {
  console.log('דילוג: GA4_PROPERTY_ID או GA4_SERVICE_ACCOUNT_JSON עדיין לא הוגדרו ב-GitHub Secrets.');
  process.exit(0);
}

const dateRangesMap = {
  daily: { startDate: 'yesterday', endDate: 'yesterday', label: 'יומי (אתמול)' },
  weekly: { startDate: '7daysAgo', endDate: 'yesterday', label: 'שבועי (7 ימים אחרונים)' },
  monthly: { startDate: '30daysAgo', endDate: 'yesterday', label: 'חודשי (30 ימים אחרונים)' }
};

const range = dateRangesMap[period] || dateRangesMap.weekly;
const credentials = JSON.parse(serviceAccountJson);
const analyticsDataClient = new BetaAnalyticsDataClient({ credentials });

async function runReport() {
  // 1. סיכום כללי + עמודים מובילים (פוסטים ופרויקטים)
  const [pagesRes] = await analyticsDataClient.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate: range.startDate, endDate: range.endDate }],
    dimensions: [{ name: 'pagePath' }, { name: 'pageTitle' }],
    metrics: [{ name: 'screenPageViews' }, { name: 'activeUsers' }],
    orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
    limit: 15
  });

  // 2. הורדות תוכנות (Custom Event: software_download)
  const [downloadsRes] = await analyticsDataClient.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate: range.startDate, endDate: range.endDate }],
    dimensions: [{ name: 'eventName' }],
    metrics: [{ name: 'eventCount' }],
    dimensionFilter: {
      filter: {
        fieldName: 'eventName',
        stringFilter: { value: 'software_download' }
      }
    }
  });

  const totalDownloads = Number(downloadsRes.rows?.[0]?.metricValues?.[0]?.value || 0);
  const rows = pagesRes.rows || [];
  const totalViews = rows.reduce((sum, r) => sum + Number(r.metricValues[0].value || 0), 0);

  const tableRowsHtml = rows
    .map(
      (r) => `
      <tr>
        <td style="padding:8px; border-bottom:1px solid #e5e7eb;">${r.dimensionValues[1].value || r.dimensionValues[0].value}</td>
        <td style="padding:8px; border-bottom:1px solid #e5e7eb; direction:ltr; text-align:left; color:#64748b;">${r.dimensionValues[0].value}</td>
        <td style="padding:8px; border-bottom:1px solid #e5e7eb; font-weight:700;">${Number(r.metricValues[0].value).toLocaleString('he-IL')}</td>
      </tr>`
    )
    .join('');

  const html = `
    <div dir="rtl" style="font-family:Arial,sans-serif; max-width:640px; margin:0 auto; color:#0f172a;">
      <h2 style="color:#3b82f6;">📊 דוח ${range.label} — לב טוב דיגיטל</h2>
      <div style="display:flex; gap:16px; margin:16px 0;">
        <div style="flex:1; background:#f8fafc; padding:14px; border-radius:12px; border:1px solid #e2e8f0;">
          <div style="font-size:13px; color:#64748b;">סה"כ צפיות בעמודים המובילים</div>
          <div style="font-size:24px; font-weight:800;">${totalViews.toLocaleString('he-IL')}</div>
        </div>
        <div style="flex:1; background:#f8fafc; padding:14px; border-radius:12px; border:1px solid #e2e8f0;">
          <div style="font-size:13px; color:#64748b;">לחיצות הורדה בתוכנות</div>
          <div style="font-size:24px; font-weight:800; color:#10b981;">${totalDownloads.toLocaleString('he-IL')}</div>
        </div>
      </div>

      <h3>הפוסטים והפרויקטים הכי נצפים:</h3>
      <table style="width:100%; border-collapse:collapse; font-size:14px;">
        <thead>
          <tr style="background:#f1f5f9; text-align:right;">
            <th style="padding:8px;">עמוד</th>
            <th style="padding:8px;">נתיב</th>
            <th style="padding:8px;">צפיות</th>
          </tr>
        </thead>
        <tbody>
          ${tableRowsHtml || '<tr><td colspan="3" style="padding:12px;">אין נתונים בתקופה זו.</td></tr>'}
        </tbody>
      </table>
      <p style="font-size:12px; color:#94a3b8; margin-top:24px;">נשלח אוטומטית ממערכת האנליטיקס של digital.levtov.uk</p>
    </div>
  `;

  if (!resendApiKey) {
    console.log('RESEND_API_KEY לא מוגדר — מדפיס דוח לקונסולה:');
    console.log(`סה"כ צפיות: ${totalViews}, הורדות: ${totalDownloads}`);
    return;
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: 'Lev Tov Analytics <onboarding@resend.dev>',
      to: [emailTo],
      subject: `📊 דוח ${range.label} — לב טוב דיגיטל (${totalViews} צפיות, ${totalDownloads} הורדות)`,
      html
    })
  });

  if (!res.ok) {
    throw new Error(`שגיאה בשליחת מייל: ${await res.text()}`);
  }
  console.log('הדוח נשלח בהצלחה ל-' + emailTo);
}

runReport().catch((err) => {
  console.error(err);
  process.exit(1);
});
