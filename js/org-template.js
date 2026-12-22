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
<div style="display:flex;flex-direction:column;gap:16px;min-width:0">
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
<div id="web-msg" aria-live="polite" style="display:flex;flex-wrap:wrap;align-items:center;gap:4px 18px;margin-top:8px;font-size:13px">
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
<div v-if="V.sugg.length" style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px;font-size:12px;color:#5A6080">Suggestions from the name:
<button v-for="(sg, sgIdx) in V.sugg" :key="sgIdx" @click="sg.pick" class="mono" style="height:30px;padding:0 10px;border-radius:8px;border:1px solid #D5D9E6;background:#fff;color:#2F379E;font-size:12px;cursor:pointer">{{ sg.s }}</button>
</div>
<div style="margin-top:12px;display:flex;align-items:center;gap:12px;background:#F7F8FC;border:1px solid #E6E8F0;border-radius:10px;padding:12px 14px">
<div style="flex:1;min-width:0"><span class="kb">Staff sign-in address</span>
<div class="mono" style="font-size:14px;margin-top:4px;color:#1B1F3B;overflow-wrap:anywhere">https://{{ V.loginHost }}</div>
</div>
<copy-btn :text="'https://' + V.loginHost" what="sign-in address" icon-only></copy-btn>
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
<sec-head :s="V.sec.people" :n="2" title="People" desc="Primary contact, other contacts and hospital administrators" hid="s2h"></sec-head>
<div class="clps" id="b-people" :class="{closed: !V.sec.people.open}" :inert="!V.sec.people.open ? '' : null">
<fieldset class="clps-in" :disabled="V.readOnly">
<div style="border-top:1px solid #EEF0F6;padding:16px 22px 22px">
<div class="pl-h">
<h3 class="kb">Contacts</h3>
<div class="pl-r"><span v-if="V.contactForm" class="pl-key"><svg class="ic star-on" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" /></svg>Primary contact</span>
<button v-if="!V.readOnly" type="button" class="addb" @click="V.addContact"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add contact</button></div>
</div>
<div class="plist"><template v-for="r in V.contacts" :key="r.id"><person-row v-if="r.view === 'form'" :r="r"></person-row><person-card v-else :r="r"></person-card></template></div>
<div class="pl-h" style="margin-top:20px;padding-top:14px;border-top:1px dashed #D9DCE8">
<h3 class="kb">Hospital administrators</h3>
<label class="ck"><input type="checkbox" :checked="V.sameAsContact" @change="V.onSame" />Primary is the same as the primary contact</label>
</div>
<div class="plist"><template v-for="r in V.admins" :key="r.id"><person-row v-if="r.view === 'form'" :r="r"></person-row>
<button v-else-if="r.view === 'slot'" type="button" class="islot" @click="r.fill"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg><span><b>Add another administrator</b><small>Optional</small></span></button>
<person-card v-else-if="r.view === 'card'" :r="r">
<div class="pnote" aria-live="polite"><span v-if="r.same">Same as the primary contact</span><span v-if="r.same" aria-hidden="true">·</span><span>Access to {{ r.access }}</span><span aria-hidden="true">·</span>
<template v-if="r.inv === 'notsent'"><span>Invitation not sent</span><button v-if="!V.readOnly" type="button" class="lnk" @click="r.send">Send invitation</button></template>
<template v-else-if="r.inv === 'expired'"><span style="color:#9A4A00;font-weight:600">Invitation expired Mon 30 Nov</span><button v-if="!V.readOnly" type="button" class="lnk" @click="r.send">Resend</button></template>
<template v-else-if="r.inv === 'sending'"><span class="spin spin-d" aria-hidden="true"></span><span>Sending invitation…</span></template>
<template v-else-if="r.inv === 'sent'"><span style="color:#12704B;font-weight:600">Invitation sent, expires Wed 9 Dec</span><button v-if="!V.readOnly" type="button" class="lnk" @click="r.send">Resend</button></template>
<template v-else><span style="color:#12704B;font-weight:600">Invitation accepted Tue 1 Dec</span></template>
</div>
</person-card></template></div>
<div class="hn" style="margin-top:12px">Administrators get an email invitation to sign in; contacts don’t. The second administrator is optional.</div>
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
<div class="taxrow">
<div class="tx-pan">
<div class="lb-r"><span class="lb" id="pan-l">PAN</span><copy-btn v-if="V.panOk" :text="V.pan" what="PAN"></copy-btn></div>
<div class="segs" role="group" aria-labelledby="pan-l" @paste="V.panPaste">
<div class="pseg" style="flex:5 1 0"><input class="f mono seg-in" id="f-panA" autocomplete="off" spellcheck="false" placeholder="AAAAA" aria-label="PAN, first 5 letters" :class="{bad: V.segBad.panA}" :aria-invalid="V.segBad.panA ? 'true' : null" :value="V.v.panA" @input="V.seg.panA.input" @keydown="V.seg.panA.key" /><span class="seg-cap">5 letters</span></div>
<div class="pseg" style="flex:4 1 0"><input class="f mono seg-in" id="f-panB" autocomplete="off" inputmode="numeric" placeholder="0000" aria-label="PAN, 4 digits" :class="{bad: V.segBad.panB}" :aria-invalid="V.segBad.panB ? 'true' : null" :value="V.v.panB" @input="V.seg.panB.input" @keydown="V.seg.panB.key" /><span class="seg-cap">4 digits</span></div>
<div class="pseg" style="flex:0 0 58px"><input class="f mono seg-in" id="f-panC" maxlength="1" autocomplete="off" spellcheck="false" placeholder="A" aria-label="PAN, last letter" :class="{bad: V.segBad.panC}" :aria-invalid="V.segBad.panC ? 'true' : null" :value="V.v.panC" @input="V.seg.panC.input" @keydown="V.seg.panC.key" /><span class="seg-cap">1 letter</span></div>
</div>
<div v-if="V.segHint.g === 'pan'" class="hn" style="color:#8A5A00;font-weight:600" :key="V.segHint.t" data-fx>{{ V.segHint.t }}</div>
<div v-else-if="V.e.pan" class="ferr" data-fx>{{ V.e.pan }}</div>
<div v-else class="hn">Type or paste the full PAN. Pasting fills every box.</div>
</div>
<fieldset class="tx-gst"><legend class="lb" style="padding:0">GST registration</legend>
<div class="radios">
<label>
<input type="radio" name="gst" :checked="V.gstReg" @change="V.setGstReg" style="width:18px;height:18px;margin:0;accent-color:#4650C6" />GST registered</label>
<label>
<input type="radio" name="gst" :checked="V.gstNone" @change="V.setGstNone" style="width:18px;height:18px;margin:0;accent-color:#4650C6" />Not registered for GST</label>
<label>
<input type="radio" name="gst" :checked="V.gstPending" @change="V.setGstPending" style="width:18px;height:18px;margin:0;accent-color:#4650C6" />Registration applied for</label>
</div>
</fieldset>
</div>
<div v-if="V.gstReg" data-fx>
<span class="lb" id="gst-l">GSTIN</span>
<div class="segs gparts" role="group" aria-labelledby="gst-l" @paste="V.gstPaste">
<div class="pseg" style="flex:0 1 270px"><select class="f" id="f-gstState" aria-label="GSTIN state code" :class="{bad: V.e.gstState}" :aria-invalid="V.e.gstState ? 'true' : null" :value="V.gCode" @change="V.onGstState"><option value="" disabled>Choose state</option><option v-for="s in V.gstStates" :key="s[0]" :value="s[0]">{{ s[0] }} · {{ s[1] }}</option></select><span class="seg-cap">State code<template v-if="V.gAuto"> · from the address</template></span></div>
<div class="pseg" style="flex:0 1 170px"><div class="f mono gp-fixed" :class="{empty: !V.panOk}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:14px;height:14px;color:#8C93AE"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>{{ V.panOk ? V.pan : 'PAN above' }}</div><span class="seg-cap">PAN · filled in for you</span></div>
<div class="pseg" style="flex:0 0 58px"><input class="f mono seg-in" id="f-gstEnt" maxlength="1" autocomplete="off" spellcheck="false" placeholder="1" aria-label="GSTIN entity number" :class="{bad: V.e.gstEnt}" :aria-invalid="V.e.gstEnt ? 'true' : null" :value="V.gEnt" @input="V.onGstEnt" /><span class="seg-cap">Entity no.</span></div>
<div class="pseg" style="flex:0 0 58px"><div class="f mono gp-fixed" style="justify-content:center">Z</div><span class="seg-cap">Always Z</span></div>
<div class="pseg" style="flex:0 0 58px"><input class="f mono seg-in" id="f-gstChk" maxlength="1" autocomplete="off" spellcheck="false" placeholder="0" aria-label="GSTIN check character" :class="{bad: V.e.gstChk}" :aria-invalid="V.e.gstChk ? 'true' : null" :value="V.gChk" @input="V.onGstChk" /><span class="seg-cap">Check</span></div>
</div>
<div v-if="V.segHint.g === 'gst'" class="hn" style="color:#8A5A00;font-weight:600" data-fx>{{ V.segHint.t }}</div>
<div v-else-if="!V.gstOk" class="hn">Or paste the full GSTIN into any box. Pasting fills every box.</div>
<div v-if="V.e.gstState" class="ferr" data-fx>{{ V.e.gstState }}</div>
<div v-if="V.e.gstEnt" class="ferr" data-fx>{{ V.e.gstEnt }}</div>
<div v-if="V.e.gstChk" class="ferr" data-fx>{{ V.e.gstChk }}</div>
<div class="gst-full" :class="{ok: V.gstOk}"><span class="kb">Full GSTIN</span><span class="mono">{{ V.gstin }}</span><svg v-if="V.gstOk" class="ic draw" viewBox="0 0 24 24" aria-label="Complete" role="img" style="color:#12704B"><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></svg><copy-btn v-if="V.gstOk" :text="V.gstin" what="GSTIN"></copy-btn></div>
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
<div class="lb-r" :class="{wide: V.idBoxes.length > 2}"><component :is="V.idBoxes.length ? 'span' : 'label'" class="lb" id="id-l" :for="V.idBoxes.length ? null : 'f-id'">{{ V.idLabel }}</component><copy-btn v-if="V.idOk" :text="V.idText" :what="V.idShort"></copy-btn></div>
<div v-if="V.idBoxes.length" class="segs idparts" role="group" aria-labelledby="id-l" @paste="V.idPaste">
<div v-for="b in V.idBoxes" :key="b.id" class="pseg" :style="{flex: b.flex}"><input class="f mono seg-in" :id="b.id" autocomplete="off" spellcheck="false" :inputmode="b.num ? 'numeric' : null" :placeholder="b.ph" :aria-label="b.aria" :class="{bad: b.bad}" :aria-invalid="b.bad ? 'true' : null" :value="b.val" @input="b.on.input" @keydown="b.on.key" /><span class="seg-cap">{{ b.cap }}</span></div>
</div>
<input v-else class="f mono" id="f-id" autocomplete="off" :placeholder="V.idPh" :class="{bad: V.e.idno}" :aria-invalid="V.e.idno ? 'true' : null" :value="V.idOne" @input="V.onIdOne" style="letter-spacing:.04em;max-width:420px" />
<div v-if="V.segHint.g === 'id'" class="hn" style="color:#8A5A00;font-weight:600" :key="V.segHint.t" data-fx>{{ V.segHint.t }}</div>
<div v-else-if="V.e.idno" class="ferr" data-fx>{{ V.e.idno }}</div>
<div v-else-if="V.idOk" class="hn" style="color:#12704B;font-weight:600" data-fx>Format looks right.</div>
<div v-else class="hn">{{ V.idEmpty ? V.idNeed + ' ' + V.idHint : '' }} {{ V.idFull }}</div>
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
<sec-head :s="V.sec.registration" :n="4" title="Accreditation" desc="CE registration and accreditation" hid="s4h"></sec-head>
<div class="clps" id="b-registration" :class="{closed: !V.sec.registration.open}" :inert="!V.sec.registration.open ? '' : null">
<fieldset class="clps-in" :disabled="V.readOnly">
<div style="border-top:1px solid #EEF0F6;padding:20px 22px 22px">
<div v-if="V.regOpen" class="acw" @keydown.enter="V.regEnter"><div class="acg">
<div>
<label class="lb" for="f-ce">Registration no. <small>CE Act</small></label>
<input class="f mono" id="f-ce" autocomplete="off" spellcheck="false" placeholder="GJ/AMC/CE/2019/0457" :class="{bad: V.e.ce}" :aria-invalid="V.e.ce ? 'true' : null" :value="V.ce" @input="V.onCe" />
<div v-if="V.e.ce" class="ferr" data-fx>{{ V.e.ce }}</div>
</div>
<div>
<span class="lb" id="acc-l">Accreditation</span>
<div class="aseg" :class="{bad: V.e.acc}" role="group" aria-labelledby="acc-l">
<button v-for="o in V.accOpts" :key="o.v" :id="'acc-' + o.v" type="button" :class="{on: o.on}" :aria-pressed="o.on ? 'true' : 'false'" @click="o.pick"><svg v-if="o.on" class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>{{ o.v }}</button>
</div>
<div v-if="V.e.acc" class="ferr" style="max-width:190px" data-fx>{{ V.e.acc }}</div>
</div>
<div class="certs">
<div v-for="c in V.certRows" :key="c.k" class="cert">
<div>
<label class="lb" :for="c.id">{{ c.noLabel }}</label>
<input class="f mono" :id="c.id" autocomplete="off" spellcheck="false" :placeholder="c.noPh" :disabled="c.off" :class="{bad: c.eNo}" :aria-invalid="c.eNo ? 'true' : null" :value="c.no" @input="c.onNo" />
<div v-if="c.eNo" class="ferr" data-fx>{{ c.eNo }}</div>
</div>
<div>
<label class="lb" :for="c.id + '-until'">{{ c.untilLabel }}</label>
<date-field :id="c.id + '-until'" :label="c.untilLabel" :placeholder="c.untilPh" :disabled="c.off" :bad="!!c.eUntil" :model-value="c.until" @update:model-value="c.onUntil"></date-field>
<div v-if="c.eUntil" class="ferr" data-fx>{{ c.eUntil }}</div>
<div v-else-if="c.note" class="hn" style="font-weight:600" :style="{color: c.noteColor}" :key="c.note" data-fx>{{ c.note }}</div>
</div>
</div>
</div>
</div>
<div v-if="V.regSave || V.cancelReg" class="prow-f" data-fx><button type="button" class="b2 sm" @click="V.saveReg">{{ V.cancelReg ? 'Save changes' : 'Save details' }}</button><button v-if="V.cancelReg" type="button" class="lnk" @click="V.cancelReg">Cancel</button></div>
<div class="hn" style="margin-top:14px;line-height:1.5">CE Act is the Clinical Establishments Act. NABH is India’s national hospital accreditation, and JCI (Joint Commission International) is the international one. Select both if the provider holds both.</div>
</div>
<div v-else class="icards">
<div v-for="c in V.regCards" :key="c.k" class="icard" role="group" :aria-label="c.title" data-fx>
<div class="ic-top"><span class="av sq" aria-hidden="true"><svg v-if="c.k === 'ce'" class="ic" viewBox="0 0 24 24"><path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6" /></svg><svg v-else class="ic" viewBox="0 0 24 24"><circle cx="12" cy="9" r="6" /><path d="M8.5 14L7 22l5-3 5 3-1.5-8" /></svg></span>
<div class="ic-id"><b>{{ c.title }}</b><span>{{ c.sub }}</span></div>
<div v-if="!V.readOnly" class="ic-act">
<button type="button" class="pib" data-edit :aria-label="'Edit ' + c.title" title="Edit" @click="c.edit"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" /></svg></button>
<button v-if="c.remove" type="button" class="pib del" :aria-label="'Remove ' + c.title" title="Remove" @click="c.remove"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" /></svg></button>
</div></div>
<dl class="ic-dl"><div v-for="x in c.rows" :key="x.l"><dt>{{ x.l }}</dt><dd :class="{mono: x.mono}">{{ x.t }}</dd><dd v-if="x.note" class="ic-n" :style="{color: x.color}">{{ x.note }}</dd></div></dl>
</div>
<button v-if="V.regAdd" type="button" class="islot" @click="V.regAdd.go"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg><span><b>{{ V.regAdd.label }}</b><small>{{ V.regAdd.note }}</small></span></button>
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
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:16px">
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
</main>
`;
