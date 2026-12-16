import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Caminhos relativos: o site funciona em qualquer endereço, seja no GitHub Pages
  // (devg-lustosa.github.io/advogacia-lidia/) ou num domínio próprio no futuro.
  base: './',
})
