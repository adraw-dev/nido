// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // Las Edge Functions corren en Deno (imports npm:), no en la app.
    // landing/ es un sitio estático aparte, con su propio package.json.
    ignores: ['dist/*', 'supabase/functions/*', 'landing/**'],
  },
]);
