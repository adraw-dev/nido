import { useEffect } from 'react';
import { Platform } from 'react-native';

import type { Palette } from './tokens';

/**
 * Lo que el navegador dibuja por su cuenta (selección de texto, anillo de foco
 * con teclado, barras de desplazamiento, cursor) también lleva la paleta de Nido.
 * En el celular no hace nada.
 */
export function useWebChrome(colors: Palette, scheme: 'light' | 'dark') {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const id = 'nido-chrome';
    let el = document.getElementById(id) as HTMLStyleElement | null;
    if (!el) {
      el = document.createElement('style');
      el.id = id;
      document.head.appendChild(el);
    }
    el.textContent = `
      :root { color-scheme: ${scheme}; accent-color: ${colors.trunk}; }
      html, body { background: ${colors.bg}; }
      ::selection { background: ${colors.indicator}; color: ${colors.ink}; }
      input, textarea { caret-color: ${colors.trunk}; }
      :focus { outline: none; }
      :focus-visible { outline: 2px solid ${colors.trunk}; outline-offset: 2px; border-radius: 8px; }
      * { scrollbar-width: thin; scrollbar-color: ${colors.rule} transparent; }
      ::-webkit-scrollbar { width: 10px; height: 10px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-thumb { background: ${colors.rule}; border-radius: 5px; border: 2px solid ${colors.bg}; }
      ::-webkit-scrollbar-thumb:hover { background: ${colors.inkSubtle}; }
    `;
  }, [colors, scheme]);
}
