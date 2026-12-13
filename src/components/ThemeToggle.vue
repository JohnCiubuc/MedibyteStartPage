<template>
  <button class="theme-toggle" type="button" @click="toggle"
    :aria-label="isLight ? 'Switch to dark mode' : 'Switch to light mode'"
    :title="isLight ? 'Switch to dark mode' : 'Switch to light mode'">
    <i :class="isLight ? 'ti ti-moon' : 'ti ti-sun'" aria-hidden="true"></i>
  </button>
</template>

<script setup>
import { ref } from 'vue'

// index.html sets data-theme before mount (no flash); dark is the default.
const isLight = ref(document.documentElement.dataset.theme === 'light')

function toggle() {
  isLight.value = !isLight.value
  const theme = isLight.value ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme
  try { localStorage.setItem('theme', theme) } catch { /* storage blocked: theme just won't persist */ }
}
</script>

<style scoped>
.theme-toggle {
  position: fixed;
  top: 14px;
  right: 16px;
  z-index: 100;
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--bg-surface);
  color: var(--text-muted);
  font-size: 18px;
  cursor: pointer;
  transition: color .2s ease, border-color .2s ease, background .2s ease;
}
.theme-toggle:hover { color: var(--accent-bright); border-color: var(--accent); background: var(--bg-raised); }
.theme-toggle:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
</style>
