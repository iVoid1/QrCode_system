import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    tailwindcss(),
  ],
  server: {
    allowedHosts: [
      'https://upset-heads-grow.loca.lt' // أضف الرابط حقك هنا بالضبط
    ]
  }
})