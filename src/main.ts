import './style.css'

import App from './App.vue'
import { createApp } from 'vue'
import { router } from './router/router'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config';
import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';
import ToastService from 'primevue/toastservice';

const pinia = createPinia()
const app = createApp(App)

const emeraldPreset = definePreset(Aura, {
    semantic: {
        primary: (() => {
            const clr = "charcoal"
            return Object.fromEntries(
                Array.from({ length: 19}, (_, i) => {
                    const value = 50 + i * 50
                    return [value, `{${clr}.${value}}`]
                })
            )
        })()
    }
});

app.use(router)
app.use(pinia)
app.use(PrimeVue, { 
    theme: {
        preset: emeraldPreset,
        options: {
            darkModeSelector: false
        }
    }
})
app.use(ToastService)
app.mount('#app')
