'use strict';
// Offline verification. Run with "node tests.cjs" in this directory.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const Lab = require('./simulation.js');

const browser = {};
vm.runInNewContext(fs.readFileSync(require.resolve('./simulation.js'), 'utf8'), browser);
assert.equal(JSON.stringify(browser.Lab.run()), JSON.stringify(Lab.run()));
assert.deepEqual(Lab.run(), Lab.run());
assert.notDeepEqual(Lab.run({seed: 1}).requests, Lab.run({seed: 73}).requests);
assert.equal(Lab.run().synthetic, true);
assert.deepEqual(Lab.methods, ['B0','B1','B3','B10','FIFO60','B11','B13','Shadow','Active']);
for (const args of [{n:0}, {n:201}, {n:NaN}, {seed:-1}, {seed:4294967296},
  {method:'constructor'}, {method: '__proto__'}, {scenario:'online'}]) {
  assert.throws(() => Lab.run(args), RangeError);
}
assert.throws(() => Lab.code('undefined'), RangeError);
assert.throws(() => Lab.at(Lab.run(), NaN), TypeError);

const work = r => r.requests.map(q => [
  q.id, q.dev, q.start, q.arrival, q.ready, q.delay, q.work, q.firstBytes, q.service, q.down, q.server
]);

// Verify replies and residency from raw per-offer timestamps.
function inspect(r, withQueue = false) {
  const {requests: rows, n, summary: s, method} = r;
  assert.equal(rows.length, n * 3);
  assert.equal(r.decisions.length, 3);
  const counts = {ok:0, late:0, drop:0, expired:0};
  const elapsed = [];
  const occupancy = new Int16Array(r.duration + 1);
  const waiting = new Int16Array(r.duration + 1);
  const terminals = new Map();
  let slow = 0, slowOk = 0, prior = -1;
  for (const e of r.events) {
    assert.ok(e.t >= prior && e.t <= r.duration);
    prior = e.t;
    assert.equal(rows[e.id-1].dev, e.dev);
    if (Object.hasOwn(counts, e.type)) {
      assert.ok(!terminals.has(e.id));
      terminals.set(e.id, e);
    }
  }
  assert.equal(terminals.size, rows.length);
  for (const round of [1,2,3]) {
    const unique = new Set(rows.filter(q => q.round === round).map(q => q.dev));
    assert.equal(unique.size, n);
    assert.equal(Math.min(...unique), 1);
    assert.equal(Math.max(...unique), n);
  }
  for (const [index,q] of rows.entries()) {
    assert.equal(q.id, index+1);
    assert.ok(q.start >= (rows[index-1]?.start ?? 0));
    assert.equal(q.end - q.start, q.latency);
    assert.equal(q.end, terminals.get(q.id).t);
    assert.equal(q.status, terminals.get(q.id).type);
    assert.equal(q.slow, q.ready - q.start >= 24);
    assert.ok(q.arrival > q.start && q.end >= q.arrival);
    counts[q.status]++;
    slow += Number(q.slow);
    slowOk += Number(q.slow && q.status === 'ok');
    for (let t=q.arrival; t<(q.admit ?? q.end); t++) waiting[t]++;
    if (q.admit === null) {
      assert.ok(q.finish === null && q.serverAt === null && q.release === null);
      assert.ok(q.status === 'drop' || q.cause === 'wait');
      if (q.cause === 'wait') assert.equal(q.latency, method === 'B10' ? 16 : 60);
      continue;
    }
    assert.ok(q.admit >= q.arrival && q.admit < q.end);
    if (['B11','B13','Shadow','Active'].includes(method)) assert.ok(q.admit >= q.ready);
    if (method === 'B10') assert.ok(q.admit - q.start < 16);
    if (['B11','FIFO60','B13','Shadow','Active'].includes(method)) {
      assert.ok(q.admit - q.start < 60);
      assert.equal(q.timer, 58);
      if (withQueue && method !== 'B13' && method !== 'Active' && method !== 'Shadow') {
        // Reconstruct competitors from observed endpoint intervals.
        const skipped = rows.slice(0, index).filter(x => x.arrival <= q.admit &&
          x.end > q.admit && (x.admit === null || x.admit > q.admit) &&
          (method === 'FIFO60' || x.ready <= q.admit));
        assert.equal(skipped.length, 0, 'older eligible offer bypassed');
      }
    }
    if (['B0','B1','B3'].includes(method)) assert.equal(q.admit, q.arrival);
    for (let t=q.admit; t<q.release; t++) {
      occupancy[t]++;
      assert.ok(occupancy[t] <= q.slots && q.slots <= 10);
    }
    const handshake = Math.max(q.admit, q.ready) + q.work;
    if (handshake > q.admit + q.timer) {
      assert.equal(q.cause, 'handshake');
      assert.equal(q.end, q.admit + q.timer);
      assert.equal(q.finish, null);
    } else {
      assert.equal(q.serverAt, handshake);
      assert.equal(q.release, q.serverAt + q.service);
      assert.equal(q.finish, q.release + q.down);
      assert.equal(q.finish, q.end);
      assert.equal(q.status, q.latency <= 95 ? 'ok' : 'late');
      elapsed.push(q.latency);
    }
  }
  assert.equal(s.bypasses, rows.filter(q => q.bypassed).length);
  if (method !== 'B13' && method !== 'Active' && method !== 'Shadow') assert.equal(s.bypasses, 0);
  if (['Shadow','Active'].includes(method)) {
    let possible = 0, flagged = 0, samples=0;
    for (const q of rows) {
      const when = Math.max(q.ready,q.arrival);
      if (when>=q.end) {assert.ok(!q.readout);continue}
      const o=q.readout;
      const depth=rows.filter(x=>x.arrival<=when && x.end>when && (x.admit===null || x.admit>=when)).length;
      const busy=rows.filter(x=>x.admit!==null && x.admit<when && x.release>when).length;
      assert.equal(o.depth,depth);
      assert.equal(o.occupied,busy);
      assert.equal(o.observedAge,when-q.start);
      assert.equal(o.available,q.firstBytes);
      const target=(when-q.start>=24 || (when-q.start>=14 && Math.max(depth,busy)>=7));
      assert.equal(o.flag,target);
      flagged+=Number(target);samples++;
    }
    for (const round of [1,2,3]) {
      const group = rows.filter(x=>x.round === round);
      let prior = false;
      for (const q of group.filter(x=>x.dispatch).sort((a,b)=>a.dispatch-b.dispatch)) {
        const t = q.admit;
        const ready = group.filter(x=>x.arrival<=t && x.ready<=t && t<x.end &&
          (!x.dispatch || x.dispatch>=q.dispatch));
        const head = ready[0];
        const contenders = !prior && t-head.start<43 ? ready.filter(x=>x.start-head.start<=9) : [];
        const ref=contenders.find(x=>Math.max(x.ready,x.arrival)-x.start>=24)||head;
        const alt=contenders.find(x=>x.readout.flag)||head;
        assert.equal(q.id, method==='Active' ? alt.id : ref.id);
        const o=q.socket;
        assert.equal(o.head,head.id);
        assert.equal(o.reference,ref.id);
        assert.equal(o.alternative,alt.id);
        assert.equal(o.observed.available,head.firstBytes);
        assert.equal(o.possible,ref.id!==alt.id);
        assert.equal(o.changed,q.id!==ref.id);
        assert.equal(o.lastBonus,prior);
        assert.equal(q.bypassed,q.id!==head.id);
        prior = q.bypassed;
        possible += Number(o.possible);
      }
    }
    assert.equal(s.alternatives,possible);
    assert.equal(s.flagged,flagged);
    assert.equal(s.samples,samples);
    assert.equal(s.changed,method==='Shadow'?0:possible);
  }
  if (method === 'B13') {
    for (const round of [1,2,3]) {
      const clients = rows.filter(q => q.round === round);
      const taken = clients.filter(q => q.admit !== null).sort((a,b)=>a.dispatch-b.dispatch);
      let last = false;
      for (const [index, q] of taken.entries()) {
        assert.equal(q.dispatch, index+1);
        if (index > 0) assert.ok(taken[index-1].admit <= q.admit);
        assert.equal(q.observedAge, Math.max(q.arrival, q.ready) - q.start);
        const present = clients.filter(x => x.arrival <= q.admit && x.ready <= q.admit
          && x.end > q.admit && (x.dispatch === null || x.dispatch >= q.dispatch));
        const fallback = present[0];
        const oldestLate = present.find(x => Math.max(x.arrival,x.ready) - x.start >= 24);
        const expected = last ? fallback : oldestLate || fallback;
        assert.equal(q.id, expected.id, 'independent bounded promotion replay');
        assert.equal(q.bypassed, q.id !== fallback.id);
        assert.ok(!(last && q.bypassed), 'consecutive priority bypass');
        last = q.bypassed;
      }
    }
  }
  assert.equal(s.total, n * 3);
  assert.equal(s.resolved, s.total);
  assert.equal(s.expired, s.waitingExpired + s.handshakeExpired);
  for (const item of Object.keys(counts)) assert.equal(s[item], counts[item]);
  assert.equal(s.slowTotal, slow);
  assert.equal(s.slowOk, slowOk);
  assert.equal(s.rate, counts.ok * 100 / rows.length);
  assert.equal(s.slowRate, slow ? slowOk * 100 / slow : 0);
  elapsed.sort((a,b) => a-b);
  assert.equal(s.p95, elapsed[Math.ceil(0.95 * elapsed.length)-1] ?? 0);
  assert.equal(s.peak, Math.max(...occupancy));
  if (['B11','FIFO60','B13','Shadow','Active'].includes(method)) assert.ok(Math.max(...waiting) <= 48);
  assert.deepEqual(Lab.at(r,r.duration+5).summary, s);
  assert.equal(Lab.at(r,-1).t, 0);

  if (withQueue) {
    for (let t=0.5; t<r.duration; t+=11) {
      const {summary: a, active, events} = Lab.at(r,t);
      assert.equal(a.busy, occupancy[Math.floor(t)]);
      assert.equal(a.queued, waiting[Math.floor(t)]);
      assert.equal(a.total, rows.filter(q => q.start <= t).length);
      assert.equal(a.resolved, rows.filter(q => q.end <= t).length);
      assert.equal(a.ok, rows.filter(q => q.end <= t && q.status === 'ok').length);
      assert.equal(a.resolved + a.pending, a.total);
      assert.equal(a.pending, active.length);
      assert.equal(a.bypasses,rows.filter(q=>q.bypassed && q.admit<=t).length);
      assert.equal(new Set(active.map(q => q.dev)).size, active.length);
      assert.ok(active.every(q => q.progress >= 0 && q.progress < 1));
      assert.equal(a.busy, active.filter(q => ['tls','server'].includes(q.stage)).length);
      assert.equal(a.queued, active.filter(q => q.stage === 'queue').length);
      assert.ok(events.length <= 15 && events.every(e => e.t <= t));
    }
  }
}

let runs = 0, offers = 0;
const allTypes = new Set(), latencies = new Set(), timers = new Set();
for (const seed of [0,73,4294967295]) for (const n of [1,100,200]) {
  for (const scenario of Lab.scenarios) {
    const opts = {seed, n, scenario};
    const common = work(Lab.run(opts));
    const compare = Lab.compare(opts);
    for (const [i, method] of Lab.methods.entries()) {
      const r = Lab.run({...opts,method});
      assert.deepEqual(work(r), common, 'calendars differ by policy');
      assert.deepEqual(r.summary, compare[i]);
      assert.ok(Lab.code(method).includes('function ' + method + '('));
      inspect(r, seed === 73 && n === 200);
      if (scenario === 'telemetry' && ['B1','B3'].includes(method)) {
        assert.ok(r.decisions.slice(1).every(d => d.mode === 'wide'));
      }
      if (scenario === 'telemetry' && method === 'B10') {
        assert.ok(r.requests.filter(q=>q.round>1 && q.admit !== null).every(q=>q.timer===100));
      }
      for (const q of r.requests) {
        if (q.finish !== null) latencies.add(q.latency);
        if (q.timer !== null) timers.add(q.timer);
      }
      for (const e of r.events) allTypes.add(e.type);
      runs++;
      offers += r.requests.length;
    }
  }
  assert.deepEqual(work(Lab.run({n,seed,scenario:'burst'})),
    work(Lab.run({n,seed,scenario:'telemetry'})));
}
assert.deepEqual([...allTypes].sort(), ['admit','drop','expired','late','offer','ok','queue','ready','server']);
assert.deepEqual([...timers].sort((a,b)=>a-b), [26,54,58,100]);
assert.ok(latencies.has(95) && latencies.has(96));
// Regenerate a small seed panel independently via the all-policy comparator.
const panel = Lab.sensitivity({seed:71},5);
for (const [key, metric] of [['all','rate'],['slow','slowRate']]) {
  const diffs = [71,72,73,74,75].map(seed => {
    const m = Lab.compare({seed});
    return m[5][metric] - m[4][metric];
  }).sort((a,b) => a-b);
  const d = panel[key];
  assert.equal(d.count,5);
  assert.deepEqual([d.min,d.median,d.max], [diffs[0],diffs[2],diffs[4]]);
  assert.equal(d.positive + d.negative + d.tie,5);
  assert.equal(d.positive, diffs.filter(x=>x>0).length);
}
const b13Check = Lab.sensitivity({},1,'B13','B11');
const allDefault = Lab.compare();
assert.equal(b13Check.all.median,allDefault[6].rate-allDefault[5].rate);
assert.equal(b13Check.slow.median,allDefault[6].slowRate-allDefault[5].slowRate);
assert.throws(() => Lab.sensitivity({},4,'B14','B11'), RangeError);
assert.throws(() => Lab.sensitivity({},0), RangeError);
assert.throws(() => Lab.sensitivity({},129), RangeError);
// Counterfactual boundary probes on the exact selector displayed by the page.
// Slow labels and injected delays below conflict with first observed readiness.
const select13 = vm.runInNewContext(Lab.code('B13') + '\n B13');
const choices = [
  {readable: true, observedAge: 23, slow: true, delay: 40},
  {readable: false, observedAge: null},
  {readable: true, observedAge: 24, slow: false, delay: 3},
  {readable: true, observedAge: 37}
];
assert.equal(select13(choices,false),choices[2]);
assert.equal(select13(choices,true),choices[0]);
assert.equal(select13([choices[1]],false),undefined);
assert.equal(select13([choices[0]],false),choices[0]);
const replay13 = Lab.run({method:'B13'});
assert.ok(replay13.summary.bypasses > 0);
const altered = replay13.requests.find(q => q.bypassed);
altered.bypassed = false;
replay13.summary.bypasses--;
assert.throws(() => inspect(replay13), assert.AssertionError);
// Negative control. Deliberately reset bonus on wait expiry in an isolated copy.
const broken = {};
vm.runInNewContext(fs.readFileSync(require.resolve('./simulation.js'), 'utf8')
  .replace('close(waiting.shift()', 'lastBonus=false;close(waiting.shift()'), broken);
const corrupt = broken.Lab.run({method:'B13'});
assert.throws(() => inspect(JSON.parse(JSON.stringify(corrupt))), /independent bounded promotion replay/);
const tampered = Lab.run();
tampered.requests[0].end++;
assert.throws(() => inspect(tampered), assert.AssertionError);
const renamed = Lab.run();
renamed.events.pop();
assert.throws(() => inspect(renamed), assert.AssertionError);
console.log('PASS | synthetic only | '+runs+' policy runs | '+offers+' offer outcomes | 4 tamper checks');

const chooser = vm.runInNewContext(Lab.code('Active')+'\nActive');
const a={readable:true,observedAge:5,socket:{flag:false},age:42};
const b={readable:true,observedAge:17,socket:{flag:true},age:33};
const unavailable={readable:false};
const rows=[a,unavailable,unavailable,b];
assert.equal(chooser(rows,false),b);
assert.equal(chooser(rows,true),a);
for(const key of [{age:43},{inert:true}]) {
  const head={...a,...key};
  assert.equal(chooser([head,...rows.slice(1)],false),head);
}
assert.equal(chooser([a,...rows.slice(1,3),{...b,age:32}],false),a);
assert.equal(chooser([unavailable],false),undefined);
const inspectSocket=vm.runInNewContext(Lab.code('Active')+'\ninspectSocket');
assert.equal(inspectSocket(14,4,7,0).flag,true);
assert.equal(inspectSocket(13,4,7,0).flag,false);
assert.equal(inspectSocket(23,4,6,6).flag,false);
assert.equal(inspectSocket(24,0,8,8).flag,false);
for (const scenario of ['four','eight','overload']) {
 const r=Lab.run({scenario,method:'Active'});
 assert.ok(r.summary.bypasses>0);
 const k=scenario==='four'?4:8, period=scenario==='overload'?3:7;
 for (const i of r.requests.filter(x=>x.round===1)) assert.equal(i.start,Math.floor((i.id-1)/k)*period);
 const taken = r.requests.filter(q=>q.bypassed).sort((x,y)=>x.admit-y.admit)[0];
 assert.equal(Lab.at(r,taken.admit-0.01).summary.bypasses,0);
 taken.socket.observed.available=0;
 assert.throws(()=>inspect(r),assert.AssertionError);
}
console.log('PASS | observed inputs, matched shadow, activity gates, group release and 3 feature-tamper controls');
