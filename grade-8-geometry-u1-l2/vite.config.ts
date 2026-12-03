import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

/*
 * viteSingleFile: يبني dist/index.html ملفاً واحداً مكتفياً بذاته (JS+CSS+الخطوط
 * والأصوات مضمّنة base64) لأن خطوة النشر في المنصة تنسخ dist/index.html وحده
 * إلى _site/<EXAM_ID>/ — تماماً مثل بقية تطبيقات المنصة.
 * لا يغيّر أي شيء في التصميم: نفس الخطوط المحلية (IBM Plex Sans Arabic) ونفس
 * الأصوات ونفس KaTeX.
 */
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
  },
  build: {
    assetsInlineLimit: 100000000,
    cssCodeSplit: false,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});