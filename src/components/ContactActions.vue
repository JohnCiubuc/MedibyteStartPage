<template>
  <div class="contact-actions">
    <form class="contact-search" @submit.prevent="search">
      <input v-model="name" class="contact-input" type="text" autocomplete="off"
        aria-label="Search QGenda contacts" placeholder="Name or service on call…" />
      <button class="contact-submit" type="submit">Search QGenda</button>
    </form>
    <a v-for="link in links" :key="link.label" :href="link.url" class="contact-link"
      :class="{ 'contact-link--ready': willCopy(link) }" @click="openLink($event, link)">
      <img :src="link.icon" alt="" class="contact-icon" />
      <span>
        <span class="contact-label">{{ link.label }}</span>
        <span class="contact-hint">{{ willCopy(link) ? `Copy "${name.trim()}" and open, then paste` : link.hint }}</span>
      </span>
    </a>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { contactSearchUrl } from '@/contactSearch'

defineProps({
  links: { type: Array, required: true },
})

const name = ref('')

function search() {
  window.location = contactSearchUrl(encodeURIComponent(name.value.trim()))
}

// Resident Direct (E>Priv) can't be handed a search from another site,
// so the typed name goes to the clipboard, ready to paste there.
const willCopy = (link) => link.copiesName && !!name.value.trim()

async function openLink(event, link) {
  if (!willCopy(link)) return
  const copied = navigator.clipboard?.writeText(name.value.trim()).catch(() => {})
  if (event.ctrlKey || event.metaKey || event.shiftKey) return // new tab or window: let the browser open it
  event.preventDefault()
  await copied // leaving the page first could cancel the copy
  window.location = link.url
}
</script>

<style scoped>
.contact-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 14px;
}

.contact-search {
  flex: 2 1 340px;
  display: flex;
  min-height: 60px;
  background: var(--bg-raised);
  border: 1px solid var(--border-accent);
  border-radius: 12px;
  overflow: hidden;
}
.contact-search:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-glow); }

.contact-input {
  flex: 1;
  min-width: 0;
  padding: 0 16px;
  background: none;
  border: none;
  outline: none;
  color: var(--text-primary);
  font: inherit;
  font-size: 16px;
}
.contact-input::placeholder { color: var(--text-muted); }

.contact-submit {
  padding: 0 18px;
  background: var(--accent);
  border: none;
  color: var(--bg-base);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.contact-submit:hover { background: var(--accent-bright); }

.contact-link {
  flex: 1 1 220px;
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 60px;
  padding: 8px 14px;
  background: var(--bg-raised);
  border: 1px solid var(--border);
  border-radius: 12px;
  text-decoration: none;
  transition: background 0.12s, border-color 0.12s;
}
.contact-link:hover { background: var(--bg-hover); border-color: var(--accent); }
.contact-link--ready { border-color: var(--accent); }
.contact-link:active { background: var(--accent-glow); }
.contact-link:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

.contact-icon { width: 40px; height: 40px; border-radius: 10px; }
.contact-label { display: block; font-size: 15px; font-weight: 600; color: var(--text-primary); }
.contact-hint { display: block; overflow-wrap: anywhere; font-size: 12px; color: var(--text-muted); }
</style>
