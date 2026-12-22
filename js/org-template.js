/* Organisation step markup. Values come from PH.orgVals (js/org.js) as V.*. */
PH.orgTemplate = `
<main class="page org" style="padding:20px 28px 28px;display:flex;flex-direction:column;gap:18px;box-sizing:border-box;width:100%">
<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 16px">
<div style="min-width:0">
<div class="h1-r"><h1 style="margin:0;font-size:24px;font-weight:800;letter-spacing:-0.01em;color:#1B1F3B;display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px">{{ V.title }}<span class="mono" style="font-size:12px;font-weight:500;color:#5A6080;letter-spacing:0">{{ V.p.id }}</span>
</h1><info-tip about="this step" text="Work through one section at a time, then Save and continue. Fields are required unless marked optional."></info-tip></div>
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
<div style="flex:1 1 260px;min-width:0;display:flex;align-items:center;gap:6px"><b style="color:#1B1F3B">Submitted for final review on Mon 30 Nov</b><info-tip about="the submitted step" text="This step is read-only. Reopen it to make changes; the reviewer is told."></info-tip></div>
<button type="button" class="b2" @click="V.reopen">Reopen step</button>
</div>
<section id="identity" class="card sec" :class="{flash: V.flash === 'identity', open: V.sec.identity.open}" aria-labelledby="s1h">
<sec-head :s="V.sec.identity" :n="1" title="Identity" desc="Organisation name, type, hosting and web address" hid="s1h"></sec-head>
<div class="clps" id="b-identity" :class="{closed: !V.sec.identity.open}" :inert="!V.sec.identity.open ? '' : null">
<fieldset class="clps-in" :disabled="V.readOnly">
<div class="sb">
<div class="gr">
<div>
<div class="lb-r"><label class="lb" for="f-org">Organisation name</label><info-tip about="organisation name" text="The name patients and staff see in the app."></info-tip></div>
<input class="f" id="f-org" :class="{bad: V.e.orgName}" :aria-invalid="V.e.orgName ? 'true' : null" :value="V.v.orgName" @input="V.h.orgName" />
<div v-if="V.e.orgName" class="ferr" data-fx>{{ V.e.orgName }}</div>
</div>
<div>
<label class="lb" for="f-type">Organisation type</label>
<select class="f" id="f-type" :value="V.v.orgType" @change="V.h.orgType"><option>Multi-speciality hospital</option><option>Single-speciality hospital</option><option>Clinic or clinic chain</option><option>Diagnostic centre</option><option>Hospital network</option>
</select>
</div>
<div>
<div class="lb-r"><label class="lb" for="f-host">Hosting</label><info-tip about="hosting" text="Dedicated hosting needs Solutions team approval."></info-tip></div>
<select class="f" id="f-host" :value="V.v.hosting" @change="V.h.hosting"><option>Shared SaaS</option><option>Dedicated</option>
</select>
</div>
</div>
<div class="gr">
<div>
<div class="lb-r"><label class="lb" for="f-web">Web address</label><info-tip about="web address" text="Staff use this address to sign in. Check availability reserves it: the server confirms it before the address is held."></info-tip><button v-if="!V.readOnly && !V.showAvail" type="button" class="cpy" @click="V.checkAddr" :disabled="V.cantCheck">Check availability</button></div>
<div class="wf" :class="{bad: V.webBad}" style="display:flex;border:1px solid #CDD2E0;border-radius:10px;overflow:hidden;background:#fff">
<input id="f-web" :value="V.addr" @input="V.onAddr" :aria-invalid="V.webBad ? 'true' : null" aria-describedby="web-msg" autocomplete="off" spellcheck="false" style="flex:1;min-width:0;border:0;outline:0;height:42px;padding:0 4px 0 14px;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:14px;color:#1B1F3B;background:transparent" />
<span class="mono" style="display:flex;align-items:center;padding:0 11px;background:#F4F5FA;border-left:1px solid #E2E5EF;font-size:13px;color:#4A5070">.positivehealth.com</span>
</div>
<div class="w-msg">
<div id="web-msg" aria-live="polite" style="display:flex;flex-wrap:wrap;align-items:center;gap:4px 18px;font-size:12px">
<span v-if="V.e.web" class="ferr" style="margin:0" data-fx>{{ V.e.web }}</span>
<span v-if="V.fmtBad" style="color:#B42318;display:flex;align-items:center;gap:6px;font-weight:600" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></svg>{{ V.fmtMsg }}</span>
<span v-if="V.showAvail" style="color:#12704B;display:flex;align-items:center;gap:6px;font-weight:600" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></svg>Available. Reserved until Wed 9 Dec.</span>
<span v-if="V.showTaken" style="color:#B42318;display:flex;align-items:center;gap:6px;font-weight:600" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></svg>Already taken by another provider.</span>
<span v-if="V.showUnchecked" style="color:#4A5070;display:flex;align-items:center;gap:6px" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>Not reserved yet</span>
<span v-if="V.showChecking" style="color:#4A5070;display:flex;align-items:center;gap:8px" data-fx><span class="spin spin-d" aria-hidden="true"></span>Checking…</span>
<span v-if="V.showCheckErr" style="color:#B42318;display:flex;align-items:center;gap:6px;font-weight:600" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></svg>Couldn’t check. Try again.</span>
</div>
<div v-if="V.sugg.length && !V.showAvail && !V.readOnly" class="w-sug">Try
<button v-for="(sg, sgIdx) in V.sugg" :key="sgIdx" @click="sg.pick" class="mono" style="height:30px;padding:0 10px;border-radius:8px;border:1px solid #D5D9E6;background:#fff;color:#2F379E;font-size:12px;cursor:pointer">{{ sg.s }}</button>
</div>
</div>
</div>
<full-no label="Staff sign-in address" what="sign-in address" :text="'https://' + V.loginHost" :ok="V.showAvail"></full-no>
<div>
<div class="lb-r"><label class="lb" for="f-primary">Primary sign-in address</label><info-tip about="the primary sign-in address" text="The positivehealth.com address is always created, even with a custom domain. Custom domains are set up in Domains &amp; Deployments."></info-tip></div>
<select class="f" id="f-primary" :value="V.v.primary" @change="V.h.primary"><option value="sub">{{ V.loginHost }}</option><option value="custom">Custom domain, set up later</option>
</select>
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
<div class="sb">
<div class="sub">
<div class="sub-h"><h3>Contacts</h3><info-tip about="contacts" text="The star marks the primary contact."></info-tip>
<button v-if="!V.readOnly && V.contacts.length" type="button" class="addb" id="add-c" @click="V.addContact"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add contact</button>
</div>
<div class="plist"><person-card v-for="r in V.contacts" :key="r.id" :r="r"></person-card>
<button v-if="!V.contacts.length" type="button" class="islot" id="add-c" :class="{bad: V.e.contact}" :data-err="V.e.contact ? '' : null" @click="V.addContact"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg><span><b>Add a contact</b><small>At least one is needed</small></span></button></div>
<div v-if="V.e.contact" class="ferr" style="margin-top:-6px" data-fx>{{ V.e.contact }}</div>
</div>
<div class="sub">
<div class="sub-h"><h3>Hospital administrators</h3><info-tip about="hospital administrators" text="Administrators are invited to sign in once the provider is created; contacts aren’t. At least one is needed. The star marks the primary administrator."></info-tip>
<button v-if="!V.readOnly && V.admins.length" type="button" class="addb" id="add-a" @click="V.addAdmin"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add administrator</button>
</div>
<label class="ck"><input type="checkbox" :checked="V.sameAsContact" :disabled="!V.canSame" @change="V.onSame" />Primary is the same as the primary contact</label>
<div class="plist"><person-card v-for="r in V.admins" :key="r.id" :r="r"></person-card>
<button v-if="!V.admins.length" type="button" class="islot" id="add-a" :class="{bad: V.e.admin}" :data-err="V.e.admin ? '' : null" @click="V.addAdmin"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg><span><b>Add an administrator</b><small>At least one is needed</small></span></button></div>
<div v-if="V.e.admin" class="ferr" style="margin-top:-6px" data-fx>{{ V.e.admin }}</div>
</div></div>
<sec-foot v-if="!V.readOnly" :s="V.sec.people"></sec-foot>
</fieldset>
</div>
</section>
<section id="legal" class="card sec" :class="{flash: V.flash === 'legal', open: V.sec.legal.open}" aria-labelledby="s3h">
<sec-head :s="V.sec.legal" :n="3" title="Legal and tax" desc="Legal entity, registered address, PAN, GST and company number" hid="s3h"></sec-head>
<div class="clps" id="b-legal" :class="{closed: !V.sec.legal.open}" :inert="!V.sec.legal.open ? '' : null">
<fieldset class="clps-in" :disabled="V.readOnly">
<div class="sb">
<div class="gr">
<div>
<div class="lb-r"><label class="lb" for="f-legal">Registered legal name</label><info-tip about="the registered legal name" text="As on the certificate of incorporation. It can differ from the organisation name."></info-tip></div>
<input class="f" id="f-legal" :class="{bad: V.e.legalName}" :aria-invalid="V.e.legalName ? 'true' : null" :value="V.v.legalName" @input="V.h.legalName" />
<div v-if="V.e.legalName" class="ferr" data-fx>{{ V.e.legalName }}</div>
</div>
<div>
<div class="lb-r"><label class="lb" for="f-entity">Entity type</label><info-tip about="entity type" text="Decides which registration numbers we ask for below."></info-tip></div>
<select class="f" id="f-entity" :value="V.entity" @change="V.onEntity"><option value="pvt">Private limited company</option><option value="pub">Public limited company</option><option value="llp">Limited liability partnership (LLP)</option><option value="firm">Partnership firm</option><option value="trust">Trust or society</option><option value="sole">Sole proprietorship</option>
</select>
</div>
</div>
<div class="sub">
<div class="sub-h"><h3>Registered address</h3></div>
<label class="ck"><input type="checkbox" />Same as the main facility address</label>
<div class="gr">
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
<div class="nr">
<div class="lb-r"><label class="lb" for="f-pin">PIN code</label><info-tip about="the PIN code" text="A 6-digit PIN fills in the city and state. Change them if they’re wrong."></info-tip></div>
<input class="f mono" id="f-pin" :class="{bad: V.e.pin}" :aria-invalid="V.e.pin ? 'true' : null" inputmode="numeric" maxlength="6" :value="V.v.pin" @input="V.h.pin" />
<div v-if="V.e.pin" class="ferr" data-fx>{{ V.e.pin }}</div>
<div v-else-if="V.pinMsg" class="hn amb" data-fx>{{ V.pinMsg }}</div>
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
</div>
<div class="sub">
<div class="sub-h"><h3>Tax details</h3><info-tip about="checking these numbers" text="Only the format is checked here. Arjun Mehta in Compliance verifies the PAN, GSTIN and company number in KYC."></info-tip>
<span class="pl pl-pend">Verification pending</span></div>
<div class="gr">
<div>
<div class="lb-r"><span class="lb" id="pan-l">PAN</span><info-tip about="PAN" text="5 letters, 4 digits and 1 letter. Paste the full PAN into any box to fill them all."></info-tip></div>
<div class="segs" role="group" aria-labelledby="pan-l" @paste="V.panPaste">
<div class="pseg" style="flex:5 1 0"><input class="f mono seg-in" id="f-panA" autocomplete="off" spellcheck="false" placeholder="AAAAA" aria-label="PAN, first 5 letters" :class="{bad: V.segBad.panA}" :aria-invalid="V.segBad.panA ? 'true' : null" :value="V.v.panA" @input="V.seg.panA.input" @keydown="V.seg.panA.key" /></div>
<div class="pseg" style="flex:4 1 0"><input class="f mono seg-in" id="f-panB" autocomplete="off" inputmode="numeric" placeholder="0000" aria-label="PAN, 4 digits" :class="{bad: V.segBad.panB}" :aria-invalid="V.segBad.panB ? 'true' : null" :value="V.v.panB" @input="V.seg.panB.input" @keydown="V.seg.panB.key" /></div>
<div class="pseg pan-c"><input class="f mono seg-in" id="f-panC" maxlength="1" autocomplete="off" spellcheck="false" placeholder="A" aria-label="PAN, last letter" :class="{bad: V.segBad.panC}" :aria-invalid="V.segBad.panC ? 'true' : null" :value="V.v.panC" @input="V.seg.panC.input" @keydown="V.seg.panC.key" /></div>
</div>
<div v-if="V.segHint.g === 'pan'" class="hn amb" :key="V.segHint.t" data-fx>{{ V.segHint.t }}</div>
<div v-else-if="V.e.pan" class="ferr" data-fx>{{ V.e.pan }}</div>
</div>
<full-no label="Full PAN" what="PAN" :text="V.panFull" :ok="V.panOk"></full-no>
</div>
<div role="radiogroup" aria-labelledby="gstr-l"><div class="lb-r"><span class="lb" id="gstr-l">GST registration</span><info-tip about="GST registration" :parts="[['Registered', 'Enter the GSTIN below.'], ['Not registered', 'Invoices are raised without GST. A declaration of non-registration is collected in KYC.'], ['Applied for', 'Enter the application number for now.']]"></info-tip></div>
<div class="radios">
<label>
<input type="radio" name="gst" :checked="V.gstReg" @change="V.setGstReg" />GST registered</label>
<label>
<input type="radio" name="gst" :checked="V.gstNone" @change="V.setGstNone" />Not registered for GST</label>
<label>
<input type="radio" name="gst" :checked="V.gstPending" @change="V.setGstPending" />Registration applied for</label>
</div>
</div>
<div v-if="V.gstReg" class="gr" data-fx>
<div>
<div class="lb-r"><span class="lb" id="gst-l">GSTIN</span><info-tip about="GSTIN" text="Paste the full GSTIN into any box to fill them all." :parts="[['State', '2-digit code, from the registered address'], ['PAN', 'Filled in from the PAN above'], ['Entity', '1 character'], ['Z', 'Always the letter Z'], ['Check', '1 character']]"></info-tip></div>
<div class="segs gparts" role="group" aria-labelledby="gst-l" @paste="V.gstPaste">
<div class="pseg gp-st"><select class="f" id="f-gstState" aria-label="GSTIN state code" :title="V.gCode ? V.gCode + ' · ' + V.gStateName : 'Choose state'" :class="{bad: V.e.gstState}" :aria-invalid="V.e.gstState ? 'true' : null" :value="V.gCode" @change="V.onGstState"><option value="" disabled>Choose state</option><option v-for="s in V.gstStates" :key="s[0]" :value="s[0]">{{ s[0] }} · {{ s[1] }}</option></select><span class="mono gp-code" :class="{empty: !V.gCode}" aria-hidden="true">{{ V.gCode || '24' }}</span></div>
<div class="pseg gp-pan"><div class="f mono gp-fixed" :class="{empty: !V.panOk}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:14px;height:14px;color:#8C93AE"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>{{ V.panOk ? V.pan : 'PAN above' }}</div></div>
<div class="pseg gp-1"><input class="f mono seg-in" id="f-gstEnt" maxlength="1" autocomplete="off" spellcheck="false" placeholder="1" aria-label="GSTIN entity number" :class="{bad: V.e.gstEnt}" :aria-invalid="V.e.gstEnt ? 'true' : null" :value="V.gEnt" @input="V.onGstEnt" /></div>
<div class="pseg gp-1"><div class="f mono gp-fixed" style="justify-content:center">Z</div></div>
<div class="pseg gp-1"><input class="f mono seg-in" id="f-gstChk" maxlength="1" autocomplete="off" spellcheck="false" placeholder="0" aria-label="GSTIN check character" :class="{bad: V.e.gstChk}" :aria-invalid="V.e.gstChk ? 'true' : null" :value="V.gChk" @input="V.onGstChk" /></div>
</div>
<div v-if="V.segHint.g === 'gst'" class="hn amb" data-fx>{{ V.segHint.t }}</div>
<div v-if="V.e.gstState" class="ferr" data-fx>{{ V.e.gstState }}</div>
<div v-if="V.e.gstEnt" class="ferr" data-fx>{{ V.e.gstEnt }}</div>
<div v-if="V.e.gstChk" class="ferr" data-fx>{{ V.e.gstChk }}</div>
</div>
<full-no label="Full GSTIN" what="GSTIN" :text="V.gstin" :ok="V.gstOk"></full-no>
</div>
<div v-if="V.gstPending" class="gr" data-fx><div>
<div class="lb-r"><span class="lb" id="arn-l">GST application number (ARN) <small>(optional)</small></span><info-tip about="the application number" text="15 characters, from the GST application receipt. Paste the full ARN into any box to fill them all. We’ll remind the billing contact to add the GSTIN once it is issued." :parts="V.arnPartsTip"></info-tip></div>
<div class="segs idparts" role="group" aria-labelledby="arn-l" @paste="V.arnPaste">
<div v-for="b in V.arnBoxes" :key="b.id" class="pseg" :style="{flex: b.flex}"><input class="f mono seg-in" :id="b.id" autocomplete="off" spellcheck="false" :inputmode="b.num ? 'numeric' : null" :placeholder="b.ph" :aria-label="b.aria" :class="{bad: b.bad}" :aria-invalid="b.bad ? 'true' : null" :value="b.val" @input="b.on.input" @keydown="b.on.key" /></div>
</div>
<div v-if="V.segHint.g === 'arn'" class="hn amb" :key="V.segHint.t" data-fx>{{ V.segHint.t }}</div>
<div v-else-if="V.e.arn" class="ferr" data-fx>{{ V.e.arn }}</div>
</div>
<full-no label="Full ARN" what="ARN" :text="V.arnFull" :ok="V.arnOk"></full-no>
</div>
</div>
<div class="sub">
<div class="sub-h"><h3>Company registration</h3></div>
<div v-if="V.showId" class="gr" data-fx><div>
<div class="lb-r"><component :is="V.idBoxes.length ? 'span' : 'label'" class="lb" id="id-l" :for="V.idBoxes.length ? null : 'f-id'">{{ V.idLabel }}</component><info-tip :about="V.idLabel" :text="V.idTip" :parts="V.idPartsTip"></info-tip><copy-btn v-if="V.idOk && !V.idBoxes.length" :text="V.idText" :what="V.idShort"></copy-btn></div>
<div v-if="V.idBoxes.length" class="segs idparts" :class="{two: V.idBoxes.length === 2}" role="group" aria-labelledby="id-l" @paste="V.idPaste">
<div v-for="b in V.idBoxes" :key="b.id" class="pseg" :style="{flex: b.flex}"><input class="f mono seg-in" :id="b.id" autocomplete="off" spellcheck="false" :inputmode="b.num ? 'numeric' : null" :placeholder="b.ph" :aria-label="b.aria" :class="{bad: b.bad}" :aria-invalid="b.bad ? 'true' : null" :value="b.val" @input="b.on.input" @keydown="b.on.key" /></div>
</div>
<input v-else class="f mono" id="f-id" autocomplete="off" :placeholder="V.idPh" :class="{bad: V.e.idno}" :aria-invalid="V.e.idno ? 'true' : null" :value="V.idOne" @input="V.onIdOne" style="letter-spacing:.04em" />
<div v-if="V.segHint.g === 'id'" class="hn amb" :key="V.segHint.t" data-fx>{{ V.segHint.t }}</div>
<div v-else-if="V.e.idno" class="ferr" data-fx>{{ V.e.idno }}</div>
</div>
<full-no v-if="V.idBoxes.length" :label="'Full ' + V.idShort" :what="V.idShort" :text="V.idFull" :ok="V.idOk"></full-no>
</div>
<div v-if="V.noId" class="gr" data-fx><div>
<div class="lb-r"><span class="lb">Company number</span><info-tip about="the company number" :text="V.idNeed"></info-tip></div>
<div class="calc">Not needed for this entity type</div>
</div></div>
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
<div class="sb">
<div v-if="V.regOpen" class="gr" @keydown.enter="V.regEnter">
<div>
<div class="lb-r"><label class="lb" for="f-ce">Registration no. <small>CE Act</small></label><info-tip about="the registration number" text="CE Act is the Clinical Establishments Act."></info-tip></div>
<input class="f mono" id="f-ce" autocomplete="off" spellcheck="false" placeholder="GJ/AMC/CE/2019/0457" :class="{bad: V.e.ce}" :aria-invalid="V.e.ce ? 'true' : null" :value="V.ce" @input="V.onCe" />
<div v-if="V.e.ce" class="ferr" data-fx>{{ V.e.ce }}</div>
</div>
<div class="nr" role="group" aria-labelledby="acc-l">
<div class="lb-r"><span class="lb" id="acc-l">Accreditation <small>(optional)</small></span><info-tip about="accreditation" text="Tick each one the provider holds. Leave both empty if there is none." :parts="[['NABH', 'India’s national hospital accreditation'], ['JCI', 'Joint Commission International, the international one']]"></info-tip></div>
<div class="opts"><label v-for="o in V.accOpts" :key="o.v"><input type="checkbox" :id="'acc-' + o.v" :checked="o.on" @change="o.pick" />{{ o.v }}</label></div>
</div>
<template v-for="c in V.certRows" :key="c.k">
<div class="nr" data-fx>
<label class="lb" :for="c.id">{{ c.k }} certificate number</label>
<input class="f mono" :id="c.id" autocomplete="off" spellcheck="false" :placeholder="c.noPh" :class="{bad: c.eNo}" :aria-invalid="c.eNo ? 'true' : null" :value="c.no" @input="c.onNo" />
<div v-if="c.eNo" class="ferr" data-fx>{{ c.eNo }}</div>
</div>
<div data-fx>
<label class="lb" :for="c.id + '-until'">{{ c.k }} valid until</label>
<date-field :id="c.id + '-until'" :label="c.k + ' valid until'" placeholder="Pick a date" :bad="!!c.eUntil" :model-value="c.until" @update:model-value="c.onUntil"></date-field>
<div v-if="c.eUntil" class="ferr" data-fx>{{ c.eUntil }}</div>
<div v-else-if="c.note" class="hn" style="font-weight:600" :style="{color: c.noteColor}" :key="c.note" data-fx>{{ c.note }}</div>
</div>
</template>
</div>
<div v-else class="rbox" data-fx>
<div v-for="c in V.regRows" :key="c.k" class="rrow" role="group" :aria-label="c.title">
<div class="r-id"><span class="av sq" :class="{off: c.k === 'none'}" aria-hidden="true"><svg v-if="c.k === 'ce'" class="ic" viewBox="0 0 24 24"><path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6" /></svg><svg v-else class="ic" viewBox="0 0 24 24"><circle cx="12" cy="9" r="6" /><path d="M8.5 14L7 22l5-3 5 3-1.5-8" /></svg></span>
<div class="ic-id"><b>{{ c.title }}</b><span>{{ c.sub }}</span></div></div>
<dl v-if="c.rows.length" class="ic-dl"><div v-for="x in c.rows" :key="x.l"><dt>{{ x.l }}</dt><dd :class="{mono: x.mono}">{{ x.t }}</dd><dd v-if="x.note" class="ic-n" :style="{color: x.color}">{{ x.note }}</dd></div></dl>
</div>
<button v-if="!V.readOnly" type="button" class="addb r-edit" data-edit aria-label="Edit registration and accreditation" @click="V.editReg"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" /></svg>Edit</button>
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
<div class="sb">
<div class="gr brand-top">
<div class="col-fill">
<div class="lb-r"><span class="lb">Organisation logo</span><info-tip about="the logo" text="PNG, SVG or JPG. Square, at least 512 × 512 px and up to 2 MB. Shown on the sign-in screen and in the app header."></info-tip></div>
<label class="upl" :class="{has: V.logo}">
<template v-if="V.logo">
<img :src="V.logo" alt="" data-fx class="upl-i" /><b>{{ V.logoName }}</b><span class="chip-b">Replace file</span>
</template>
<template v-else><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:26px;height:26px;color:#3B44B0"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="M21 15l-5-5L5 21" /></svg>
<b>Upload a logo</b>
<span class="chip-b">Choose file</span>
</template>
<input type="file" accept=".png,.svg,.jpg,.jpeg" class="sr" @change="V.onLogo" />
</label>
</div>
<div class="s2">
<div class="lb-r"><span class="lb">Protected clinical colours</span><info-tip about="protected clinical colours" text="Same in every hospital. The brand colour never changes them." :parts="[['Critical', 'Allergies, critical alerts'], ['Warning', 'Pending actions, caution'], ['Success', 'Completed or successful actions'], ['Information', 'General system information']]"></info-tip></div>
<div class="gr2 prot">
<div class="prot-i"><span class="prot-c" style="background:#C62828"></span><b>Critical</b><svg class="ic" viewBox="0 0 24 24" aria-label="Locked" role="img"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg></div>
<div class="prot-i"><span class="prot-c" style="background:#B7791F"></span><b>Warning</b><svg class="ic" viewBox="0 0 24 24" aria-label="Locked" role="img"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg></div>
<div class="prot-i"><span class="prot-c" style="background:#1E8449"></span><b>Success</b><svg class="ic" viewBox="0 0 24 24" aria-label="Locked" role="img"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg></div>
<div class="prot-i"><span class="prot-c" style="background:#1F6FB2"></span><b>Information</b><svg class="ic" viewBox="0 0 24 24" aria-label="Locked" role="img"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg></div>
</div>
</div>
</div>
<div>
<div class="lb-r"><span class="lb">Brand colour</span><info-tip about="the brand colour" text="The ratio compares white text with the colour. It needs at least 4.5:1 to pass WCAG AA. For any other colour, click Custom or type a hex code."></info-tip>
<button type="button" @click="V.resetBrand" class="addb">Reset to PositiveHealth default</button></div>
<div class="swatches">
<button v-for="sw in V.swatches" :key="sw.id" type="button" class="sw" :class="{on: sw.sel}" @click="sw.pick" :aria-pressed="sw.sel ? 'true' : 'false'">
<span class="sw-chip" :style="{background: sw.hex}"><svg v-if="sw.sel" class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px;stroke-width:2.6" data-fx><path d="M5 12l5 5 9-10" /></svg></span>
<span class="sw-n">{{ sw.name }}</span>
<span class="sw-r" :style="{color: sw.rc}">{{ sw.ratio }} · {{ sw.verdict }}</span>
</button>
<label class="sw sw-pick">
<span class="sw-chip rainbow"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px;stroke-width:2.6"><path d="M12 5v14M5 12h14" /></svg></span>
<span class="sw-n">Custom</span>
<span class="sw-r" style="color:#5A6080">Pick any colour</span>
<input type="color" class="sw-input" aria-label="Pick a custom brand colour" :value="V.custom.hex" @input="V.custom.onPick" />
</label>
<button v-if="V.custom.has" type="button" class="sw" id="sw-own" :class="{on: V.custom.sel}" @click="V.custom.pick" :aria-pressed="V.custom.sel ? 'true' : 'false'" data-fx>
<span class="sw-chip" :style="{background: V.custom.hex}"><svg v-if="V.custom.sel" class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px;stroke-width:2.6" data-fx><path d="M5 12l5 5 9-10" /></svg></span>
<span class="sw-n">{{ V.custom.hex }}</span>
<span class="sw-r" :style="{color: V.custom.rc}">{{ V.custom.ratio }} · {{ V.custom.verdict }}</span>
</button>
</div>
<div class="gr hexrow">
<div>
<label class="lb" for="f-hex">Hex code</label>
<div class="hexbox" :class="{bad: V.custom.hexBad}"><span class="hexdot" :style="{background: V.brandHex}"></span><input id="f-hex" class="mono" maxlength="7" spellcheck="false" autocomplete="off" :value="V.custom.text" @input="V.custom.onHex" @blur="V.custom.onHexBlur" /></div>
<div v-if="V.custom.hexBad" class="ferr" data-fx>Use 6 characters, like #3743B5.</div>
</div>
<div v-if="V.brandFail" class="s2 hex-msg">
<div class="cmsg bad" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></svg><span style="flex:1 1 240px">White text on this colour is only {{ V.brandRatio }}. It needs at least 4.5:1, so it can’t be saved.</span>
<button type="button" class="fixbtn" @click="V.custom.useFix"><span class="hexdot" :style="{background: V.custom.fix}"></span>Use {{ V.custom.fix }} instead · {{ V.custom.fixRatio }}</button></div>
</div>
</div>
</div>
<div class="pv-b" :class="{off: !V.pvOpen}">
<div class="lb-r"><span class="lb">Live preview</span><info-tip about="the live preview" text="Changing the brand colour never changes allergy, warning or success colours."></info-tip>
<span role="button" tabindex="0" class="addb pv-t" aria-controls="pv" @click="V.togglePv" @keydown.enter.prevent="V.togglePv" @keydown.space.prevent="V.togglePv"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" /><circle cx="12" cy="12" r="3" /><path v-if="V.pvOpen" d="M4 20L20 4" /></svg>{{ V.pvOpen ? 'Hide preview' : 'Show preview' }}</span>
</div>
<p v-if="V.pvOpen" class="sr">Preview of the sign-in page and hospital app in the chosen brand colour. Allergy and warning colours stay the same.</p>
<div class="clps" id="pv" :class="{closed: !V.pvOpen}"><div class="clps-in">
<div aria-hidden="true" class="gr pv">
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
<div class="pv-win s2">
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
</div></div>
</div>
</div>
<div class="sub">
<div class="sub-h"><h3>Regional settings</h3><info-tip about="regional settings" text="After go-live, changes need approval. Past invoices and clinical records keep the currency and time they were created with."></info-tip></div>
<div class="gr">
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
</div>
</div>
<sec-foot v-if="!V.readOnly" :s="V.sec.brand"></sec-foot>
</fieldset>
</div>
</section>
<div class="card sbar">
<div v-if="!V.readOnly && (V.save === 'failed' || V.retrying)" class="sv bad" role="alert" data-fx><span v-if="V.retrying" class="spin"></span><svg v-else class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5h.01" /></svg>
<span>{{ V.retrying ? 'Trying to save again…' : 'Your last changes aren’t saved. They’re kept on this device.' }}</span><button v-if="!V.retrying" type="button" @click="V.retrySave">Try again</button></div>
<div v-else-if="!V.readOnly && V.save === 'stuck'" class="sv wait" role="alert" data-fx><span class="spin"></span><span>Still saving. This is taking longer than usual, so keep this page open.</span></div>
<div style="font-size:13px;color:#5A6080;display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0"><b style="color:#1B1F3B">Step 1 of 6</b><span aria-hidden="true">·</span>
<span class="save" aria-live="polite">
<template v-if="V.readOnly">Submitted Mon 30 Nov</template>
<template v-else-if="V.save === 'saving' || V.save === 'stuck'"><span class="pulse" aria-hidden="true"></span>Saving…</template>
<span v-else-if="V.save === 'failed'" style="color:#B42318;font-weight:600">Not saved since {{ V.savedAt }}</span>
<template v-else><span :key="V.savedAt" data-fx>Saved at {{ V.savedAt }}</span>
</template>
</span><span aria-hidden="true">·</span><span :key="V.leftText" data-fx>{{ V.leftText }}</span>
</div>
<div style="display:flex;gap:10px;flex-wrap:wrap">
<button v-if="V.readOnly" type="button" class="b1" @click="V.backToList">Back to provider list</button>
<template v-else>
<button type="button" class="b2" :disabled="V.draftBusy" @click="V.saveDraft"><span v-if="V.draftBusy" class="spin spin-d"></span>{{ V.draftBusy ? 'Saving…' : 'Save draft' }}</button>
<button type="button" class="b1" :class="{dim: !V.canContinue, ready: V.ready}" @click="V.cont">Continue to Facilities<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
</button>
</template>
</div>
</div>
</div>
<transition name="pd"><person-drawer v-if="V.drawer" :d="V.drawer"></person-drawer></transition>
</main>
`;
