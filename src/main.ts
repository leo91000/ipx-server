import { createApp } from "vue";
import App from "./App.vue";
import "./style.css";

if (import.meta.env.DEV) {
  createApp(App).mount("#app");
}
