import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './app.vue'
import router from './router'
import './app.scss'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')
