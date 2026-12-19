import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import PrimeVue from 'primevue/config'
import Aura from '@primeuix/themes/aura'

import './assets/main.css'
import 'primeicons/primeicons.css'
import { fetchConfig } from '@/config'

await fetchConfig()

const app = createApp(App)
app.use(createPinia())
app.use(router)
// No `cssLayer` here on purpose. The block that used to sit at this level was never read —
// PrimeVue expects it under `theme.options`, so the app has always run with PrimeVue's CSS
// unlayered. That is also the setup we want: Tailwind 4 emits its preflight into its own `base`
// layer, which is not part of a `tailwind-base, primevue, tailwind-utilities` ordering and would
// therefore win over a layered `primevue`, leaving buttons and cards unstyled.
app.use(PrimeVue, {
  theme: {
    preset: Aura
  },
  ripple: true
})

app.mount('#app')
