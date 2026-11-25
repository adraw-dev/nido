import { useWindowDimensions } from 'react-native';

import { DESKTOP_MIN, WIDE_MIN } from './tokens';

/** Clase de ventana de Material 3: compacta (celular), mediana (riel) o expandida (escritorio). */
export type WindowClass = 'compact' | 'medium' | 'expanded';

export function useWindowClass(): WindowClass {
  const { width } = useWindowDimensions();
  return width >= DESKTOP_MIN ? 'expanded' : width >= WIDE_MIN ? 'medium' : 'compact';
}

/** Ventana mediana o mayor: la navegación sale de abajo. */
export function useIsWide(): boolean {
  return useWindowClass() !== 'compact';
}

/** Escritorio: barra lateral fija y pantallas en columnas. */
export function useIsDesktop(): boolean {
  return useWindowClass() === 'expanded';
}
