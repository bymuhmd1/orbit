export const TZ = process.env.BOT_TZ || 'Africa/Cairo';
const fmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'short',
});
const WEEK = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
export const AR_DAYS = ['الأحد', 'الاتنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

export function localParts(d = new Date()) {
  const p = {};
  for (const x of fmt.formatToParts(d)) p[x.type] = x.value;
  return {
    year: Number(p.year), month: Number(p.month), day: Number(p.day),
    hour: Number(p.hour === '24' ? 0 : p.hour), minute: Number(p.minute),
    weekday: WEEK[p.weekday] ?? 0,
  };
}
export const ymd = (d = new Date()) => {
  const p = localParts(d);
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
};
export const hhmm = (d = new Date()) => {
  const p = localParts(d);
  return `${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`;
};
export const arDate = (d = new Date()) => {
  const p = localParts(d);
  return `${AR_DAYS[p.weekday]} ${p.day}/${p.month}`;
};
export const ageHours = (iso) => (iso ? (Date.now() - Date.parse(iso)) / 36e5 : 999);
