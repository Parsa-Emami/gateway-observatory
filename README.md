# Gateway Observatory · رصدخانهٔ دروازه

یک نمایش سه‌بعدی و تعاملی به زبان فارسی برای بررسی پذیرش درخواست‌ها در دروازهٔ اینترنت اشیا. شبیه‌ساز، صف، اشغال جایگاه، تأخیر آمادگی و پاسخ دو خدمت منطقی را در زمان مدل نشان می‌دهد. تمام داده‌ها در مرورگر و با بذر انتخابی ساخته می‌شوند.

**دامنهٔ استفاده** — این ابزار آموزشی است. ترافیک واقعی، داده یا متن خصوصی، کلید، مدل آموزش‌دیده و نتایج اندازه‌گیری پژوهش در آن وجود ندارد. تبادل TLS انجام نمی‌شود. مهلت، ظرفیت، مسیرها و زمان‌ها در مدل تعریف شده‌اند. هیچ عددی از این صفحه را به‌عنوان نتیجهٔ آزمایش واقعی یا شاهد برتری یک روش گزارش نکنید.

## اجرای نمایش

پس از استخراج تمام پوشه، `index.html` را در مرورگر به‌روز باز کنید. وابستگی خارجی، ساخت پروژه، نصب کتابخانه یا اتصال شبکه لازم نیست. روی GitHub Pages ریشهٔ مخزن را به‌عنوان پوشهٔ انتشار تعیین کنید.

1. نمای اولیه حوالی هجوم اول را نشان می‌دهد. برای بازپخش از صفر، «اجرای دوباره» را بزنید. با ترجیح سیستمی کاهش حرکت، پخش اولیه مکث می‌کند.
2. برای چرخش تصویر از کشیدن یا جهت‌نماهای صفحه‌کلید روی صحنه استفاده کنید. با دکمه‌های مثبت و منفی، بزرگ‌نمایی را تغییر دهید. برای خروج از حالت بزرگ، کلید Escape را بزنید.
3. از فهرست «بازرسی گره» یک حسگر یا دروازه را باز کنید. انتخاب رویداد، ساعت را در زمان آن رویداد متوقف می‌کند. چند رویداد ممکن است در یک میلی‌ثانیه رخ دهند. دکمهٔ گام، ساعت را تا اولین زمان متمایز بعدی جلو می‌برد.
4. «مقایسه» خروجی هر هفت سیاست را روی ورودی یکسان تا پایان اجرا نشان می‌دهد. در هر دو مقایسهٔ صف، حساسیت به ۲۴ بذر پیاپی را بررسی کنید. پراکندگی بذرها به دامنهٔ توزیع‌های مصنوعی محدود است.
5. «کد روش‌ها» تابع مورد استفاده در همان اجرا را نمایش می‌دهد. «دریافت داده» پروندهٔ JSON حاوی رویدادهای کامل سیاست انتخابی و خلاصهٔ همهٔ سیاست‌ها را ذخیره می‌کند. این خروجی از زمان جاری پخش مستقل است.

## Reproduction

- Open `index.html` directly, or serve the directory with `python3 -m http.server 8000 --bind 127.0.0.1`.
- Run `node tests.cjs` in a current Node runtime. No package installation is required.
- See [MODEL.md](MODEL.md) for timing, policy definitions, synthetic workload construction, invariants and limitations. The educational policies are not production security mechanisms.
- [simulation.js](simulation.js) implements deterministic discrete events. [visual.js](visual.js) uses a perspective camera, projected 3D geometry, local Canvas rendering, a playback clock and SVG charts. [design.css](design.css) provides the responsive RTL layout.
- The two echo endpoints share the same modeled capacity. The camera, light trails, distance and heights do not measure physical locations, bandwidth or encryption state.
- [noto-fa.woff](noto-fa.woff) is an Arabic-script subset of Noto Sans Arabic. Its attribution and SIL Open Font License are in [FONT-LICENSE.txt](FONT-LICENSE.txt).
