<template>
  <section v-show="filteredTiles.length" class="quick-access">
    <span class="section-eyebrow">Quick Access</span>
    <div class="tiles-grid">
      <a
        v-for="tile in filteredTiles"
        :key="tile.label"
        :href="tile.url"
        class="tile"
      >
<div class="tile-icon">
  <img :src="tile.icon" :alt="tile.label" class="tile-img" />
</div>
        <span class="tile-label">{{ tile.label }}</span>
      </a>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { filterTiles } from '@/filterTiles'

const props = defineProps({
  tiles: { type: Array, required: true },
  filter: { type: String, default: '' },
})
const filteredTiles = computed(() => filterTiles(props.tiles, props.filter))
</script>

<style scoped>
.quick-access { width: 100%; }

.section-eyebrow {
  display: block;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--accent);
  font-family: 'JetBrains Mono', monospace;
  margin-bottom: 12px;
}

.tile-img { border-radius: 14px; }
</style>
