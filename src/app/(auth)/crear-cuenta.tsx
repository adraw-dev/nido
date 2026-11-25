import { Link } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, type TextInputInstance } from 'react-native';
import Animated from 'react-native-reanimated';

import { authErrorMessage, signUp } from '@/features/session/api';
import { enter, useAuthLayout, useShake } from '@/features/session/AuthScene';
import { fieldErrors, signUpSchema } from '@/features/session/validation';
import { Button, NidoMark, Screen, Text, TextField, space } from '@/ui';

type Field = 'name' | 'email' | 'password';

export default function SignUpScreen() {
  const { desktop, bandHeight } = useAuthLayout();
  const { style: shakeStyle, shake } = useShake();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [loading, setLoading] = useState(false);
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  async function submit() {
    setFormError(null);
    const parsed = signUpSchema.safeParse({ name, email, password });
    if (!parsed.success) {
      setErrors(fieldErrors<Field>(parsed.error));
      shake();
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const signedIn = await signUp(parsed.data.email, parsed.data.password, parsed.data.name);
      if (!signedIn) {
        setNeedsConfirmation(true);
        setLoading(false);
      }
    } catch (e) {
      setFormError(authErrorMessage(e));
      setLoading(false);
      shake();
    }
  }

  if (needsConfirmation) {
    return (
      <Screen
        transparent
        maxWidth={desktop ? 400 : undefined}
        contentStyle={desktop ? styles.desktopContent : { paddingTop: bandHeight + space.sm }}
        footer={
          <Link href="/" replace asChild>
            <Button label="Ir a entrar" />
          </Link>
        }
      >
        <Animated.View entering={enter(0, 0)} style={styles.header}>
          <NidoMark />
          <Text variant="headline">Revisa tu correo</Text>
          <Text tone="muted">
            Te enviamos un enlace a {email.trim()}. Confírmalo y luego entra con tu contraseña.
          </Text>
        </Animated.View>
      </Screen>
    );
  }

  const actions = (
    <Animated.View entering={enter(5, 120)} style={styles.footer}>
      <Button label="Crear cuenta" onPress={submit} loading={loading} />
      <Link href="/" replace asChild>
        <Button label="Ya tengo cuenta" variant="text" />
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
      <Animated.View entering={enter(0, 120)} style={styles.header}>
        <Text variant="headline" accessibilityRole="header">
          Crea tu cuenta
        </Text>
        <Text tone="muted">Tu línea se suma al mapa del hogar. Tu nombre firma lo que hagas en la casa.</Text>
      </Animated.View>

      <Animated.View style={[styles.fields, shakeStyle]}>
        <Animated.View entering={enter(1, 120)}>
          <TextField
            label="Nombre"
            value={name}
            onChangeText={setName}
            error={errors.name}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="givenName"
            maxLength={40}
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current?.focus()}
            submitBehavior="submit"
          />
        </Animated.View>
        <Animated.View entering={enter(2, 120)}>
          <TextField
            ref={emailRef}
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
        <Animated.View entering={enter(3, 120)}>
          <TextField
            ref={passwordRef}
            label="Contraseña"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            hint="Mínimo 6 caracteres."
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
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
