import { Share } from 'react-native';

/**
 * En el celular: abre el menú de compartir con el contenido como texto
 * (WhatsApp, correo, Drive…). Sin dependencias nativas nuevas, así que no
 * hay que recompilar la APK. En la web se descarga como archivo
 * (ver exportFile.web.ts).
 */
export async function exportTextFile(filename: string, content: string, _mime = 'text/csv'): Promise<'shared' | 'downloaded'> {
  await Share.share({ title: filename, message: content.replace(/^﻿/, '') });
  return 'shared';
}
