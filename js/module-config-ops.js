/* Module catalogue: the configuration pages from Scheduling to Publish history. js/module-config-ops-data.js has what they show,
   js/module-config.js the values, and js/module-config-pages.js puts them on the page. */
(function () {
  const { computed } = Vue;
  const F = PH.CFG, D = F.D, cfg = F.cfg, P = PH.CFG_PARTS, { LATER, SrcTag, LocalTag, DiffTable } = P;
  const TICK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>';

  /* ---------- Parts ---------- */
  /* Settings one under another, each with its own kind of control. Lines with fix can only be read. */
  const SetRows = {
    components: { Seg: PH.Seg, LocalTag }, props: { rows: Array, ro: Boolean, pub: Boolean },
    template: `<div class="rw"><div v-for="x in list" :key="x.l" :class="{mod: x.changed}" :id="x.id ? 'set-' + x.id : null"><span class="rw-l" :id="'rw-' + (x.id || x.l)">{{ x.l }} <local-tag :x="x"></local-tag></span>
<div class="rw-c"><span v-if="x.fix" class="rw-v" :class="{ok: x.ok, mono: x.mono}">${TICK.replace('<svg', '<svg v-if="x.ok"')}{{ x.t }}</span><span v-else-if="ro" class="rw-v" :class="{mono: x.k === 'text'}">{{ x.v || '–' }}</span>
<seg v-else-if="x.k === 'pick'" :model-value="x.v" :label="x.l" :options="x.opts.map((o) => ({v: o, l: o}))" @update:model-value="put(x.id, $event)"></seg>
<div v-else-if="x.k === 'multi'" class="rw-m" role="group" :aria-labelledby="'rw-' + x.id"><label v-for="o in x.opts" :key="o" class="ck"><input type="checkbox" :checked="has(x, o)" @change="tick(x, o, $event.target.checked)" />{{ o }}</label></div>
<input v-else class="f mono" type="text" autocomplete="off" spellcheck="false" maxlength="40" :aria-labelledby="'rw-' + x.id" :value="x.v" @input="put(x.id, $event.target.value)" />
<span v-if="pub" class="rw-p">Published: {{ x.live }}</span></div></div></div>`,
    setup(p) {
      const has = (x, o) => x.v.split(', ').indexOf(o) > -1;
      return {
        has, put: F.put, tick: (x, o, on) => F.put(x.id, x.opts.filter((y) => (y === o ? on : has(x, y))).join(', ')),
        list: computed(() => p.rows.map((x) => (x.fix ? Object.assign({ t: x.fix(F.val) }, x) : F.rowOf(F.setOf(x.id)))))
      };
    }
  };
  /* Names with what is said about each. Nothing in it can be changed. */
  const NameList = {
    props: { rows: Array },
    template: `<transition-group tag="ul" class="nm" name="row" @leave="(el, done) => done()"><li v-for="x in rows" :key="x[0]"><b>{{ x[0] }}</b> <span>{{ x[1] }}</span></li></transition-group>`
  };
  /* A number with a button on each side. It can be typed as well, and the arrow keys change it. */
  const Stepper = {
    props: { s: Object, name: String, ro: Boolean },
    data: () => ({ typing: null }),
    methods: {
      show: (s, v) => F.show(v, s.id),
      go(n) { const { v, inc, min } = this.s; F.put(this.s.id, Math.max(min, n > 0 ? Math.floor(v / inc) * inc + inc : Math.ceil(v / inc) * inc - inc)); },
      key(e) { const n = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (e.key === 'Enter') this.set(); if (n) { e.preventDefault(); this.set(); this.go(n); } },
      set() { const t = (this.typing || '').replace(/\D/g, ''); this.typing = null; if (t) F.put(this.s.id, Math.max(this.s.min, +t)); }
    },
    template: `<span v-if="ro" class="nbr-r">{{ show(s, s.v) }}</span>
<div v-else class="nbr" role="group" :aria-label="name"><button type="button" tabindex="-1" :disabled="s.v <= s.min" :aria-label="'Less, ' + name" @click="go(-1)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" /></svg></button><input :id="'set-' + s.id" type="text" inputmode="numeric" role="spinbutton" autocomplete="off" maxlength="9" :aria-label="name" :aria-valuenow="s.v" :aria-valuemin="s.min" :aria-valuetext="show(s, s.v)" :value="typing === null ? show(s, s.v) : typing" @focus="$event.target.select()" @input="typing = $event.target.value" @keydown="key" @blur="set" /><button type="button" tabindex="-1" :aria-label="'More, ' + name" @click="go(1)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12" /></svg></button></div>`
  };

  /* ---------- Scheduling ---------- */
  const CfgSchedule = {
    components: { SetRows, NameList }, props: { ro: Boolean }, setup: () => ({ D }),
    template: `<div class="blk"><set-rows :rows="D.SCHED" :ro="ro" pub></set-rows></div>
<div class="blk"><div class="blk-h"><h3>Resources</h3><span class="by">Rooms and equipment are managed in KD Administration</span></div><name-list :rows="D.ROOMS"></name-list></div>`
  };

  /* ---------- What follows the switches on Billing options and on Reports ---------- */
  const disc = (id) => F.val(id);
  const CfgOffers = {
    components: { NameList },
    setup: () => ({ rows: computed(() => { const many = D.MEASURES.filter((x) => disc(x.id)).length > 1; return D.OFFERS.filter((x) => F.val(x.pay) && (!x.disc || disc(x.disc)) && (!x.many || many)).map((x) => [x.l, x.by]); }) }),
    template: `<div class="blk"><div class="blk-h"><h3>Packages offered to new patients</h3><span class="by">Follows enabled disciplines</span></div><name-list v-if="rows.length" :rows="rows"></name-list><p v-else class="hn">–</p></div>`
  };
  const CfgMeasures = {
    components: { NameList }, setup: () => ({ rows: computed(() => D.MEASURES.filter((x) => disc(x.id)).map((x) => [x.l, x.by])) }),
    template: `<div class="blk"><div class="blk-h"><h3>Outcome measures for enabled disciplines</h3><span class="by">Scoring is protected</span></div><name-list v-if="rows.length" :rows="rows"></name-list><p v-else class="hn">–</p></div>`
  };

  /* ---------- Rates and packages ---------- */
  const CfgRates = {
    components: { Icon: PH.Icon, SrcTag, Stepper }, props: { ro: Boolean },
    template: `<div class="blk"><div class="tabs" role="group" aria-label="Rates and packages"><button v-for="x in tabs" :key="x.l" type="button" class="fb" :aria-pressed="cfg.rate === x.l ? 'true' : 'false'" @click="cfg.rate = x.l">{{ x.l }} <span class="fb-n">{{ x.on }} of {{ x.n }}</span></button></div></div>
<div v-if="cfg.rate !== D.RATES[0][0]" class="blk">${LATER('{{ cfg.rate }}')}</div>
<div v-else class="blk"><div class="blk-h"><h3>{{ cfg.rate }}</h3></div>
<div class="tw"><table class="t st-t bare rt"><thead class="sr"><tr><th scope="col">Therapy</th><th scope="col">Session length</th><th scope="col">Session rate</th><th scope="col">Source</th><th scope="col">On or off</th></tr></thead><tbody>
<tr v-for="x in rows" :key="x.id" :class="{mod: x.changed}"><th scope="row"><b>{{ x.l }}</b><span class="sub-t">{{ x.mins }}, {{ x.by }}</span></th>
<td><stepper :s="x.len" :name="x.l + ', session length'" :ro="ro"></stepper></td><td><stepper :s="x.rate" :name="x.l + ', session rate'" :ro="ro"></stepper></td><td><src-tag :t="x.src"></src-tag></td>
<td><label class="tog"><input type="checkbox" role="switch" :id="'set-' + x.id" :checked="x.on" :disabled="ro" :aria-label="x.l" @change="put(x.id, $event.target.checked)" /><span class="tog-t" aria-hidden="true"></span><span class="tog-w" aria-hidden="true">{{ x.on ? 'On' : 'Off' }}</span></label></td></tr></tbody></table></div></div>`,
    setup() {
      const row = (id) => F.rowOf(F.setOf(id));
      const rows = computed(() => D.THERAPIES.map((x) => { const all = [x.id, x.len, x.rate].map(row), own = all.find((s) => s.local); return { id: x.id, l: x.l, by: x.by, on: all[0].v, len: all[1], rate: all[2], mins: F.show(all[1].v, x.len), src: (own || all[0]).src, changed: all.some((s) => s.changed) }; }));
      return { D, cfg, put: F.put, rows, tabs: computed(() => D.RATES.map((x, i) => ({ l: x[0], n: x[1], on: i ? x[1] : rows.value.filter((r) => r.on).length }))) };
    }
  };

  /* ---------- Billing rules ---------- */
  const CfgBillRules = {
    components: { SetRows }, props: { ro: Boolean }, setup: () => ({ D }),
    template: `<div class="blk"><div class="blk-h"><h3>Rehab billing and payments</h3><span class="by">Set up by PositiveHealth</span></div></div>
<div class="br"><section v-for="g in D.RULES" :key="g.h" :aria-label="g.h"><h4>{{ g.h }}</h4><set-rows :rows="g.rows" :ro="ro"></set-rows></section></div>`
  };

  /* ---------- Preview ---------- */
  const CfgPreview = {
    components: { Icon: PH.Icon },
    template: `<div class="blk"><div class="blk-h"><h3>Isolated preview</h3><span class="by">Synthetic records, KD is snapshotted and restored on exit</span></div>
<ul class="cpl"><li v-for="(x, i) in D.PREVIEWS" :key="x[0]"><span class="cpl-t"><b>{{ x[0] }}</b><span class="sub-t">{{ x[1] }}</span></span><button type="button" class="b2 sm" :id="'pv-' + i" :aria-label="'Open preview, ' + x[0]" @click="cfg.drawer = {k: 'later', t: x[0], sub: x[1], from: 'pv-' + i}">Open preview</button></li></ul></div>
<div class="blk"><div class="blk-h"><h3 id="cp-h">Configuration preview</h3><span class="by">Uses the same rules as registration</span></div>
<div class="ct"><div class="tabs" role="group" aria-labelledby="cp-h"><button v-for="x in D.COMBOS" :key="x" type="button" class="fb" :aria-pressed="cfg.combo === x ? 'true' : 'false'" @click="cfg.combo = cfg.combo === x ? '' : x">{{ x }}</button></div><span class="st"><span class="dot" style="background:#C27803"></span>Configuration preview, does not change KD</span></div>
<p class="hn">Choose a combination to see what new work would look like. Nothing is saved, and KD’s records are not touched.</p>
<template v-if="cfg.combo">${LATER('{{ cfg.combo }}')}</template></div>
<div class="blk"><div class="blk-h"><h3>Validation</h3><span class="by">Checks run on the published configuration</span></div><p class="jr-f vld">${TICK}No blocking problems</p></div>`,
    setup: () => ({ D, cfg })
  };

  /* ---------- Draft, publish and history ---------- */
  const CfgHistory = {
    components: { DiffTable },
    template: `<div class="blk"><div class="blk-h"><h3>Draft</h3></div><diff-table v-if="rows.length" :rows="rows" :a="'Published v' + pub.ver" b="Draft"></diff-table>
<p class="hn">{{ rows.length ? '' : 'No draft. Change any setting to start one. ' }}Staff keep using the published configuration until a draft is published.</p></div>
<div class="blk"><div class="blk-h"><h3>Active episodes on older versions</h3><span class="by">They keep their own rules unless migrated</span></div>
<ul class="cpl"><li v-for="(x, i) in D.OLDER" :key="x[0]"><b class="cpl-n">{{ x[0] }}</b><span class="sub-t">Follows v{{ x[1] }}, published is v{{ pub.ver }}</span><button type="button" class="b2 sm" :id="'mg-' + i" :aria-label="'Review migration, ' + x[0]" @click="cfg.drawer = {k: 'later', t: 'Review migration', sub: x[0], from: 'mg-' + i}">Review migration</button></li></ul></div>
<div class="blk"><div class="blk-h"><h3>Version history</h3><span class="by">Every version is kept and can be read back</span></div>
<div class="tw"><table class="t dt nohd vh"><thead class="sr"><tr><th scope="col">Version</th><th scope="col">Date</th><th scope="col">Published by</th><th scope="col">What changed</th></tr></thead><tbody><tr v-for="x in past" :key="x.ver"><th scope="row"><b>v{{ x.ver }}</b></th><td>{{ day(x.on) }}</td><td>{{ x.who }}</td><td>{{ x.what }}</td></tr></tbody></table></div></div>`,
    setup: () => ({ D, cfg, day: PH.fmtDay, rows: computed(F.changes), pub: computed(() => cfg.book.pub), past: computed(() => cfg.book.past) })
  };

  Object.assign(P, { CfgSchedule, CfgOffers, CfgMeasures, CfgRates, CfgBillRules, CfgPreview, CfgHistory });
})();
