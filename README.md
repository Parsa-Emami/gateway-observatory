# Gateway Observatory R17 · رصدخانهٔ دروازه

[شبکهٔ زنده](https://parsa-emami.github.io/gateway-observatory/) · [آزمایش صف](https://parsa-emami.github.io/gateway-observatory/#page=network) · [پایش آموزشی](https://parsa-emami.github.io/gateway-observatory/#page=monitor)

## شبکهٔ زنده

صفحهٔ آغازین بی‌نیاز از دکمهٔ پخش، برای ۲۰۰ حسگر مجازی پیام تازه تولید می‌کند. هر حسگر یک کانال مستقل به پردازشگر مرورگر دارد. تصمیم از روی پیام و سابقهٔ همان کانال گرفته می‌شود. زمان رفت‌وبرگشت شامل انتظار برای زمان‌بندی مرورگر است. ورودی حسگرها مصنوعی است. هیچ داده، کلید، نتیجهٔ آزمایش خصوصی یا شمارندهٔ برق از بیرون وارد سایت عمومی نمی‌شود.

- روی دروازه یا یک حسگر بزنید. نما به‌روزرسانی می‌شود و روند ارسال ادامه می‌یابد. ردهای قرنطینه را با «فقط قرنطینه» جدا کنید. انتخاب یک ردیف آخرین وضعیت حسگر آن را نشان می‌دهد.
- با تغییر نرخ و تعداد حسگر، جلسهٔ تازه‌ای آغاز می‌شود. در هر لحظه تا ۵۰۰ نتیجهٔ اخیر را با «دریافت رویدادها» ذخیره کنید. پس از خروج از این نما، پردازشگر و کانال‌های این جلسه بسته می‌شوند.
- به‌محض دریافت هر نتیجه، مسیر متناظر روی تصویر رسم می‌شود. جهت حرکت و رنگ‌ها روند دریافت و پاسخ را نشان می‌دهند. سرعت تصویر نمایشی است. نمودار، پیام‌های دریافتی در ثانیه‌های متوالی را نمایش می‌دهد و ثانیهٔ جاری هنوز کامل نشده است.
- در صورت دسترسی به آداپتور آزمایشگاهی روی همان رایانه، باز کردن مسیر `/?live=tls` از مبدأ محلی `http://127.0.0.1`، رویدادهای واقعی آن فرایند را از `/events` دریافت می‌کند. آداپتور و داده‌های آن در مخزن عمومی نیستند. در این حالت هنگام قطع جریان، رویداد جایگزین ساخته نمی‌شود. خط تیره به معنی نبود قرائت معتبر است.

این ابزار برای نمایش رفتار و آموزش است. نتایج داخل مرورگر را به‌عنوان نتیجهٔ آزمایش دروازهٔ فیزیکی یا شاهد برتری یک سیاست گزارش نکنید.

## آزمایش تکرارپذیر صف

پس از استخراج تمام پوشه، `index.html` را در مرورگر به‌روز باز کنید. وابستگی خارجی، ساخت پروژه، نصب کتابخانه یا اتصال شبکه لازم نیست. روی GitHub Pages ریشهٔ مخزن را به‌عنوان پوشهٔ انتشار تعیین کنید.

1. در بخش «آزمایش صف»، نمای اولیه روی نمونه‌ای از تغییر نوبت با ورود گروهی قرار می‌گیرد. برای بازپخش از صفر، «اجرای دوباره» را بزنید. با ترجیح سیستمی کاهش حرکت، پخش اولیه مکث می‌کند.
2. برای چرخش تصویر از کشیدن یا جهت‌نماهای صفحه‌کلید روی صحنه استفاده کنید. با دکمه‌های مثبت و منفی، بزرگ‌نمایی را تغییر دهید. برای خروج از حالت بزرگ، کلید Escape را بزنید.
3. از فهرست «بازرسی گره» یک حسگر یا دروازه را باز کنید. انتخاب رویداد، ساعت را در زمان آن رویداد متوقف می‌کند. چند رویداد ممکن است در یک میلی‌ثانیه رخ دهند. دکمهٔ گام، ساعت را تا اولین زمان متمایز بعدی جلو می‌برد.
4. «مقایسه» خروجی هر ده سیاست را روی ورودی یکسان تا پایان اجرا نشان می‌دهد. برای مقایسه‌های صف، حساسیت به ۲۴ بذر پیاپی را بررسی کنید. پراکندگی بذرها به دامنهٔ توزیع‌های مصنوعی محدود است.
5. «کد روش‌ها» تابع مورد استفاده در همان اجرا را نمایش می‌دهد. «دریافت داده» پروندهٔ JSON حاوی رویدادهای کامل سیاست انتخابی و خلاصهٔ همهٔ سیاست‌ها را ذخیره می‌کند. این خروجی از زمان جاری پخش مستقل است.

## مقایسه و پایش آموزشی

در روش پیش‌فرض Guard با «اختلاف بعدی با B13» به اولین تفاوت انتخاب روی یک صف می‌رسید. «بازرسی صف» دلیل انتخاب را نشان می‌دهد. در «مقایسه» هر ردیف نرخ گروه کند را با دو نوار و دو تفاوت، یکی برای کندها و یکی برای همه، گزارش می‌کند. افزایش نرخ کل می‌تواند هم‌زمان با افت گروه کند اتفاق بیفتد. در این تقویم‌ها، برچسب کند را با مشاهدهٔ دیرهنگام می‌توان تشخیص داد. این فرض آموزشی نتایج را به اجرای بیرونی قابل تعمیم نمی‌کند.

در «پایش» روی «پخش پیام‌ها» یا «هشدار بعدی» بزنید. از حالت قرنطینه به ثبت رویداد بروید. با «خطای پنهان» نمونه‌ای از ناتوانی در تشخیص محتوای معیوب فقط از روی شماره را ببینید. پیام‌ها پس از رسیدن به خدمت تولید می‌شوند و به‌صورت نمایشی جریان دارند. هیچ دادهٔ زنده‌ای از دستگاه خوانده نمی‌شود. مثال انرژی سه خوانش ساختگی مستقل از نتیجهٔ صف دارد. صفحهٔ مرور پرونده برای قالب بایگانی R15 حفظ شده است.

## بازرسی تصمیم

- پس از انتخاب Active از الگوی «تغییر ناگهانی» یا «ورود چهارتایی» شروع کنید. با «تغییر نوبت بعدی» اختلاف انتخاب دو روش روی همان صف را ببینید. بازرس سن نخستین خوانایی، تعداد بایت آماده، طول صف و اشغال همان لحظه را نشان می‌دهد. همهٔ مقادیر ساختگی‌اند. این امتیاز آموزشی خطر تأخیر، آشکارساز نفوذ نیست.
- روی هر یک از هشت خانهٔ مقایسه بزنید تا همان بار را با روش فعال ببینید. در بخش کد، انتخاب یک سیاست منطق همان شبیه‌سازی را نشان می‌دهد. پیوند تنظیمات، لحظه و تنظیمات شبیه‌ساز را در بخش محلی نشانی صفحه قرار می‌دهد.
- در [مرور پروندهٔ محلی](review.html)، ورودی انتخابی را جدا از شبیه‌سازی بررسی کنید. فایل‌های خصوصی را داخل مخزن عمومی قرار ندهید.

## Runtime boundaries

- The root page initializes [stream.js](stream.js). Virtual sensors send newly generated frames through independent MessagePorts to a dedicated worker. The page measures the interval between posting a message and handling its receipt. It uses no remote telemetry, cookie, endpoint discovery or server credentials. The last 500 outcomes can be exported. The live tab has no recorded timeline, play control or fixed ending.
- Allow Blob workers when embedding this application. The optional laboratory mode is explicitly selected by `?live=tls` and accepts a same-origin loopback stream only. An unavailable source stays unavailable. A disconnected view keeps its last received events and masks power fields. After reconnection the browser starts a fresh observation window.
- [MODEL.md](MODEL.md) distinguishes the browser demonstration, local stream contract and seeded experiment. The seeded model remains available through `#page=network`, separate from the live dashboard.

## Reproduction

- Open `index.html` directly, or serve the directory with `python3 -m http.server 8000 --bind 127.0.0.1`.
- Run `node tests.cjs` in a current Node runtime. No package installation is required.
- See [MODEL.md](MODEL.md) for timing, policy definitions, synthetic workload construction, invariants and limitations. The educational policies are not production security mechanisms.
- [simulation.js](simulation.js) implements deterministic discrete events. [visual.js](visual.js) uses a perspective camera, projected 3D geometry, local Canvas rendering, a playback clock and SVG charts. [design.css](design.css) provides the responsive RTL layout.
- The simulator has eight synthetic workload presets and ten policies. Set an exact starting point with a URL fragment such as `#method=Guard&scenario=shift&at=286&seed=73&n=200&page=network`.
- The two echo endpoints share the same modeled capacity. The camera, light trails, distance and heights do not measure physical locations, bandwidth or encryption state.
- [noto-fa.woff](noto-fa.woff) is an Arabic-script subset of Noto Sans Arabic. Its attribution and SIL Open Font License are in [FONT-LICENSE.txt](FONT-LICENSE.txt).

### مرور پروندهٔ محلی
در [مرورگر محلی](./review.html) یک نمونهٔ مصنوعی قرار دارد. در صورت داشتن خروجی خصوصی سازگار با این نمایشگر می‌توان آن را با انتخاب فایل و بدون بارگذاری روی سرور مرور کرد. این صفحه فاقد وابستگی به سرویس بیرونی است و سیاست امنیتی مرورگر اجازهٔ ارتباط برنامه با سرور را نمی‌دهد. روی دادهٔ حساس، نسخهٔ آفلاین ذخیره‌شده روی دستگاه مورداعتماد را به کار ببرید. نمایشگر ساختار فایل را کنترل می‌کند. اصالت محتوای انتخابی باید جداگانه بررسی شود.
