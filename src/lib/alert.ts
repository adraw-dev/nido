import { Alert as NativeAlert, Platform, type AlertButton } from 'react-native';

/**
 * `Alert.alert` de React Native no hace nada en la web. Este reemplazo usa
 * `window.confirm` / `window.alert` en el navegador y el diálogo nativo en el celular.
 */
function alert(title: string, message?: string, buttons?: AlertButton[]) {
  if (Platform.OS !== 'web') {
    NativeAlert.alert(title, message, buttons);
    return;
  }
  const text = message ? `${title}\n\n${message}` : title;
  const cancel = buttons?.find((b) => b.style === 'cancel');
  const actions = buttons?.filter((b) => b.style !== 'cancel') ?? [];

  // Sin opciones (o solo "Entendido"): aviso simple.
  if (!cancel || actions.length === 0) {
    window.alert(text);
    (actions[0] ?? cancel)?.onPress?.();
    return;
  }
  // Una acción y cancelar: confirmar. Si hay varias, se confirma la principal (la última).
  const main = actions[actions.length - 1];
  const label = main.text ? `\n\n(Aceptar = ${main.text})` : '';
  if (window.confirm(text + label)) main.onPress?.();
  else cancel.onPress?.();
}

export const Alert = { alert };
