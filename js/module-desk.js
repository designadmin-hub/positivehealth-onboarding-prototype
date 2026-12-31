/* Module catalogue: the front desk features hospitals can have, and the drawer with the settings each one starts with. js/module-desk-data.js has the features. */
(function () {
  const { computed } = Vue, X = PH.MODX, { FEATURES, INTRO, HOW, AT } = PH.MODDESK, { ICON, Pic } = PH.MODP;
  Object.assign(ICON, {
    'd-ticket': '<path d="M4 7h16v3.5a1.5 1.5 0 0 0 0 3V17H4v-3.5a1.5 1.5 0 0 0 0-3zM14 7v10"/>', 'd-list-plus': '<path d="M4 7h16M4 12h9M4 17h9M18 13v7M14.5 16.5h7"/>', 'd-pulse': '<path d="M3 12h4l2.5-6 4 12 2.5-6h5"/>',
    'd-bell': '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5a2.2 2.2 0 0 0 4 0"/>', 'd-id': '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.5-1.5 1.7-2 3-2s2.5.5 3 2M14.5 10H18M14.5 14H18"/>',
    'd-sign': '<path d="M4 20h16M5 15.5L15.5 5a2 2 0 0 1 3 3L8 18.5 4.5 19z"/>', 'd-move': '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15h6M13 13l2 2-2 2"/>',
    'd-chat': '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5zM8 8.5h8M8 12h5"/>', 'd-warn': '<path d="M12 4l9 16H3zM12 10v4M12 17h.01"/>',
    'd-clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>', 'd-phone': '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    'd-cash': '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v5M17.5 9.5v5"/>', 'd-receipt': ICON.receipt, 'd-pen': '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>',
    'd-page': ICON.note, 'd-people': '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.5-3.5 2.7-5 5.5-5s5 1.5 5.5 5M15.5 6a3 3 0 0 1 0 5.5M17 14.3c2 .6 3.2 2.2 3.5 4.7"/>'
  });

  X.start.desk = () => ({ on: FEATURES.reduce((a, f) => Object.assign(a, { [f.id]: true }), {}), vals: FEATURES.reduce((a, f) => Object.assign(a, { [f.id]: f.sets.map((s) => s.val) }), {}) });
  const D = () => X.S.desk, setup = (id) => { const f = FEATURES.find((x) => x.id === id); X.open('desk', 'dk-' + id, { id, vals: D().vals[id].slice(), errs: f.sets.map(() => '') }); };

  X.PAGES['front-desk'] = {
    components: { Pic, InfoTip: PH.InfoTip },
    template: `<div class="hb"><h2 tabindex="-1">Front desk features</h2><info-tip about="front desk features" text="${HOW}"></info-tip></div>
<p class="own-p">${INTRO}</p>
<dl class="figs blk mx-fg"><div v-for="x in figs" :key="x[0]"><dt>{{ x[0] }}</dt><dd>{{ x[1] }}</dd></div></dl>
<div class="blk"><div class="tw"><table class="t dt lm mx-fd"><thead><tr><th scope="col">Feature</th><th scope="col">Settings</th><th scope="col">Available to hospitals</th></tr></thead><tbody>
<tr v-for="f in FEATURES" :key="f.id"><th scope="row"><span class="mx-fd-n"><span class="tile-i"><pic :n="'d-' + f.icon"></pic></span><span><b>{{ f.name }}</b><span class="sub-t">{{ f.text }}</span></span></span></th>
<td data-l="Settings"><button type="button" class="lnk" :id="'dk-' + f.id" :aria-label="f.name + ', ' + many(f)" @click="setup(f.id)">{{ many(f) }}</button></td>
<td data-l="Available to hospitals"><label class="tog"><input type="checkbox" role="switch" :checked="D.on[f.id]" :disabled="!can.edit()" :aria-label="f.name" @change="D.on[f.id] = $event.target.checked" /><span class="tog-t" aria-hidden="true"></span><span class="tog-w" aria-hidden="true">{{ D.on[f.id] ? 'Offered' : 'Not offered' }}</span></label></td></tr></tbody></table></div></div>`,
    setup: () => ({
      FEATURES, D: D(), can: PH.catCan, setup, many: (f) => f.sets.length + (f.sets.length === 1 ? ' setting' : ' settings'),
      figs: computed(() => { const n = FEATURES.filter((f) => D().on[f.id]).length; return [['Offered to hospitals', n], ['On for KD Rehab', n], ['Rehab admin can change', n], ['Locked by the hospital admin', 0]]; })
    })
  };

  X.DRAWERS.desk = {
    components: { SideDrawer: PH.SideDrawer, Tog: PH.Tog },
    template: `<side-drawer :title="f.name" :close="X.close" :submit="save"><p class="own-p">{{ f.text }}</p>
<fieldset class="mx-fs" :disabled="ro"><legend class="sr">Settings hospitals start with</legend><div v-for="(s, i) in f.sets" :key="s.name"><tog v-if="s.kind === 'flip'" :label="s.name" v-model="d.vals[i]"></tog>
<template v-else><label class="lb" :for="'ds-' + i">{{ s.name }}</label><select v-if="s.kind === 'pick'" class="f" :id="'ds-' + i" v-model="d.vals[i]"><option v-for="o in s.of" :key="o" :value="o">{{ o }}</option></select>
<template v-else><input class="f mx-num" :id="'ds-' + i" inputmode="numeric" autocomplete="off" :class="{bad: d.errs[i]}" :aria-invalid="d.errs[i] ? 'true' : null" :aria-describedby="d.errs[i] ? 'de-' + i : null" :value="d.vals[i]" @input="type(i, $event)" /><div v-if="d.errs[i]" class="ferr" :id="'de-' + i" data-fx>{{ d.errs[i] }}</div></template></template></div></fieldset>
<p class="hn">{{ D.on[f.id] ? '${AT}' : 'Not offered to hospitals' }}</p>
<template #foot><button v-if="ro" type="button" class="b2" style="margin-left:auto" @click="X.close">Close</button><span v-else class="pd-acts"><button type="button" class="b2" @click="X.close">Cancel</button><button type="submit" class="b1">Save</button></span></template></side-drawer>`,
    setup() {
      const d = PH.store.cat.mod.drawer, f = FEATURES.find((x) => x.id === d.id), ro = !PH.catCan.edit();
      return {
        X, d, f, ro, D: D(),
        type: (i, e) => { const v = e.target.value.replace(/[^0-9]/g, '').slice(0, 5); e.target.value = v; d.vals[i] = v; d.errs[i] = ''; },
        save: () => {
          if (ro) return;
          f.sets.forEach((s, i) => { d.errs[i] = s.kind === 'num' && d.vals[i] === '' ? 'Enter a number.' : ''; });
          const i = d.errs.findIndex(Boolean);
          if (i > -1) { PH.catFocus('#ds-' + i); return; }
          D().vals[f.id] = d.vals.slice(); X.close(); PH.toast(f.name + ' saved.', 'success');
        }
      };
    }
  };
  X.SCEN['front-desk'] = [{ id: 'settings', label: 'Settings of one feature', set: () => setup('queue') }];
})();
