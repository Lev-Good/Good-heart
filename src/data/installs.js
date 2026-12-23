/** מספר ההתקנות של התוספים בחנות כרום. מתעדכן ידנית: משנים את המספר ומעדכנים את התאריך. עודכן: 23.12.2026 */
export const installs = {
  'email-designer': 2550,
  'mishnat-yosef': 2160,
  'youtube-extension': 2100,
  drive: 2050,
  'channel-center': 1980,
  'birthday-coupon': 666,
  authenticator: 207
};
export const totalInstalls = Object.values(installs).reduce((a, b) => a + b, 0);
