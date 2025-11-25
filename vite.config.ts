import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/galinha-gramatical/', // IMPORTANTE: Deve corresponder ao nome do seu repositório no GitHub
});