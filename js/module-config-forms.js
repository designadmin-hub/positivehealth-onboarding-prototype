/* Module catalogue: the configuration pages under Forms and approval. js/module-config-forms-data.js has what they show,
   js/module-config.js the values, and js/module-config-pages.js puts them on the page. */
(function () {
  const { computed } = Vue;
  const F = PH.CFG, D = F.D, cfg = F.cfg, P = PH.CFG_PARTS, { LOCK, LATER, SrcTag, LocalTag } = P, focusOn = PH.catFocus, KD = PH.CAT.KD;
  const row = (id) => F.rowOf(F.setOf(id)), put = F.put;
  const TICK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>';

  /* ---------- Sign-off and approvals ---------- */
  const CfgSignoff = {
    components: { SrcTag, LocalTag }, props: { ro: Boolean },
    template: `<div class="blk"><div class="blk-h"><h3 id="so-h">Care-plan sign-off</h3><src-tag :t="s.src"></src-tag></div>
<div class="en" role="radiogroup" aria-labelledby="so-h" id="set-signoff"><label v-for="o in s.opts" :key="o" class="ob"><input type="radio" name="signoff" :checked="s.v === o" :disabled="ro" @change="put('signoff', o)" /><span>{{ o }}</span></label></div></div>
<div class="blk"><div class="blk-h"><h3 id="ap-h">Clinical approver for configuration changes</h3><local-tag :x="a"></local-tag></div>
<div class="en ap" role="radiogroup" aria-labelledby="ap-h" id="set-approver"><label v-for="x in D.APPROVERS" :key="x.id" class="ob" :class="{no: x.no}"><input type="radio" name="approver" :checked="a.v === x.id" :disabled="ro || !!x.no" @change="put('approver', x.id)" /><span>{{ x.id }}, {{ x.who }}<small class="st"><span class="dot" :style="{background: x.no ? '#8C93AE' : '#2E9E6A'}"></span>{{ x.no || 'Available' }}</small></span></label></div></div>
<div class="blk"><div class="blk-h"><h3>Who approves what</h3><span class="by">Also: <button type="button" class="lnk" @click="go('ownership')">Ownership</button></span></div>
<div class="tw"><table class="t dt nohd"><thead class="sr"><tr><th scope="col">Change</th><th scope="col">Approver</th><th scope="col">Publishing</th></tr></thead><tbody>
<tr v-for="x in rules" :key="x.id"><th scope="row"><b>{{ x.l }}</b><span v-if="x.eg" class="sub-t">{{ x.eg }}</span></th><td><span :key="x.who" data-fx>{{ x.who }}</span></td><td>{{ x.then }}</td></tr></tbody></table></div></div>`,
    setup: () => ({ D, put, go: F.go, s: computed(() => row('signoff')), a: computed(() => row('approver')), rules: computed(() => F.rules(cfg.work)) })
  };

  /* ---------- Forms and messages ---------- */
  const CfgForms = {
    components: { LocalTag, InfoTip: PH.InfoTip }, props: { ro: Boolean },
    template: `<div class="blk fm-g"><fieldset v-for="x in looks" :key="x.id" class="cks" :id="'set-' + x.id"><legend class="lb">{{ x.l }}<local-tag :x="x"></local-tag></legend><div class="obs"><label v-for="o in x.opts" :key="o" class="ob"><input type="radio" :name="x.id" :checked="x.v === o" :disabled="ro" @change="put(x.id, o)" /><span>{{ o }}</span></label></div></fieldset></div>
<div class="blk"><div class="blk-h"><h3>Forms and documents</h3></div>
<div class="tw"><table class="t st-t fm"><thead><tr><th scope="col">Form</th><th scope="col">Used at</th><th scope="col">Signed by</th><th scope="col"><span class="sr">On or off</span></th></tr></thead><tbody>
<tr v-for="x in forms" :key="x.id" :class="{mod: x.changed}"><th scope="row"><b>{{ x.l }}</b><local-tag :x="x"></local-tag></th><td data-l="Used at">{{ x.at }}</td><td data-l="Signed by">{{ x.by }}</td>
<td><span v-if="x.lock" class="fd-k">${LOCK}On<info-tip about="the care plan" text="Care plans and discharge summaries must be signed by a physician."></info-tip></span><label v-else class="tog"><input type="checkbox" role="switch" :id="'set-' + x.id" :checked="x.v" :disabled="ro" :aria-label="x.l" @change="put(x.id, $event.target.checked)" /><span class="tog-t" aria-hidden="true"></span><span class="tog-w" aria-hidden="true">{{ x.v ? 'On' : 'Off' }}</span></label></td></tr></tbody></table></div></div>
<div class="blk"><div class="blk-h"><h3>Messages to patients</h3></div>
<div class="tw"><table class="t st-t ms"><thead><tr><th scope="col">Message</th><th scope="col">When</th><th v-for="w in D.WAYS" :key="w" scope="col">{{ w }}</th></tr></thead><tbody>
<tr v-for="x in msgs" :key="x.id" :class="{mod: x.changed}" :id="'set-' + x.id"><th scope="row"><b>{{ x.short }}</b><local-tag :x="x"></local-tag></th><td data-l="When">{{ x.when }}</td>
<td v-for="w in D.WAYS" :key="w" class="ms-w"><label class="ck"><input type="checkbox" :checked="has(x, w)" :disabled="ro" :aria-label="x.short + ' by ' + w" @change="way(x, w, $event.target.checked)" /><span class="ms-l" aria-hidden="true">{{ w }}</span></label></td></tr></tbody></table></div></div>`,
    setup() {
      const has = (x, w) => x.v.split(', ').indexOf(w) > -1;
      return {
        D, put, has, forms: computed(() => D.FORMS.map((x) => (x.lock ? x : F.rowOf(x)))), looks: computed(() => [row('letterhead'), row('doclang')]), msgs: computed(() => D.MESSAGES.map(F.rowOf)),
        way: (x, w, yes) => put(x.id, D.WAYS.filter((o) => (o === w ? yes : has(x, o))).join(', '))
      };
    }
  };

  /* ---------- Note templates ---------- */
  const STATE = { draft: ['Draft', '#C27803'], review: ['In review', '#4650C6'], pub: ['Published', '#2E9E6A'], retired: ['Retired', '#8C93AE'], old: ['Superseded', '#8C93AE'] };
  const NEW = D.NOTES[0].id, SOAP = D.NOTES[0].l;
  /* Version 2.1 can be sent for review here. The others stay as the old screens show them. */
  const noteNow = (x) => (x.id !== NEW ? x : Object.assign({}, x, { s: cfg.nt.st, note: 'Effective ' + PH.fmtDay(cfg.nt.eff) + ' when published' }));
  const NoteState = { props: { s: String }, setup: () => ({ STATE }), template: '<span class="st"><span class="dot" :style="{background: STATE[s][1]}"></span>{{ STATE[s][0] }}</span>' };

  /* The note as it would look. A picture, so nothing in it can be filled in. The old preview holds the required fields only. */
  const NoteView = {
    template: `<div class="rg nv" :class="nt.view" role="img" :aria-label="'The note with ' + rows.map((x) => x.l).join(', ')"><div class="rg-m"><div class="nv-f"><transition-group name="row" @leave="(el, done) => done()"><div v-for="x in rows" :key="x.id"><span class="rg-n"><span class="nf-l">{{ x.id }}</span> {{ x.l }}<em>*</em></span><span class="nv-i">{{ x.eg }}</span></div></transition-group></div></div></div>`,
    setup: () => ({ nt: computed(() => cfg.nt), rows: computed(() => cfg.nt.fields.filter((f) => f.req).map((f) => D.NOTE_FIELDS.find((o) => o.id === f.id))) })
  };

  const CfgNotes = {
    components: { NoteState, NoteView, Seg: PH.Seg, Icon: PH.Icon },
    template: `<div v-if="!at" class="blk"><div class="tw"><table class="t st-t nl"><thead><tr><th scope="col">Template</th><th scope="col">Status</th><th scope="col">Disciplines</th><th scope="col">Care settings</th></tr></thead><tbody>
<tr v-for="x in list" :key="x.id" class="go" @click="row($event, x)"><th scope="row"><a class="lnk" :href="href(x.id)">{{ x.l }}</a><span class="sub-t">v{{ x.v }}</span></th><td data-l="Status"><note-state :s="x.s"></note-state><span class="sub-t">{{ x.note }}</span></td><td data-l="Disciplines">{{ x.disc }}</td><td data-l="Care settings">{{ x.care }}</td></tr></tbody></table></div></div>

<template v-else><div class="blk nt-t"><div class="nt-b"><ol v-if="at.id === NEW" class="nst" aria-label="Status"><li v-for="(x, i) in ['draft', 'review', 'pub']" :key="x" :class="{on: i === step, ok: i < step}" :aria-current="i === step ? 'step' : null"><span class="nst-n" aria-hidden="true"><template v-if="i < step">${TICK}</template><template v-else>{{ i + 1 }}</template></span>{{ STATE[x][0] }}</li></ol><note-state v-else :s="at.s"></note-state>
<div v-if="edit" class="nt-e"><span id="nt-e">Effective</span><seg v-model="nt.eff" label="Effective" :options="[{v: TODAY, l: 'Today'}, {v: D.NOTE_LATER, l: day(D.NOTE_LATER)}]"></seg></div><span v-else class="nt-n" role="status">{{ at.note }}</span>
<button v-if="edit" type="button" class="b1" @click="submit">Submit for review</button></div></div>

<div class="blk"><div class="blk-h"><h3>Applies to</h3></div><dl class="sum3 af"><div v-for="x in where" :key="x[0]"><dt>{{ x[0] }}</dt><dd>{{ x[1] }}</dd></div></dl></div>

<div v-if="at.id === NEW" class="blk"><div class="blk-h"><h3>Fields</h3></div>
<div class="tw"><table class="t nf"><thead><tr><th scope="col">Field</th><th scope="col">Purpose</th><th scope="col">Required</th><th scope="col">Hospital can</th><th v-if="edit" scope="col"><span class="sr">Move up</span></th></tr></thead><transition-group tag="tbody" name="row" @leave="(el, done) => done()">
<tr v-for="(x, i) in fields" :key="x.id"><th scope="row"><b><span class="nf-l">{{ x.id }}</span> {{ x.l }}</b></th><td data-l="Purpose">{{ x.why }}</td>
<td data-l="Required"><label class="tog"><input type="checkbox" role="switch" :checked="x.req" :disabled="!edit" :aria-label="x.l + ' is required'" @change="nt.fields[i].req = $event.target.checked" /><span class="tog-t" aria-hidden="true"></span><span class="nf-r" aria-hidden="true">{{ x.req ? 'Required' : 'Optional' }}</span></label></td><td data-l="Hospital can">{{ x.can }}</td>
<td v-if="edit" class="nf-m"><button type="button" :id="'up-' + x.id" :disabled="!i" :aria-label="'Move ' + x.l + ' up'" @click="up(i)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg></button></td></tr></transition-group></table></div>
<span class="sr" role="status">{{ said }}</span>
<div class="nx-l"><b>Protected, always present, never editable by a hospital</b><ul><li v-for="x in D.NOTE_FIXED" :key="x">${LOCK}{{ x }}</li></ul></div></div>
<div v-else class="blk">${LATER('Fields')}</div>

<div v-if="at.id === NEW" class="blk"><div class="blk-h"><h3>Preview</h3><seg class="end" v-model="nt.view" label="Preview" :options="[{v: 'desktop', l: 'Desktop'}, {v: 'tablet', l: 'Tablet'}, {v: 'signed', l: 'Signed output'}]"></seg></div>
<note-view v-if="nt.view !== 'signed'" :key="nt.view" data-fx></note-view><template v-else>${LATER('Signed output')}</template></div>

<div v-if="at.l === SOAP" class="blk ovb vp"><section aria-labelledby="vr-h"><div class="blk-h"><h3 id="vr-h">Versions</h3></div><ul class="vr"><li v-for="x in versions" :key="x[0]"><b>v{{ x[0] }}</b><note-state :s="x[1]"></note-state><span>{{ x[2] }}</span></li></ul><p class="hn">Signed notes keep their version, drafts are not migrated.</p></section>
<section v-if="at.id === NEW" aria-labelledby="pm-h"><div class="blk-h"><h3 id="pm-h">Permissions</h3></div><dl class="kv bx wide-k"><div v-for="x in D.NOTE_WHO" :key="x[0]"><dt>{{ x[0] }}</dt><dd>{{ x[1] }}</dd></div></dl></section></div></template>`,
    setup() {
      const at = computed(() => { const x = D.NOTES.find((o) => o.id === cfg.nt.open); return x ? noteNow(x) : null; });
      const edit = computed(() => !!at.value && at.value.id === NEW && cfg.nt.st === 'draft' && PH.catCan.edit()), said = Vue.ref(''), href = (id) => PH.cfgHash(KD, 'notes/' + id);
      return {
        D, NEW, SOAP, STATE, TODAY: PH.TODAY, day: PH.fmtDay, at, edit, said, href, nt: computed(() => cfg.nt), list: computed(() => D.NOTES.map(noteNow)),
        row: (e, x) => { if (!e.target.closest('a')) location.hash = href(x.id); },
        up: (i) => {
          const l = cfg.nt.fields.slice(), x = l.splice(i, 1)[0];
          l.splice(i - 1, 0, x);
          cfg.nt.fields = l;
          said.value = D.NOTE_FIELDS.find((o) => o.id === x.id).l + ' is now field ' + i + ' of ' + l.length;
          /* The first field can't go further, so the next one gets the focus */
          focusOn('#up-' + (i === 1 ? l[1].id : x.id));
        },
        step: computed(() => ['draft', 'review', 'pub'].indexOf(cfg.nt.st)),
        fields: computed(() => cfg.nt.fields.map((f) => Object.assign({}, D.NOTE_FIELDS.find((o) => o.id === f.id), { req: f.req }))),
        where: computed(() => (at.value.id === NEW ? D.NOTE_FOR : [['Disciplines', at.value.disc], ['Care settings', at.value.care]])),
        versions: computed(() => [['2.1', cfg.nt.st, '–'], ['2.0', 'pub', '1 Oct 2026'], ['1.0', 'old', '1 Jun 2026']]),
        submit: () => { cfg.nt.st = 'review'; PH.toast(SOAP + ' v2.1 is in review.', 'success', { label: 'Undo', run: () => { cfg.nt.st = 'draft'; } }); focusOn('#sec-h'); }
      };
    }
  };

  /* ---------- Ownership and permissions ---------- */
  const FROM = { O: 'Hospital override', I: 'Inherited from platform', N: 'Override not allowed' };
  const TABS = [['all', 'All', () => true], ['E', 'Editable by hospital', (x) => x.o === 'E'], ['A', 'Hospital approval', (x) => x.o === 'A'], ['P', 'Platform', (x) => x.o === 'P' || x.o === 'C'], ['O', 'Overridden', (x) => x.from === 'O']];
  const CfgOwnership = {
    components: { Icon: PH.Icon },
    template: `<div class="blk"><ul class="own-n" aria-label="How many settings each may change"><li v-for="x in kinds" :key="x.l" class="st"><span class="dot" :style="{background: x.dot}"></span>{{ x.l }}<b>{{ x.n }}</b></li></ul>
<div class="ct"><div class="tabs" role="group" aria-label="Ownership"><button v-for="x in tabs" :key="x.id" type="button" class="fb" :aria-pressed="own.by === x.id ? 'true' : 'false'" @click="own.by = x.id">{{ x.l }}<span class="fb-n">{{ x.n }}</span></button></div>
<label class="search"><icon n="search"></icon><span class="sr">Search settings</span><input type="search" v-model="own.q" placeholder="Search settings" @keydown.esc="own.q = ''"><button v-if="own.q" type="button" class="clr" aria-label="Clear search" @click="own.q = ''"><icon n="x" :size="14"></icon></button></label></div>
<div v-if="!groups.length" class="state" data-fx><span class="state-ic"><icon n="searchX" :size="22"></icon></span><h3>No settings match</h3><button type="button" class="b2" @click="clear">Clear filters</button></div>
<div v-else class="tw"><table class="t st-t ow"><thead><tr><th scope="col">Setting</th><th scope="col">Effective value</th><th scope="col">Ownership</th><th scope="col" class="ow-w">Editor</th><th scope="col">Approval</th><th scope="col">Override status</th><th scope="col" class="ow-w">Restrictions</th></tr></thead>
<tbody v-for="g in groups" :key="g.h"><tr class="gh"><th colspan="7" scope="rowgroup">{{ g.h }}</th></tr>
<tr v-for="x in g.rows" :key="x.id" :id="x.id" tabindex="-1"><th scope="row"><b>{{ x.l }}</b><span v-if="x.lim" class="sub-t ow-s">Restrictions: {{ x.lim }}</span></th>
<td data-l="Effective value">{{ x.v || '–' }}</td><td data-l="Ownership"><span class="st"><span class="dot" :style="{background: x.who.dot}"></span>{{ x.who.l }}</span><span v-if="x.by" class="sub-t ow-s">Editor: {{ x.by }}</span></td><td class="ow-w">{{ x.by || '–' }}</td>
<td data-l="Approval">{{ x.ok }}</td><td data-l="Override status">{{ FROM[x.from] }}</td><td class="ow-w">{{ x.lim || '–' }}</td></tr></tbody></table></div></div>`,
    setup() {
      const own = computed(() => cfg.own);
      /* Rows that are set on another page follow the draft */
      const all = computed(() => D.OWNERSHIP.map((g) => ({ h: g.h, rows: g.rows.map((r) => {
        const x = Object.assign({}, r, { who: D.OWNERS.find((o) => o.id === r.o) });
        if (r.live) { const l = r.live.split(' ').map((id) => F.rowOf(F.setOf(id))), t = (e) => F.show(e.v, e.id); Object.assign(x, { v: r.v ? l.reduce((a, e) => a.replace('{' + e.id + '}', t(e)), r.v) : t(l[0]), from: l.some((e) => e.local) ? 'O' : r.from }); }
        return x;
      }) })));
      const hit = (x, g) => { const q = cfg.own.q.trim().toLowerCase(); return !q || [x.l, x.v, x.lim, x.by, x.ok, g.h].join(' ').toLowerCase().indexOf(q) > -1; };
      const found = computed(() => all.value.map((g) => ({ h: g.h, rows: g.rows.filter((x) => hit(x, g)) })));
      return {
        own, FROM, kinds: computed(() => D.OWNERS.map((o) => ({ l: o.l.replace(' required', ''), dot: o.dot, n: D.OWNERSHIP.reduce((a, g) => a + g.rows.filter((r) => r.o === o.id).length, 0) }))), groups: computed(() => { const ok = TABS.find((t) => t[0] === cfg.own.by)[2]; return found.value.map((g) => ({ h: g.h, rows: g.rows.filter(ok) })).filter((g) => g.rows.length); }),
        tabs: computed(() => { const l = found.value.reduce((a, g) => a.concat(g.rows), []); return TABS.map((t) => ({ id: t[0], l: t[1], n: l.filter(t[2]).length })); }),
        clear: () => { cfg.own = { q: '', by: 'all' }; }
      };
    }
  };

  Object.assign(P, { CfgSignoff, CfgForms, CfgNotes, CfgOwnership });
})();
