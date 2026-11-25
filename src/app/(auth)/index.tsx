import { Link } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, type TextInputInstance } from 'react-native';
import Animated from 'react-native-reanimated';

import { authErrorMessage, signIn } from '@/features/session/api';
import { enter, useAuthLayout, useShake } from '@/features/session/AuthScene';
import { fieldErrors, signInSchema } from '@/features/session/validation';
import { Button, NidoWordmark, Screen, Text, TextField, space } from '@/ui';

type Field = 'email' | 'password';

export default function SignInScreen() {
  const { desktop, bandHeight } = useAuthLayout();
  const { style: shakeStyle, shake } = useShake();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef<TextInputInstance>(null);

  async function submit() {
    setFormError(null);
    const parsed = signInSchema.safeParse({ email, password });
    if (!parsed.success) {
      setErrors(fieldErrors<Field>(parsed.error));
      shake();
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await signIn(parsed.data.email, parsed.data.password);
      // El layout raíz cambia de grupo solo al detectar la sesión.
    } catch (e) {
      setFormError(authErrorMessage(e));
      setLoading(false);
      shake();
    }
  }

  const actions = (
    <Animated.View entering={enter(4)} style={styles.footer}>
      <Button label="Entrar" onPress={submit} loading={loading} />
      <Link href="/crear-cuenta" replace asChild>
        <Button label="Crear una cuenta" variant="text" />
      </Link>
    </Animated.View>
  );

  return (
    <Screen
      scroll
      transparent
      maxWidth={desktop ? 400 : undefined}
      contentStyle={desktop ? styles.desktopContent : { paddingTop: bandHeight + space.sm }}
      // En escritorio los botones siguen al formulario; en el celular quedan abajo, sobre el teclado.
      footer={desktop ? undefined : actions}
    >
      <Animated.View entering={enter(0)} style={styles.header}>
        {desktop ? (
          <>
            <Text variant="headline" accessibilityRole="header">
              Entra a Nido
            </Text>
            <Text tone="muted">Con el correo y la contraseña de tu cuenta.</Text>
          </>
        ) : (
          <>
            <NidoWordmark width={160} />
            <Text tone="muted">La casa de los dos, en una sola línea.</Text>
          </>
        )}
      </Animated.View>

      <Animated.View style={[styles.fields, shakeStyle]}>
        <Animated.View entering={enter(1)}>
          <TextField
            label="Correo"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            submitBehavior="submit"
          />
        </Animated.View>
        <Animated.View entering={enter(2)}>
          <TextField
            ref={passwordRef}
            label="Contraseña"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={submit}
          />
        </Animated.View>
        {formError ? (
          <Text tone="danger" accessibilityLiveRegion="polite">
            {formError}
          </Text>
        ) : null}
      </Animated.View>
      {desktop ? actions : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  desktopContent: { flexGrow: 1, justifyContent: 'center', paddingTop: space.xxxl },
  header: { gap: space.sm, marginBottom: space.sm },
  fields: { gap: space.lg },
  footer: { gap: space.sm },
});
