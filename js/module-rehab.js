/* Module catalogue: the feature catalogue, the release page and the role menus of Rehabilitation, and the Operations pages, Usage and adoption and Releases.
   js/module-rehab-data.js has the words. A switch or a menu changed here, or a discipline changed in Configure this module, waits in one draft that Release features shows. */
(function () {
  const { computed } = Vue, X = PH.MODX, { FEATURES, CHECKS, DESK_PAGES, RUNS, LIVE, CHOICES, VERSIONS, USAGE, COUNTS, PUBLISHED, RELEASES } = PH.MODREHAB, { DISC } = PH.MODP;
  const ON = CHOICES[0], ROLE = 'Front desk', mod = () => PH.store.cat.mod;

  X.start.rehab = () => ({ off: {}, menu: {}, prov: '' });
  const R = () => X.S.rehab;
  /* Everything that differs from what is live, one line each */
  const changes = () => [].concat(
    FEATURES.filter((x) => R().off[x.id]).map((x) => [x.name, 'Off']),
    DISC.filter((x) => mod().off[x.id]).map((x) => [x.l, 'Off']),
    DESK_PAGES.filter((x) => R().menu[x]).map((x) => [x + ' for ' + ROLE, R().menu[x]]));
  const discard = () => { R().off = {}; R().menu = {}; mod().off = {}; };
  const base = (more) => () => Object.assign({ R: R(), X, LIVE, can: PH.catCan, changes: computed(changes) }, more && more());

  /* The top of the pages that can change what is released */
  const head = (title, intro) => `<div class="hb"><h2 tabindex="-1">${title}</h2><span class="tgs"><a v-if="changes.length" class="tg mx-dl" :href="X.href('release')">Draft, {{ changes.length }} {{ changes.length === 1 ? 'change' : 'changes' }}</a><span class="tg">v{{ LIVE.v }}</span><span class="by">Published {{ LIVE.at }}</span></span></div><p class="own-p">Providers configure within these limits. ${intro}</p>`;
  const parts = { Dot: X.Dot, InfoTip: PH.InfoTip };

  /* ---------- Feature catalogue ---------- */
  X.PAGES['feature-catalogue'] = {
    components: parts,
    setup: base(() => ({ FEATURES, isOn: (x) => !R().off[x.id], turn: (x, on) => { const o = Object.assign({}, R().off); if (on) delete o[x.id]; else o[x.id] = 1; R().off = o; } })),
    template: head('Feature catalogue', 'Switches apply to every provider on publish. Core features are always on. Planned features stay off until they are built.') +
`<div class="blk"><div class="tw"><table class="t dt lm mx-fc"><thead><tr><th scope="col">Feature</th><th scope="col">Depends on</th><th scope="col">Provider types</th><th scope="col">Protected control</th><th scope="col">In the prototype</th><th scope="col">Available</th></tr></thead><tbody>
<tr v-for="x in FEATURES" :key="x.id"><th scope="row"><b>{{ x.name }}</b><span v-if="x.sub" class="sub-t">{{ x.sub }}</span></th><td data-l="Depends on">{{ x.needs }}</td><td data-l="Provider types">{{ x.types }}</td><td data-l="Protected control">{{ x.guard || '—' }}</td><td data-l="In the prototype"><dot :s="x.state === 'Working' ? 'ok' : 'off'">{{ x.state }}</dot></td>
<td data-l="Available"><label v-if="x.kind === 'switch'" class="tog"><input type="checkbox" role="switch" :id="'fx-' + x.id" :checked="isOn(x)" :disabled="!can.edit()" :aria-label="x.name" @change="turn(x, $event.target.checked)" /><span class="tog-t" aria-hidden="true"></span><span class="tog-w" aria-hidden="true">{{ isOn(x) ? 'On' : 'Off' }}</span></label><span v-else>{{ x.kind === 'core' ? 'Always on' : 'Planned' }}</span></td></tr></tbody></table></div></div>`
  };

  /* ---------- Release features ---------- */
  X.PAGES.release = {
    components: parts,
    setup: base(() => {
      const left = computed(() => DISC.filter((x) => !mod().off[x.id]).length);
      const checks = computed(() => CHECKS.map(([l, t], i) => (i < 3 ? { l, t, ok: true } : { l, t: left.value + ' active', ok: left.value > 0 })));
      return { VERSIONS, checks, bad: computed(() => checks.value.filter((x) => !x.ok).length), next: 'v' + (LIVE.v + 1), drop: () => { discard(); PH.catFocus('#dc-h'); PH.toast('Draft discarded.', 'success'); } };
    }),
    template: `<div class="hb"><h2 tabindex="-1">Release features</h2><span class="tgs"><span class="tg">v{{ LIVE.v }}</span><span class="by">Published {{ LIVE.at }}</span></span></div><p class="own-p">Providers configure within these limits.</p>
<section class="blk" aria-labelledby="te-h"><div class="blk-h"><h3 id="te-h">Tenant entitlement</h3><span class="tg"><dot>Active</dot></span><span class="by wr">When paused, new work stops for the provider. Existing records stay readable.</span></div>
<div class="mx-row"><p><b>KD Hospital, Rehabilitation</b>Active</p><span v-if="can.edit()" class="mx-bt"><button type="button" class="b2 sm" id="te-p" @click="X.later('Pause for KD Hospital', 'KD Hospital, Rehabilitation', 'te-p')">Pause for KD Hospital</button></span></div></section>
<section class="blk" aria-labelledby="dc-h"><div class="blk-h"><h3 id="dc-h" tabindex="-1">Draft changes</h3><span class="tg"><dot>Live v{{ LIVE.v }}</dot></span><span class="by">{{ changes.length ? 'Draft' : 'No draft' }}, v{{ LIVE.v }} is live</span></div>
<div v-if="!changes.length" class="mx-row"><p><b>Changes</b>None</p></div>
<dl v-else class="kv bx wide-k" data-fx><div v-for="x in changes" :key="x[0]"><dt>{{ x[0] }}</dt><dd>{{ x[1] }}</dd></div></dl></section>
<section class="blk" aria-labelledby="va-h"><div class="blk-h"><h3 id="va-h">Validation</h3><span class="tg" role="status"><dot :s="bad ? 'wait' : 'ok'">{{ bad ? bad + ' check does not pass' : 'All checks pass' }}</dot></span><span class="by">Run on the {{ changes.length ? 'draft' : 'published version' }} against the prototype’s records</span></div>
<ul class="mx-vk" aria-labelledby="va-h"><li v-for="x in checks" :key="x.l"><b>{{ x.l }}</b><dot :s="x.ok ? 'ok' : 'wait'">{{ x.ok ? 'Pass' : 'Does not pass' }}</dot><span>{{ x.t }}</span></li></ul>
<div v-if="can.edit()" class="mx-bt mx-bl"><button type="button" class="b1 sm" id="rl-p" :disabled="!changes.length || bad > 0" @click="X.later('Publish ' + next, 'Rehabilitation, every provider', 'rl-p')">Publish {{ next }}</button><button type="button" class="b2 sm" :disabled="!changes.length" @click="drop">Discard draft</button></div></section>
<section class="blk" aria-labelledby="rb-h"><div class="blk-h"><h3 id="rb-h">Roll back</h3><span class="by">Open an older version as a draft. It is checked and approved like any change.</span></div>
<div class="tw"><table class="t dt lm mx-ve"><thead><tr><th scope="col">Version</th><th scope="col">Date</th><th scope="col">Change</th><th scope="col"><span class="sr">Status</span></th></tr></thead><tbody><tr v-for="(x, i) in VERSIONS" :key="x.v"><th scope="row"><b>{{ x.v }}</b></th><td data-l="Date">{{ x.date }}</td><td data-l="Change">{{ x.change }}</td><td data-l="Status"><dot :s="i ? 'off' : 'ok'">{{ x.state }}</dot></td></tr></tbody></table></div></section>`
  };

  /* ---------- Role menus ---------- */
  X.PAGES['role-menus'] = {
    components: parts,
    setup: base(() => ({ PAGES: DESK_PAGES, ROLE, CHOICES, ON, val: (p) => R().menu[p] || ON, set: (p, v) => { const o = Object.assign({}, R().menu); if (v === ON) delete o[p]; else o[p] = v; R().menu = o; } })),
    template: head('Role menus', 'The pages each role gets in the provider’s workspace.') +
`<div class="mx-pick"><label class="lb" for="rm-r">Role</label><select class="f" id="rm-r"><option>{{ ROLE }}</option></select></div>
<dl class="kv bx wide-k mx-mean"><div><dt>Default on</dt><dd>Every provider starts with it</dd></div><div><dt>Optional</dt><dd>Providers may switch it on in Roles and teams</dd></div><div><dt>Not offered</dt><dd>No provider can give it</dd></div></dl>
<p class="hn">Applies to all providers when released. <a class="lnk" :href="X.href('release')">Release features</a> asks for a reason and a second-person approval, then it is published.</p>
<section class="blk" aria-labelledby="rm-h"><div class="blk-h"><h3 id="rm-h">Pages, {{ ROLE }}</h3><span class="mx-c">{{ PAGES.length }}</span><span class="by">My day is always on. Pages not built for this role’s screens are not listed.</span></div>
<div class="tw"><table class="t dt lm mx-rm"><thead><tr><th scope="col">Page</th><th scope="col">Released</th><th scope="col">Draft</th></tr></thead><tbody><tr v-for="(p, i) in PAGES" :key="p"><th scope="row"><b>{{ p }}</b></th><td data-l="Released"><dot>{{ ON }}</dot></td>
<td data-l="Draft"><span v-if="!i">Always on</span><select v-else class="sel" :id="'rm-' + i" :aria-label="'Draft, ' + p" :value="val(p)" :disabled="!can.edit()" @change="set(p, $event.target.value)"><option v-for="c in CHOICES" :key="c">{{ c }}</option></select></td></tr></tbody></table></div></section>`
  };

  /* ---------- Usage and adoption ---------- */
  X.PAGES.usage = {
    setup: base(() => ({ USAGE })),
    template: `<div class="hb"><h2 tabindex="-1">Usage and adoption</h2></div>
<dl class="figs blk mx-fg mx-us"><div v-for="x in USAGE" :key="x[0]"><dt>{{ x[0] }}</dt><dd>{{ x[1] }}</dd></div></dl>
<div class="mx-row mx-bl"><p>Sign-ins, active users and records created are tracked in Usage and adoption.</p><span class="mx-bt"><button type="button" class="b2 sm" id="us-go" @click="X.later('Usage and adoption', 'Sign-ins, active users and records created', 'us-go')">Usage and adoption</button></span></div>`
  };

  /* ---------- Releases ---------- */
  X.PAGES.releases = {
    components: parts,
    setup: base(() => ({ COUNTS, RUNS, RELEASES, rows: computed(() => PUBLISHED.filter((x) => !R().prov || x.provider === R().prov)) })),
    template: `<div class="hb"><h2 tabindex="-1">Releases</h2><span class="by mx-wn">Which version each provider runs</span></div>
<dl class="figs blk mx-fg"><div v-for="x in COUNTS" :key="x[1]"><dt><b>{{ x[1] }}</b><span class="sub-t">{{ x[2] }}</span></dt><dd>{{ x[0] }}</dd></div></dl>
<section class="blk" aria-labelledby="wr-h"><div class="blk-h"><h3 id="wr-h">Which configuration each provider is running</h3><info-tip about="what In operations means" text="In operations is what the provider’s staff use today. A draft reaches operations only when it is published, or with the go-live release."></info-tip><span class="by wr">Rehabilitation, platform template v{{ LIVE.v }}, {{ LIVE.at }}</span></div>
<div class="tw"><table class="t dt lm mx-r6"><thead><tr><th scope="col">Provider</th><th scope="col">In operations</th><th scope="col">Configuration in use</th><th scope="col">Draft</th><th scope="col">Went live with</th><th scope="col">Module</th></tr></thead><tbody>
<tr v-for="x in RUNS" :key="x.name"><th scope="row"><b>{{ x.name }}</b><span class="sub-t">{{ x.kind }}</span></th><td data-l="In operations"><dot :s="x.ops === 'In use' ? 'ok' : 'wait'">{{ x.ops }}</dot></td><td data-l="Configuration in use">{{ x.config }}</td><td data-l="Draft">{{ x.draft }}</td><td data-l="Went live with">{{ x.live }}</td><td data-l="Module"><dot>{{ x.module }}</dot></td></tr></tbody></table></div></section>
<section class="blk" aria-labelledby="vh-h"><div class="blk-h"><h3 id="vh-h">Version history</h3><info-tip about="version history" text="Every published version of this module’s configuration per provider, newest first. It shows which one is in use now, which were superseded, and the release that carried it."></info-tip><label class="sort end">Provider<select class="sel" id="vh-p" v-model="R.prov"><option value="">All providers</option><option v-for="x in RUNS" :key="x.name">{{ x.name }}</option></select></label></div>
<div v-if="rows.length" class="tw"><table class="t dt lm mx-r6b"><thead><tr><th scope="col">Provider</th><th scope="col">Version</th><th scope="col">Status</th><th scope="col">Published</th><th scope="col">By</th><th scope="col">Change and release</th></tr></thead><tbody><tr v-for="x in rows" :key="x.provider + x.v"><th scope="row"><b>{{ x.provider }}</b></th><td data-l="Version"><b>{{ x.v }}</b></td><td data-l="Status"><dot>{{ x.state }}</dot></td><td data-l="Published">{{ x.on }}</td><td data-l="By">{{ x.by }}</td><td data-l="Change and release">{{ x.change }}</td></tr></tbody></table></div>
<div v-else class="mx-row" role="status"><p>No published version for {{ R.prov }}.</p></div></section>
<section class="blk" aria-labelledby="rh-h"><div class="blk-h"><h3 id="rh-h">Release history</h3><span class="mx-c">0</span><span class="by wr">Every release that changed this module for a provider. One release can carry several modules.</span></div>
<div class="tw"><table class="t dt lm mx-r6c"><thead><tr><th scope="col">Release</th><th scope="col">Provider</th><th scope="col">Effective</th><th scope="col">This module</th><th scope="col">With it</th><th scope="col">By</th></tr></thead><tbody><tr><td colspan="6" class="mx-nil">None</td></tr></tbody></table></div></section>
<section class="blk" aria-label="Releases of the module"><div class="tw"><table class="t dt lm mx-r4"><thead><tr><th scope="col">Release</th><th scope="col">Date</th><th scope="col">What changed</th><th scope="col">Adopted by</th></tr></thead><tbody><tr v-for="x in RELEASES" :key="x[0]"><th scope="row"><b>{{ x[0] }}</b></th><td data-l="Date">{{ x[1] }}</td><td data-l="What changed">{{ x[2] }}</td><td data-l="Adopted by">{{ x[3] }}</td></tr></tbody></table></div></section>`
  };

  /* ---------- Scenarios ---------- */
  const some = () => { R().off = { home: 1 }; R().menu = { Waitlist: CHOICES[1], 'Group classes': CHOICES[2] }; };
  X.SCEN['feature-catalogue'] = [{ id: 'draft', label: 'Changes in the draft', set: some }];
  X.SCEN['role-menus'] = [{ id: 'draft', label: 'Changes in the draft', set: some }];
  X.SCEN.release = [{ id: 'draft', label: 'Changes in the draft', set: some }, { id: 'fail', label: 'A check does not pass', set: () => { mod().off = DISC.reduce((o, x) => Object.assign(o, { [x.id]: true }), {}); } }];
  X.SCEN.releases = [{ id: 'none', label: 'A provider with no version', set: () => { R().prov = 'Clinic Network'; } }];
})();
