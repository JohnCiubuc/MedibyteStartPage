<template>
  <div v-show="show.length" class="shift-cards">
    <button v-show="show.includes('responsible')" class="shift-card" type="button" @click="$emit('open', 'responsible')">
      <i class="ti ti-clipboard-list shift-icon" aria-hidden="true"></i>
      <span class="shift-text">
        <span class="shift-label">Responsibilities</span>
        <span class="shift-hint">
          <template v-if="onNow"><span class="now-dot" aria-hidden="true" />On now: {{ myRole ? `${myRole.title}, ${myRole.duties} duties` : onNow }}</template>
          <template v-else>Who reads what, by shift</template>
        </span>
      </span>
      <i class="ti ti-arrow-right shift-arrow" aria-hidden="true"></i>
    </button>
    <button v-show="show.includes('phone')" class="shift-card" type="button" @click="$emit('open', 'phone')">
      <i class="ti ti-phone shift-icon" aria-hidden="true"></i>
      <span class="shift-text">
        <span class="shift-label">Phone Directory</span>
        <span class="shift-hint">Techs, reading rooms, UT extensions</span>
      </span>
      <i class="ti ti-arrow-right shift-arrow" aria-hidden="true"></i>
    </button>
    <button v-show="show.includes('contrast')" class="shift-card" type="button" @click="$emit('open', 'contrast')">
      <i class="ti ti-vaccine shift-icon" aria-hidden="true"></i>
      <span class="shift-text">
        <span class="shift-label">Contrast Safety</span>
        <span class="shift-hint">Premedication, reactions, extravasation</span>
      </span>
      <i class="ti ti-arrow-right shift-arrow" aria-hidden="true"></i>
    </button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { loadRole, shiftsOnNow } from '@/shifts'

defineProps({
  show: { type: Array, required: true }, // which cards to display, by page mode
})
defineEmits(['open'])

const now = ref(new Date())
const onNow = computed(() => shiftsOnNow(now.value).map(s => s.label).join(' + '))
const myRole = computed(() => loadRole(now.value))

let timer = null
onMounted(() => { timer = setInterval(() => { now.value = new Date() }, 30000) })
onUnmounted(() => clearInterval(timer))
</script>

<style scoped>
.shift-cards {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  gap: var(--main-gap);
}
.shift-card {
  flex: 1 1 260px;
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 80px;
  padding: 14px 20px;
  background: var(--bg-raised);
  border: 1px solid var(--border-accent);
  border-radius: 14px;
  color: var(--text-primary);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.12s, border-color 0.12s;
}
.shift-card:hover { background: var(--bg-hover); border-color: var(--accent); }
.shift-card:active { background: var(--accent-glow); }
.shift-card:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.shift-icon { font-size: 32px; color: var(--accent-bright); }
.shift-text { flex: 1; min-width: 0; }
.shift-label { display: block; font-size: 18px; font-weight: 600; }
.shift-hint { display: block; margin-top: 3px; font-size: 13px; color: var(--text-muted); }
.shift-arrow { font-size: 22px; color: var(--accent); transition: transform 0.12s; }
.shift-card:hover .shift-arrow { transform: translateX(4px); }
.now-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 7px;
  border-radius: 50%;
  background: var(--success-color);
}
</style>
