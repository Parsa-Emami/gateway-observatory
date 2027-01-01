/**
 * Synthetic gateway classroom model. Independent event simulation in integer ms.
 * No sockets, TLS operations, measurement files, third-party libraries or page access.
 * The browser and the Node tests run this same file. See MODEL.md for limitations.
 */
(function (root) {
  'use strict';

  const config = Object.freeze({
    slots: 10, deadline: 95, queue: 48, ttl: 60, timer: 58, rounds: 3
  });
  const methods = Object.freeze(['B0', 'B1', 'B3', 'B10', 'FIFO60', 'B11', 'B13', 'Shadow', 'Active', 'Guard']);
  const scenarios = Object.freeze(['steady', 'burst', 'slow', 'telemetry', 'four', 'eight', 'shift', 'overload']);
  const meta = Object.freeze({
    B0: 'Fixed ten-slot admission and a 100 ms handshake budget.',
    B1: 'Teaching planner. A reliability gate can veto a short timer.',
    B3: 'Same teaching planner without the reliability veto.',
    B10: 'Brief capacity wait and an occupancy-sensitive handshake timer.',
    FIFO60: 'Up to 48 pending. Dispatch by release order regardless of readiness.',
    B11: 'Up to 48 pending. Dispatch the earliest released readable request.',
    Shadow: 'Read the synthetic socket features but retain B11 ordering.',
    Active: 'A toy delay index can trigger one bounded promotion under pressure.',
    Guard: 'One bounded pass, reset the readable set after each grant.',
    B13: 'Prioritize late first readability once, then return to B11 after a bypass.'
  });

  function options(input = {}) {
    const {method = 'B11', n = 200, scenario = 'burst', seed = 73} = input;
    if (!methods.includes(method)) throw new RangeError('Unknown policy');
    if (!scenarios.includes(scenario)) throw new RangeError('Unknown scenario');
    if (!Number.isInteger(n) || n < 1 || n > 200) throw new RangeError('Choose 1–200 devices');
    if (!Number.isInteger(seed) || seed < 0 || seed > 4294967295) throw new RangeError('Unsigned 32-bit seed required');
    return {method, n, scenario, seed};
  }

  // An integer recurrence for reproducible illustrations. No security use.
  function draw(seed) {
    let state = seed;
    return (lo, hi) => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return lo + Math.floor((hi - lo + 1) * state / 4294967296);
    };
  }

  // Create all exogenous work BEFORE applying any policy. Outcomes never affect the RNG.
  function calendar({n, scenario, seed}) {
    const rand = draw(seed);
    // A distinct stream keeps the original workload identical for the first four scenarios.
    const bytes = draw(seed ^ 0xcab07);
    const fixedBatch = ({four:4, eight:8, overload:8})[scenario] || 0;
    const period = scenario === 'overload' ? 3 : 7;
    const rounds = [];
    let base = 0;
    for (let round = 0; round < config.rounds; round++) {
      const jobs = [];
      const devs = Array.from({length: n}, (_, i) => i + 1);
      for (let i = n - 1; i > 0; i--) {
        const j = rand(0, i);
        [devs[i], devs[j]] = [devs[j], devs[i]];
      }
      // A toy, contemporaneous probe. No planner can inspect the next calendar.
      const pulse = scenario === 'burst' || scenario === 'telemetry';
      const probe = {
        pressure: (pulse || fixedBatch || scenario==='shift' ? 73 : scenario === 'slow' ? 67 : 30) + rand(-8, 8),
        uncertainty: (round === 1 ? 38 : 12) + rand(-5, 5),
        drift: (scenario === 'slow' ? 35 : 10) + rand(0, 9),
        age: rand(5, 38),
        valid: !(scenario === 'telemetry' && round === 2)
      };
      if (scenario === 'telemetry' && round === 1) probe.age = 170;
      let tick = base;
      for (let j = 0; j < n; j++) {
        const batch = scenario==='shift' && j>=Math.floor(n/3) && j<Math.floor(2*n/3) ? 8 : fixedBatch;
        const surge = pulse && j >= n * 0.25 && j < n * 0.75;
        const pct = scenario === 'slow' ? 62 : (surge || batch) ? 36 : 17;
        const delayed = rand(1, 100) <= pct;
        const baselineDelay = delayed ? rand(26, 46) : rand(1, 5);
        const delay = batch && !delayed && bytes(1, 3)===1 ? bytes(14,22) : baselineDelay;
        const start = Math.floor(tick);
        jobs.push({
          id: round * n + j + 1, dev: devs[j], round: round + 1,
          slow: delay >= 24, start, delay, ready: start + delay,
          // Teaching value becomes visible only when the first data are ready.
          firstBytes: bytes(1, 5) === 1 ? bytes(24, 76) : bytes(192, 896),
          arrival: start + rand(4, 9), work: rand(8, 17),
          service: rand(4, 9), down: rand(6, 11) + (rand(1, 16) === 1 ? 14 : 0), server: rand(1, 2)
        });
        // Six simultaneous releases in each burst group. Time remains monotone.
        tick += batch ? ((j+1) % batch === 0 ? period : 0) : surge ? (j % 6 === 5 ? 6 : 0) : (scenario === 'steady' ? 4 : 3.6);
      }
      rounds.push({probe, jobs});
      base = jobs.at(-1).start + 160;
    }
    return rounds;
  }

  // These are explanatory surrogates. No fitted research coefficients are embedded.
  function B0() {
    return {slots: 10, timer: 100, mode: 'wide'};
  }
  function plan(probe, useGate) {
    if (!probe.valid || probe.age > 150) return B0();
    const trust = probe.pressure >= 60 &&
      probe.uncertainty <= 25 && probe.drift <= 30;
    const shortlist = [
      {mode: 'wide',   slots: 10, timer: 100, cost: probe.pressure},
      {mode: 'steady', slots:  6, timer: 100, cost: 2 * probe.pressure - 29},
      {mode: 'short',  slots: 10, timer:  26, cost: 54}
    ];
    const valid = shortlist.filter(a => a.mode !== 'short' || !useGate || trust);
    return valid.sort((a, b) => a.cost - b.cost)[0];
  }
  function B1(probe) { return plan(probe, true); }
  function B3(probe) { return plan(probe, false); }
  function B10(probe, occupied, recentLong) {
    const usable = probe.valid && probe.age <= 50;
    if (!usable) return 100;
    if (recentLong) return occupied < 6 ? 100 : 58;
    return occupied >= 7 ? 54 : 58;
  }
  // Candidates have already passed the pending age and capacity checks.
  function FIFO60(candidates) {
    return candidates[0];
  }
  function B11(candidates) {
    return candidates.find(entry => entry.readable);
  }
  function B13(candidates, lastBonus) {
    const oldest = B11(candidates);
    if (!oldest || lastBonus) return oldest;
    return candidates.find(e => e.readable && e.observedAge >= 24) || oldest;
  }

  // Educational score. Byte counts are invented and are not TLS signatures.
  // The selector sees only information already observable at this time.
  function inspectSocket(observedAge, available, depth, occupied) {
    const pressure = depth >= 7 || occupied >= 7;
    const rank = (observedAge >= 24 ? 2 : observedAge >= 14 ? 1 : 0) + Number(pressure);
    const flag = available > 0 && rank >= 2;
    return {observedAge, available, depth, occupied, pressure, rank, flag};
  }
  function promote(entries, previous, matches) {
    const head = B11(entries);
    if (!head || previous || head.inert || head.age >= 43) return head;
    return entries.find(e => e.readable && !e.inert &&
      head.age - e.age <= 9 && matches(e)) || head;
  }
  function Shadow(entries, previous) {
    return promote(entries, previous, e => e.observedAge >= 24);
  }
  function Active(entries, previous) {
    return promote(entries, previous, e => e.socket.flag);
  }
  function Guard(entries, previous) {
    const head = B11(entries);
    if (!head || previous || head.inert || head.age >= 32 || head.observedAge >= 24) return head;
    return entries.find(e => e.readable && !e.inert &&
      head.age - e.age <= 12 && e.observedAge >= 24) || head;
  }
  const rules = {B0, B1, B3, B10, FIFO60, B11, B13, Shadow, Active, Guard};


  function code(method) {
    if (!methods.includes(method)) throw new RangeError('Unknown policy');
    const snippet = String(rules[method]);
    if (method === 'Shadow' || method === 'Active')
      return [inspectSocket, promote, Shadow, Active, B11].join('\n\n');
    if (method === 'Guard') return [Guard, B11, B13].join('\n\n');
    if (method === 'B13') return snippet + '\n\n' + B11;
    return method === 'B1' || method === 'B3' ? snippet + '\n\n' + plan : snippet;
  }

  function episode(method, block, all, events, decisions) {
    const {probe, jobs} = block;
    const monitoring = method === 'Guard' || method === 'Active' || method === 'Shadow';
    const buffered = monitoring || ['B11','FIFO60','B13'].includes(method);
    const brief = method === 'B10';
    const policy = buffered || brief
      ? {slots: config.slots, timer: brief ? null : config.timer, mode: method}
      : rules[method](probe);
    decisions.push({round: jobs[0].round, probe: {...probe}, ...policy});
    let busy = [];
    let waiting = [];
    let recent = -Infinity;
    let lastBonus = false, dispatch = 0;
    const arrive = new Map();
    const emit = (q, t, type) => events.push({t, type, id: q.id,
      dev: q.dev, server: q.server, slow: q.slow});
    for (const job of jobs) {
      const q = {...job, admit: null, finish: null, serverAt: null, release: null,
        timer: null, end: null, cause: null, slots: policy.slots,
        observedAge: null, dispatch: null, bypassed: false};
      if (!arrive.has(q.arrival)) arrive.set(q.arrival, []);
      arrive.get(q.arrival).push(q);
      all.push(q);
      emit(q, q.start, 'offer');
    }

    function close(q, t, status, cause) {
      q.status = status;
      q.end = t;
      q.latency = t - q.start;
      q.cause = cause;
      emit(q, t, status);
    }
    function admit(q, t) {
      const timer = brief ? B10(probe, busy.length, t - recent <= 58) : policy.timer;
      q.dispatch = ++dispatch;
      q.admit = t;
      q.timer = timer;
      emit(q, t, 'admit');
      // The engine uses the underlying work only AFTER selection, never to rank jobs.
      const complete = Math.max(t, q.ready) + q.work;
      if (complete > t + timer) {
        q.release = t + timer;
        close(q, q.release, 'expired', 'handshake');
      } else {
        q.serverAt = complete;
        emit(q, complete, 'server');
        q.release = complete + q.service;
        q.finish = q.release + q.down;
        const timely = q.finish - q.start <= config.deadline;
        close(q, q.finish, timely ? 'ok' : 'late', timely ? 'echo' : 'deadline');
      }
      busy.push(q);
    }

    const first = jobs[0].start;
    const last = jobs.at(-1).start;
    for (let t = first; t <= last + 159; t++) {
      // Completion precedes expiry, arrivals and dispatch at a shared timestamp.
      for (const q of busy) {
        if (q.release === t && (q.cause === 'handshake' || q.serverAt - q.admit >= 49)) recent = t;
      }
      busy = busy.filter(q => q.release > t);
      if (buffered || brief) {
        while (waiting.length && t - waiting[0].start >= (brief ? 16 : config.ttl)) {
          close(waiting.shift(), t, 'expired', 'wait');
        }
      }
      for (const q of arrive.get(t) || []) {
        if (buffered || brief) {
          if (buffered && waiting.length >= config.queue) {
            close(q, t, 'drop', 'queue-full');
            continue;
          }
          waiting.push(q);
          waiting.sort((a, b) => a.id - b.id);
          emit(q, t, 'queue');
        } else if (busy.length < policy.slots) admit(q, t);
        else close(q, t, 'drop', 'capacity');
      }
      // Observe once, even while all workers are occupied. Neither the injected
      // delay nor the diagnostic group is an input to the selector.
      for (const q of waiting) {
        if (q.observedAge === null && q.ready <= t) {
          q.observedAge = t - q.start;
          if (monitoring) q.readout = inspectSocket(q.observedAge,q.firstBytes,waiting.length,busy.length);
        }
      }
      while (busy.length < policy.slots && waiting.length) {
        const candidates = waiting.map((q, index) => ({
          index, readable: q.observedAge !== null, observedAge: q.observedAge,
          age: t - q.start, socket: q.readout
        }));
        const selected = brief ? candidates[0] : rules[method](candidates, lastBonus);
        if (!selected) break;
        const head = B11(candidates);
        if (monitoring) {
          const chosen = waiting[selected.index];
          // One-step counterfactual on this exact state. No future outcome enters the rule.
          const alt = (method === "Guard" ? Guard : Active)(candidates,lastBonus);
          const reference = (method === "Guard" ? B13 : Shadow)(candidates,lastBonus);
          if (method === 'Guard') {
            const oldestLate = candidates.find(e => e.readable && e.observedAge >= 24);
            chosen.audit = {headAge: head.age, ready: candidates.filter(x=>x.readable).length,
              firstLate: oldestLate ? waiting[oldestLate.index].id : null,
              gap: oldestLate ? head.age - oldestLate.age : null, waiting: waiting.length,
              reason: lastBonus ? 'prior' : head.age>=32 ? 'old' : head.observedAge>=24 ? 'priority'
                : !oldestLate ? 'none' : head.age-oldestLate.age>12 ? 'gap' : 'pass'};
          }
          chosen.socket = {
            head: waiting[head.index].id, alternative: waiting[alt.index].id,
            reference: waiting[reference.index].id,
            observed: head.socket, selected: selected.socket,
            changed: selected !== reference, possible: alt !== reference, lastBonus
          };
        }
        const q = waiting.splice(selected.index, 1)[0];
        q.bypassed = (method === 'B13' || monitoring) && selected !== head;
        admit(q, t);
        // Expiry, rejection and an unsuccessful search leave this state intact.
        lastBonus = q.bypassed;
      }
      if (t >= last + 9 && !busy.length && !waiting.length) break;
    }
    if (busy.length || waiting.length) throw new Error('Round did not drain');
  }

  const pct = (x, n) => n ? 100 * x / n : 0;
  function score(method, requests, t) {
    const summary = {method, total: 0, ok: 0, late: 0, drop: 0, expired: 0,
      slowTotal: 0, slowOk: 0, slowResolved: 0, queued: 0, busy: 0, peak: 0,
      resolved: 0, pending: 0, rate: 0, slowRate: 0, p95: 0,
      waitingExpired: 0, handshakeExpired: 0, bypasses: 0, pressured: 0, alternatives: 0, changed: 0, samples: 0, flagged: 0};
    const replies = [];
    for (const q of requests) {
      if (q.start > t) break;
      summary.total++;
      if (q.bypassed && q.admit <= t) summary.bypasses++;
      if (q.readout && q.start + q.readout.observedAge <= t) {
        summary.samples++;
        if (q.readout.pressure) summary.pressured++;
        if (q.readout.flag) summary.flagged++;
      }
      if (q.socket && q.admit <= t) {
        if (q.socket.changed) summary.changed++;
        if (q.socket.possible) summary.alternatives++;
      }
      if (q.slow) summary.slowTotal++;
      if (q.end <= t) {
        summary[q.status]++;
        summary.resolved++;
        if (q.slow) summary.slowResolved++;
        if (q.slow && q.status === 'ok') summary.slowOk++;
        if (q.finish !== null) replies.push(q.latency);
        if (q.cause === 'wait') summary.waitingExpired++;
        if (q.cause === 'handshake') summary.handshakeExpired++;
      } else {
        summary.pending++;
        if (q.arrival <= t && (q.admit === null || q.admit > t)) summary.queued++;
        if (q.admit !== null && q.admit <= t && q.release > t) summary.busy++;
      }
    }
    summary.rate = pct(summary.ok, summary.total);
    summary.slowRate = pct(summary.slowOk, summary.slowTotal);
    if (replies.length) {
      replies.sort((a, b) => a - b);
      summary.p95 = replies[Math.ceil(0.95 * replies.length) - 1];
    }
    return summary;
  }

  function peakTimeline(requests) {
    const changes = [];
    for (const q of requests) {
      if (q.admit !== null) changes.push([q.admit, 1], [q.release, -1]);
    }
    changes.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    let busy = 0, peak = 0;
    const peaks = [];
    for (const [time, inc] of changes) {
      busy += inc;
      if (busy > peak) peaks.push({t: time, peak: peak = busy});
    }
    if (busy !== 0 || peak > config.slots) throw new Error('Slot imbalance');
    return peaks;
  }

  function simulate(opts, blocks) {
    const requests = [], events = [], decisions = [];
    for (const block of blocks) episode(opts.method, block, requests, events, decisions);
    let duration = 0;
    for (const q of requests) {
      if (q.end === null) throw new Error('Offer missing terminal state');
      duration = Math.max(duration, q.end);
      const observable = Math.max(q.arrival, q.ready);
      if (observable < q.end) events.push({t: observable, type: 'ready',
        id: q.id, dev: q.dev, slow: q.slow, server: q.server});
    }
    const order = ['offer', 'queue', 'ready', 'admit', 'server', 'ok', 'late', 'drop', 'expired'];
    events.sort((a, b) => a.t - b.t || a.id - b.id || order.indexOf(a.type) - order.indexOf(b.type));
    const peaks = peakTimeline(requests);
    const summary = score(opts.method, requests, duration);
    summary.peak = peaks.length;
    return {...opts, requests, events, duration, summary, decisions, peaks, synthetic: true};
  }

  function run(input) {
    const opts = options(input);
    return simulate(opts, calendar(opts));
  }
  function compare(input) {
    const opts = options(input);
    const common = calendar(opts);
    return methods.map(method => simulate({...opts, method}, common).summary);
  }

  function sensitivity(input, count = 24, left = 'B11', right = 'FIFO60') {
    if (!methods.includes(left) || !methods.includes(right)) throw new RangeError('Unknown contrast');
    if (!Number.isInteger(count) || count < 1 || count > 128) throw new RangeError('Choose 1–128 seeds');
    const base = options(input);
    const all = [], slow = [];
    for (let k = 0; k < count; k++) {
      const opts = {...base, seed: (base.seed + k) >>> 0};
      const common = calendar(opts);
      const a = simulate({...opts, method: left}, common).summary;
      const b = simulate({...opts, method: right}, common).summary;
      all.push(a.rate - b.rate);
      if (a.slowTotal) slow.push(a.slowRate - b.slowRate);
    }
    function describe(xs) {
      xs.sort((a, b) => a - b);
      const n = xs.length;
      return {count: n, min: xs[0] ?? null, max: xs.at(-1) ?? null,
        median: n ? (xs[(n-1) >> 1] + xs[n >> 1]) / 2 : null,
        positive: xs.filter(d => d > 0).length, negative: xs.filter(d => d < 0).length,
        tie: xs.filter(d => d === 0).length};
    }
    return {count, all: describe(all), slow: describe(slow)};
  }

  function phase(q, t) {
    function step(stage, start, end) {
      return {...q, stage, progress: (t - start) / (end - start)};
    }
    if (t < q.arrival) return step('uplink', q.start, q.arrival);
    if (q.admit === null || t < q.admit) return step('queue', q.arrival, q.admit ?? q.end);
    if (q.serverAt === null || t < q.serverAt) return step('tls', q.admit, q.serverAt ?? q.end);
    if (t < q.release) return step('server', q.serverAt, q.release);
    return step('return', q.release, q.end);
  }

  function at(r, time) {
    if (!Number.isFinite(time)) throw new TypeError('A finite time in ms is required');
    const t = Math.max(0, Math.min(r.duration, time));
    const summary = score(r.method, r.requests, t);
    summary.peak = r.peaks.filter(p => p.t <= t).length;
    const active = [];
    for (const q of r.requests) {
      if (q.start > t) break;
      if (t < q.end) active.push(phase(q, t));
    }
    let low = 0, high = r.events.length;
    while (low < high) {
      const mid = (low + high) >>> 1;
      if (r.events[mid].t <= t) low = mid + 1;
      else high = mid;
    }
    return {t, active, events: r.events.slice(Math.max(0, low - 15), low), summary};
  }

  // Application message monitor. The sequence check cannot read a hidden fault label.
  function sequenceRule(last, value) {
    if (!Number.isSafeInteger(last) || !Number.isSafeInteger(value) || last<0 || value<0) throw new RangeError('Invalid channel value');
    const reason = value <= last ? 'stale' : value-last>4 ? 'gap' : 'ok';
    return {reason, checkpoint: reason === 'ok' ? value : last};
  }
  function monitor(run, enforce = true) {
    // Separate teaching stream, conditional on simulated arrival at the echo service.
    // Every delivered message is associated with one channel. No effect on the queue.
    const seen = new Map(), states = new Map();
    const rand = draw(run.seed ^ 0x529);
    const schedule = run.requests.filter(q=>q.serverAt!==null).sort((a,b)=>a.serverAt-b.serverAt || a.id-b.id);
    const rows = [];
    for (const q of schedule) {
      const channel = q.server;
      const last = seen.get(channel) || 0;
      const sent = states.get(channel) || 0;
      const v = rand(0,19);
      const injected = v < 2 ? 'stale' : v === 2 ? 'gap' : v === 3 ? 'hidden' : 'clean';
      const step = v === 4 ? 4 : 1;
      const value = injected==='stale' ? sent : injected==='gap' ? sent+5 : sent+step;
      if (injected!=='stale' && injected!=='gap') states.set(channel,value);
      const decision=sequenceRule(last, value);
      seen.set(channel, decision.checkpoint);
      const alert = decision.reason!=='ok';
      rows.push({t:q.serverAt,dev:q.dev,id:q.id,channel,last,value,...decision,alert,
        injected,held:enforce && alert});
    }
    return rows;
  }

  // Strict teaching example with two adjacent, monotone CPU-package intervals.
  function energy(points) {
    const missing={J:null,W:null,idleW:null,netJ:null};
    if (!Array.isArray(points) || points.length!==3) return missing;
    for (const v of points) if (!v || !Number.isFinite(v.s) || v.s<0 ||
      !Number.isSafeInteger(v.uJ) || v.uJ<0 || !v.pkg || v.pkg!==points[0].pkg) return missing;
    const [a,b,c]=points;
    if (!(a.s<b.s && b.s<c.s && a.uJ<b.uJ && b.uJ<c.uJ)) return missing;
    const idleW=(b.uJ-a.uJ)/1e6/(b.s-a.s), J=(c.uJ-b.uJ)/1e6, W=J/(c.s-b.s);
    return {J,W,idleW,netJ:J-idleW*(c.s-b.s)};
  }

  const Lab = Object.freeze({sequenceRule,monitor,energy,config, methods, scenarios, meta, run, compare, sensitivity, code, at});
  if (typeof module === 'object' && module.exports) module.exports = Lab;
  else root.Lab = Lab;
})(globalThis);
