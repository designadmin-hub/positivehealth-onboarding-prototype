/* The role dropdown beside Prototype controls: who is signed in. Hospital Admin and the front desk both load it,
   so each role has its own app and you move between them here. A new role is one more entry in ROLES. */
(function () {
  const { ref, nextTick } = Vue;
  const DESK = ['My day', 'Registration', 'Patients', 'Calendar', 'Waiting room', 'Packages and payments', 'Appointments', 'Branding'];
  const slug = (l) => l.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const ROLES = [
    { id: 'hospital-admin', l: 'Hospital admin', name: 'Kavya Nair', i: 'KN', home: '' },
    { id: 'front-desk', l: 'Front desk', name: 'Divya Rao', i: 'DR', home: '#/my-day', screens: DESK.map((l) => ({ l, slug: slug(l) })) }
  ];
  const now = location.pathname.includes('/front-desk/') ? 'front-desk' : 'hospital-admin';
  const to = (r, hash) => (r.id === now ? hash || '#/' : '../' + r.id + '/' + hash);

  PH.RoleSwitch = {
    components: { Icon: PH.Icon },
    template: `<div class="anchor rs" ref="box" @focusout="left"><button type="button" class="proto-btn rs-b" ref="btn" :aria-label="'Signed in as ' + me.l + '. Change role'" :aria-expanded="open ? 'true' : 'false'" aria-controls="rs-p" @click="open = !open"><icon n="user"></icon><span>{{ me.l }}</span><icon n="chevD" :size="14" class="chev" :class="{up: open}"></icon></button>
<transition name="pop"><nav v-if="open" class="popover rs-p" id="rs-p" aria-label="Signed in as">
<p class="rs-h">Sign in as</p>
<template v-for="r in roles" :key="r.id"><a class="rs-r" :class="{on: r.id === now}" :href="to(r, r.home)" :aria-current="r.id === now ? 'true' : null" @click="open = false"><span class="rs-i" aria-hidden="true">{{ r.i }}</span><span class="rs-t"><b>{{ r.l }}</b><span>{{ r.name }}</span></span><icon v-if="r.id === now" n="checkC" :size="18"></icon></a>
<ul v-if="r.screens" class="rs-s" :aria-label="r.l + ' screens'"><li v-for="s in r.screens" :key="s.slug"><a :href="to(r, '#/' + s.slug)" :class="{on: at(r, s)}" :aria-current="at(r, s) ? 'page' : null" @click="open = false">{{ s.l }}</a></li></ul></template>
</nav></transition></div>`,
    setup() {
      const open = ref(false), box = ref(null), btn = ref(null);
      const away = (e) => { if (box.value && !box.value.contains(e.target)) open.value = false; };
      const shut = (e) => { if (e.key !== 'Escape' || !open.value) return; e.stopPropagation(); open.value = false; nextTick(() => btn.value.focus()); };
      Vue.onMounted(() => { document.addEventListener('mousedown', away); document.addEventListener('keydown', shut, true); });
      return {
        open, box, btn, roles: ROLES, now, to, me: ROLES.find((r) => r.id === now),
        at: (r, s) => r.id === now && PH.store.page === s.slug,
        left: (e) => { if (e.relatedTarget && !box.value.contains(e.relatedTarget)) open.value = false; }
      };
    }
  };
})();
