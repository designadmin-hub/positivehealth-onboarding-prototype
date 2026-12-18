/* Small shared components: icons, animated numbers, segmented controls and switches. */
(function () {
  PH.ICONS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    funnel: '<path d="M3 5h18l-7 8.5V19l-4 2v-7.5z"/>',
    chevR: '<path d="M9 6l6 6-6 6"/>',
    chevD: '<path d="M6 9l6 6 6-6"/>',
    warn: '<path d="M12 4l9 16H3zM12 10v4M12 17h.01"/>',
    checkC: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
    xC: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5h.01"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.9-3.5M4 4v4h4M4 13a8 8 0 0 0 14.9 3.5M20 20v-4h-4"/>',
    cloudOff: '<path d="M3 3l18 18M8 8a5 5 0 0 0-1.2 9.8H17M20.5 15.5A4 4 0 0 0 17 10h-.6A6 6 0 0 0 9.5 5.6"/>',
    inbox: '<path d="M3 13l3-8h12l3 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM3 13h5l1 3h6l1-3h5"/>',
    searchX: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M8.5 8.5l5 5M13.5 8.5l-5 5"/>',
    list: '<path d="M10 6h11M10 12h11M10 18h11M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/>',
    form: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    newDoc: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M12 11v6M9 14h6"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>'
  };

  PH.Icon = {
    props: { n: String, size: { type: Number, default: 16 } },
    computed: { html() { return PH.ICONS[this.n] || ''; } },
    template: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" :style="{width: size + \'px\', height: size + \'px\'}" v-html="html"></svg>'
  };

  /* Counts up to a new value, unless motion is reduced */
  PH.CountUp = {
    props: { value: { type: Number, default: 0 } },
    data() { return { shown: 0 }; },
    watch: {
      value: {
        immediate: true,
        handler(to, from) {
          const start = typeof from === 'number' ? from : 0;
          if (PH.store.proto.reduce || start === to) { this.shown = to; return; }
          const t0 = performance.now(), dur = 650;
          cancelAnimationFrame(this.raf);
          const step = (t) => {
            const k = Math.min(1, (t - t0) / dur);
            this.shown = Math.round(start + (to - start) * (1 - Math.pow(1 - k, 3)));
            if (k < 1) this.raf = requestAnimationFrame(step);
          };
          this.raf = requestAnimationFrame(step);
        }
      }
    },
    beforeUnmount() { cancelAnimationFrame(this.raf); },
    template: '<span>{{ shown }}</span>'
  };

  /* Segmented control (radio group) */
  PH.Seg = {
    props: { modelValue: [String, Boolean], options: Array, label: String },
    emits: ['update:modelValue'],
    template: `<div class="seg" role="radiogroup" :aria-label="label">
<button v-for="o in options" :key="String(o.v)" type="button" role="radio" :aria-checked="modelValue === o.v ? 'true' : 'false'" :class="{on: modelValue === o.v}" @click="$emit('update:modelValue', o.v)">{{ o.l }}</button>
</div>`
  };

  /* Switch */
  PH.Tog = {
    props: { modelValue: Boolean, label: String, hint: String },
    emits: ['update:modelValue'],
    template: `<label class="tog"><span style="flex:1;min-width:0"><span class="tog-l">{{ label }}</span><span v-if="hint" class="tog-h">{{ hint }}</span></span>
<input type="checkbox" role="switch" :checked="modelValue" @change="$emit('update:modelValue', $event.target.checked)"><span class="tog-t" aria-hidden="true"></span></label>`
  };
})();
