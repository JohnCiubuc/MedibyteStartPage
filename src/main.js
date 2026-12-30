import "./assets/global.css";
// import '@tabler/icons-webfont/dist/tabler-icons.css'

import { createApp } from "vue";
import { createPinia } from "pinia";

import App from "./App.vue";
import router from "./router";
import { startHandoffAlerts } from "./handoffAlerts";

const app = createApp(App);

app.use(createPinia());
app.use(router);

app.mount("#app");
startHandoffAlerts();
