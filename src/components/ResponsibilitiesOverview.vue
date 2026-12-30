<template>
  <div class="responsibilities-directory">
    <div v-if="!selected" class="directory-header">
      <div class="header-text">
        <h1 class="directory-title">ER Resident Responsibilities</h1>
        <p class="directory-subtitle">{{ intro }}</p>
      </div>
      <span class="revised-tag">Last Revised November 2026</span>
    </div>

    <!-- SELECTOR -->
    <div v-if="!selected" class="selector-grid">
      <button v-for="role in sortedRoles" :key="role.id" class="selector-card"
        :class="{ 'selector-card--now': onNow.has(role.id) }" @click="pick(role)">
        <span class="section-eyebrow">{{ role.eyebrow }}</span>
        <h2 class="card-title">{{ role.title }}</h2>
        <span class="role-hours">{{ role.hours }}</span>
        <span v-if="onNow.has(role.id)" class="now-badge">On now</span>
      </button>
    </div>

    <!-- DETAIL VIEW -->
    <div v-else class="detail-view">
      <div class="detail-bar">
        <button class="back-btn" @click="selected = null">← All shifts</button>
        <span class="revised-tag">Last Revised November 2026</span>
      </div>

      <div class="detail-columns">
      <section class="card duty-card">
        <div class="duty-head">
          <div>
            <h2 class="role-title">{{ activeRole.title }}</h2>
            <p class="role-sub">{{ activeRole.eyebrow }} · {{ activeRole.hours }}</p>
          </div>
          <span class="clock" :class="{ 'clock--on': roleIsOn }">{{ roleIsOn ? `On now · ${nowLabel}` : 'Not on right now' }}</span>
        </div>
        <p class="scope">{{ intro }}</p>
        <div v-if="roleIsOn && handoffs.length" class="alerts">
          <button type="button" class="alerts-btn" :class="{ 'alerts-btn--on': alertsOn }" :aria-pressed="alertsOn"
            :disabled="alertsBlocked" @click="toggleAlerts">
            <i class="ti" :class="alertsOn ? 'ti-bell-ringing' : 'ti-bell'" aria-hidden="true"></i>
            {{ alertsOn ? 'Faculty change alerts on' : 'Alert me when faculty change' }}
          </button>
          <span v-if="alertsBlocked">Notifications are blocked. Allow them for this site in your browser settings.</span>
          <span v-else>At {{ handoffs.map(h => formatTime(h.at)).join(' and ') }}. Keep this site open in a tab.</span>
        </div>

        <div v-for="group in dutyGroups" :key="group.title" class="duty-group" :class="{ 'duty-group--dim': group.dim }">
          <h3 class="group-title">{{ group.title }} <span>{{ group.duties.length }}</span></h3>
          <ol class="duty-list">
            <li v-for="d in group.duties" :key="d.num" class="duty">
              <span class="duty-num">{{ d.num }}</span>
              <div class="duty-body">
                <p class="duty-title">{{ d.text }}</p>
                <p v-if="d.from" class="meta"><span class="meta-label">Covers</span>{{ d.from }}</p>
                <div v-if="d.parts" class="meta">
                  <span class="meta-label">Covers</span>
                  <ul class="parts">
                    <li v-for="p in d.parts" :key="p.from" :class="{ 'part--dim': roleIsOn && !isWithinWindow(p.window, now) }">
                      {{ p.from }} <span class="part-time">{{ p.time }}</span>
                    </li>
                  </ul>
                </div>
                <p v-if="d.faculty" class="meta">
                  <span class="meta-label">Faculty</span>
                  <span class="faculty">
                  <template v-for="(f, i) in d.faculty" :key="f.name">
                    <span v-if="i" class="faculty-arrow" aria-hidden="true">→</span>
                    <component :is="FACULTY_LINKS[f.name] ? 'a' : 'span'" :href="FACULTY_LINKS[f.name]"
                      :title="FACULTY_LINKS[f.name] && `Open ${f.name} faculty in QGenda`" class="faculty-step" :class="{ 'faculty-step--now': f === facultyNow(d) }">
                      {{ f.name }}<template v-if="d.faculty.length > 1"> until {{ formatTime(f.until) }}</template>
                    </component>
                  </template>
                  </span>
                </p>
                <p v-if="d.note" class="meta"><span class="meta-label">Note</span><span class="duty-note" v-html="linkFaculty(d.note)"></span></p>
              </div>
              <span v-if="d.time" class="duty-time">{{ d.time.replace(/ (AM|PM)/g, '\u00a0$1') }}</span>
            </li>
          </ol>
        </div>

        <div v-if="activeRole.footnotes" class="footnotes">
          <p v-for="(f, i) in activeRole.footnotes" :key="i">{{ f }}</p>
        </div>
      </section>

      <div class="side">
      <!-- ER WEEKENDS: WHO INITIATES WHICH STUDY (only shown for AM1 / AM2 weekend roles) -->
      <section v-if="activeRole.initiationTable" class="card table-card">
        <span class="section-eyebrow">ER Weekends</span>
        <h2 class="card-title">{{ activeRole.initiationTable.title }}</h2>
        <p class="table-note">Note: faculty have their own list that they dictate independently.</p>
        <table class="init-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>AGFA List Name</th>
              <th>Who Initiates Dictation</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, i) in activeRole.initiationTable.rows" :key="i">
              <td>{{ row.category }}</td>
              <td>{{ row.agfaListName }}</td>
              <td>{{ row.whoInitiates }}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section class="card exceptions-card">
        <h2 class="side-title">OK to leave for daytime if…</h2>
        <ul class="rules">
          <li v-for="(e, i) in exceptions" :key="i" v-html="linkFaculty(e)"></li>
        </ul>
        <p class="callout">When leaving a study for AM subspecialty interpretation you <strong>MUST</strong> leave a study comment and assign the study to the correct subspecialty.</p>
      </section>

      <section class="card overread-card">
        <h2 class="side-title">Overread requests</h2>
        <div v-for="o in overreadPolicy" :key="o.who" class="policy">
          <h3>{{ o.who }}</h3>
          <ul class="rules">
            <li v-for="pt in o.points" :key="pt">{{ pt }}</li>
          </ul>
        </div>
      </section>
      </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { formatTime, handoffsOf, isWithinWindow, loadRole, saveRole, shiftsOnNow } from '@/shifts'
import { alertsBlocked, alertsOn, toggleAlerts } from '@/handoffAlerts'

// Reopen the role picked earlier this shift
const selected = ref(loadRole(new Date())?.id ?? null)
function pick(role) {
  selected.value = role.id
  saveRole(role)
}

const intro = 'Responsibilities include ALL STAT studies from ER, trauma, and inpatient and routine studies called by clinical team.'

/**
 * Duty fields:
 *   text     the study or task (headline)
 *   from     which patients / site it covers
 *   parts    use instead of from/time when patient groups have different hours:
 *            [{ from, time, window }]
 *   time     cutoff as worded in the official document
 *   note     anything else worth knowing
 *   faculty  who staffs it, in handoff order; `until` is when each hands off
 *   window   { start, end } 24h local time when the duty is live. Leave it out for
 *            open-ended tasks ("if requested"), which always count as current.
 * Windows and handoffs may cross midnight.
 */
const ER_SCHEDULE = 'https://app.qgenda.com/link/view?linkKey=02d6b9de-20f0-4962-854b-e9014c7ec792'
const NEURO_SCHEDULE = 'https://app.qgenda.com/link/view?linkKey=8bf0cc5a-626b-4ffe-a04d-7834e5e02ae7'
const BODY_SCHEDULE = 'https://app.qgenda.com/link/view?linkKey=d5d412ef-3a90-408b-9eb1-e01037d67c6a'
const MSK_SCHEDULE = 'https://app.qgenda.com/link/view?linkKey=d89c05f6-2d5e-46df-bdfe-ebe99d63c567'
// QGenda schedule for each faculty name; names not listed show as plain text
const FACULTY_LINKS = {
  'ER Evening': ER_SCHEDULE,
  'ER Night': ER_SCHEDULE,
  'AM1': ER_SCHEDULE,
  'AM2': ER_SCHEDULE,
  'ER Morning': ER_SCHEDULE,
  'Neuro Morning': NEURO_SCHEDULE,
}
// Link the same faculty where they're mentioned in running text (our own static copy, safe for v-html)
const linkFaculty = (text) => text
  .replace(/ER night faculty/gi, `<a href="${ER_SCHEDULE}">$&</a>`)
  .replace(/neuro (on-call faculty|faculty on call)/gi, `<a href="${NEURO_SCHEDULE}">$&</a>`)
  .replace(/body faculty on call/gi, `<a href="${BODY_SCHEDULE}">$&</a>`)
  .replace(/MSK faculty on call/gi, `<a href="${MSK_SCHEDULE}">$&</a>`)

const NIGHT_FACULTY = [
  { name: 'ER Evening', until: '21:30' },
  { name: 'ER Night', until: '04:30' },
  { name: 'ER Morning', until: '07:00' },
]
const NIGHT_NEURO_FACULTY = [
  { name: 'ER Evening', until: '21:30' },
  { name: 'ER Night', until: '04:30' },
  { name: 'Neuro Morning', until: '07:00' },
]
const AM1_THEN_EVENING = [{ name: 'AM1', until: '14:30' }, { name: 'ER Evening', until: '18:30' }]
const AM2_THEN_EVENING = [{ name: 'AM2', until: '14:30' }, { name: 'ER Evening', until: '18:30' }]

// ---- Base duty lists (reused directly + combined into the "+" sections) --

const trieveDuties = [
  { text: 'CT Chest, Abdomen/Pelvis (including CTA)', from: 'UH Inpatient', time: 'until 6:30 PM', window: { start: '16:30', end: '18:30' } },
  { text: 'CT Neuro', from: 'UH ER, Trauma, Inpatient', time: 'until 6:30 PM', window: { start: '16:30', end: '18:30' } },
  { text: 'MRI Cord Compression and MRI Stroke Limited Protocol', from: 'UH', time: 'until 6:30 PM', window: { start: '16:30', end: '18:30' } },
  { text: 'ICU plain films', from: 'UH', time: 'until 9:30 PM', window: { start: '16:30', end: '21:30' } },
  { text: 'Inpatient plain films', from: 'UH Inpatient, Inpatient Pedi', time: 'until 9:30 PM', window: { start: '16:30', end: '21:30' } },
  { text: 'Outside interpretation studies (overreads)', from: 'UH', time: 'when called, from 4:30 PM until 6:30 PM', window: { start: '16:30', end: '18:30' } },
  { text: 'X-ray, CT, US, MRI cord compression and MRI stroke limited', from: 'MSRH', time: 'from 4:30 PM until 6:30 PM', window: { start: '16:30', end: '18:30' } },
  { text: 'Pavilion studies including all STAT CT and US', note: 'Excluding thyroid US' },
]

const triageDuties = [
  { text: 'CT Chest, Abdomen/Pelvis (including CTA)', from: 'ER, Trauma', time: 'until 6:30 PM', window: { start: '16:30', end: '18:30' } },
  { text: 'CT MSK (including CTA)', from: 'ER, Trauma, Inpatient', time: 'until 6:30 PM', window: { start: '16:30', end: '18:30' } },
  { text: 'Ultrasound', from: 'ER, Trauma', time: 'until 6:30 PM', window: { start: '16:30', end: '18:30' } },
  { text: 'Radiographs', from: 'ER, Trauma', time: 'until 6:30 PM', window: { start: '16:30', end: '18:30' } },
  { text: 'Emergent Fluoroscopy and Nuclear Medicine Studies', time: 'until 6:30 PM', window: { start: '16:30', end: '18:30' } },
  { text: 'Pavilion studies including all STAT CT and US', note: 'Excluding thyroid US' },
]

const weekend1Duties = [
  { text: 'Pediatric Radiographs: ALL, STAT and non-STAT', from: 'Inpatient', time: 'until last modified 8:00 AM', faculty: [{ name: 'AM2', until: '08:00' }], window: { start: '07:00', end: '08:00' } },
  { text: 'CT Chest, Abdomen/Pelvis (including CTA)', from: 'ER, Trauma', time: 'until 6:30 PM', faculty: AM1_THEN_EVENING, window: { start: '07:00', end: '18:30' } },
  { text: 'CT MSK (including CTA)', from: 'ER, Trauma, Inpatient', time: 'until 6:30 PM', faculty: AM1_THEN_EVENING, window: { start: '07:00', end: '18:30' } },
  { text: 'Ultrasound', from: 'ER, Trauma, Inpatient', time: 'until 6:30 PM', faculty: AM1_THEN_EVENING, window: { start: '07:00', end: '18:30' } },
  { text: 'Emergent Fluoro and Nuclear Medicine Studies', time: 'until 6:30 PM', faculty: AM1_THEN_EVENING, window: { start: '07:00', end: '18:30' } },
  { text: 'Outside Read Interpretations', time: 'when called, until 6:30 PM', faculty: AM1_THEN_EVENING, window: { start: '07:00', end: '18:30' } },
  { text: 'CT Chest, Abdomen/Pelvis (including CTA)', from: 'Inpatient', time: '2:30 PM – 6:30 PM', faculty: [{ name: 'ER Evening', until: '18:30' }], window: { start: '14:30', end: '18:30' } },
]

const weekend2Duties = [
  { text: 'Pediatric Radiographs', from: 'Inpatient', time: 'starts 8:00 AM (last modified) until 6:30 PM', faculty: AM2_THEN_EVENING, window: { start: '08:00', end: '18:30' } },
  { text: 'Radiographs', from: 'Inpatient', time: 'until last modified 2:30 PM', faculty: [{ name: 'AM2', until: '14:30' }], window: { start: '07:00', end: '14:30' } },
  { text: 'ICU Radiographs: ALL, STAT and non-STAT', time: 'until last modified 2:30 PM', faculty: [{ name: 'AM2', until: '14:30' }], window: { start: '07:00', end: '14:30' } },
  { text: 'Radiographs', from: 'ER, Trauma', time: 'starts 12:00 PM (last modified) until 6:30 PM', faculty: AM2_THEN_EVENING, window: { start: '12:00', end: '18:30' } },
  { text: 'CT Chest, Abdomen/Pelvis (including CTA)', from: 'Inpatient', time: 'until 2:30 PM', faculty: [{ name: 'AM1', until: '14:30' }], window: { start: '07:00', end: '14:30' } },
  { text: 'CT Neuro', from: 'ER, Trauma, Inpatient', time: 'starts 2:30 PM until 6:30 PM', faculty: [{ name: 'ER Evening', until: '18:30' }], window: { start: '14:30', end: '18:30' } },
  { text: 'MRI Cord Compression and MRI Stroke Limited Protocol', time: 'starts 2:30 PM until 6:30 PM', faculty: [{ name: 'ER Evening', until: '18:30' }], window: { start: '14:30', end: '18:30' } },
  { text: 'Assist ER Weekend 1', time: 'until 6:30 PM', window: { start: '07:00', end: '18:30' } },
]

// One person covering both: Weekend 1 and 2 merged where they only split a study between them,
// and "Assist Weekend 1" dropped. Update this with the two lists above.
const weekend12Duties = [
  { text: 'CT Chest, Abdomen/Pelvis, and MSK (including CTA)', from: 'ER, Trauma, Inpatient', time: 'until 6:30 PM', faculty: AM1_THEN_EVENING, window: { start: '07:00', end: '18:30' } },
  { text: 'CT Neuro', from: 'ER, Trauma, Inpatient', time: 'starts 2:30 PM until 6:30 PM', faculty: [{ name: 'ER Evening', until: '18:30' }], window: { start: '14:30', end: '18:30' } },
  { text: 'MRI Cord Compression and MRI Stroke Limited Protocol', time: 'starts 2:30 PM until 6:30 PM', faculty: [{ name: 'ER Evening', until: '18:30' }], window: { start: '14:30', end: '18:30' } },
  { text: 'Ultrasound', from: 'ER, Trauma, Inpatient', time: 'until 6:30 PM', faculty: AM1_THEN_EVENING, window: { start: '07:00', end: '18:30' } },
  { text: 'Radiographs', faculty: AM2_THEN_EVENING, note: 'ICU: ALL, STAT and non-STAT', window: { start: '07:00', end: '18:30' }, parts: [
    { from: 'ER, Trauma', time: 'starts 12:00 PM (last modified) until 6:30 PM', window: { start: '12:00', end: '18:30' } },
    { from: 'Inpatient, ICU', time: 'until last modified 2:30 PM', window: { start: '07:00', end: '14:30' } },
  ] },
  { text: 'Pediatric Radiographs', from: 'Inpatient', time: 'until 6:30 PM', faculty: AM2_THEN_EVENING, note: 'Until last modified 8:00 AM: ALL, STAT and non-STAT', window: { start: '07:00', end: '18:30' } },
  { text: 'Emergent Fluoro and Nuclear Medicine Studies', time: 'until 6:30 PM', faculty: AM1_THEN_EVENING, window: { start: '07:00', end: '18:30' } },
  { text: 'Outside Read Interpretations', time: 'when called, until 6:30 PM', faculty: AM1_THEN_EVENING, window: { start: '07:00', end: '18:30' } },
]

const weekend3Duties = [
  { text: 'CT Chest, Abdomen/Pelvis, and Neuro (including CTA): ALL, STAT and non-STAT', from: 'MSRH ACC, Inpatient', time: 'until 6:30 PM', window: { start: '07:00', end: '18:30' } },
  { text: 'Plain film and CT MSK (including CTA): ALL, STAT and non-STAT', from: 'MSRH ACC, Inpatient', time: 'until 6:30 PM', window: { start: '07:00', end: '18:30' } },
  { text: 'Radiographs: ALL, STAT and non-STAT', from: 'MSRH ACC, Inpatient', time: 'until 6:30 PM', window: { start: '07:00', end: '18:30' } },
  { text: 'Ultrasound: ALL, STAT and non-STAT', from: 'MSRH ACC, Inpatient', time: 'until 6:30 PM', window: { start: '07:00', end: '18:30' } },
  { text: 'MRI Cord Compression', from: 'MSRH', time: 'until 6:30 PM', window: { start: '07:00', end: '18:30' } },
  { text: 'Assist UH Neuro weekend residents', time: '7:00 AM – 11:30 AM', note: 'Send to Neuro on-call faculty', window: { start: '07:00', end: '11:30' } },
  { text: 'Do NOT read outpatient STAT or non-STAT' },
  { text: 'Assist UH ER 1 and 2 residents', time: '11:30 AM – 6:30 PM', window: { start: '11:30', end: '18:30' } },
  { text: 'Any request for MRI reads should be directed as follows', note: 'MSRH MRI body → body faculty on call\nNeuro studies → neuro faculty on call (except cord compression and limited stroke studies)\nMRI MSK → MSK faculty on call' },
]

const nights1Duties = [
  { text: 'CT Neuro', from: 'ER, Trauma, Inpatient', time: 'until 7:00 AM', faculty: NIGHT_NEURO_FACULTY, note: 'Code strokes 4:30–7:00 AM go to ER Night Faculty', window: { start: '18:30', end: '07:00' } },
  { text: 'Radiographs', from: 'ER, Trauma', time: 'until 7:00 AM', faculty: NIGHT_FACULTY, window: { start: '18:30', end: '07:00' } },
  { text: 'Radiographs', from: 'ICU, Inpatient', time: 'until last modified 4:30 AM', faculty: NIGHT_FACULTY.slice(0, 2), window: { start: '18:30', end: '04:30' } },
  { text: 'MRI Cord Compression Protocol', time: 'until 7:00 AM', window: { start: '18:30', end: '07:00' } },
  { text: 'Emergent nuclear medicine studies', time: 'if requested' },
  { text: 'Assist UH ER Nights 2' },
]

const nights2Duties = [
  { text: 'CT Chest, Abdomen/Pelvis (including CTA)', from: 'ER, Trauma, Inpatient', time: 'until 7:00 AM', faculty: NIGHT_FACULTY, window: { start: '18:30', end: '07:00' } },
  { text: 'CT MSK (including CTA)', from: 'ER, Trauma, Inpatient', time: 'until 7:00 AM', faculty: NIGHT_FACULTY, window: { start: '18:30', end: '07:00' } },
  { text: 'Ultrasound', from: 'ER, Trauma', time: 'until 7:00 AM', faculty: NIGHT_FACULTY, window: { start: '18:30', end: '07:00' } },
  { text: 'Emergent fluoroscopy studies', time: 'if requested' },
  { text: 'Assist UH ER Nights 1' },
]

// One person covering both: Nights 1 and 2 with matching lines combined and the "Assist" lines dropped.
// Update this with the two lists above.
const nights12Duties = [
  { text: 'CT Chest, Abdomen/Pelvis, and MSK (including CTA)', from: 'ER, Trauma, Inpatient', time: 'until 7:00 AM', faculty: NIGHT_FACULTY, window: { start: '18:30', end: '07:00' } },
  { text: 'CT Neuro', from: 'ER, Trauma, Inpatient', time: 'until 7:00 AM', faculty: NIGHT_NEURO_FACULTY, note: 'Code strokes 4:30–7:00 AM go to ER Night Faculty', window: { start: '18:30', end: '07:00' } },
  { text: 'MRI Cord Compression Protocol', time: 'until 7:00 AM', window: { start: '18:30', end: '07:00' } },
  { text: 'Ultrasound', from: 'ER, Trauma', time: 'until 7:00 AM', faculty: NIGHT_FACULTY, window: { start: '18:30', end: '07:00' } },
  { text: 'Radiographs', faculty: NIGHT_FACULTY, window: { start: '18:30', end: '07:00' }, parts: [
    { from: 'ER, Trauma', time: 'until 7:00 AM', window: { start: '18:30', end: '07:00' } },
    { from: 'ICU, Inpatient', time: 'until last modified 4:30 AM', window: { start: '18:30', end: '04:30' } },
  ] },
  { text: 'Emergent fluoroscopy and nuclear medicine studies', time: 'if requested' },
]

const nights3Duties = [
  { text: 'CT Chest, Abdomen/Pelvis, and Neuro (including CTA)', from: 'MSRH ER, Inpatient', time: 'until 7:00 AM', window: { start: '18:30', end: '07:00' } },
  { text: 'MSK (including CTA)', from: 'MSRH ER, Inpatient', time: 'until 7:00 AM', window: { start: '18:30', end: '07:00' } },
  { text: 'Radiographs', from: 'MSRH ER, Inpatient', time: 'until 7:00 AM', window: { start: '18:30', end: '07:00' } },
  { text: 'Ultrasound', from: 'MSRH ER, Inpatient', time: 'until 7:00 AM', window: { start: '18:30', end: '07:00' } },
  { text: 'MRI Cord Compression Protocol', from: 'MSRH', time: 'until 7:00 AM', window: { start: '18:30', end: '07:00' } },
  { text: 'Radiographs', from: 'UH Inpatient', time: 'until 4:30 AM', faculty: NIGHT_FACULTY, window: { start: '18:30', end: '04:30' } },
  { text: 'Ultrasound', from: 'UH Inpatient', time: 'until 4:30 AM', faculty: NIGHT_FACULTY, window: { start: '18:30', end: '04:30' } },
  { text: 'Outside interpretation studies (overreads)', from: 'UH', time: '6:30 PM – 7:00 AM', faculty: NIGHT_FACULTY, window: { start: '18:30', end: '07:00' } },
  { text: 'Triage and fully review ALL exams deferred for AM subspecialty read', note: 'For critical or acute findings' },
  { text: 'Manage / decompress the shared list once caught up', note: 'Pick up ANY unread CT, Ultrasound, or Radiograph' },
  { text: 'Nightly goal', note: 'Last modified time to resident draft turnaround ≈ 1.5 hours' },
]

const roles = [
  {
    id: 'trieve',
    eyebrow: 'Weekday Evening',
    title: 'TRIEVE',
    hours: '4:30 PM – 9:30 PM',
    duties: trieveDuties,
  },
  {
    id: 'triage',
    eyebrow: 'Weekday Evening',
    title: 'TRIAGE',
    hours: '4:30 PM – 6:30 PM',
    duties: triageDuties,
  },
  {
    id: 'weekend1',
    eyebrow: 'UH ER Weekend',
    title: 'Weekend 1',
    hours: '7:00 AM – 6:30 PM',
    duties: weekend1Duties,
  },
  {
    id: 'weekend2',
    eyebrow: 'UH ER Weekend',
    title: 'Weekend 2',
    hours: '7:00 AM – 6:30 PM',
    duties: weekend2Duties,
  },
  {
    id: 'weekend12',
    eyebrow: 'UH ER Weekend',
    title: 'Weekend 1 + 2',
    hours: '7:00 AM – 6:30 PM',
    duties: weekend12Duties,
  },
  {
    id: 'weekend3',
    eyebrow: 'UT ER Weekend',
    title: 'Weekend 3',
    hours: '7:00 AM – 6:30 PM',
    duties: weekend3Duties,
  },
  {
    id: 'nights1',
    eyebrow: 'UH ER Nights · R2',
    title: 'Nights — Resident 1',
    hours: '6:30 PM – 7:00 AM',
    duties: nights1Duties,
  },
  {
    id: 'nights2',
    eyebrow: 'UH ER Nights · R2',
    title: 'Nights — Resident 2',
    hours: '6:30 PM – 7:00 AM',
    duties: nights2Duties,
  },
  {
    id: 'nights12',
    eyebrow: 'UH ER Nights · R2',
    title: 'Nights — Residents 1 + 2',
    hours: '6:30 PM – 7:00 AM',
    duties: nights12Duties,
  },
  {
    id: 'nights3',
    eyebrow: 'UT ER Nights',
    title: 'Nights — Resident 3',
    hours: '6:30 PM – 7:00 AM',
    duties: nights3Duties,
  },
]

const exceptions = [
  'Inpatient CT Chest, Abdomen/Pelvis for <span class="hl">metastatic workup</span> — however, must fully <span class="hl hl-must">review for acute findings</span>; dictate if any are found.',
  'ER, Trauma, or Inpatient CT MSK with a <span class="hl">KNOWN fracture</span>.',
  '<span class="hl">Inpatient MSK plain films</span> of any priority — no longer within scope of the UH ER rotation.',
  'STAT <span class="hl">Inpatient CT</span> without a <span class="hl">critical indication</span>.',
  'Routine studies <span class="hl hl-must">must be read if called</span> by the clinician.',
  'OR Surgical Radiographs <span class="hl hl-must">must be read if called</span> — promptly <span class="hl hl-must">notify ER night faculty</span> for final read.',
]

const overreadPolicy = [
  { who: 'Trauma asks', points: ['Read ALL overread requests, no exceptions.'] },
  { who: 'Anyone else asks: read only if both are true', points: [
    'There is an available copy of the outside report.',
    'There is an appropriate indication for an overread (i.e. the provider thinks the outside report is wrong).',
  ] },
  { who: 'Otherwise, do one of these', points: [
    'Offer to rescan the patient and compare with the outside images.',
    'Defer to your specific faculty on whether they\u2019ll overread it (i.e. give the provider the faculty\u2019s number to contact directly).',
  ] },
]

const activeRole = computed(() => roles.find(r => r.id === selected.value))

// ---- Time-based dimming ---------------------------------------------------

// Ticks so the UI updates live as the clock crosses a window boundary.
const now = ref(new Date())
let timer = null
onMounted(() => {
  timer = setInterval(() => { now.value = new Date() }, 30000) // refresh every 30s
})
onUnmounted(() => {
  if (timer) clearInterval(timer)
})

// Roles on shift right now come first; the rest keep their order.
const onNow = computed(() => new Set(shiftsOnNow(now.value).flatMap(s => s.roles)))
const sortedRoles = computed(() => [
  ...roles.filter(r => onNow.value.has(r.id)),
  ...roles.filter(r => !onNow.value.has(r.id)),
])

const nowLabel = computed(() =>
  now.value.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
)

// Returns true if `duty` is currently within its active window.
// Duties with no `window` are always considered active (never dimmed).
function isDutyActive(duty) {
  return !duty.window || isWithinWindow(duty.window, now.value)
}

const roleIsOn = computed(() => onNow.value.has(selected.value))

// While the role is on shift, sort duties by whether they apply right now.
// Off shift nothing applies yet, so everything stays in one faded list.
const dutyGroups = computed(() => {
  const duties = activeRole.value.duties.map((d, i) => ({ ...d, num: i + 1 }))
  if (!roleIsOn.value) return [{ title: 'All duties', duties, dim: true }]
  const shift = shiftsOnNow(now.value).find(s => s.roles.includes(selected.value))
  // A duty that began with the shift can't still be ahead (and equal times would mean all day)
  const isLater = d => d.window.start !== shift.start && isWithinWindow({ start: shift.start, end: d.window.start }, now.value)
  const inactive = duties.filter(d => !isDutyActive(d))
  return [
    { title: 'Yours right now', duties: duties.filter(isDutyActive) },
    { title: 'Starts later', duties: inactive.filter(isLater), dim: true },
    { title: 'Finished for this shift', duties: inactive.filter(d => !isLater(d)), dim: true },
  ].filter(g => g.duties.length)
})

// The faculty covering this duty right now, or undefined when it isn't live
function facultyNow(duty) {
  if (!roleIsOn.value || !isDutyActive(duty)) return undefined
  return duty.faculty.find((f, i) =>
    isWithinWindow({ start: duty.faculty[i - 1]?.until ?? duty.window.start, end: f.until }, now.value))
}

const handoffs = computed(() => handoffsOf(activeRole.value.duties))
</script>

<style scoped>
.responsibilities-directory {
  width: 100%;
  padding: 0 0 20px;
  font-family: 'Inter', sans-serif;
}

.directory-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 20px;
  gap: 16px;
  flex-wrap: wrap;
}

.header-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.directory-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.directory-subtitle {
  font-size: 12px;
  color: var(--text-muted);
  margin: 0;
  max-width: 560px;
  line-height: 1.4;
}

.revised-tag {
  font-size: 11px;
  color: var(--text-dim);
  font-family: 'JetBrains Mono', monospace;
  white-space: nowrap;
}

/* SELECTOR */
.selector-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}

.selector-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 16px 18px;
  text-align: left;
  cursor: pointer;
  font-family: 'Inter', sans-serif;
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: border-color 0.15s, background 0.15s;
}

.selector-card--now { border-color: var(--accent); background: var(--accent-glow); }
.now-badge {
  align-self: flex-start;
  margin-top: 4px;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--accent);
  color: var(--bg-base);
  font-size: 11px;
  font-weight: 600;
}

.selector-card:hover {
  border-color: var(--accent);
  background: var(--bg-raised);
}

.role-hours {
  font-size: 12px;
  font-weight: 500;
  color: var(--accent);
  font-family: 'JetBrains Mono', monospace;
}

/* DETAIL */
.back-btn {
  background: none;
  border: none;
  color: var(--text-muted);
  font-family: 'Inter', sans-serif;
  font-size: 15px;
  cursor: pointer;
  padding: 6px 0;
  transition: color 0.15s;
}
.back-btn:hover { color: var(--accent); }

.detail-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; }

.detail-view {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 18px 20px;
}

.section-eyebrow {
  display: block;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--accent);
  font-family: 'JetBrains Mono', monospace;
  margin-bottom: 3px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 4px;
}

.detail-columns { display: grid; gap: 16px; align-items: start; }
.side { display: grid; gap: 16px; min-width: 0; }
@media (min-width: 1100px) {
  .detail-columns { grid-template-columns: minmax(0, 1fr) 400px; }
}

.duty-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 10px; }
.role-title { font-size: 24px; font-weight: 600; color: var(--text-primary); }
.role-sub { margin-top: 4px; font-size: 15px; color: var(--text-muted); }
.clock { padding: 6px 12px; border-radius: 8px; background: var(--bg-raised); font-size: 14px; font-weight: 600; color: var(--text-muted); }
.clock--on { background: var(--accent); color: var(--bg-base); }
.scope { margin-top: 12px; font-size: 14px; line-height: 1.5; color: var(--text-muted); }

.alerts { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin-top: 14px; font-size: 13.5px; color: var(--text-muted); }
.alerts-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  background: var(--bg-raised);
  border: 1px solid var(--border-accent);
  border-radius: 8px;
  color: var(--text-primary);
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}
.alerts-btn:hover:enabled { background: var(--bg-hover); border-color: var(--accent); }
.alerts-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.alerts-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.alerts-btn--on { border-color: var(--accent); background: var(--accent-glow); color: var(--accent-bright); }
.alerts-btn .ti { font-size: 18px; }

.duty-group { margin-top: 24px; }
.duty-group--dim .duty { opacity: 0.5; transition: opacity 0.15s; }
.duty-group--dim .duty:hover { opacity: 1; }
.group-title { padding-bottom: 8px; border-bottom: 1px solid var(--border-light); font-size: 15px; font-weight: 600; color: var(--accent-bright); }
.group-title span { margin-left: 4px; font-weight: 400; color: var(--text-muted); }

.duty-list { list-style: none; }
.duty {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  padding: 14px 0;
  border-bottom: 1px solid var(--border);
}
.duty:last-child { border-bottom: none; }
.duty-num { width: 20px; padding-top: 2px; font-size: 14px; color: var(--text-muted); }
.duty-body { flex: 1 1 260px; min-width: 0; }
.duty-title { font-size: 17px; font-weight: 600; line-height: 1.35; color: var(--text-primary); }
.duty-note { color: var(--duty-text); white-space: pre-line; }
.duty-time { flex: 0 1 190px; padding-top: 2px; font-size: 15px; font-weight: 600; line-height: 1.35; color: var(--duty-time); text-align: right; }

.meta { display: grid; grid-template-columns: 52px minmax(0, 1fr); gap: 7px; align-items: baseline; margin-top: 6px; font-size: 13.5px; line-height: 1.5; color: var(--text-muted); }
.meta-label { opacity: 0.75; }
.parts { list-style: none; }
.part-time { margin-left: 8px; font-weight: 600; color: var(--duty-time); }
.part--dim { opacity: 0.45; }
.faculty { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 7px; }
.faculty-step { white-space: nowrap; color: inherit; }
a.faculty-step { text-decoration: underline; text-decoration-color: var(--border-light); text-underline-offset: 3px; }
.duty-note :deep(a), .rules :deep(a) { color: inherit; text-underline-offset: 3px; }
.duty-note :deep(a:hover), .rules :deep(a:hover) { color: var(--accent-bright); }
a.faculty-step:hover { color: var(--accent-bright); text-decoration-color: currentColor; }
a.faculty-step:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
a.faculty-step--now { text-decoration: none; }
a.faculty-step--now:hover { background: var(--bg-hover); }
.faculty-step--now { padding: 3px 9px; border: 1px solid var(--accent); border-radius: 7px; background: var(--accent-glow); font-weight: 600; color: var(--text-primary); }

.side-title { margin-bottom: 12px; font-size: 18px; font-weight: 600; color: var(--text-primary); }
.rules { padding-left: 18px; font-size: 15px; line-height: 1.5; color: var(--duty-text); }
.rules li + li { margin-top: 10px; }
.rules :deep(.hl) { font-weight: 600; color: var(--text-primary); }
.rules :deep(.hl-must) { color: var(--hl-yellow); }
.callout { margin-top: 16px; padding: 12px 14px; border: 1px solid var(--hl-yellow); border-radius: 10px; font-size: 15px; line-height: 1.5; color: var(--text-primary); }
.policy + .policy { margin-top: 16px; }
.policy h3 { margin-bottom: 6px; font-size: 15px; font-weight: 600; color: var(--text-primary); }

@media (max-width: 640px) {
  .duty-time { flex-basis: 100%; padding-left: 34px; text-align: left; }
}

.footnotes {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.footnotes p {
  font-size: 11.5px;
  color: var(--text-dim);
  margin: 0;
  line-height: 1.5;
}

/* TABLE (ER Weekends: Who Initiates Which Study) */
.table-note {
  font-size: 11px;
  color: var(--text-dim);
  font-style: italic;
  margin: 0 0 12px;
}

.init-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
}

.init-table th {
  text-align: left;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-dim);
  font-family: 'JetBrains Mono', monospace;
  padding: 8px 10px;
  border-bottom: 1px solid var(--border);
}

.init-table td {
  padding: 10px;
  vertical-align: top;
  color: var(--text-muted);
  line-height: 1.4;
  border-bottom: 1px solid var(--border);
}

.init-table tr:last-child td {
  border-bottom: none;
}
</style>
