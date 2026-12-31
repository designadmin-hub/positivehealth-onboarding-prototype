/* Module catalogue: the Rehab library, one page per list. js/module-library-data.js has what is in it. */
(function () {
  const { computed } = Vue, X = PH.MODX, { TABS, FILTERS, INTRO, AI, HISTORY } = PH.MODLIB;
  const none = () => ({ q: '', disc: '', region: '', cond: '', type: '', equip: '', sort: '', dir: 1 });
  X.start.lib = () => ({ ai: true, by: TABS.reduce((a, t) => Object.assign(a, { [t.id]: none() }), {}) });

  /* The name of one thing and of several, for the count */
  const ONE = { exercises: ['exercise', 'exercises'], measures: ['outcome measure', 'outcome measures'], soap: ['SOAP measure', 'SOAP measures'], equipment: ['item', 'items'] };
  const ALL = { disc: 'All disciplines', region: 'All regions', cond: 'All conditions', type: 'All types', equip: 'All equipment' };
  const fits = (r, k, v) => !v || [].concat(r[k]).indexOf(v) > -1;

  const Library = (t) => ({
    components: { Icon: PH.Icon, InfoTip: PH.InfoTip, Dot: X.Dot },
    template: `<div class="hb"><h2 tabindex="-1">{{ t.name }}</h2><button v-if="can.edit()" type="button" class="b1 sm end" id="lb-add" @click="X.later(t.add, 'Rehab library', 'lb-add')"><icon n="plus"></icon>{{ t.add }}</button></div>
<p class="own-p">${INTRO}</p>
<div class="dep mx-ai"><label class="tog"><input type="checkbox" role="switch" v-model="S.ai" :disabled="!can.edit()" /><span class="tog-t" aria-hidden="true"></span><span class="mx-ai-l">${AI.label}</span></label><info-tip about="${AI.title}" text="${AI.note}"></info-tip></div>
<div class="mx-fl" role="search" aria-label="Filter the list"><label class="search"><icon n="search"></icon><span class="sr">Search {{ one[1] }}</span><input type="search" v-model="F.q" placeholder="Search" @keydown.esc="F.q = ''" /><button v-if="F.q" type="button" class="clr" aria-label="Clear search" @click="F.q = ''"><icon n="x" :size="14"></icon></button></label>
<label v-for="f in picks" :key="f.id"><span class="sr">{{ f.name }}</span><select class="sel" :class="{on: F[f.id]}" v-model="F[f.id]"><option value="">{{ ALL[f.id] }}</option><option v-for="o in f.of" :key="o[0]" :value="o[0]">{{ o[0] }} ({{ o[1] }})</option></select></label></div>
<div class="res mx-n"><span role="status" class="res-n" tabindex="-1">{{ count }}</span><button v-if="busy" type="button" class="lnk" @click="clear">Clear filters</button></div>
<div v-if="!rows.length" class="state mx-no" data-fx><span class="state-ic"><icon n="searchX" :size="22"></icon></span><h3>No {{ one[1] }} match</h3><button type="button" class="b2" @click="clear">Clear filters</button></div>
<div v-else class="tw"><table class="t dt mt mx-lb"><thead><tr><th v-for="(h, i) in t.cols" :key="h" scope="col" :aria-sort="F.sort === i ? (F.dir > 0 ? 'ascending' : 'descending') : null"><button type="button" class="th-b" :class="{on: F.sort === i}" @click="sort(i)">{{ h }}<svg class="ic" :class="{up: F.sort === i && F.dir < 0}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg></button></th><th scope="col"><span class="sr">Actions</span></th></tr></thead>
<tbody><tr v-for="r in rows" :key="r.name"><th scope="row"><b>{{ r.name }}</b><span class="sub-t">{{ r.sub }}</span></th><td :data-l="t.cols[1]">{{ r.disc }}<span v-if="r.discSub" class="sub-t">{{ r.discSub }}</span></td><td :data-l="t.cols[2]">{{ r.third }}<span v-if="r.thirdSub" class="sub-t">{{ r.thirdSub }}</span></td>
<td data-l="Owner">{{ r.owner }}</td><td data-l="Status"><dot>{{ r.status }}</dot></td>
<td class="mx-ac"><template v-if="r.owner !== 'Platform'"><button type="button" class="lnk" :id="r.at" :aria-label="t.open + ' ' + r.name" @click="act(t.open, r, r.at)">{{ t.open }}</button></template><template v-else-if="can.edit()"><button type="button" class="lnk" :id="r.at" :aria-label="'Edit ' + r.name" @click="act('Edit', r, r.at)">Edit</button><button type="button" class="lnk mx-q" :id="r.at + 'r'" :aria-label="'Retire ' + r.name" @click="act('Retire', r, r.at + 'r')">Retire</button></template></td></tr></tbody></table></div>
<section class="blk" aria-labelledby="lh-h"><div class="blk-h"><h3 id="lh-h">Change history</h3></div><dl class="kv bx mx-hs"><div v-for="x in HISTORY" :key="x[0]"><dt>{{ x[0] }}</dt><dd>{{ x[1] }}</dd></div></dl></section>`,
    setup() {
      const F = X.S.lib.by[t.id], one = ONE[t.id], all = t.rows.map((r, i) => Object.assign({ i, at: 'lb-' + i }, r));
      const FL = (t.by ? [{ id: 'disc', name: 'Discipline', of: t.by }] : []).concat(t.id === 'exercises' ? FILTERS : []);
      const word = (r) => [r.name, r.sub, r.disc, r.discSub, r.third, r.thirdSub, r.owner].join(' ').toLowerCase();
      const pass = (r, skip) => { const q = F.q.trim().toLowerCase(); return (!q || word(r).indexOf(q) > -1) && FL.every((f) => f.id === skip || fits(r, f.id, F[f.id])); };
      const KEY = ['name', 'disc', 'third', 'owner', 'status'];
      const rows = computed(() => { const k = KEY[F.sort]; return all.filter((r) => pass(r)).sort((a, b) => (k ? a[k].localeCompare(b[k], 'en', { numeric: true }) * F.dir : 0) || a.i - b.i); });
      return {
        t, F, one, ALL, HISTORY, X, rows, can: PH.catCan, S: X.S.lib,
        /* How many each choice would leave, given the search and the other filters */
        picks: computed(() => FL.map((f) => ({ id: f.id, name: f.name, of: f.of.map((o) => [o, all.filter((r) => pass(r, f.id) && fits(r, f.id, o)).length]) }))),
        busy: computed(() => !!F.q.trim() || FL.some((f) => F[f.id])),
        count: computed(() => { const n = rows.value.length; return (n === all.length ? '' : n + ' of ') + all.length + ' ' + one[all.length === 1 ? 0 : 1]; }),
        clear: () => { Object.assign(F, none(), { sort: F.sort, dir: F.dir }); PH.catFocus('.cat .res-n'); },
        /* A third press goes back to the list's own order */
        sort: (i) => { if (F.sort !== i) Object.assign(F, { sort: i, dir: 1 }); else if (F.dir > 0) F.dir = -1; else Object.assign(F, { sort: '', dir: 1 }); },
        act: (what, r, at) => X.later(what === 'Edit' || what === 'Retire' ? what + ' ' + one[0] : what, r.name, at)
      };
    }
  });

  /* The list of exercises is the first page, at the library's own address */
  X.LIB = TABS.map((t, i) => ({ id: i ? t.id : 'library', l: t.name, n: t.rows.length }));
  TABS.forEach((t, i) => { X.PAGES[X.LIB[i].id] = Library(t); });
  X.SCEN.library = [
    { id: 'filtered', label: 'Filters on', set: () => Object.assign(X.S.lib.by.exercises, { cond: 'Stroke', type: 'Balance' }) },
    { id: 'nomatch', label: 'Search finds nothing', set: () => { X.S.lib.by.exercises.q = 'rowing'; } }
  ];
})();
