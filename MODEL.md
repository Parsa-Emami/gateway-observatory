# شبکهٔ زنده و آزمایش صف

## دو مسیر پایش زنده

روی سایت عمومی، پردازشگر وب از هر حسگر مجازی شمارهٔ توالی و یک مقدار مصنوعی دریافت می‌کند. اگر شماره و مقدار با آخرین پیام پذیرفته‌شده برابر باشند، پاسخ مجدد داده می‌شود. شمارهٔ قدیمی، فاصلهٔ بیش از چهار یا جهش بیش از دوازده واحد نسبت به آخرین مقدار پذیرفته‌شده به قرنطینه می‌انجامد. در این مثال تنها پیام پذیرفته‌شده سابقه را جلو می‌برد. این قاعدهٔ آموزشی بدون آموزش مدل اجرا می‌شود. در حالت محلی، تصمیم‌ها از فرایند بیرونی می‌آیند و در مرورگر دوباره محاسبه نمی‌شوند.

### Stream contract and scope

On public pages the worker receives no event labels. The client walks the sensor indices by a stride of 73 modulo 100 or 200, with one outstanding request per client. Every message is generated at runtime. The four arrival modes use one message per nominal 55 ms, eight per 290 ms, four per 56 ms or a variable count and delay. Rendering, platform load and background throttling change the achieved rate. Frames in the display are delayed for visibility after completion, including both directions for successful messages. The split between reply A and B is by sensor parity. At most 120 recent paths are drawn concurrently. Each active arc at the gateway represents up to five displayed paths, capped at ten arcs. This visual encoding does not measure actual slot occupancy.

The optional local lab adapter serves these same static files. With HTTP host 127.0.0.1 and query parameter `live=tls` only, the page instead opens an EventSource to `/events` on its own origin. Each unnamed SSE message contains one JSON record with the following fields.

| Field | Meaning |
|---|---|
| id | Increasing nonnegative integer per stream |
| sensor | Virtual sensor identifier from 1 through 200 |
| seq, value | Integer sequence and synthetic sensor value |
| decision | pass, hold or cached |
| reason | normal, jump, stale, retry, drift or invalid |
| ts | Sender event time in epoch milliseconds |
| latency_ms | Application round trip in milliseconds |
| energy_j, power_w | Package energy since the first valid read and corresponding average power, or both null |

Only validated numeric fields and known labels are used. The view discards malformed or out-of-order records. Gateway inspection displays the count of discarded records plus sequence gaps, so these may count the same missing event twice. It is a diagnostic count. The live rate counts messages received by the page in the previous second. The plot uses non-overlapping one-second bins, including the current partial second. P95 is the nearest-rank percentile of the latest 500 round trips, or all observations if fewer. Cumulative totals restart on stream reconnection. Endpoints, units and denominators differ from the simulation below. Neither execution path observes external network users or traffic.

## مدل آموزشی آزمایش صف

هر رویداد با استفاده از بذر و الگوی بار، در حافظهٔ مرورگر ساخته می‌شود. سه دور اجرا در هر الگو داریم. در هر دور هر حسگر یک‌ بار درخواست می‌فرستد. برای مقایسهٔ ده روش، زمان درخواست‌ها، تأخیرها و حجم کار برای همه یکسان است. دو خدمت تصویری مقصدهای منطقی هستند. محاسبات، زمان واقعی شبکه یا اجرای واقعی TLS را اندازه نمی‌گیرند.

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
| Shadow | محاسبهٔ شاخص فشار و انتخاب با سن آمادگی تحت قید زمانی |
| Guard | بازسازی فهرست آماده‌ها پس از هر پذیرش و حفظ سر صف آمادهٔ مسن‌تر با سقف ۳۲ میلی‌ثانیه |
| Active | به‌کارگیری شاخص تأخیر با همان قیدهای نوبت و انتظار |

در دو روش فعال و سایه، عمر نخستین دادهٔ آماده از زمان عرضه، تعداد بایت حاضر، تعداد منتظران و شمار جایگاه‌های اشغال‌شده فقط در نخستین مشاهده ثبت می‌شوند. این مدل آموزشی عمداً از اعداد نمایشی استفاده می‌کند. برای مشاهدهٔ دارای دست‌کم یک بایت، سن ۲۴ میلی‌ثانیه یا بیشتر دو امتیاز می‌گیرد. سن ۱۴ تا ۲۳ یک امتیاز می‌گیرد. وجود هفت متقاضی در صف یا هفت جایگاه اشغال‌شده یک امتیاز دیگر دارد. در روش فعال، دو امتیاز برای نامزد شدن کافی است. در حالت سایه فقط سن دست‌کم ۲۴ ملاک نامزدی است.

در هر دو حالت، پس از سبقت یا برای سر صف آماده با سن دست‌کم ۴۳ میلی‌ثانیه، ترتیب عادی حفظ می‌شود. نامزد نمی‌تواند بیش از ۹ میلی‌ثانیه دیرتر از سر صف آماده عرضه شده باشد. این مقایسه، خطر تأخیر را به‌صورت آموزشی نمایش می‌دهد. شناسایی نفوذ، خواندن محتوای پیام و استخراج واقعی ویژگی‌ها در این مدل انجام نمی‌شود.

در B13، سن نخستین مشاهدهٔ آمادگی حتی هنگام اشغال همهٔ جایگاه‌ها ثبت می‌شود. اگر پذیرش قبلی از قدیمی‌ترین درخواست آماده سبقت نگرفته باشد، قدیمی‌ترین درخواست آماده با سن نخستین مشاهدهٔ حداقل ۲۴ میلی‌ثانیه در اولویت است. انتخاب همان درخواست نخست در صف آماده‌ها، سبقت محسوب نمی‌شود. پس از سبقت، پذیرش بعدی دقیقاً از قاعدهٔ B11 پیروی می‌کند. انقضا یا ورود یک عضو این قید را تغییر نمی‌دهد.

در این مولد، سن مشاهده برای گروه سریع ۴ تا ۹ یا ۱۴ تا ۲۲ و برای گروه کند ۲۶ تا ۴۶ میلی‌ثانیه است. این بازه‌ها هم‌پوشانی ندارند. آستانهٔ ۲۴ میلی‌ثانیه در نتیجه گروه‌های مصنوعی را کاملاً جدا می‌کند، هرچند روش به برچسب گروه دسترسی ندارد. در شبکه‌ای که تأخیر مشاهده و تأخیر اولیه با هم تداخل دارند، چنین تفکیکی قابل فرض نیست. B13 فقط فرضیه‌ای برای آزمایش تکمیلی است.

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
- The new four- and eight-offer groups recur every 7 ms. In overload, eight offers are scheduled per 3 ms. Shift uses 3.6 ms steps except in the middle third, where a 7 ms step occurs after every eighth global position. Partial groups can occur at the transitions. The chance of a slow first message is 36% for grouped arrivals. Among the remaining grouped arrivals a third are assigned an intermediate 14–22 ms delay. The four original presets preserve the original random stream and time sequence.
- The first message delay is 1–5, 14–22 or 26–46 ms. A delay of at least 24 ms defines the diagnostic slow subgroup. The gateway sees a connection after a modeled 4–9 ms uplink. Data become readable at the later of connection arrival and first-message time. A queued request can wait for data without occupying an active worker.
- After admission, a handshake needs 8–17 ms of work once data are available. Logical service takes 4–9 ms. A response spends 6–11 ms on the return path with a one-in-sixteen chance of 14 ms additional delay. The route label 1 or 2 identifies a drawn service endpoint. Neither has a second independent queue or a physical host. Both draw from the same gateway capacity.
- No packet traces, real devices, secret material, cryptographic operations, external lookups, trained coefficients or real measurements are used. Every synthetic offer represents a legitimate request. A completed simulated echo is assumed valid. Timing distributions, scheduling approximations and logical routes are teaching choices. They have no calibration to specific hardware or a deployed gateway.

### Scheduler contract

- B0 allows ten active jobs and a 100 ms handshake. A full pool refuses the offer at arrival. B1 and B3 can also select six slots with a 100 ms budget, or ten slots with 26 ms. These three policies have no waiting buffer.
- The B1/B3 planner is a transparent teaching heuristic with invented dimensionless scores. In ascending preference by cost, wide costs pressure, steady costs twice pressure minus 29, and short costs 54. Ties favour the earlier listed action. B1 can choose short only when pressure is at least 60, uncertainty at most 25 and drift at most 30. B3 skips this veto. Both revert to wide if the simulated report is invalid or older than 150 ms. This illustrates information flow without reproducing a trained planner or estimating its accuracy.
- B10 uses an idealized wait until just before age 16 ms. At admission a missing or stale probe above 50 ms gives a 100 ms timer. Otherwise, if a worker finished with a handshake timeout or handshake duration of at least 49 ms in the preceding 58 ms, the timer is 100 ms below six occupied slots and 58 ms otherwise. Without that signal it is 54 ms from seven occupied slots and 58 ms below seven. The event engine approximates waiting with a release-ordered list. It models no lock overhead.
- FIFO60 and B11 share ten active slots, 48 pending entries, expiry at age 60 ms from the original release and a 58 ms handshake budget from admission. A full queue refuses arrivals. FIFO60 can occupy capacity before the first message. B11 dispatches the oldest released request among readable entries. Neither selector gets the slow label or future work. Jobs expire before dispatch at the age boundary.
- B13 shares B11's limits. A waiting request records its first observed readability age, even when all slots are occupied. When the preceding actual take did not bypass the first readable candidate, select the earliest released readable request whose first observed age is at least 24 ms if present. Fall back to B11 otherwise. Count a bypass only when the selected request differs from the B11 choice on the same queue. The next actual take must then use B11. Refusals, expiries and scans with no take leave the flag unchanged. Within-round dispatch sequence numbers disambiguate simultaneous takes. Each new round starts with an empty queue and a cleared flag.
- The selector never receives the injected delay or subgroup. Nevertheless the generated fast and slow ranges are disjoint. Observed ages of 4–9 or 14–22 versus 26–46 ms do not overlap. The 24 ms cutoff is therefore a perfect proxy for these synthetic classes. Delayed observation, jitter and overlapping first-message distributions can break this equivalence elsewhere. Score both subgroups and the overall total. Any gain for delayed offers can shift losses onto other clients.
- Shadow and Active use the same 10 / 48 / 60 / 58 limits as B11. At the first observable tick before admission, snapshot age since offer, synthetic byte count, queue depth including the focal request, and busy slots. A separate seeded stream supplies byte counts of 24–76 or 192–896. Positive availability is required, and content is never modeled. First-read ages below 14, 14–23 and at least 24 contribute 0, 1 and 2 points respectively. At least seven occupied slots or seven pending offers add one point. Active selects the oldest eligible readable candidate with two points or more. Shadow logs the score and uses age of at least 24 ms for candidacy. The first readable offer is the fallback. Neither policy permits consecutive bypasses, a jump over an inert head, a bypass at head age 43 or above, or a release gap above 9 ms. No inert holds are generated in these teaching workloads. All parameters illustrate concepts and do not claim to reproduce a particular measured gateway.
- For each admission in either new policy the export records both choices on the same state. A bypass means skipping the earliest readable offer. A change means the actual choice differs from Shadow on that state. A change may cancel a would-be bypass. Playback ticks show times when the two choices would differ. Comparison bars use separate complete trajectories, including how earlier actions affect later states.
- At each tick workers finish, expired queue entries leave, new arrivals are processed and pending jobs dispatch. Release order breaks priority ties using request ID. The display sorts same-tick events by ID then by stage for readability. Zero-duration queue steps can appear in the event log without an animated pause.
- A worker is held from admission to the end of service or handshake timeout. Time in the return path still counts against the end-to-end deadline. A handshake that ends exactly at its timer succeeds. A response at exactly 95 ms from release counts as timely.

### Reading the outputs

Each offer terminates exactly once as `ok`, `late`, `drop` or `expired`. The latter distinguishes wait expiry and handshake timeout via `cause`. The live snapshot at time t returns all active requests and at most the last 15 observed events. The active objects retain their precomputed trajectories for replay. No scheduling decision consumes future trajectory fields. The five playback stages are `uplink`, `queue`, `tls`, `server` and `return`. Playback speed and camera position do not enter the simulation.

Rates use all released requests through the snapshot, including unresolved ones. End-of-run slow rates use only offers in the slow subgroup. P95 uses the nearest rank among completed replies, including late replies. Rates or quantiles with no denominator have a numeric sentinel of zero in the API. Check `slowTotal` or `ok + late` before displaying them.

`Lab.sensitivity(input, count)` pairs B11 with FIFO60 on the same work for 1 to 128 consecutive seeds, wrapping at the 32-bit boundary. Optional third and fourth arguments specify the left and right policies, for example B13 minus B11. It returns the minimum, median, maximum and sign counts of differences in percentage points, separately for all and delayed offers. Seeds with no slow offers are skipped for the delayed summary. This describes sensitivity to the chosen generator. It cannot establish statistical significance, quantify site variability, or predict real traffic.

### Tests

Run `node tests.cjs`. The test matrix uses 1, 100 and 200 sensors, eight scenarios, three seeds and ten policies. Checks cover browser and Node parity, matched inputs, invalid options, stale telemetry, admission order, timer bounds, worker capacity, queue limits, event conservation, the 95 ms boundary, percentile denominators, seek consistency and paired seed summaries. Independent replay reconstructs the B13 candidate list on every actual take. Boundary probes decouple first observation from dummy labels. Four original deliberate alterations must fail verification, including an incorrect reset on expiry.

Additional tests reconstruct each synthetic feature observation and both constrained choices, check pressure, byte and timing boundaries and reject three altered feature records.


### Guard and its matched contrast

The Guard selector rebuilds the ready set on each grant with the normal ten slots and 48 waiting positions. After a jump, when the first ready request has age at least 32 ms, or when that first request already has observed readiness age of at least 24 ms, select the first ready request. Otherwise allow the earliest ready candidate whose first readiness was observed at age 24 ms or later, with release gap at most 12 ms. The age rules imply an actual eligible release gap strictly below 8 ms. The 12 ms bound is retained to explain the rule and cannot independently prevent a jump here. The engine has no inert head requests. Calendar time is discrete and does not advance on a zero-cost readiness refresh. The generator does not emulate OS polling latency. The synthetic slow group has a disjoint delay range. The Guard scheduling rule uses observed timing, never the hidden label, and does not read the auxiliary pressure flag.

For Guard only, the alternate candidate stored on the same queue is the Guard choice and the reference is B13. The slow-load panel compares separate complete runs. It uses each scenario with the current seed and population. An optional sensitivity display counts median slow-rate differences and signs over 24 consecutive seeds. The demo does not import empirical estimates.

### Independent application monitoring and energy arithmetic

Only synthetic service arrivals are passed to a seeded two-channel message generator. Each channel starts at checkpoint zero. Accept an increment of one to four, inclusive. On any other increment, preserve the checkpoint and either log the message or isolate it in this display. A hidden content fault still advances the valid sequence and is missed. The eligibility rule cannot see the fault marker. Counts in the panel run through the selected message. Automatic presentation advances one message every 470 ms, independent of model time. Local message examples are generated after queue replay and cannot change the simulated queue results. The downloaded JSON includes this educational stream separately.

No energy measurements are available in the browser. The independent calculator uses three constructed CPU-package samples at 0, 2 and 5 seconds. The first window is idle and the second is active. It requires finite increasing timestamps and strictly increasing microjoule counter samples on the same package. Missing, reset or invalid examples return null. Example counter readings of 2, 16 and 61 joules give 7 W idle, 15 W active and 24 J above baseline. No conversion from CPU time is performed. Values do not represent wall power, live telemetry, process attribution or performance evidence.
