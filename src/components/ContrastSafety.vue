<template>
  <div class="contrast">
    <div class="bar">
      <nav class="tabs" aria-label="Contrast topics">
        <a v-for="t in TABS" :key="t.hash" :href="t.hash" class="tab"
          :class="{ 'tab--on': tab === t.hash, 'tab--urgent': t.urgent }"
          :aria-current="tab === t.hash ? 'page' : undefined">{{ t.label }}</a>
      </nav>
      <div v-if="tab !== '#extravasation'" class="switch" role="group" aria-label="Patient">
        <button v-for="p in ['adult', 'child']" :key="p" type="button" :class="{ on: patient === p }"
          :aria-pressed="patient === p" @click="patient = p">{{ p === 'adult' ? 'Adult' : 'Child' }}</button>
      </div>
    </div>

    <!-- PREMEDICATION -->
    <div v-if="tab === '#contrast'" class="split">
      <section class="card">
        <h2>1. Does this patient need it?</h2>
        <p class="lead">For <strong>iodinated contrast</strong>, go by the worst prior reaction to iodinated contrast. Gadolinium is different: see below.</p>
        <div v-for="r in WHO" :key="r.reaction" class="who">
          <div>
            <h3>{{ r.reaction }}</h3>
            <p class="signs">{{ r.signs }}</p>
          </div>
          <div>
            <p class="verdict" :class="`verdict--${r.tone}`">{{ r.verdict }}</p>
            <p>{{ r.plan }}</p>
          </div>
        </div>
        <div class="box">
          <h3>No premedication for these alone</h3>
          <p>Physiologic reaction (nausea, warmth, flushing, vasovagal) · reaction to the other contrast class · shellfish or iodine/Betadine allergy · asthma · other drug or food allergies · beta-blocker use · delayed reaction</p>
        </div>
        <div class="box box--stop">
          <h3>Do not give iodinated contrast</h3>
          <p>Prior severe skin reaction to it (such as SJS/TEN or DRESS). Premedication does not make it safe.</p>
        </div>
        <div class="box">
          <h3>Giving gadolinium after a gadolinium reaction</h3>
          <p>Premedication may be considered after any allergic-like or unknown reaction, even a mild one. The 2025 change covers iodinated contrast only. After a severe reaction, avoid gadolinium unless there is no alternative.</p>
        </div>
      </section>

      <section class="card">
        <h2>2. Which regimen?</h2>
        <div class="when">
          <div class="switch" role="group" aria-label="Show">
            <button v-for="(label, value) in TIMING" :key="value" type="button" :class="{ on: from === value }"
              :aria-pressed="from === value" @click="setFrom(value)">{{ label }}</button>
          </div>
        </div>
        <div v-if="from !== 'none'" class="when">
          <label>{{ from === 'scan' ? 'Scan at' : 'First dose at' }} <input v-model="picked" type="datetime-local" /></label>
          <span v-if="!picked" class="signs">{{ from === 'scan' ? 'Enter the scan time to see which regimens fit' : `Using now, ${clock(now)}` }}</span>
          <button v-else type="button" class="clear" @click="picked = ''">Clear</button>
        </div>

        <div v-for="r in plans" :key="r.name" class="regimen" :class="{ 'regimen--late': r.late }">
          <div class="regimen-head">
            <h3>{{ r.name }} <span class="length">{{ r.length }}</span></h3>
            <p v-if="r.late" class="late">Not enough time: first dose was due {{ clock(r.times.doses[0]) }}</p>
            <p v-else-if="r.times" class="ready">{{ from === 'scan' ? 'Enough time' : `Scan ${clock(r.times.scan)}` }}</p>
          </div>
          <p class="signs">{{ r.when }}</p>
          <ol class="doses">
            <li v-for="(d, i) in r.doses" :key="d.before">
              <span class="hours">{{ d.before }} h before</span>
              <span v-if="r.times" class="time">{{ clock(r.times.doses[i]) }}</span>
              <span class="drug">{{ d.drug }}<span v-if="d.plus" class="plus">+ {{ d.plus }}</span></span>
            </li>
          </ol>
          <p v-if="r.note" class="fine">{{ r.note }}</p>
        </div>

        <div class="box box--stop">
          <h3>Less than 4–5 hours</h3>
          <p>No regimen this short has been shown to work. If the scan is truly emergent, decide with the ordering team whether to go without premedication, with people skilled in resuscitation at the injection.</p>
          <div class="before-scan">
            <h3>Before going forward with the scan</h3>
            <p>Tell the ordering team to document a risks and benefits discussion with the patient in Epic.</p>
          </div>
          <p v-if="patient === 'adult'" class="fine">Last resort with no evidence of benefit: methylprednisolone 40 mg IV or hydrocortisone 200 mg IV, plus diphenhydramine 50 mg IV, 1 h before.</p>
        </div>
        <ul class="list">
          <li><strong>Missed doses:</strong> aim for at least 4–5 h of steroid before contrast, with doses every 4–8 h.</li>
          <li><strong>Already on treatment-dose steroids:</strong> subtract the equivalent of the daily dose.</li>
          <li><strong>Diphenhydramine:</strong> causes drowsiness, so the patient needs a driver. It never replaces the steroid.</li>
          <li><strong>Reactions still happen</strong> (about 2%), usually as severe as the first. Have epinephrine ready.</li>
        </ul>
      </section>
    </div>

    <!-- REACTION -->
    <template v-else-if="tab === '#reaction'">
      <section class="card epi">
        <div>
          <h2>Anaphylaxis: give epinephrine IM now</h2>
          <p class="dose">{{ EPI[patient].dose }}</p>
          <p>{{ EPI[patient].how }}</p>
          <p class="fine">{{ EPI[patient].fine }}</p>
        </div>
        <div>
          <h3>Likely if 2 or more, within minutes of contrast</h3>
          <ul class="list">
            <li>Skin or mucosa: hives, flushing, swelling</li>
            <li>Breathing: wheeze, stridor, hypoxia</li>
            <li>Low blood pressure or collapse (enough alone if there is no other cause)</li>
            <li>Severe, persistent vomiting or diarrhea</li>
          </ul>
        </div>
      </section>
      <p class="always"><strong>Every significant reaction:</strong> stop the injection · call the emergency response team · keep IV access · monitor vitals and pulse ox · O₂ 6–10 L/min by mask</p>
      <div class="reactions">
        <section v-for="r in REACTIONS" :key="r.name" class="card">
          <h3>{{ r.name }}</h3>
          <p v-if="r.signs" class="signs">{{ r.signs }}</p>
          <ul class="list"><li v-for="s in r[patient]" :key="s">{{ s }}</li></ul>
        </section>
      </div>
      <section class="card">
        <h2>Afterward</h2>
        <ul class="list">
          <li><strong>Suspected anaphylaxis goes to the ED.</strong> If severe or treated with epinephrine, observe up to 6 h or longer after symptoms resolve. It can recur up to 72 h later.</li>
          <li><strong>Mild allergic-like reaction:</strong> observe at least 20–30 min.</li>
          <li><strong>Antihistamines</strong> treat skin symptoms only, never anaphylaxis alone. <strong>Steroids</strong> do not help acutely.</li>
          <li><strong>Severe reaction:</strong> draw tryptase, ideally within 2 h, and consider an allergy referral.</li>
          <li><strong>Chart it:</strong> agent and dose, symptoms, severity, onset time and treatment. This decides future premedication.</li>
        </ul>
      </section>
    </template>

    <!-- EXTRAVASATION -->
    <div v-else class="split">
      <section class="card">
        <h2>Do now</h2>
        <ol class="list">
          <li>Stop the injection and examine the patient.</li>
          <li>Check pain, swelling, redness, tingling, finger movement (active and passive) and capillary refill.</li>
          <li>Raise the limb above the heart.</li>
          <li>Apply a cold compress first. Warm is also acceptable; neither is proven better.</li>
          <li>Observe until symptoms improve and nothing new appears.</li>
        </ol>
        <div class="box">
          <h3>Not recommended</h3>
          <p>Aspirating the site · hyaluronidase · steroid injection</p>
        </div>
        <h2>Before the patient leaves</h2>
        <p>Severe injury can develop hours later. Tell them where to go, and to return for worsening pain, numbness or tingling, less movement, or skin blisters or ulcers.</p>
        <p>Chart the event and treatment, and notify the ordering provider if there are symptoms.</p>
      </section>
      <section class="card">
        <div class="box box--stop box--first">
          <h2>Call surgery urgently for any of these</h2>
          <ul class="list">
            <li>Severe pain</li>
            <li>Swelling or pain that is getting worse</li>
            <li>Slow capillary refill</li>
            <li>Numbness, tingling or changed sensation</li>
            <li>Worsening movement of the elbow, wrist or fingers</li>
            <li>Skin blisters or ulcers</li>
          </ul>
        </div>
        <p><strong>Go by symptoms, not volume.</strong> ACR advises against consulting on volume alone. Compartment syndrome can follow a small extravasation and start with only mild tingling.</p>
        <h2>Watch more closely</h2>
        <p>Hand, foot or ankle site · large volume · poor arterial, venous or lymphatic flow · prior radiation to the limb · patient who cannot report symptoms</p>
        <p class="fine">Gadolinium extravasation injuries are much less common. Manage them the same way.</p>
      </section>
    </div>

    <p class="sources">
      Quick reference, not an official UH protocol. Follow UH policy where it differs. Checked December 2026 against the
      <a href="https://doi.org/10.1148/radiol.240100">2025 ACR–AAAAI consensus</a> and the
      <a href="https://www.acr.org/Clinical-Resources/Clinical-Tools-and-Reference/Contrast-Manual">2026 ACR Manual on Contrast Media</a>.
      Started from <a href="https://rad-call.com/app.html#contrast">Rad-Call</a>.
    </p>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { REGIMENS, schedule } from '@/premed'

const TABS = [
  { hash: '#contrast', label: 'Premedication' },
  { hash: '#reaction', label: 'Treat a reaction', urgent: true },
  { hash: '#extravasation', label: 'Extravasation' },
]
const route = useRoute()
const tab = computed(() => route.hash)
const patient = ref('adult')

// Who: 2025 ACR–AAAAI consensus. It is newer than the ACR Manual's premedication chapter (2017).
const WHO = [
  { reaction: 'Mild', signs: 'A few hives or local itching, scratchy throat, sneezing, congestion', verdict: 'No premedication', tone: 'no', plan: 'Switch to a different agent if the culprit is known.' },
  { reaction: 'Moderate', signs: 'Widespread hives, facial swelling or throat tightness without shortness of breath, wheezing without significant hypoxia', verdict: 'Consider it', tone: 'maybe', plan: 'Switch agent if the culprit is known. Premedication is optional.' },
  { reaction: 'Severe', signs: 'Anaphylaxis, low blood pressure, stridor, swelling with shortness of breath, wheezing with hypoxia', verdict: 'Other study first', tone: 'yes', plan: 'If there is no alternative: premedicate, switch agent, and scan in a hospital with a rapid response team.' },
  { reaction: 'Unknown', signs: 'Told "contrast allergy", no details', verdict: 'Consider it', tone: 'maybe', plan: 'Try to find the agent and symptoms first. Not needed if the only reaction was before 1985.' },
]

// ---- Dose times ----
const now = ref(new Date())
const TIMING = { none: 'Schedule only', firstDose: 'Times from first dose', scan: 'Times from scan' }
const from = ref('none')
const picked = ref('') // datetime-local value; empty = now (first dose) or not set (scan)
function setFrom(value) {
  if (from.value === value) return
  from.value = value
  picked.value = ''
}
const plans = computed(() => {
  const time = picked.value ? new Date(picked.value) : from.value === 'firstDose' ? now.value : null // no clock times for 'none'
  return REGIMENS[patient.value].map((r) => {
    const times = time && schedule(r, { [from.value]: time })
    return { ...r, times, late: from.value === 'scan' && !!times && times.doses[0] < now.value }
  })
})
const clock = (d) => d.toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' })

let timer = null
onMounted(() => { timer = setInterval(() => { now.value = new Date() }, 30000) })
onUnmounted(() => clearInterval(timer))

// ---- Reaction treatment: ACR Manual 2026, tables 2 (children) and 3 (adults) ----
// IM maximum for adults is from the newer 2025 consensus; the ACR table uses 0.3 mg.
const EPI = {
  adult: {
    dose: '0.3–0.5 mg IM = 0.3–0.5 mL of 1 mg/mL (1:1,000)',
    how: 'Outer mid-thigh, or a 0.3 mg auto-injector. Repeat every 5–15 min as needed.',
    fine: '0.5 mg is the maximum single dose, for patients over 50 kg (2025 consensus). The ACR table uses 0.3 mg per dose, up to 1 mg total.',
  },
  child: {
    dose: '0.01 mg/kg IM = 0.01 mL/kg of 1 mg/mL (1:1,000), max 0.3 mg',
    how: 'Outer mid-thigh. Auto-injector: 0.15 mg under 30 kg, 0.3 mg at 30 kg or more. Repeat every 5–15 min, up to 1 mg total.',
    fine: 'The 0.15 mg auto-injector label gives no dosing under 15 kg.',
  },
}
const IV_EPI = {
  adult: 'Epinephrine IV 0.1 mg = 1 mL of 0.1 mg/mL (1:10,000), slowly into running fluids. Repeat every few min, up to 1 mg total',
  child: 'Epinephrine IV 0.01 mg/kg = 0.1 mL/kg of 0.1 mg/mL (1:10,000), max 0.1 mg per dose, slowly into running fluids. Repeat every 5–15 min, up to 1 mg total',
}
const FLUIDS = {
  adult: 'Normal saline or lactated Ringer’s 1,000 mL rapidly',
  child: 'Normal saline or lactated Ringer’s 10–20 mL/kg (max 500–1,000 mL)',
}
const ALBUTEROL = 'Albuterol inhaler 2 puffs (180 mcg), repeat up to 3 times'
const REACTIONS = [
  {
    name: 'Low BP + fast pulse', signs: 'Anaphylaxis. Adult: systolic under 90, pulse over 100',
    adult: ['Epinephrine IM as above', 'Legs up at least 60°', FLUIDS.adult, `If it persists: ${IV_EPI.adult}`, 'ACR prefers the IV route in hypotension if a line is running'],
    child: ['Epinephrine IM as above', 'Legs up at least 60°', FLUIDS.child, `If it persists: ${IV_EPI.child}`, 'ACR prefers the IV route in hypotension if a line is running'],
  },
  {
    name: 'Low BP + slow pulse', signs: 'Vasovagal: pale, sweaty, no hives. Adult: pulse under 60',
    adult: ['Legs up at least 60°', FLUIDS.adult, 'Still symptomatic: atropine 0.6–1 mg IV into running fluids, up to 3 mg total'],
    child: ['Legs up at least 60°', FLUIDS.child, 'Still symptomatic: atropine 0.02 mg/kg IV into running fluids. Single dose min 0.1 mg, max 0.6–1 mg. Total max 1 mg, or 2 mg for adolescents'],
  },
  {
    name: 'Throat swelling or stridor', signs: 'Laryngeal edema',
    adult: ['Epinephrine IM as above', `Or: ${IV_EPI.adult}`, 'Prepare for intubation'],
    child: ['Epinephrine IM as above', `Or: ${IV_EPI.child}`, 'Prepare for intubation'],
  },
  {
    name: 'Wheezing', signs: 'Bronchospasm',
    adult: [ALBUTEROL, 'Moderate: consider adding epinephrine IM', 'Severe or hypoxic: epinephrine IM or IV, plus albuterol'],
    child: [ALBUTEROL, 'Moderate: consider adding epinephrine IM', 'Severe or hypoxic: epinephrine IM or IV, plus albuterol'],
  },
  {
    name: 'Hives only', signs: 'Watch for progression',
    adult: ['Few: often no treatment', 'Bothersome: diphenhydramine 25–50 mg PO, or fexofenadine 180 mg PO (less drowsy)', 'Widespread: diphenhydramine 25–50 mg IM, or IV over 1–2 min. Can lower BP'],
    child: ['Few: often no treatment', 'Bothersome or widespread: diphenhydramine 1 mg/kg (max 50 mg) PO, IM, or IV over 1–2 min. Can lower BP'],
  },
  {
    name: 'Seizure',
    adult: ['Turn on side, protect, suction as needed', 'Does not stop: lorazepam 2–4 mg IV slowly, max 4 mg'],
    child: ['Turn on side, protect, suction as needed', 'Does not stop: call the emergency response team'],
  },
  {
    name: 'Pulmonary edema',
    adult: ['Raise the head of the bed', 'Furosemide 20–40 mg IV over 2 min'],
    child: ['Raise the head of the bed', 'Furosemide 0.5–1 mg/kg IV over 2 min, max 40 mg'],
  },
  {
    name: 'No pulse',
    adult: ['Call a code, start CPR, attach the AED', 'Epinephrine 1 mg IV (10 mL of 0.1 mg/mL) per ACLS'],
    child: ['Call a code, start CPR, attach the AED', 'Epinephrine 0.01 mg/kg IV (0.1 mL/kg of 0.1 mg/mL), max 1 mg, per PALS'],
  },
  {
    name: 'On a beta-blocker', signs: 'Not responding to epinephrine',
    adult: ['Glucagon 1–5 mg IV, then 5–15 mcg/min', 'Dose from Rad-Call. The ACR tables do not cover this'],
    child: ['Call the emergency response team. The sources used here give no pediatric dose'],
  },
]
</script>

<style scoped>
.contrast { width: 100%; font-size: 15px; line-height: 1.5; color: var(--text-primary); }
.bar { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
.tabs { display: flex; flex-wrap: wrap; gap: 8px; }
.tab { padding: 10px 18px; background: var(--bg-raised); border: 1px solid var(--border-accent); border-radius: 10px; font-size: 16px; font-weight: 600; color: var(--text-primary); text-decoration: none; }
.tab:hover { background: var(--bg-hover); border-color: var(--accent); }
.tab--urgent { border-color: var(--error-color); }
.tab--on { background: var(--accent); border-color: var(--accent); color: var(--bg-base); }
.tab--on.tab--urgent { background: var(--error-color); border-color: var(--error-color); }
.tab:focus-visible, .switch button:focus-visible, .clear:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

.switch { display: inline-flex; border: 1px solid var(--border-accent); border-radius: 10px; overflow: hidden; }
.switch button { padding: 8px 16px; background: var(--bg-raised); border: none; color: var(--text-primary); font: inherit; cursor: pointer; }
.switch button:hover { background: var(--bg-hover); }
.switch button.on { background: var(--accent); color: var(--bg-base); font-weight: 600; }

.split { display: grid; gap: 16px; align-items: start; }
@media (min-width: 1000px) { .split { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.card { padding: 18px 20px; background: var(--bg-surface); border: 1px solid var(--border); border-radius: 14px; }
.card > p { margin-top: 8px; }
h2 { font-size: 19px; font-weight: 600; }
.card > * + h2 { margin-top: 20px; }
h3 { font-size: 16px; font-weight: 600; }
.signs, .lead { font-size: 14px; color: var(--text-muted); }
.lead strong { color: var(--text-primary); }
.fine { margin-top: 8px; font-size: 13.5px; color: var(--text-muted); }
.list { margin-top: 8px; padding-left: 20px; }
.list li + li { margin-top: 5px; }

.who { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--border); }
.verdict { font-size: 16px; font-weight: 700; }
.verdict--no { color: var(--success-color); }
.verdict--maybe { color: var(--hl-yellow); }
.verdict--yes { color: var(--hl-red); }
.box { margin-top: 14px; padding: 12px 14px; border: 1px solid var(--border-light); border-radius: 10px; }
.box--stop { border-color: var(--error-color); }
.box--first { margin-top: 0; }
.before-scan { margin-top: 10px; padding: 10px 12px; border-radius: 8px; background: var(--bg-raised); }
.before-scan h3 { color: var(--hl-yellow); }

.when { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 12px; }
.when label { display: inline-flex; align-items: center; gap: 10px; }
.when input { padding: 8px 10px; background: var(--bg-raised); border: 1px solid var(--border-accent); border-radius: 10px; color: var(--text-primary); font: inherit; }
.clear { background: none; border: none; color: var(--accent-bright); font: inherit; text-decoration: underline; cursor: pointer; }
.regimen { padding: 14px 0; border-bottom: 1px solid var(--border); }
.regimen-head { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; }
.length { margin-left: 6px; font-weight: 400; color: var(--text-muted); }
.ready { font-weight: 600; color: var(--success-color); }
.late { font-weight: 600; color: var(--hl-red); }
.regimen--late .doses { opacity: 0.5; }
.doses { margin-top: 8px; list-style: none; }
.doses li { display: flex; flex-wrap: wrap; gap: 2px 12px; padding: 4px 0; }
.hours { width: 86px; color: var(--text-muted); }
.time { width: 108px; font-weight: 600; color: var(--duty-time); }
.drug { flex: 1 1 220px; font-weight: 600; }
.plus { display: block; font-weight: 400; }

.epi { display: grid; gap: 16px 32px; border: 2px solid var(--error-color); }
@media (min-width: 900px) { .epi { grid-template-columns: 3fr 2fr; } }
.dose { margin: 8px 0; font-size: 22px; font-weight: 700; line-height: 1.3; }
.always { margin: 14px 4px; }
.reactions { columns: 3 320px; column-gap: 14px; }
.reactions .card { break-inside: avoid; margin-bottom: 14px; }
.sources { margin-top: 16px; font-size: 13px; color: var(--text-muted); }
.sources a { color: var(--accent-bright); }
@media (max-width: 560px) { .who { grid-template-columns: 1fr; gap: 6px; } }
</style>
