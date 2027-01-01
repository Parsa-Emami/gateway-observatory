# مدل آموزشی دروازه

هر رویداد با استفاده از بذر و الگوی بار، در حافظهٔ مرورگر ساخته می‌شود. سه دور اجرا در هر الگو داریم. در هر دور هر حسگر یک‌ بار درخواست می‌فرستد. برای مقایسهٔ هفت روش، زمان درخواست‌ها، تأخیرها و حجم کار برای همه یکسان است. دو خدمت تصویری مقصدهای منطقی هستند. محاسبات، زمان واقعی شبکه یا اجرای واقعی TLS را اندازه نمی‌گیرند.

نرخ موفقیت در پایان اجرا برابر است با تعداد پاسخ‌های معتبرِ فرضی در مهلت ۹۵ میلی‌ثانیه تقسیم بر همهٔ درخواست‌ها، از جمله موارد رد یا منقضی. هنگام پخش، صورت و مخرج فقط تا همان لحظه محاسبه می‌شوند و درخواست‌های منتظر هم در مخرج هستند. صدک ۹۵ فقط زمان پاسخ‌های دریافت‌شده را خلاصه می‌کند. بالا بودن نرخ موفقیت همراه با صدک نسبتاً بالا می‌تواند حاصل پاسخ‌گویی به حسگرهای کند باشد.

## تفاوت روش‌ها

| روش | تصمیم در مدل آموزشی |
| --- | --- |
| B0 | ده جایگاه و زمان‌سنج ثابت، بدون انتظار برای ظرفیت |
| B1 | برنامه‌ریز آموزشی با حق وتوی گزینهٔ کوتاه در صورت نامطمئن بودن پایش |
| B3 | همان برنامه‌ریز با حذف وتو و حفظ بازگشت ایمن در نبود داده |
| B10 | فرصت کوتاه برای ظرفیت و زمان‌سنج وابسته به بار و سابقهٔ اخیر |
| FIFO60 | انتظار تا پیش از سن ۶۰ میلی‌ثانیه و اولویت ترتیب انتشار |
| B11 | همان محدودیت صف با شرط مشاهدهٔ آمادگی برای استفاده از جایگاه |
| B13 | اولویت محدود برای اولین مشاهدهٔ دیرهنگام با اجبار به رعایت نوبت پس از هر سبقت |

در B13، سن نخستین مشاهدهٔ آمادگی حتی هنگام اشغال همهٔ جایگاه‌ها ثبت می‌شود. اگر پذیرش قبلی از قدیمی‌ترین درخواست آماده سبقت نگرفته باشد، قدیمی‌ترین درخواست آماده با سن نخستین مشاهدهٔ حداقل ۲۴ میلی‌ثانیه در اولویت است. انتخاب همان درخواست نخست در صف آماده‌ها، سبقت محسوب نمی‌شود. پس از سبقت، پذیرش بعدی دقیقاً از قاعدهٔ B11 پیروی می‌کند. انقضا یا ورود یک عضو این قید را تغییر نمی‌دهد.

در این مولد، سن مشاهده برای گروه سریع ۴ تا ۹ و برای گروه کند ۲۶ تا ۴۶ میلی‌ثانیه است. این بازه‌ها هم‌پوشانی ندارند. آستانهٔ ۲۴ میلی‌ثانیه در نتیجه گروه‌های مصنوعی را کاملاً جدا می‌کند، هرچند روش به برچسب گروه دسترسی ندارد. در شبکه‌ای که تأخیر مشاهده و تأخیر اولیه با هم تداخل دارند، چنین تفکیکی قابل فرض نیست. B13 فقط فرضیه‌ای برای آزمایش تکمیلی است.

برای سنجش نقش آمادگی، B11 را با FIFO60 مقایسه کنید. تفاوت با B10 هم‌زمان فاصلهٔ انتظار و قاعدهٔ تصمیم را تغییر می‌دهد. آمادگی به معنی احراز هویت نیست. دو الگوی «هجوم ناگهانی» و «اختلال پایش» تقویم یکسان دارند. تفاوت آن‌ها در اعتبار و سن گزارش پایش است. این تغییر نباید نتیجهٔ روش‌هایی را که اصلاً از این گزارش استفاده نمی‌کنند تغییر دهد.

رویدادهای این صفحه برای آموزش سازوکار زمان‌بندی ساخته می‌شوند. از این مقادیر برای استنتاج تجربی، تأیید برتری، ارزیابی امنیت یا گزارش نتیجهٔ پایان‌نامه استفاده نکنید.

# Reproducing the model

Open the site offline or use Node with no installed dependencies. The following example reads only the included JavaScript file.

```js
const Lab = require('./simulation.js')
const input = {n: 200, scenario: 'burst', seed: 73}
const run = Lab.run({...input, method: 'B11'})
console.table(run.decisions)
console.table(Lab.at(run, 250).events)
console.table(Lab.compare(input))
console.table(Lab.sensitivity(input, 24))
console.table(Lab.sensitivity(input, 24, 'B13', 'B11'))
```

The browser exposes the same API as `window.Lab`. The seed is an unsigned 32-bit integer. The browser limits the selection to 100 or 200 sensors. The engine also accepts smaller counts for testing. Times below are model milliseconds.

### Workload contract

- A seeded integer recurrence fixes the permutation of sensors, delays, service durations and routing before any policy is selected. Each of three rounds presents one new request per sensor. Request IDs follow planned release order. A sensor ID can appear once per round. The next round starts 160 ms after the last offer of the previous round, allowing a full drain.
- In steady mode nominal spacing is 4 ms. Slow mode uses 3.6 ms spacing and raises the chance of a delayed first message from 17% to 62%. The burst and telemetry modes use 3.6 ms spacing outside the middle half. In that half the clock advances by 6 ms every sixth index, creating grouped releases, and delay probability rises to 36%. Nominal timestamps are rounded down to whole milliseconds.
- The first message delay is 1–5 or 26–46 ms. A delay of at least 24 ms defines the diagnostic slow subgroup. The gateway sees a connection after a modeled 4–9 ms uplink. Data become readable at the later of connection arrival and first-message time. A queued request can wait for data without occupying an active worker.
- After admission, a handshake needs 8–17 ms of work once data are available. Logical service takes 4–9 ms. A response spends 6–11 ms on the return path with a one-in-sixteen chance of 14 ms additional delay. The route label 1 or 2 identifies a drawn service endpoint. Neither has a second independent queue or a physical host. Both draw from the same gateway capacity.
- No packet traces, real devices, secret material, cryptographic operations, external lookups, trained coefficients or real measurements are used. Every synthetic offer represents a legitimate request. A completed simulated echo is assumed valid. Timing distributions, scheduling approximations and logical routes are teaching choices. They have no calibration to specific hardware or a deployed gateway.

### Scheduler contract

- B0 allows ten active jobs and a 100 ms handshake. A full pool refuses the offer at arrival. B1 and B3 can also select six slots with a 100 ms budget, or ten slots with 26 ms. These three policies have no waiting buffer.
- The B1/B3 planner is a transparent teaching heuristic with invented dimensionless scores. In ascending preference by cost, wide costs pressure, steady costs twice pressure minus 29, and short costs 54. Ties favour the earlier listed action. B1 can choose short only when pressure is at least 60, uncertainty at most 25 and drift at most 30. B3 skips this veto. Both revert to wide if the simulated report is invalid or older than 150 ms. This illustrates information flow without reproducing a trained planner or estimating its accuracy.
- B10 uses an idealized wait until just before age 16 ms. At admission a missing or stale probe above 50 ms gives a 100 ms timer. Otherwise, if a worker finished with a handshake timeout or handshake duration of at least 49 ms in the preceding 58 ms, the timer is 100 ms below six occupied slots and 58 ms otherwise. Without that signal it is 54 ms from seven occupied slots and 58 ms below seven. The event engine approximates waiting with a release-ordered list. It models no lock overhead.
- FIFO60 and B11 share ten active slots, 48 pending entries, expiry at age 60 ms from the original release and a 58 ms handshake budget from admission. A full queue refuses arrivals. FIFO60 can occupy capacity before the first message. B11 dispatches the oldest released request among readable entries. Neither selector gets the slow label or future work. Jobs expire before dispatch at the age boundary.
- B13 shares B11's limits. A waiting request records its first observed readability age, even when all slots are occupied. When the preceding actual take did not bypass the first readable candidate, select the earliest released readable request whose first observed age is at least 24 ms if present. Fall back to B11 otherwise. Count a bypass only when the selected request differs from the B11 choice on the same queue. The next actual take must then use B11. Refusals, expiries and scans with no take leave the flag unchanged. Within-round dispatch sequence numbers disambiguate simultaneous takes. Each new round starts with an empty queue and a cleared flag.
- The selector never receives the injected delay or subgroup. Nevertheless the generated fast and slow ranges are disjoint. Observed ages of 4–9 and 26–46 ms do not overlap. The 24 ms cutoff is therefore a perfect proxy for these synthetic classes. Delayed observation, jitter and overlapping first-message distributions can break this equivalence elsewhere. Score both subgroups and the overall total. Any gain for delayed offers can shift losses onto other clients.
- At each tick workers finish, expired queue entries leave, new arrivals are processed and pending jobs dispatch. Release order breaks priority ties using request ID. The display sorts same-tick events by ID then by stage for readability. Zero-duration queue steps can appear in the event log without an animated pause.
- A worker is held from admission to the end of service or handshake timeout. Time in the return path still counts against the end-to-end deadline. A handshake that ends exactly at its timer succeeds. A response at exactly 95 ms from release counts as timely.

### Reading the outputs

Each offer terminates exactly once as `ok`, `late`, `drop` or `expired`. The latter distinguishes wait expiry and handshake timeout via `cause`. The live snapshot at time t returns all active requests and at most the last 15 observed events. The active objects retain their precomputed trajectories for replay. No scheduling decision consumes future trajectory fields. The five playback stages are `uplink`, `queue`, `tls`, `server` and `return`. Playback speed and camera position do not enter the simulation.

Rates use all released requests through the snapshot, including unresolved ones. End-of-run slow rates use only offers in the slow subgroup. P95 uses the nearest rank among completed replies, including late replies. Rates or quantiles with no denominator have a numeric sentinel of zero in the API. Check `slowTotal` or `ok + late` before displaying them.

`Lab.sensitivity(input, count)` pairs B11 with FIFO60 on the same work for 1 to 128 consecutive seeds, wrapping at the 32-bit boundary. Optional third and fourth arguments specify the left and right policies, for example B13 minus B11. It returns the minimum, median, maximum and sign counts of differences in percentage points, separately for all and delayed offers. Seeds with no slow offers are skipped for the delayed summary. This describes sensitivity to the chosen generator. It cannot establish statistical significance, quantify site variability, or predict real traffic.

### Tests

Run `node tests.cjs`. The test matrix uses 1, 100 and 200 sensors, four scenarios, three seeds and seven policies. Checks cover browser and Node parity, matched inputs, invalid options, stale telemetry, admission order, timer bounds, worker capacity, queue limits, event conservation, the 95 ms boundary, percentile denominators, seek consistency and paired seed summaries. Independent replay reconstructs the B13 candidate list on every actual take. Boundary probes decouple first observation from dummy labels. Four deliberate alterations must fail verification, including an incorrect reset on expiry.
