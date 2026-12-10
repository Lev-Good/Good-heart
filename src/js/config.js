/**
 * קובץ הגדרות מרכזי — לב טוב דיגיטל (digital.levtov.uk)
 * הזן כאן את פרטי פרויקט ה-Supabase שלך ומפתח ה-VAPID להתראות דפדפן.
 */
export const SITE_CONFIG = {
  siteName: 'לב טוב דיגיטל',
  siteUrl: 'https://digital.levtov.uk',
  authorEmail: 'mytovmail@gmail.com',

  // Google Analytics & Tag Manager (קיימים באתר)
  ga4Id: 'G-EPXMHXC2SW',
  gtmId: 'GTM-NCWH7BZB',

  // Supabase — מחובר ישירות לפרויקט levtov-blog
  supabaseUrl: 'https://johhtdinomsnpjolxmmw.supabase.co',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpvaGh0ZGlub21zbnBqb2x4bW13Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5MDA1MDcsImV4cCI6MjExMjQ3NjUwN30.BdUuewZOa16BAXTQCumgvPN-5XUeSD3b4eCmX0koKco',

  // Web Push VAPID Public Key
  vapidPublicKey: 'BBGlvN42eFyPLrRGzbFx1DW86OHbqplO-IyqK48BiN6T4iKu1rx3715c07y_6Nlhs4RBN82BAGC48jg6TV9oTgs',

  // סט תגובות אייקונים לפוסטים
  reactions: [
    { key: 'heart', icon: 'fa-solid fa-heart', color: '#e11d48', label: 'אהבתי' },
    { key: 'fire', icon: 'fa-solid fa-fire', color: '#ea580c', label: 'מעולה' },
    { key: 'clap', icon: 'fa-solid fa-hands-clapping', color: '#2563eb', label: 'תודה' },
    { key: 'bulb', icon: 'fa-solid fa-lightbulb', color: '#d97706', label: 'מחכים' },
    { key: 'wow', icon: 'fa-solid fa-star', color: '#7c3aed', label: 'מרשים' }
  ]
};

/**
 * פוסטים ראשוניים לתצוגה מקדימה (מוצגים אוטומטית כל עוד Supabase לא מחובר או ריק)
 */
export const FALLBACK_POSTS = [
  {
    id: 'welcome-v3',
    slug: 'welcome-to-the-new-blog',
    title: 'ברוכים הבאים לבית החדש של "לב טוב דיגיטל" — בלוג, מחשבות וטכנולוגיה',
    excerpt: 'אחרי עשרות תוכנות, תוספים וכלים שבניתי בשנים האחרונות, החלטתי להפוך את האתר לבית אישי שבו אשתף בתהליכי הפיתוח, תובנות, מדריכים ועדכונים שוטפים.',
    content_html: `
      <p>שלום וברוכים הבאים לגרסה החדשה לגמרי של <strong>לב טוב דיגיטל</strong>!</p>
      <p>עד היום האתר התמקד בעיקר כקטלוג של התוכנות, התוספים והאוטומציות שפיתחתי. כל 46 הפרויקטים כמובן נשארים כאן — בעמוד <a href="./software.html">התוכנות והפרויקטים</a> — אבל מהיום הלב של האתר הוא <strong>הבלוג האישי שלי</strong>.</p>
      <blockquote>"טכנולוגיה טובה היא כזו שמשרתת את האדם בשקט, בפשטות ומתוך ערכים — בלי רעש מיותר."</blockquote>
      <h2>מה תמצאו כאן?</h2>
      <ul>
        <li><strong>מאחורי הקלעים של הפיתוח:</strong> איך נולדים רעיונות לכלים חדשים, האתגרים הטכניים והפתרונות.</li>
        <li><strong>מדריכים וטיפים מעשיים:</strong> אוטומציות, AI, פרודוקטיביות וכלים חינמיים שווה להכיר.</li>
        <li><strong>קהילה קטנה ונעימה:</strong> אפשר להגיב באימוג'ים, לכתוב תגובה ציבורית לכולם, או לשלוח לי הודעה פרטית ישירות מתחת לכל פוסט.</li>
      </ul>
      <p>מוזמנים להירשם ל<strong>התראות הדפדפן</strong> (דרך כפתור הפעמון למעלה) כדי לקבל עדכון עדין ברגע שעולה פוסט חדש. שתהיה קריאה מהנה!</p>
    `,
    cover_image: './assets/blog/cover-welcome.svg',
    category: 'עדכונים',
    tags: ['בלוג', 'לב טוב דיגיטל', 'השקה'],
    reading_time: 2,
    published: true,
    featured: true,
    created_at: '2026-12-10T10:00:00Z'
  },
  {
    id: 'ai-and-torah-tools',
    slug: 'building-clean-ai-tools',
    title: 'איך בונים כלי AI מדויקים ונקיים לציבור התורני?',
    excerpt: 'מחשבות ותובנות מהפיתוח של מגיה תורני AI והחברותא — איך משלבים בינה מלאכותית מודרנית בלי לאבד דיוק, אחריות ויראת שמיים.',
    content_html: `
      <p>בעבודה על פרויקטים כמו <strong>מגיה תורני AI</strong> וכלים נוספים, האתגר הגדול ביותר הוא לא רק לחבר מודל שפה — אלא לגרום לו להבין הקשר, לשון הקודש, ודיוקים דקים.</p>
      <h2>שלושת העקרונות שמנחים אותי</h2>
      <ol>
        <li><strong>פשטות בממשק:</strong> המשתמש לא צריך להיות מתכנת כדי לקבל תוצאה מעולה.</li>
        <li><strong>בקרה ושקיפות:</strong> תמיד להציג למשתמש את השינויים בצורה ברורה כדי שהמילה האחרונה תהיה שלו.</li>
        <li><strong>פרטיות ונקיות:</strong> ללא הסחות דעת וללא איסוף מידע מיותר.</li>
      </ol>
      <p>אשמח לשמוע בתגובות למטה אילו כלים נוספים הייתם רוצים לראות בעתיד!</p>
    `,
    cover_image: './assets/blog/cover-ai.svg',
    category: 'טכנולוגיה ו-AI',
    tags: ['AI', 'פיתוח', 'כלים תורניים'],
    reading_time: 3,
    published: true,
    featured: false,
    created_at: '2026-12-08T14:30:00Z'
  },
  {
    id: 'automation-daily-workflow',
    slug: 'smart-automations-that-save-hours',
    title: '5 אוטומציות קטנות שחוסכות לי שעות בכל שבוע',
    excerpt: 'מסנכרון קבצים אוטומטי בג\'ימייל ודרייב ועד ניטור פרויקטים בגיטהאב — כך הופכים משימות חוזרות לפעולות שקורות לבד.',
    content_html: `
      <p>אחת הסיבות שאני אוהב לבנות סקריפטים ותוספי כרום היא התחושה שמשימה מעצבנת שלקחה 10 דקות ביום — פתאום קורה לבד בשנייה אחת.</p>
      <p>את רוב הכלים האלו שיתפתי בחינם בעמוד <a href="./software.html">התוכנות והפרויקטים</a>, כולל סנכרון ג'ימייל לדרייב, מחלץ קבצים חכם, וסקריפטים לניהול יומיומי.</p>
      <p>בפוסטים הבאים אעלה מדריכים מצולמים איך להגדיר כל אחד מהם צעד אחר צעד.</p>
    `,
    cover_image: './assets/blog/cover-automation.svg',
    category: 'אוטומציה',
    tags: ['אוטומציה', 'פרודוקטיביות', 'מדריכים'],
    reading_time: 4,
    published: true,
    featured: false,
    created_at: '2026-12-05T09:15:00Z'
  }
];
