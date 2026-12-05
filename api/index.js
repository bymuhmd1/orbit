export default function handler(req, res) {
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.status(200).send(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Orbit</title>
<style>body{background:#0B0D0C;color:#F2F4EF;font-family:system-ui,"Segoe UI",Tahoma,sans-serif;display:grid;place-items:center;height:100vh;margin:0}
main{max-width:34rem;padding:2rem;text-align:center}h1{color:#B8F36B;font-size:1.6rem;margin:0 0 .75rem}p{color:#929B93;line-height:1.7;margin:.4rem 0}
code{color:#B8F36B}</style></head><body><main>
<h1>Orbit</h1>
<p>بوت الرادارات الأسبوعية والفيد الشخصي اليومي على تليجرام.</p>
<p>الحالة: <code>live</code> · المصادر: RSS مجاني فقط</p>
</main></body></html>`);
}
