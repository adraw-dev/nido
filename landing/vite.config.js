import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';

/**
 * Enlaces que cambian según dónde se publique. Se leen de landing/.env
 * (no se sube al repo; ver .env.example) o de las variables del hosting.
 */
const KEYS = {
  APP_URL: 'NIDO_APP_URL',
  APK_URL: 'NIDO_APK_URL',
  SITE_URL: 'NIDO_SITE_URL',
  CONTACT: 'NIDO_CONTACT_EMAIL',
};

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'NIDO_');
  const value = (k) => (env[KEYS[k]] ?? '').trim();
  const site = value('SITE_URL').replace(/\/$/, '');
  const links = {
    APP_URL: value('APP_URL') || '#empieza',
    APK_URL: value('APK_URL') || '#empieza',
    SITE_URL: site,
    CONTACT: value('CONTACT') || 'hola@ejemplo.com',
  };

  return {
    build: {
      rollupOptions: {
        input: {
          main: resolve(import.meta.dirname, 'index.html'),
          privacidad: resolve(import.meta.dirname, 'privacidad.html'),
        },
      },
    },
    plugins: [
      {
        name: 'nido-links',
        buildStart() {
          if (command !== 'build') return;
          const missing = Object.values(KEYS).filter((k) => !env[k]);
          if (missing.length) {
            this.warn(`Faltan ${missing.join(', ')}: los botones o metadatos quedan con valores de relleno. Ver landing/.env.example.`);
          }
        },
        transformIndexHtml: (html) => html.replace(/__NIDO_(APP_URL|APK_URL|SITE_URL|CONTACT)__/g, (_, k) => links[k]),
      },
    ],
  };
});
