<template>
  <section v-show="filteredTiles.length" class="card" :class="{ 'card--quiet': collapsible }">
    <span v-if="eyebrow" class="section-eyebrow">{{ eyebrow }}</span>
    <h2 v-if="collapsible" class="card-title">
      <button class="quiet-toggle" type="button" :aria-expanded="showTiles" @click="toggleQuiet">
        <span class="quiet-label">{{ title }}</span>
        <span class="quiet-count">{{ tiles.length }}</span>
        <i class="ti" :class="showTiles ? 'ti-chevron-up' : 'ti-chevron-down'" aria-hidden="true"></i>
      </button>
    </h2>
    <div v-else class="card-header">
      <h2 class="card-title">{{ title }}</h2>
    </div>
    <div v-show="!searching"><slot /></div>
    <button v-if="toggleLabel && !searching" class="toggle" type="button" :aria-expanded="showTiles" @click="open = !open">
      <span class="toggle-icons" aria-hidden="true">
        <img v-for="tile in tiles.slice(0, 4)" :key="tile.label" :src="tile.icon" alt="" />
      </span>
      <span class="toggle-text">
        <span class="toggle-label">{{ toggleLabel }}</span>
        <span class="toggle-hint">{{ toggleHint }}</span>
      </span>
      <span class="toggle-action">
        {{ showTiles ? 'Hide teams' : `Show all ${tiles.length} teams` }}
        <i class="ti" :class="showTiles ? 'ti-chevron-up' : 'ti-chevron-down'" aria-hidden="true"></i>
      </span>
    </button>
    <template v-if="showTiles">
    <div class="tiles-grid" :class="{ 'tiles-grid--compact': compact }">
      <a v-for="tile in filteredTiles" :key="tile.label" :href="tile.url" class="tile">
        <div class="tile-icon">
          <img :src="tile.icon" :alt="tile.label" class="tile-img" />
        </div>
        <span class="tile-label">{{ tile.label }}</span>
      </a>
    </div>
    </template>
  </section>
</template>
<script setup>
import { ref, computed } from 'vue'
import { filterTiles } from '@/filterTiles'
const props = defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, required: true },
  tiles: { type: Array, required: true },
  filter: { type: String, default: '' },
  compact: { type: Boolean, default: false },
  // When set, tiles stay tucked behind a button with this label
  toggleLabel: { type: String, default: '' },
  toggleHint: { type: String, default: '' },
  // Quiet one-line section that opens on click and remembers its state
  collapsible: { type: Boolean, default: false },
})
const searching = computed(() => !!props.filter.trim())
const storageKey = `open:${props.title}`
const open = ref(false)
if (props.collapsible) {
  try { open.value = localStorage.getItem(storageKey) === '1' } catch { /* storage blocked: starts closed */ }
}
function toggleQuiet() {
  open.value = !open.value
  try { localStorage.setItem(storageKey, open.value ? '1' : '0') } catch { /* storage blocked: just won't persist */ }
}
// Searching reveals tucked tiles so matches are never hidden
const showTiles = computed(() => {
  if (open.value) return true
  return searching.value || !(props.collapsible || props.toggleLabel)
})
const filteredTiles = computed(() => filterTiles(props.tiles, props.filter))
</script>

<style scoped>
.card {
  width: 100%;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: var(--card-padding);
}

.section-eyebrow {
  display: block;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--accent);
  font-family: 'JetBrains Mono', monospace;
  margin-bottom: 4px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}

.card-title {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-primary);
}

.group-filter {
  background: var(--bg-raised);
  border: 1px solid var(--border);
  color: var(--text-primary);
  font-family: 'Inter', sans-serif;
  font-size: 12px;
  padding: 7px 12px;
  border-radius: 7px;
  outline: none;
  max-width: 180px;
  transition: border-color 0.2s;
}

.group-filter::placeholder { color: var(--text-dim); }
.group-filter:focus { border-color: var(--accent); }

@media (max-height: 800px) {
  .card-header { margin-bottom: 10px; }
  .section-eyebrow { margin-bottom: 2px; }
}

@media (max-height: 620px) {
  .card-header { margin-bottom: 6px; }
  .group-filter { padding: 5px 10px; font-size: 11px; }
}

.toggle {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 16px;
  min-height: 68px;
  padding: 12px 18px;
  background: var(--accent-glow);
  border: 1px solid var(--accent);
  border-radius: 12px;
  color: var(--text-primary);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.12s;
}
.toggle:hover { background: var(--bg-hover); }
.toggle:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.toggle + .tiles-grid { margin-top: 12px; }
.toggle-icons { display: flex; }
.toggle-icons img { width: 38px; height: 38px; border-radius: 10px; border: 2px solid var(--bg-surface); }
.toggle-icons img + img { margin-left: -12px; }
.toggle-text { flex: 1 1 200px; }
.toggle-label { display: block; font-size: 16px; font-weight: 600; }
.toggle-hint { display: block; margin-top: 2px; font-size: 12.5px; color: var(--text-muted); }
.toggle-action { display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 600; color: var(--accent-bright); }
.toggle-action .ti { font-size: 20px; }

.card--quiet { padding: 0 22px; }
.card--quiet .tiles-grid { padding-bottom: 16px; }
.quiet-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 52px;
  background: none;
  border: none;
  color: var(--text-primary);
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.quiet-toggle:hover { color: var(--accent-bright); }
.quiet-toggle:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.quiet-count { flex: 1; font-size: 13px; color: var(--text-muted); }
.quiet-toggle .ti { font-size: 20px; color: var(--text-muted); }
</style>
