# Orbit

بوت تليجرام للرادارات الأسبوعية والفيد الشخصي اليومي — بديل كامل عن الإيميل.

- **8 رادارات أسبوعية**: منح وفيلوشيبس · هاكاثونز ومسابقات · إيفنتات ونتوركينج · حرفة (ستارت أب) · أوراق بحثية · مصنع منتجات · فرص منتجات · رادارات متخصصة.
- **فيد شخصي يومي** الساعة 21:00 بتوقيت القاهرة.
- **بث فوري**: أي عنصر جديد ومهم بيتبعت أول ما ينزل، واللي ينزل مع بعض بيتباع في رسالة واحدة مجمّعة.
- **مصادر مجانية فقط**: RSS/Atom عام + arXiv + OpenAlex + NVD + remotive + arbeitnow + tech-conferences JSON + Codeforces API + GDG chapters. مفيش أي API مدفوع ولا مفتاح ولا حساب جديد.
- **قفل شات واحد**: كود الدخول من `BOT_SECRET`، وأي شات تاني بيترفض.

## البنية

| الملف | الدور |
| --- | --- |
| `api/telegram.js` | webhook: القفل، الأوامر، /now، /feed |
| `api/tick.js` | المُشغِّل: بيجمع المصادر، يفلتر، يبعت الجديد والرادارات المستحقة |
| `lib/sources.js` | قائمة المصادر (id · kind · tier · scope) |
| `lib/radars.js` | تعريف كل رادار: اليوم، الساعة، الأقسام، كلمات الترشيح والاستعجال |
| `lib/fetch.js` | محوّلات المصادر (RSS · arXiv · OpenAlex · NVD · Codeforces · GDG · confs · HN Algolia) |
| `lib/classify.js` | الترشيح والتقييم والتقسيم وديدوب (رابط + عنوان) |
| `lib/engine.js` | خط الأنابيب: جديد → فوري/مخزون → ملخص أسبوعي → فيد يومي |
| `lib/store.js` | الحالة في ريبو منفصل (`GH_STATE_REPO`) — مش في ريبو الكود |
| `lib/format.js` | بناء الرسائل (HTML، RTL، تقسيم تحت 4096 حرف) |

## التشغيل

المتغيرات المطلوبة على Vercel:

```
BOT_TOKEN            توكن البوت من BotFather
BOT_SECRET           كود الدخول (Maven2027!)
TICK_SECRET          سر نداء /api/tick
TELEGRAM_WEBHOOK_SECRET  سر webhook تليجرام
GH_STATE_REPO        bymuhmd1/orbit-state
GH_STATE_TOKEN       توكن بصلاحية contents على ريبو الحالة
BOT_TZ               Africa/Cairo (افتراضي)
```

المتغيرات على GitHub (Actions): `vars.TICK_URL` و`secrets.TICK_SECRET`.

## الأوامر

`/status` · `/radars` · `/now <key>` · `/feed` · `/sources` · `/pause` · `/resume` · `/lock` · `/help`

## اختبار

```bash
node scripts/smoke.mjs      # 18 فحص بدون شبكة
node scripts/preview.mjs grants   # سحب حقيقي وعرض ملخص رادار
```
