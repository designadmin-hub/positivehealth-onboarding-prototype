/* Organisation step markup. Values come from PH.orgVals (js/org.js) as V.*. */
PH.orgTemplate = `
<main class="page" style="padding:20px 28px 28px;display:flex;flex-direction:column;gap:18px;box-sizing:border-box;width:100%;max-width:1440px">
<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 16px">
<div style="min-width:0">
<h1 style="margin:0;font-size:24px;font-weight:800;letter-spacing:-0.01em;color:#1B1F3B;display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px">{{ V.title }}<span class="mono" style="font-size:12px;font-weight:500;color:#5A6080;letter-spacing:0">{{ V.p.id }}</span>
</h1>
<nav aria-label="Breadcrumb" style="margin-top:4px">
<ol style="list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;align-items:center;gap:4px;font-size:13px;font-weight:600;color:#5A6080">
<li>Healthcare Providers</li>
<li style="display:flex;align-items:center;gap:4px"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:13px;height:13px;color:#8C93AE"><path d="M9 6l6 6-6 6" /></svg>
<a href="#/onboarding">Provider onboarding</a>
</li>
<li style="display:flex;align-items:center;gap:4px"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:13px;height:13px;color:#8C93AE"><path d="M9 6l6 6-6 6" /></svg><span aria-current="page" style="color:#3A3F5C">{{ V.title }}</span>
</li>
</ol>
</nav>
</div>
</div>
<nav class="card stepper" aria-label="Onboarding steps">
<ol>
<li v-for="s in V.steps" :key="s.name" :class="{cur: s.current}">
<button type="button" class="stp" :title="s.name" :aria-label="'Step ' + s.n + ' of 6: ' + s.name" :aria-current="s.current ? 'step' : null" @click="s.go"><span class="stp-n">{{ s.n }}</span><span class="stp-l">{{ s.name }}</span></button>
</li>
</ol>
</nav>
<div style="display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start">
<div style="flex:999 1 560px;min-width:0;display:flex;flex-direction:column;gap:16px">
<div v-if="V.readOnly" data-fx class="ro-banner"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
<div style="flex:1 1 260px;min-width:0"><b style="color:#1B1F3B">Submitted for final review on Mon 30 Nov.</b> This step is read-only. Reopen it to make changes; the reviewer is told.</div>
<button type="button" class="b2" @click="V.reopen">Reopen step</button>
</div>
<p v-else style="margin:0;font-size:13px;color:#5A6080">Work through one section at a time, then Save and continue. Fields are required unless marked optional.</p>
<section id="identity" class="card sec" :class="{flash: V.flash === 'identity', open: V.sec.identity.open}" aria-labelledby="s1h">
<sec-head :s="V.sec.identity" :n="1" title="Identity" desc="Organisation name, type and web address" hid="s1h"></sec-head>
<div class="clps" id="b-identity" :class="{closed: !V.sec.identity.open}" :inert="!V.sec.identity.open ? '' : null">
<fieldset class="clps-in" :disabled="V.readOnly">
<div style="border-top:1px solid #EEF0F6;padding:20px 22px 22px;display:flex;flex-direction:column;gap:20px">
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px">
<div>
<label class="lb" for="f-org">Organisation name</label>
<input class="f" id="f-org" :class="{bad: V.e.orgName}" :aria-invalid="V.e.orgName ? 'true' : null" :value="V.v.orgName" @input="V.h.orgName" />
<div v-if="V.e.orgName" class="ferr" data-fx>{{ V.e.orgName }}</div>
<div v-else class="hn">The name patients and staff see in the app.</div>
</div>
<div>
<label class="lb" for="f-type">Organisation type</label>
<select class="f" id="f-type" :value="V.v.orgType" @change="V.h.orgType"><option>Multi-speciality hospital</option><option>Single-speciality hospital</option><option>Clinic or clinic chain</option><option>Diagnostic centre</option><option>Hospital network</option>
</select>
</div>
</div>
<div>
<label class="lb" for="f-web">Web address</label>
<div style="display:flex;gap:8px;flex-wrap:wrap">
<div class="wf" :class="{bad: V.webBad}" style="flex:1 1 320px;min-width:0;display:flex;border:1px solid #CDD2E0;border-radius:10px;overflow:hidden;background:#fff">
<input id="f-web" :value="V.addr" @input="V.onAddr" :aria-invalid="V.webBad ? 'true' : null" aria-describedby="web-msg" autocomplete="off" spellcheck="false" style="flex:1;min-width:0;border:0;outline:0;height:42px;padding:0 14px;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:14px;color:#1B1F3B;background:transparent" />
<span class="mono" style="display:flex;align-items:center;padding:0 14px;background:#F4F5FA;border-left:1px solid #E2E5EF;font-size:13px;color:#4A5070">.positivehealth.com</span>
</div>
<button type="button" class="b2" style="height:44px;min-width:172px" @click="V.checkAddr" :disabled="V.cantCheck"><span v-if="V.checking" class="spin spin-d" aria-hidden="true"></span>{{ V.checking ? 'Checking…' : 'Check availability' }}</button>
</div>
<div id="web-msg" aria-live="polite" style="display:flex;flex-direction:column;gap:4px;margin-top:8px;font-size:13px">
<span v-if="V.e.web" class="ferr" style="margin:0" data-fx>{{ V.e.web }}</span>
<span v-else-if="V.fmtEmpty" style="color:#5A6080" data-fx>Enter the address staff will use to sign in.</span>
<span v-if="V.fmtBad" style="color:#B42318;display:flex;align-items:center;gap:6px;font-weight:600" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></svg>{{ V.fmtMsg }}</span>
<span v-if="V.fmtOk" style="color:#12704B;display:flex;align-items:center;gap:6px;font-weight:600" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></svg>Valid format</span>
<span v-if="V.showAvail" style="color:#12704B;display:flex;align-items:center;gap:6px;font-weight:600" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></svg>Available. Reserved for this onboarding until Wed 9 Dec.</span>
<span v-if="V.showTaken" style="color:#B42318;display:flex;align-items:center;gap:6px;font-weight:600" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></svg>Already taken by another provider. Try a suggestion below.</span>
<span v-if="V.showUnchecked" style="color:#4A5070;display:flex;align-items:center;gap:6px" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>Not reserved yet. Check availability: the server confirms it before the address is held.</span>
<span v-if="V.showChecking" style="color:#4A5070;display:flex;align-items:center;gap:8px" data-fx><span class="spin spin-d" aria-hidden="true"></span>Checking with the server…</span>
<span v-if="V.showCheckErr" style="color:#B42318;display:flex;align-items:center;gap:6px;font-weight:600" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></svg>Couldn’t check right now. The server didn’t respond. Try again.</span>
</div>
<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px;font-size:12px;color:#5A6080">Suggestions from the name:
<button v-for="(sg, sgIdx) in V.sugg" :key="sgIdx" @click="sg.pick" class="mono" style="height:30px;padding:0 10px;border-radius:8px;border:1px solid #D5D9E6;background:#fff;color:#2F379E;font-size:12px;cursor:pointer">{{ sg.s }}</button>
</div>
<div style="margin-top:12px;display:flex;align-items:center;gap:12px;background:#F7F8FC;border:1px solid #E6E8F0;border-radius:10px;padding:12px 14px">
<div style="flex:1;min-width:0"><span class="kb">Staff sign-in address</span>
<div class="mono" style="font-size:14px;margin-top:4px;color:#1B1F3B;overflow-wrap:anywhere">https://{{ V.loginHost }}</div>
</div>
<button type="button" class="more" style="position:relative" :aria-label="V.copied ? 'Copied' : 'Copy sign-in address'" @click="V.copy"><svg v-if="V.copied" class="ic draw" viewBox="0 0 24 24" aria-hidden="true" style="color:#12704B"><path d="M5 12l5 5 9-10" /></svg><svg v-else class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg><span v-if="V.copied" class="tip" data-fx>Copied</span>
</button>
</div>
</div>
<div style="border-top:1px solid #EEF0F6;padding-top:18px">
<div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:12px"><span class="kb">Address and hosting</span><span style="font-size:12px;color:#5A6080">The positivehealth.com address is always created, even with a custom domain.</span>
</div>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px">
<div>
<label class="lb" for="f-primary">Primary sign-in address</label>
<select class="f" id="f-primary" :value="V.v.primary" @change="V.h.primary"><option value="sub">{{ V.loginHost }}</option><option value="custom">Custom domain, set up later</option>
</select>
<div class="hn">Custom domains are set up in Domains &amp; Deployments.</div>
</div>
<div>
<label class="lb" for="f-host">Hosting</label>
<select class="f" id="f-host" :value="V.v.hosting" @change="V.h.hosting"><option>Shared SaaS</option><option>Dedicated</option>
</select>
<div class="hn">Dedicated hosting needs Solutions team approval.</div>
</div>
</div>
</div>
</div>
<sec-foot v-if="!V.readOnly" :s="V.sec.identity"></sec-foot>
</fieldset>
</div>
</section>
<section id="people" class="card sec" :class="{flash: V.flash === 'people', open: V.sec.people.open}" aria-labelledby="s2h">
<sec-head :s="V.sec.people" :n="2" title="People" desc="Organisation contacts and hospital administrators" hid="s2h"></sec-head>
<div class="clps" id="b-people" :class="{closed: !V.sec.people.open}" :inert="!V.sec.people.open ? '' : null">
<fieldset class="clps-in" :disabled="V.readOnly">
<div style="border-top:1px solid #EEF0F6;padding:20px 22px 22px;display:flex;flex-direction:column;gap:20px">
<div style="display:flex;gap:10px;align-items:flex-start;background:#F4F5FE;border:1px solid #DCDFF8;border-radius:10px;padding:12px 14px;font-size:13px;color:#2F3570">
<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="margin-top:1px"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
<div><b>Three separate things.</b> A job title says what someone does. A contact role says who we call. System access says what they can do in PositiveHealth. Being a contact never grants access.</div>
</div>
<div>
<div class="sub-h">
<h3 class="h3">Organisation contacts</h3>
<button type="button" class="addb" @click="V.addContact"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add contact</button>
</div>
<div v-if="V.contacts.length" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px">
<div v-for="c in V.contacts" :key="c.email" class="rec">
<div style="display:flex;gap:12px;align-items:flex-start">
<span class="av">{{ c.ini }}</span>
<div style="flex:1;min-width:0">
<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b style="font-size:14px">{{ c.name }}</b><span class="pl" :class="c.primary ? 'pl-ind' : 'pl-grey'">{{ c.role }}</span>
</div>
<div style="font-size:13px;color:#5A6080;margin-top:2px">{{ c.title }}</div>
<div style="display:flex;flex-direction:column;gap:4px;margin-top:10px;font-size:13px;color:#3A3F5C"><span style="display:flex;align-items:center;gap:8px"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>{{ c.email }}</span><span style="display:flex;align-items:center;gap:8px"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>{{ c.phone }}</span>
</div>
</div>
<button type="button" class="more" :aria-label="'More actions for ' + c.name" @click="V.soon('Contact actions')"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="12" cy="19" r="1.2" /></svg>
</button>
</div>
<div style="margin-top:12px;padding-top:10px;border-top:1px solid #EEF0F6;font-size:12px;color:#5A6080;display:flex;align-items:center;gap:6px"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:14px;height:14px"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM4 4l16 16" /></svg>No system access</div>
</div>
</div>
<div v-else class="empty-card" :class="{bad: V.e.contacts}" data-fx><span class="empty-ic"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:20px;height:20px"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M19 8v6M16 11h6" /></svg></span>
<div style="flex:1 1 240px;min-width:0"><b style="font-size:14px">No contacts yet</b>
<div style="font-size:13px;color:#5A6080;margin-top:2px">Add the person we call about this onboarding. One contact must be primary.</div>
</div>
<button type="button" class="b2" @click="V.addContact">Add contact</button>
</div>
<div v-if="V.e.contacts" class="ferr" data-fx>{{ V.e.contacts }}</div>
<div v-if="V.contacts.length" class="hn">The primary contact can only be removed after someone else is made primary.</div>
</div>
<div style="border-top:1px solid #EEF0F6;padding-top:18px">
<div class="sub-h">
<h3 class="h3">Hospital administrators</h3>
<button type="button" class="addb" @click="V.addAdmin"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add administrator</button>
</div>
<button v-if="V.contacts.length" type="button" class="link-card" @click="V.soon('Making a contact an administrator')"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="color:#3B44B0"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg><span style="flex:1;min-width:0"><span style="display:block;font-size:14px;font-weight:700">Make an existing contact an administrator</span><span style="display:block;font-size:12px;color:#5A6080;margin-top:2px">Reuses their details, so nobody is entered twice. A duplicate email is matched to the existing person.</span></span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
</button>
<div v-if="V.admins.length" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px">
<div v-for="a in V.admins" :key="a.email" class="rec">
<div style="display:flex;gap:12px;align-items:flex-start">
<span class="av">{{ a.ini }}</span>
<div style="flex:1;min-width:0">
<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b style="font-size:14px">{{ a.name }}</b><span v-if="a.primary" class="pl pl-ind">Primary admin</span>
</div>
<div style="font-size:13px;color:#5A6080;margin-top:2px">{{ a.title }} · {{ a.email }}</div>
</div>
<button type="button" class="more" :aria-label="'More actions for ' + a.name" @click="V.soon('Administrator actions')"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="12" cy="19" r="1.2" /></svg>
</button>
</div>
<dl style="display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 14px;margin:12px 0 0;font-size:13px">
<dt style="color:#5A6080">System access</dt>
<dd style="margin:0;font-weight:600">{{ a.access }}</dd>
<dt style="color:#5A6080">Facilities</dt>
<dd style="margin:0;font-weight:600">{{ a.fac }}</dd>
</dl>
<div class="inv" aria-live="polite">
<template v-if="a.inv === 'notsent'"><span style="color:#5A6080">Invitation not sent</span>
<button type="button" class="lnk" @click="a.send">Send invitation</button>
</template>
<template v-else-if="a.inv === 'expired'"><span style="color:#9A4A00;font-weight:600">Invitation expired Mon 30 Nov</span>
<button type="button" class="lnk" @click="a.send">Resend</button>
</template>
<template v-else-if="a.inv === 'sending'"><span style="color:#4A5070;display:flex;align-items:center;gap:8px"><span class="spin spin-d" aria-hidden="true"></span>Sending invitation…</span>
</template>
<template v-else-if="a.inv === 'sent'"><span data-fx style="color:#12704B;font-weight:600;display:flex;align-items:center;gap:6px"><svg class="ic draw" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></svg>Invitation sent · expires Wed 9 Dec</span>
<button type="button" class="lnk" @click="a.send">Resend</button>
</template>
<template v-else><span data-fx style="color:#12704B;font-weight:600;display:flex;align-items:center;gap:6px"><svg class="ic draw" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></svg>Accepted · signed in Tue 1 Dec</span>
</template>
</div>
</div>
</div>
<div v-else class="empty-card" :class="{bad: V.e.admins}" data-fx><span class="empty-ic"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:20px;height:20px"><circle cx="8" cy="15" r="4" /><path d="M11 12l9-9M17 6l3 3" /></svg></span>
<div style="flex:1 1 240px;min-width:0"><b style="font-size:14px">No administrators yet</b>
<div style="font-size:13px;color:#5A6080;margin-top:2px">Administrators get system access to PositiveHealth. Invite at least one organisation administrator.</div>
</div>
<button type="button" class="b2" @click="V.addAdmin">Add administrator</button>
</div>
<div v-if="V.e.admins" class="ferr" data-fx>{{ V.e.admins }}</div>
<div class="hn">If an administrator leaves, their access is revoked and their facilities can be reassigned.</div>
</div>
</div>
<sec-foot v-if="!V.readOnly" :s="V.sec.people"></sec-foot>
</fieldset>
</div>
</section>
<section id="legal" class="card sec" :class="{flash: V.flash === 'legal', open: V.sec.legal.open}" aria-labelledby="s3h">
<sec-head :s="V.sec.legal" :n="3" title="Legal and tax" desc="Legal entity, registered address, PAN, GST and company number" hid="s3h"></sec-head>
<div class="clps" id="b-legal" :class="{closed: !V.sec.legal.open}" :inert="!V.sec.legal.open ? '' : null">
<fieldset class="clps-in" :disabled="V.readOnly">
<div style="border-top:1px solid #EEF0F6;padding:20px 22px 22px;display:flex;flex-direction:column;gap:20px">
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px">
<div>
<label class="lb" for="f-legal">Registered legal name</label>
<input class="f" id="f-legal" :class="{bad: V.e.legalName}" :aria-invalid="V.e.legalName ? 'true' : null" :value="V.v.legalName" @input="V.h.legalName" />
<div v-if="V.e.legalName" class="ferr" data-fx>{{ V.e.legalName }}</div>
<div class="hn">As on the certificate of incorporation. It can differ from the organisation name.</div>
</div>
<div>
<label class="lb" for="f-entity">Entity type</label>
<select class="f" id="f-entity" :value="V.entity" @change="V.onEntity"><option value="pvt">Private limited company</option><option value="pub">Public limited company</option><option value="llp">Limited liability partnership (LLP)</option><option value="firm">Partnership firm</option><option value="trust">Trust or society</option><option value="sole">Sole proprietorship</option>
</select>
<div class="hn">Decides which registration numbers we ask for below.</div>
</div>
</div>
<div style="border-top:1px solid #EEF0F6;padding-top:18px;display:flex;flex-direction:column;gap:14px">
<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
<h3 style="margin:0;font-size:15px;font-weight:800">Registered address</h3>
<label style="display:flex;align-items:center;gap:8px;font-size:13px;color:#3A3F5C;cursor:pointer">
<input type="checkbox" style="width:18px;height:18px;margin:0;accent-color:#4650C6" />Same as the main facility address</label>
</div>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px">
<div>
<label class="lb" for="f-a1">Building, street and area</label>
<input class="f" id="f-a1" :class="{bad: V.e.addr1}" :aria-invalid="V.e.addr1 ? 'true' : null" :value="V.v.addr1" @input="V.h.addr1" />
<div v-if="V.e.addr1" class="ferr" data-fx>{{ V.e.addr1 }}</div>
</div>
<div>
<label class="lb" for="f-a2">Landmark or locality <small>(optional)</small>
</label>
<input class="f" id="f-a2" :value="V.v.addr2" @input="V.h.addr2" />
</div>
</div>
<div>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:16px">
<div>
<label class="lb" for="f-pin">PIN code</label>
<input class="f mono" id="f-pin" :class="{bad: V.e.pin}" :aria-invalid="V.e.pin ? 'true' : null" inputmode="numeric" maxlength="6" :value="V.v.pin" @input="V.h.pin" />
<div v-if="V.e.pin" class="ferr" data-fx>{{ V.e.pin }}</div>
</div>
<div>
<label class="lb" for="f-city">City</label>
<input class="f" id="f-city" :class="{bad: V.e.city}" :aria-invalid="V.e.city ? 'true' : null" :value="V.v.city" @input="V.h.city" />
<div v-if="V.e.city" class="ferr" data-fx>{{ V.e.city }}</div>
</div>
<div>
<label class="lb" for="f-state">State</label>
<input class="f" id="f-state" :class="{bad: V.e.state}" :aria-invalid="V.e.state ? 'true' : null" :value="V.v.state" @input="V.h.state" />
<div v-if="V.e.state" class="ferr" data-fx>{{ V.e.state }}</div>
</div>
</div>
<div class="hn" style="display:flex;align-items:center;gap:6px"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:14px;height:14px"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>{{ V.pinMsg }}</div>
</div>
</div>
<div style="border-top:1px solid #EEF0F6;padding-top:18px;display:flex;flex-direction:column;gap:16px">
<h3 style="margin:0;font-size:15px;font-weight:800">Tax details</h3>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;align-items:start">
<div>
<span class="lb" id="pan-l">PAN</span>
<div class="segs" role="group" aria-labelledby="pan-l">
<div class="pseg" style="flex:5 1 0"><input class="f mono seg-in" id="f-panA" autocomplete="off" spellcheck="false" placeholder="AAAAA" aria-label="PAN, first 5 letters" :class="{bad: V.segBad.panA}" :aria-invalid="V.segBad.panA ? 'true' : null" :value="V.v.panA" @input="V.seg.panA.input" @keydown="V.seg.panA.key" @paste="V.seg.panA.paste" /><span class="seg-cap">5 letters</span></div>
<div class="pseg" style="flex:4 1 0"><input class="f mono seg-in" id="f-panB" autocomplete="off" inputmode="numeric" placeholder="0000" aria-label="PAN, 4 digits" :class="{bad: V.segBad.panB}" :aria-invalid="V.segBad.panB ? 'true' : null" :value="V.v.panB" @input="V.seg.panB.input" @keydown="V.seg.panB.key" @paste="V.seg.panB.paste" /><span class="seg-cap">4 digits</span></div>
<div class="pseg" style="flex:0 0 58px"><input class="f mono seg-in" id="f-panC" maxlength="1" autocomplete="off" spellcheck="false" placeholder="A" aria-label="PAN, last letter" :class="{bad: V.segBad.panC}" :aria-invalid="V.segBad.panC ? 'true' : null" :value="V.v.panC" @input="V.seg.panC.input" @keydown="V.seg.panC.key" @paste="V.seg.panC.paste" /><span class="seg-cap">1 letter</span></div>
</div>
<div v-if="V.segHint" class="hn" style="color:#8A5A00;font-weight:600" :key="V.segHint" data-fx>{{ V.segHint }}</div>
<div v-else-if="V.e.pan" class="ferr" data-fx>{{ V.e.pan }}</div>
<div v-else class="hn">Type or paste the PAN. We move to the next box for you.</div>
</div>
<fieldset style="border:0;margin:0;padding:0;min-width:0"><legend class="lb" style="padding:0">GST registration</legend>
<div style="display:flex;flex-direction:column;gap:4px">
<label style="display:flex;align-items:center;gap:10px;font-size:14px;cursor:pointer;min-height:32px">
<input type="radio" name="gst" :checked="V.gstReg" @change="V.setGstReg" style="width:18px;height:18px;margin:0;accent-color:#4650C6" />GST registered</label>
<label style="display:flex;align-items:center;gap:10px;font-size:14px;cursor:pointer;min-height:32px">
<input type="radio" name="gst" :checked="V.gstNone" @change="V.setGstNone" style="width:18px;height:18px;margin:0;accent-color:#4650C6" />Not registered for GST</label>
<label style="display:flex;align-items:center;gap:10px;font-size:14px;cursor:pointer;min-height:32px">
<input type="radio" name="gst" :checked="V.gstPending" @change="V.setGstPending" style="width:18px;height:18px;margin:0;accent-color:#4650C6" />Registration applied for</label>
</div>
</fieldset>
</div>
<div v-if="V.gstReg" data-fx>
<span class="lb" id="gst-l">GSTIN</span>
<div class="segs gparts" role="group" aria-labelledby="gst-l">
<div class="pseg" style="flex:0 1 210px"><select class="f" id="f-gstState" aria-label="GSTIN state code" :class="{bad: V.e.gstState}" :aria-invalid="V.e.gstState ? 'true' : null" :value="V.gCode" @change="V.onGstState"><option value="" disabled>Choose state</option><option v-for="s in V.gstStates" :key="s[0]" :value="s[0]">{{ s[0] }} · {{ s[1] }}</option></select><span class="seg-cap">State code<template v-if="V.gAuto"> · from the address</template></span></div>
<div class="pseg" style="flex:0 1 170px"><div class="f mono gp-fixed" :class="{empty: !V.panOk}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:14px;height:14px;color:#8C93AE"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>{{ V.panOk ? V.pan : 'PAN above' }}</div><span class="seg-cap">PAN · filled in for you</span></div>
<div class="pseg" style="flex:0 0 58px"><input class="f mono seg-in" id="f-gstEnt" maxlength="1" autocomplete="off" spellcheck="false" placeholder="1" aria-label="GSTIN entity number" :class="{bad: V.e.gstEnt}" :aria-invalid="V.e.gstEnt ? 'true' : null" :value="V.gEnt" @input="V.onGstEnt" /><span class="seg-cap">Entity no.</span></div>
<div class="pseg" style="flex:0 0 58px"><div class="f mono gp-fixed" style="justify-content:center">Z</div><span class="seg-cap">Always Z</span></div>
<div class="pseg" style="flex:0 0 58px"><input class="f mono seg-in" id="f-gstChk" maxlength="1" autocomplete="off" spellcheck="false" placeholder="0" aria-label="GSTIN check character" :class="{bad: V.e.gstChk}" :aria-invalid="V.e.gstChk ? 'true' : null" :value="V.gChk" @input="V.onGstChk" /><span class="seg-cap">Check</span></div>
</div>
<div v-if="V.e.gstState" class="ferr" data-fx>{{ V.e.gstState }}</div>
<div v-if="V.e.gstEnt" class="ferr" data-fx>{{ V.e.gstEnt }}</div>
<div v-if="V.e.gstChk" class="ferr" data-fx>{{ V.e.gstChk }}</div>
<div class="gst-full" :class="{ok: V.gstOk}"><span class="kb">Full GSTIN</span><span class="mono">{{ V.gstin }}</span><svg v-if="V.gstOk" class="ic draw" viewBox="0 0 24 24" aria-label="Complete" role="img" style="color:#12704B"><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></svg></div>
</div>
<div v-if="V.gstNone" style="display:flex;gap:10px;align-items:flex-start;background:#F7F8FC;border:1px solid #E6E8F0;border-radius:10px;padding:12px 14px;font-size:13px;color:#3A3F5C" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="margin-top:1px"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
<div>No GSTIN needed. Invoices will be raised without GST, and a declaration of non-registration is collected in KYC.</div>
</div>
<div v-if="V.gstPending" data-fx>
<label class="lb" for="f-arn">GST application reference number (ARN) <small>(optional)</small>
</label>
<input class="f mono" id="f-arn" maxlength="15" :value="V.v.arn" @input="V.h.arn" style="max-width:360px" />
<div class="hn">Add the GSTIN here once it is issued. We’ll remind the billing contact.</div>
</div>
</div>
<div style="border-top:1px solid #EEF0F6;padding-top:18px;display:flex;flex-direction:column;gap:12px">
<h3 style="margin:0;font-size:15px;font-weight:800">Company registration</h3>
<div v-if="V.showId" data-fx>
<label class="lb" for="f-id">{{ V.idLabel }}</label>
<input class="f mono" id="f-id" autocomplete="off" :placeholder="V.idPh" :class="{bad: V.e.idno || V.idBad}" :aria-invalid="V.e.idno || V.idBad ? 'true' : null" :value="V.v.idno" @input="V.h.idno" style="letter-spacing:.04em;max-width:420px" />
<div v-if="V.e.idno" class="ferr" data-fx>{{ V.e.idno }}</div>
<div v-else-if="V.idEmpty" class="hn" data-fx>{{ V.idNeed }} {{ V.idHint }}</div>
<div v-if="V.idBad" class="hn" style="color:#B42318;font-weight:600" data-fx>Check the format. {{ V.idHint }}</div>
<div v-if="V.idOk" class="hn" style="color:#12704B;font-weight:600" data-fx>Format looks right.</div>
</div>
<div v-if="V.noId" style="display:flex;gap:10px;align-items:flex-start;background:#F7F8FC;border:1px solid #E6E8F0;border-radius:10px;padding:12px 14px;font-size:13px;color:#3A3F5C" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="margin-top:1px"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
<div>{{ V.idNeed }}</div>
</div>
</div>
<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:#F7F8FC;border:1px solid #E6E8F0;border-radius:10px;padding:12px 14px">
<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px;color:#4A5070"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4" /></svg>
<div style="flex:1 1 260px;min-width:0;font-size:13px;color:#3A3F5C"><b style="color:#1B1F3B">Format checked here only.</b> Official verification happens in KYC, by Arjun Mehta in Compliance.</div>
<span class="pl" style="background:#FFF6DB;color:#7A5200">Verification pending</span>
</div>
</div>
<sec-foot v-if="!V.readOnly" :s="V.sec.legal"></sec-foot>
</fieldset>
</div>
</section>
<section id="registration" class="card sec" :class="{flash: V.flash === 'registration', open: V.sec.registration.open}" aria-labelledby="s4h">
<sec-head :s="V.sec.registration" :n="4" title="Registration and accreditation" desc="Licences to operate, and quality certificates" hid="s4h"></sec-head>
<div class="clps" id="b-registration" :class="{closed: !V.sec.registration.open}" :inert="!V.sec.registration.open ? '' : null">
<fieldset class="clps-in" :disabled="V.readOnly">
<div style="border-top:1px solid #EEF0F6;padding:20px 22px 22px;display:flex;flex-direction:column;gap:20px">
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px">
<div style="background:#F7F8FC;border-radius:10px;padding:12px 14px"><span class="kb">Registration</span>
<div style="font-size:13px;color:#3A3F5C;margin-top:4px">A licence to operate, issued by a government authority. Often required by law.</div>
</div>
<div style="background:#F7F8FC;border-radius:10px;padding:12px 14px"><span class="kb">Accreditation</span>
<div style="font-size:13px;color:#3A3F5C;margin-top:4px">A voluntary quality certificate, such as NABH or JCI. A hospital can hold several.</div>
</div>
</div>
<div>
<div class="sub-h">
<h3 class="h3">Regulatory registrations</h3>
<button type="button" class="addb" @click="V.addReg"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add registration</button>
</div>
<div v-if="V.hasRegs" class="rec" data-fx>
<div style="display:flex;gap:12px;align-items:flex-start">
<div style="flex:1;min-width:0"><b style="font-size:14px">Clinical Establishment registration</b>
<div style="font-size:12px;color:#5A6080;margin-top:2px">Issued by the District Registering Authority, {{ V.fac1 }}</div>
</div>
<span class="pl pl-pend">Verification pending</span>
<button type="button" class="more" aria-label="More actions for Clinical Establishment registration" @click="V.soon('Registration actions')"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="12" cy="19" r="1.2" /></svg>
</button>
</div>
<dl class="kv">
<div>
<dt class="kb">Registration number</dt>
<dd class="mono" style="margin:4px 0 0;font-size:13px">{{ V.ceNo }}</dd>
</div>
<div>
<dt class="kb">Applies to</dt>
<dd style="margin:4px 0 0;font-size:13px;font-weight:600">Whole organisation</dd>
</div>
<div>
<dt class="kb">Valid until</dt>
<dd style="margin:4px 0 0;font-size:13px;font-weight:600">No expiry date</dd>
</div>
</dl>
</div>
<div v-else class="empty-card" :class="{bad: V.e.regs}" data-fx><span class="empty-ic"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:20px;height:20px"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M9 13h6M9 17h6" /></svg></span>
<div style="flex:1 1 240px;min-width:0"><b style="font-size:14px">No registration added</b>
<div style="font-size:13px;color:#5A6080;margin-top:2px">Add the Clinical Establishment registration or state licence this provider operates under. It’s needed to continue.</div>
</div>
<button type="button" class="b2" @click="V.addReg">Add registration</button>
</div>
<div v-if="V.e.regs" class="ferr" data-fx>{{ V.e.regs }}</div>
</div>
<div>
<div class="sub-h">
<h3 class="h3">Accreditations</h3>
<button type="button" class="addb" @click="V.addAcc"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add accreditation</button>
</div>
<div v-if="V.hasAccs" style="display:flex;flex-direction:column;gap:12px">
<div class="rec">
<div style="display:flex;gap:12px;align-items:flex-start">
<span class="acc-ic"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px"><circle cx="12" cy="9" r="6" /><path d="M8.5 14L7 22l5-3 5 3-1.5-8" /></svg></span>
<div style="flex:1;min-width:0"><b style="font-size:14px">NABH</b>
<div style="font-size:12px;color:#5A6080;margin-top:2px">National accreditation</div>
</div>
<span class="pl pl-pend">Verification pending</span>
<button type="button" class="more" aria-label="More actions for NABH" @click="V.soon('Accreditation actions')"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="12" cy="19" r="1.2" /></svg>
</button>
</div>
<dl class="kv">
<div>
<dt class="kb">Certificate number</dt>
<dd class="mono" style="margin:4px 0 0;font-size:13px">NABH H-2019-0457</dd>
</div>
<div>
<dt class="kb">Applies to</dt>
<dd style="margin:4px 0 0;font-size:13px;font-weight:600">{{ V.fac12 }}</dd>
</div>
<div>
<dt class="kb">Valid until</dt>
<dd style="margin:4px 0 0;font-size:13px;font-weight:600">30 Jun 2027</dd>
</div>
</dl>
</div>
<div class="rec" :class="{'rec-bad': V.jci === 'expired'}">
<div style="display:flex;gap:12px;align-items:flex-start">
<span class="acc-ic"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px"><circle cx="12" cy="9" r="6" /><path d="M8.5 14L7 22l5-3 5 3-1.5-8" /></svg></span>
<div style="flex:1;min-width:0"><b style="font-size:14px">JCI</b>
<div style="font-size:12px;color:#5A6080;margin-top:2px">International accreditation</div>
</div>
<span v-if="V.jci === 'expired'" data-fx class="pl pl-bad">Expired</span><span v-else class="pl pl-pend">Verification pending</span>
<button type="button" class="more" aria-label="More actions for JCI" @click="V.soon('Accreditation actions')"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="12" cy="19" r="1.2" /></svg>
</button>
</div>
<dl class="kv">
<div>
<dt class="kb">Certificate number</dt>
<dd class="mono" style="margin:4px 0 0;font-size:13px">JCI-2021-0884</dd>
</div>
<div>
<dt class="kb">Applies to</dt>
<dd style="margin:4px 0 0;font-size:13px;font-weight:600">{{ V.fac1 }}</dd>
</div>
<div>
<dt class="kb">Valid until</dt>
<dd style="margin:4px 0 0;font-size:13px;font-weight:600">{{ V.jciUntil }}<span v-if="V.jciNote" :key="V.jciNote" data-fx style="display:block;font-size:12px;font-weight:600;margin-top:2px" :style="{color: V.jciNoteColor}">{{ V.jciNote }}</span>
</dd>
</div>
</dl>
<div v-if="V.jci === 'expired'" data-fx class="rec-alert">Upload the renewed certificate to keep JCI on this provider’s profile. Until then, patients don’t see it.</div>
</div>
</div>
<div v-else class="empty-card" data-fx><span class="empty-ic"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px"><circle cx="12" cy="9" r="6" /><path d="M8.5 14L7 22l5-3 5 3-1.5-8" /></svg></span>
<div style="flex:1 1 240px;min-width:0"><b style="font-size:14px">No accreditations</b>
<div style="font-size:13px;color:#5A6080;margin-top:2px">Optional. Add NABH, JCI or others now, or later before go-live.</div>
</div>
<button type="button" class="b2" @click="V.addAcc">Add accreditation</button>
</div>
</div>
<div v-if="V.hasAccs">
<span class="kb" style="margin-bottom:8px">Coverage by facility</span>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px">
<div v-for="f in V.coverage" :key="f.name" style="border:1px solid #E2E5EF;border-radius:10px;padding:12px 14px">
<div style="display:flex;align-items:center;gap:8px;font-size:14px;font-weight:700"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="color:#3B44B0"><path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M3 21h18M8 7h4M8 11h4M8 15h4" /></svg>{{ f.name }}</div>
<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><span v-for="b in f.badges" :key="b.t" class="pl" :class="b.cls">{{ b.t }}</span>
</div>
</div>
</div>
<div class="hn">Not accredited yet? You can continue and add certificates later. Certificates for one facility can also be added under Facilities.</div>
</div>
</div>
<sec-foot v-if="!V.readOnly" :s="V.sec.registration"></sec-foot>
</fieldset>
</div>
</section>
<section id="brand" class="card sec" :class="{flash: V.flash === 'brand', open: V.sec.brand.open}" aria-labelledby="s5h">
<sec-head :s="V.sec.brand" :n="5" title="Brand and region" desc="Logo, brand colour and regional settings" hid="s5h"></sec-head>
<div class="clps" id="b-brand" :class="{closed: !V.sec.brand.open}" :inert="!V.sec.brand.open ? '' : null">
<fieldset class="clps-in" :disabled="V.readOnly">
<div style="border-top:1px solid #EEF0F6;padding:20px 22px 22px;display:flex;flex-direction:column;gap:22px">
<div style="display:flex;gap:10px;align-items:flex-start;background:#F7F8FC;border:1px solid #E6E8F0;border-radius:10px;padding:12px 14px;font-size:13px;color:#3A3F5C"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="margin-top:1px"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
<div>If you skip this, PositiveHealth defaults are used: Clinical Blue, Asia/Kolkata, INR and English. You can change them before go-live.</div>
</div>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px">
<div>
<span class="lb">Organisation logo</span>
<label class="upl" :class="{has: V.logo}">
<template v-if="V.logo">
<img :src="V.logo" alt="" data-fx style="width:72px;height:72px;object-fit:contain;border-radius:12px;background:#fff;border:1px solid #E2E5EF" /><span style="font-size:14px;font-weight:700;overflow-wrap:anywhere">{{ V.logoName }}</span><span style="font-size:12px;color:#5A6080">Shown on the sign-in screen and in the app header</span><span class="chip-b">Replace file</span>
</template>
<template v-else><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:26px;height:26px;color:#3B44B0"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="M21 15l-5-5L5 21" /></svg>
<span style="font-size:14px;font-weight:700">Upload organisation logo</span>
<span style="font-size:12px;color:#5A6080">PNG, SVG or JPG · square, at least 512 × 512 px · up to 2 MB</span>
<span class="chip-b">Choose file</span>
</template>
<input type="file" accept=".png,.svg,.jpg,.jpeg" class="sr" @change="V.onLogo" />
</label>
</div>
<div>
<span class="lb">Protected clinical colours</span>
<div style="border:1px solid #E2E5EF;border-radius:12px;padding:4px 14px">
<div style="display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid #EEF0F6"><span style="width:22px;height:22px;border-radius:6px;background:#C62828;flex:none"></span>
<div style="flex:1;min-width:0">
<div style="font-size:13px;font-weight:700">Critical</div>
<div style="font-size:12px;color:#5A6080">Allergies, critical alerts</div>
</div><svg class="ic" viewBox="0 0 24 24" aria-label="Locked" role="img" style="color:#5A6080"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
</div>
<div style="display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid #EEF0F6"><span style="width:22px;height:22px;border-radius:6px;background:#B7791F;flex:none"></span>
<div style="flex:1;min-width:0">
<div style="font-size:13px;font-weight:700">Warning</div>
<div style="font-size:12px;color:#5A6080">Pending actions, caution</div>
</div><svg class="ic" viewBox="0 0 24 24" aria-label="Locked" role="img" style="color:#5A6080"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
</div>
<div style="display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid #EEF0F6"><span style="width:22px;height:22px;border-radius:6px;background:#1E8449;flex:none"></span>
<div style="flex:1;min-width:0">
<div style="font-size:13px;font-weight:700">Success</div>
<div style="font-size:12px;color:#5A6080">Completed or successful actions</div>
</div><svg class="ic" viewBox="0 0 24 24" aria-label="Locked" role="img" style="color:#5A6080"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
</div>
<div style="display:flex;align-items:center;gap:12px;padding:9px 0"><span style="width:22px;height:22px;border-radius:6px;background:#1F6FB2;flex:none"></span>
<div style="flex:1;min-width:0">
<div style="font-size:13px;font-weight:700">Information</div>
<div style="font-size:12px;color:#5A6080">General system information</div>
</div><svg class="ic" viewBox="0 0 24 24" aria-label="Locked" role="img" style="color:#5A6080"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
</div>
</div>
<div class="hn">Same in every hospital. The brand colour never changes them.</div>
</div>
</div>
<div>
<span class="lb">Brand colour</span>
<div class="swatches">
<button v-for="sw in V.swatches" :key="sw.id" type="button" class="sw" :class="{on: sw.sel}" @click="sw.pick" :aria-pressed="sw.sel ? 'true' : 'false'">
<span class="sw-chip" :style="{background: sw.hex}"><svg v-if="sw.sel" class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px;stroke-width:2.6" data-fx><path d="M5 12l5 5 9-10" /></svg></span>
<span class="sw-n">{{ sw.name }}</span>
<span class="sw-r" :style="{color: sw.rc}">{{ sw.ratio }} · {{ sw.verdict }}</span>
</button>
<label class="sw sw-pick" :class="{on: V.custom.sel}">
<span class="sw-chip" :class="{rainbow: !V.custom.has}" :style="V.custom.has ? {background: V.custom.hex} : null"><svg v-if="V.custom.sel" class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px;stroke-width:2.6" data-fx><path d="M5 12l5 5 9-10" /></svg><svg v-else class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px;stroke-width:2.4"><path d="M12 5v14M5 12h14" /></svg></span>
<span class="sw-n">{{ V.custom.has ? V.custom.hex : 'Custom' }}</span>
<span class="sw-r" :style="{color: V.custom.has ? V.custom.rc : '#5A6080'}">{{ V.custom.has ? V.custom.ratio + ' · ' + V.custom.verdict : 'Pick any colour' }}</span>
<input type="color" class="sw-input" aria-label="Pick a custom brand colour" :value="V.custom.hex" @input="V.custom.onPick" />
</label>
</div>
<div class="hexrow">
<label class="lb" for="f-hex" style="margin:0">Hex code</label>
<div class="hexbox" :class="{bad: V.custom.hexBad}"><span class="hexdot" :style="{background: V.brandHex}"></span><input id="f-hex" class="mono" maxlength="7" spellcheck="false" autocomplete="off" :value="V.custom.text" @input="V.custom.onHex" @blur="V.custom.onHexBlur" /></div>
<span v-if="V.custom.hexBad" class="ferr" style="margin:0" data-fx>Use 6 characters, like #3743B5.</span>
<span v-else class="hn" style="margin:0">Type a hex code, or click Custom to use the colour picker.</span>
</div>
<div v-if="V.brandPass" class="cmsg ok" :key="'p' + V.brandHex" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></svg><span>White text on {{ V.brandName }} is {{ V.brandRatio }}, which passes WCAG AA.</span></div>
<div v-if="V.brandFail" class="cmsg bad" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></svg><span style="flex:1 1 240px">White text on this colour is only {{ V.brandRatio }}. It needs at least 4.5:1, so it can’t be saved.</span>
<button type="button" class="fixbtn" @click="V.custom.useFix"><span class="hexdot" :style="{background: V.custom.fix}"></span>Use {{ V.custom.fix }} instead · {{ V.custom.fixRatio }}</button></div>
</div>
<div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px"><span class="lb" style="margin:0">Live preview</span>
<button type="button" @click="V.resetBrand" class="addb">Reset to PositiveHealth default</button>
</div>
<p class="sr">Preview of the sign-in page and hospital app in the chosen brand colour. Allergy and warning colours stay the same.</p>
<div aria-hidden="true" class="pv">
<div class="pv-win">
<span class="pv-cap">Sign-in page</span>
<div class="pv-frame">
<div class="pv-bar"><span class="pv-dots"><i></i><i></i><i></i></span><span class="pv-url">{{ V.loginHost }}</span></div>
<div class="pv-signin" :style="{background: V.brandSoft}">
<div class="pv-card">
<span class="pv-logo" :style="{background: V.logo ? '#fff' : V.brandHex}"><img v-if="V.logo" :src="V.logo" alt="" /><svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg></span>
<span class="pv-org" :style="{color: V.brandHex}">{{ V.title }}</span>
<span class="pv-sub">Sign in to continue</span>
<span class="pv-in">Email address</span>
<span class="pv-in">Password</span>
<span class="pv-btn" :style="{background: V.brandHex}">Sign in</span>
<span class="pv-link" :style="{color: V.brandHex}">Forgot password?</span>
</div>
</div>
</div>
</div>
<div class="pv-win">
<span class="pv-cap">Hospital app</span>
<div class="pv-frame">
<div class="pv-top" :style="{background: V.brandHex}"><span class="pv-mlogo"><img v-if="V.logo" :src="V.logo" alt="" /><svg v-else width="11" height="11" viewBox="0 0 24 24" fill="none" :stroke="V.brandHex" stroke-width="3.6" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg></span><b>{{ V.title }}</b><span class="pv-av">RM</span></div>
<div class="pv-app">
<div class="pv-side">
<span class="pv-nav" :style="{background: V.brandTint, color: V.brandHex}">Patients</span>
<span class="pv-nav">Appointments</span>
<span class="pv-nav">Pharmacy</span>
<span class="pv-nav">Billing</span>
</div>
<div class="pv-main">
<span class="pv-h">Patient overview</span>
<div class="pv-pt"><span class="pv-pav" :style="{background: V.brandTint, color: V.brandHex}">AS</span><span><b>Asha Shah</b><small>F · 54 · MRN 20418</small></span></div>
<div class="pv-chips"><span class="pv-chip crit">Allergy: penicillin</span><span class="pv-chip warn">Review pending</span></div>
<div class="pv-acts"><span class="pv-btn" :style="{background: V.brandHex}">View patient</span><span class="pv-btn2" :style="{color: V.brandHex, borderColor: V.brandHex}">Book follow-up</span></div>
</div>
</div>
</div>
</div>
</div>
<div class="hn">Changing the brand colour never changes allergy, warning or success colours.</div>
</div>
<div style="border-top:1px solid #EEF0F6;padding-top:18px">
<h3 style="margin:0 0 12px;font-size:15px;font-weight:800">Regional settings</h3>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px">
<div>
<label class="lb" for="f-tz">Time zone</label>
<select class="f" id="f-tz" :value="V.v.tz" @change="V.h.tz"><option>Asia/Kolkata (IST, UTC+05:30)</option><option>Asia/Dubai (GST, UTC+04:00)</option><option>Asia/Singapore (SGT, UTC+08:00)</option>
</select>
</div>
<div>
<label class="lb" for="f-cur">Currency</label>
<select class="f" id="f-cur" :value="V.v.cur" @change="V.h.cur"><option>INR · Indian rupee (₹)</option><option>AED · UAE dirham</option><option>USD · US dollar</option>
</select>
</div>
<div>
<label class="lb" for="f-df">Date format</label>
<select class="f" id="f-df" :value="V.v.datef" @change="V.h.datef"><option>DD MMM YYYY · 02 Dec 2026</option><option>DD/MM/YYYY · 02/12/2026</option><option>YYYY-MM-DD · 2026-12-02</option>
</select>
</div>
<div>
<label class="lb" for="f-tf">Time format</label>
<select class="f" id="f-tf" :value="V.v.timef" @change="V.h.timef"><option>12-hour · 2:30 PM</option><option>24-hour · 14:30</option>
</select>
</div>
<div>
<label class="lb" for="f-lang">Default language</label>
<select class="f" id="f-lang" :value="V.v.lang" @change="V.h.lang"><option>English</option><option>Gujarati</option><option>Hindi</option>
</select>
</div>
<div>
<label class="lb" for="f-num">Number format</label>
<select class="f" id="f-num" :value="V.v.numf" @change="V.h.numf"><option>Indian · 12,34,567.89</option><option>International · 1,234,567.89</option>
</select>
</div>
</div>
<div style="display:flex;gap:8px;align-items:flex-start;margin-top:12px;font-size:12px;color:#5A6080"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:14px;height:14px;margin-top:1px"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg><span>After go-live, changes need approval. Past invoices and clinical records keep the currency and time they were created with.</span>
</div>
</div>
</div>
<sec-foot v-if="!V.readOnly" :s="V.sec.brand"></sec-foot>
</fieldset>
</div>
</section>
<div class="card sbar">
<div style="font-size:13px;color:#5A6080;display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0"><b style="color:#1B1F3B">Step 1 of 6</b><span aria-hidden="true">·</span>
<span class="save" aria-live="polite">
<template v-if="V.readOnly">Submitted Mon 30 Nov</template>
<template v-else-if="V.save === 'saving'"><span class="pulse" aria-hidden="true"></span>Saving…</template>
<template v-else-if="V.save === 'failed'"><span data-fx style="display:inline-flex;align-items:center;gap:6px;color:#B42318;font-weight:600"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></svg>Couldn’t save. Changes are kept on this device.</span>
<button type="button" class="lnk" style="padding:0" @click="V.retrySave">Retry</button>
</template>
<template v-else><span :key="V.savedAt" data-fx>Saved at {{ V.savedAt }}</span>
</template>
</span><span aria-hidden="true">·</span><span :key="V.leftText" data-fx>{{ V.leftText }}</span>
</div>
<div style="display:flex;gap:10px;flex-wrap:wrap">
<button v-if="V.readOnly" type="button" class="b1" @click="V.backToList">Back to provider list</button>
<template v-else>
<button type="button" class="b2" @click="V.saveDraft">Save draft</button>
<button type="button" class="b1" :class="{dim: !V.canContinue, ready: V.ready}" @click="V.cont">Continue to Facilities<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
</button>
</template>
</div>
</div>
</div>
<aside aria-label="Organisation progress and checks" style="flex:1 1 300px;min-width:0;position:sticky;top:16px;display:flex;flex-direction:column;gap:16px">
<section class="card" aria-labelledby="pr-h" style="padding:18px">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
<h2 id="pr-h" style="margin:0;font-size:16px;font-weight:800">Organisation</h2><span class="pl" :class="V.stagePill.cls" :key="V.stagePill.t" data-fx>{{ V.stagePill.t }}</span>
</div>
<div style="font-size:12px;color:#5A6080;margin-top:4px">{{ V.dueText }}</div>
<div style="height:8px;border-radius:4px;background:#E4E7F0;overflow:hidden;margin-top:14px">
<div class="grow" :style="'height:100%;width:' + V.donePct + ';background:#4650C6;border-radius:4px'">
</div>
</div>
<div style="font-size:13px;margin-top:8px"><b>{{ V.doneCount }} of 4</b> <span style="color:#5A6080">required sections complete</span>
</div>
<ol style="list-style:none;margin:12px 0 0;padding:0;display:flex;flex-direction:column">
<li v-for="(s, sIdx) in V.sections" :key="sIdx" style="border-top:1px solid #EEF0F6">
<a :href="s.href" @click.prevent="s.go" class="sec-link" style="display:flex;align-items:center;gap:10px;padding:10px 0;color:#1B1F3B;text-decoration:none">
<svg v-if="s.done" class="ic" viewBox="0 0 24 24" aria-hidden="true" style="color:#12704B" data-fx><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></svg>
<svg v-if="s.todo" class="ic" viewBox="0 0 24 24" aria-hidden="true" style="color:#9A4A00" data-fx><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5h.01" /></svg>
<svg v-if="s.opt" class="ic" viewBox="0 0 24 24" aria-hidden="true" style="color:#5A6080" data-fx><circle cx="12" cy="12" r="9" stroke-dasharray="3 3" /></svg>
<span style="flex:1;min-width:0;font-size:13px;font-weight:600">{{ s.name }}</span>
<span :style="'font-size:12px;font-weight:600;color:' + s.rc">{{ s.right }}</span>
</a>
</li>
</ol>
</section>
<section class="card" aria-labelledby="ck-h" style="padding:18px">
<h2 id="ck-h" style="margin:0;font-size:16px;font-weight:800">Checks</h2>
<p style="margin:4px 0 0;font-size:12px;color:#5A6080">Format checks run as you type. Official verification happens in KYC.</p>
<ul style="list-style:none;margin:12px 0 0;padding:0;display:flex;flex-direction:column;gap:10px">
<li v-for="c in V.checks" :key="c.t" data-fx style="display:flex;gap:8px;align-items:flex-start;font-size:13px" :style="{color: c.color}">
<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="margin-top:1px"><circle cx="12" cy="12" r="9" /><path :d="c.icon" /></svg>
<span style="overflow-wrap:anywhere">{{ c.t }}</span>
</li>
</ul>
</section>
</aside>
</div>
</main>
`;
