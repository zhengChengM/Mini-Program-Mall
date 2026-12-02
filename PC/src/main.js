import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import AppSelect from './components/ui/AppSelect.vue'
import router from './router'
import { useAuthStore } from './stores/auth'
import { useMallStore } from './stores/mall'
import './styles/base.scss'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.component('AppSelect', AppSelect)

useAuthStore().init()
useMallStore().init()

app.use(router)
app.mount('#app')
