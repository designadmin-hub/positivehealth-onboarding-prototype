/* Clinical Content Library: the page that edits an assessment form, and the preview of the form.
   Loads before js/content-library.js, which has the lists, the address and the scenarios. */
(function () {
  const { computed } = Vue;
  const icon = (d, c) => '<svg class="ic' + (c || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  const LOCK = icon('<rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />', ' lk');
  const STATE = { published: ['Published', '#2E9E6A'], draft: ['Draft', '#C27803'], review: ['In review', '#4650C6'], retired: ['Retired', '#8C93AE'] };
  const TYPES = ['Number', 'Scale', 'Choice'];
  const DISCIPLINES = ['Physiotherapy', 'Occupational therapy', 'Speech therapy', 'Swallowing therapy', 'Psychological counselling', 'Nutrition', 'Any discipline'];
  const GROUPS = ['Neurological', 'Musculoskeletal', 'Cardiac'];

  /* The forms the old app shows the inside of: one, so far.
     unit: stands behind the name when the form is filled in. of: the outcome measure it comes from. lock: the template owner requires it, so it can't be removed. */
  const field = (k, name, type, x) => Object.assign({ k, name, type, unit: '', of: '', choices: '', req: true, lock: false }, x);
  const FORMS = {
    'P-A01': {
      name: 'Physiotherapy initial · neurological', disc: 'Physiotherapy', group: 'Neurological', st: 'published', used: 'KD Hospitals',
      fields: [
        field('berg', 'Berg balance', 'Number', { unit: '0–56', of: 'Berg Balance Scale' }), field('walk', '10 m walk speed', 'Number', { unit: 'm/s' }),
        field('leg', 'Affected leg strength', 'Scale', { unit: 'MRC 0–5' }), field('flags', 'Red flags screened', 'Choice', { choices: 'None · Referred on', lock: true })
      ],
      versions: [['v1.0', 'First release', '12 Oct 2026 · PositiveHealth clinical team']]
    }
  };
  const L = () => PH.store.lib;
  /* What was saved last, or the form as it came */
  const saved = (id) => Object.assign({}, FORMS[id], L().forms[id]);
  const copyOf = (id) => Object.assign(PH.clone(saved(id)), { id, what: '', tried: false, ask: false });
  const scenarios = [
    { id: 'default', label: 'Edit assessment form' }, { id: 'preview', label: 'Preview open' }, { id: 'field', label: 'Field added' }, { id: 'missing', label: 'Details missing' }, { id: 'draft', label: 'Draft' },
    { id: 'review', label: 'In review' }, { id: 'retire', label: 'Retiring, to confirm' }, { id: 'retired', label: 'Retired' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }
  ];
  let made = 0;
  const blank = () => field('new-' + ++made, '', 'Number', { req: false });

  /* ---------- The preview ---------- */
  const FormPreview = {
    components: { SideDrawer: PH.SideDrawer }, props: { form: Object, close: Function },
    template: `<side-drawer title="Preview form" :close="close" :submit="close">
<b class="lib-pn">{{ form.name }}</b>
<div v-for="x in rows" :key="x.k"><label class="lb" :for="'pf-' + x.k">{{ x.name }}{{ x.unit ? ' (' + x.unit + ')' : '' }}{{ x.req ? ' *' : '' }}</label>
<select v-if="x.type === 'Choice'" class="f" :id="'pf-' + x.k" :aria-describedby="x.note ? 'pn-' + x.k : null"><option value="">Choose</option><option v-for="o in x.opts" :key="o">{{ o }}</option></select>
<input v-else class="f" :id="'pf-' + x.k" inputmode="decimal" autocomplete="off" :placeholder="x.type === 'Scale' ? ('Scale ' + x.unit).trim() : x.type" :aria-describedby="x.note ? 'pn-' + x.k : null">
<p v-if="x.note" class="hn" :id="'pn-' + x.k">{{ x.note }}</p></div>
<p class="hn lib-pe">Preview only. Nothing is saved from here. * marks a required field.</p>
<template #foot><button type="submit" class="b1" style="margin-left:auto">Close preview</button></template>
</side-drawer>`,
    setup: (p) => ({ rows: computed(() => p.form.fields.filter((x) => x.name.trim()).map((x) => Object.assign({}, x, { opts: x.choices.split('·').map((o) => o.trim()).filter(Boolean), note: x.of ? 'Outcome measure · ' + x.of : x.lock ? 'Required by the template owner' : '' }))) })
  };

  /* ---------- The page ---------- */
  const LibraryFormScreen = {
    name: 'LibraryFormScreen',
    components: { Icon: PH.Icon, Crumbs: PH.Crumbs, InfoTip: PH.InfoTip, SideDrawer: PH.SideDrawer, FormPreview },
    template: `
<main class="page cat lib" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Clinical Content Library</h1>
<crumbs :items="[['Products'], ['Clinical Content Library', home], ['Edit assessment form']]"></crumbs>
<a class="lib-bk" :href="home">${icon('<path d="M19 12H5M11 18l-6-6 6-6" />')}Back to the library</a>
</div></div>
<section class="card split-c" aria-labelledby="lib-eh">
<div v-if="L.status === 'error'" class="state" style="padding:56px 24px" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3 id="lib-eh">Couldn’t load the form</h3><button type="button" class="b1" :disabled="L.retrying" @click="retry"><span v-if="L.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ L.retrying ? 'Trying again…' : 'Try again' }}</button></div>
<form v-else class="lib-e" novalidate @submit.prevent>
<div class="hb lib-eh"><div class="lib-h"><h2 id="lib-eh" tabindex="-1">Edit assessment form</h2><p class="sub-t">{{ F.id }} · v1.0 · PositiveHealth platform</p></div>
<div class="tgs"><span v-if="!busy" class="tg" role="status"><span class="dot" :style="{background: STATE[F.st][1]}"></span>{{ STATE[F.st][0] }}</span><button type="button" class="b2 sm" id="lib-pv" :disabled="busy" @click="preview">Preview form</button></div></div>

<div v-if="busy" class="split-m pad lib-em" aria-busy="true"><span class="sr" role="status">Loading the form</span><div class="lib-d"><div v-for="k in 3" :key="k"><span class="sk" style="width:84px;height:12px"></span><span class="sk" style="width:100%;height:44px;margin-top:10px;border-radius:10px"></span></div></div><span class="sk" style="width:70px;height:14px;margin-top:30px"></span><span v-for="k in 4" :key="k" class="sk" style="width:100%;height:46px;margin-top:14px;border-radius:10px"></span></div>
<div v-else class="split-m pad lib-em">
<div class="lib-d">
<div><label class="lb" for="lib-n">Name</label><input class="f" id="lib-n" autocomplete="off" :disabled="!can" :class="{bad: errs.name}" :aria-invalid="errs.name ? 'true' : null" :aria-describedby="errs.name ? 'lib-ne' : null" v-model="F.name"><div v-if="errs.name" class="ferr" id="lib-ne" data-fx>{{ errs.name }}</div></div>
<div><label class="lb" for="lib-di">Discipline</label><select class="f" id="lib-di" :disabled="!can" v-model="F.disc"><option v-for="x in DISCIPLINES" :key="x">{{ x }}</option></select></div>
<div><label class="lb" for="lib-gp">Condition group</label><select class="f" id="lib-gp" :disabled="!can" v-model="F.group"><option v-for="x in GROUPS" :key="x">{{ x }}</option></select></div>
</div>
<div class="blk lib-fs"><div class="blk-h"><h3>Fields</h3><span class="fb-n">{{ F.fields.length }}</span></div>
<div class="tw"><table class="t lib-ft"><thead><tr><th scope="col">Field</th><th scope="col">Type</th><th scope="col">Required</th><th v-if="can" scope="col"><span class="sr">Move or remove</span></th></tr></thead>
<transition-group tag="tbody" name="row" @leave="(el, done) => done()">
<tr v-for="(x, i) in F.fields" :key="x.k">
<th scope="row"><input class="f" :id="'fn-' + x.k" autocomplete="off" placeholder="Field name" :aria-label="'Field ' + (i + 1)" :disabled="!can" :class="{bad: errs[x.k]}" :aria-invalid="errs[x.k] ? 'true' : null" :aria-describedby="errs[x.k] ? 'fe-' + x.k : null" v-model="x.name"><div v-if="errs[x.k]" class="ferr" :id="'fe-' + x.k" data-fx>{{ errs[x.k] }}</div>
<div v-if="x.type === 'Choice'" class="lib-ch"><label :for="'fc-' + x.k">Choices</label><input class="f" :id="'fc-' + x.k" autocomplete="off" :disabled="!can" v-model="x.choices"></div></th>
<td data-l="Type"><select class="sel" :id="'ft-' + x.k" :aria-label="'Type of ' + named(x, i)" :disabled="!can" v-model="x.type"><option v-for="o in TYPES" :key="o">{{ o }}</option></select></td>
<td data-l="Required"><span v-if="x.lock" class="fd-k lib-lk">${LOCK}Locked<info-tip :about="named(x, i)" text="Required by the template owner."></info-tip></span><label v-else class="tog"><input type="checkbox" role="switch" :disabled="!can" :aria-label="named(x, i) + ' is required'" v-model="x.req"><span class="tog-t" aria-hidden="true"></span><span class="nf-r" aria-hidden="true">{{ x.req ? 'Required' : 'Optional' }}</span></label></td>
<td v-if="can" class="nf-m"><button type="button" :id="'up-' + x.k" :disabled="!i" :aria-label="'Move ' + named(x, i) + ' up'" @click="move(i, -1)">${icon('<path d="M12 19V5M6 11l6-6 6 6" />')}</button><button type="button" :id="'dn-' + x.k" :disabled="i === F.fields.length - 1" :aria-label="'Move ' + named(x, i) + ' down'" @click="move(i, 1)">${icon('<path d="M12 5v14M6 13l6 6 6-6" />')}</button><button v-if="!x.lock" type="button" class="rm" :aria-label="'Remove ' + named(x, i)" @click="remove(i)">${icon('<path d="M6 6l12 12M18 6L6 18" />')}</button></td>
</tr></transition-group></table></div>
<div v-if="can" class="lib-ad"><button type="button" class="b2 sm" id="lib-af" @click="add"><icon n="plus" :size="14"></icon>Add field</button><button type="button" class="b2 sm" id="lib-ao" @click="L.later = {t: 'Add outcome measure', what: ''}"><icon n="plus" :size="14"></icon>Add outcome measure</button></div>
<span class="sr" role="status">{{ said }}</span></div>
</div>

<div class="hb lib-ph"><h2>Publish</h2><info-tip about="publishing" text="A published version stays in use until the new one is approved. Records keep the version they were made with."></info-tip></div>
<div class="lib-ep">
<template v-if="can"><div><label class="lb" for="lib-w">What changed</label><input class="f" id="lib-w" autocomplete="off" placeholder="e.g. Added shoulder subluxation" :disabled="busy" v-model="F.what"></div>
<div class="lib-pb"><button type="button" class="b2" :disabled="busy" @click="put('draft', 'Draft saved.')">Save draft</button><button type="button" class="b2" :disabled="busy" @click="put('review', 'Sent for clinical review.')">Send for clinical review</button><button type="button" class="b1" :disabled="busy" @click="put('published', 'Approved and published.')">Approve and publish · clinical lead</button><button v-if="busy || F.st !== 'retired'" type="button" class="b2 rt" id="lib-rt" :disabled="busy" @click="F.ask = true">Retire</button></div></template>
<div class="blk"><div class="blk-h"><h3>Version history</h3></div><ul class="lib-vh"><li v-for="x in F.versions" :key="x[0]"><b>{{ x[0] }}</b><span>{{ x[1] }}<span class="sub-t">{{ x[2] }}</span></span></li></ul></div>
</div>
</form>
</section>
<transition name="pd"><form-preview v-if="L.view" :form="F" :close="shut"></form-preview></transition>
<transition name="pd"><side-drawer v-if="L.later" :title="L.later.t" :close="shut" :submit="shut"><div class="state" data-fx><span class="state-ic"><icon n="form" :size="22"></icon></span><h3>Not part of this redesign yet</h3></div><template #foot><button type="button" class="b2" style="margin-left:auto" @click="shut">Close</button></template></side-drawer></transition>
<transition name="modal"><div v-if="F.ask" class="mback" @keydown.tab="trap" @mousedown.self="keep"><div class="modal md" role="alertdialog" aria-modal="true" aria-labelledby="lib-rq" aria-describedby="lib-rd"><div class="md-h"><h2 id="lib-rq">Retire this form?</h2><button type="button" class="pp-x" data-esc aria-label="Close" @click="keep">${icon('<path d="M6 6l12 12M18 6L6 18" />')}</button></div>
<p id="lib-rd" class="lib-rd"><b>{{ F.name }}</b>{{ F.used }} uses it. Records keep the version they were made with.</p>
<div class="m-foot"><button type="button" class="b2" id="lib-rk" @click="keep">Cancel</button><button type="button" class="b1 bad" @click="retire">Retire</button></div></div></div></transition>
</main>`,
    setup() {
      const L = PH.store.lib, F = computed(() => L.form), said = Vue.ref(''), focusOn = PH.catFocus;
      const named = (x, i) => x.name.trim() || 'field ' + (i + 1);
      const errs = computed(() => {
        const e = {};
        if (!F.value.tried) return e;
        if (!F.value.name.trim()) e.name = 'Enter the name';
        F.value.fields.forEach((x) => { if (!x.name.trim()) e[x.k] = 'Enter the field’s name'; });
        return e;
      });
      const save = (st) => {
        F.value.st = st;
        const { name, disc, group, fields } = F.value;
        L.forms = Object.assign({}, L.forms, { [F.value.id]: PH.clone({ name: name.trim(), disc, group, fields, st }) });
        PH.LIB.setUrl(st === 'published' ? 'default' : st);
      };
      let back = '#lib-pv';
      Vue.watch(() => F.value.ask, (on) => { if (on) focusOn('#lib-rk'); });
      return {
        L, F, STATE, TYPES, DISCIPLINES, GROUPS, errs, said, named, trap: PH.trapTab, home: '#/content-library',
        busy: computed(() => L.status === 'loading'), can: computed(() => L.role !== 'viewer'),
        preview: () => { back = '#lib-pv'; L.view = F.value.id; },
        shut: () => { if (L.later) back = '#lib-ao'; L.view = L.later = null; if (L.scenario === 'preview') PH.LIB.setUrl('default'); focusOn(back); },
        add: () => { const x = blank(); F.value.fields.push(x); focusOn('#fn-' + x.k); },
        move: (i, by) => {
          const l = F.value.fields, x = l.splice(i, 1)[0], to = i + by;
          l.splice(to, 0, x);
          said.value = named(x, to) + ' is now field ' + (to + 1) + ' of ' + l.length;
          /* At either end the button that was used switches off, so its neighbour gets the focus */
          focusOn('#' + ((by < 0 ? to === 0 : to === l.length - 1) ? (by < 0 ? 'dn-' : 'up-') : (by < 0 ? 'up-' : 'dn-')) + x.k);
        },
        remove: (i) => {
          const f = F.value, x = f.fields.splice(i, 1)[0];
          PH.toast((x.name.trim() || 'Field') + ' removed.', 'info', { label: 'Undo', run: () => { f.fields.splice(Math.min(i, f.fields.length), 0, x); } });
          focusOn('#lib-af');
        },
        put: (st, text) => {
          F.value.tried = true;
          if (Object.keys(errs.value).length) { focusOn('.lib-em .f.bad'); return; }
          F.value.tried = false;
          save(st);
          PH.toast(text, 'success');
        },
        keep: () => { F.value.ask = false; if (L.scenario === 'retire') PH.LIB.setUrl('default'); focusOn('#lib-rt'); },
        retire: () => { F.value.ask = false; save('retired'); PH.toast('Form retired.', 'success'); focusOn('#lib-eh'); },
        retry: () => PH.LIB.retry('The form')
      };
    }
  };

  PH.LIB = { FORMS, STATE, scenarios, saved, copyOf, blank, FormPreview, LibraryFormScreen };
})();
