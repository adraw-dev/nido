import { Stack, ThemeProvider, usePathname, useTheme as useNavigationTheme } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AuthBackdrop, AuthLayoutContext } from '@/features/session/AuthScene';
import { NidoWordmark, Text, accents, easing, fonts, space, useIsDesktop, useTheme } from '@/ui';

export const unstable_settings = {
  anchor: 'index',
};

/**
 * Entrar y crear cuenta comparten el mapa animado del hogar: queda fijo
 * mientras cambia el formulario. Celular: el mapa ocupa la franja de arriba.
 * Escritorio: el mapa y la frase a la izquierda; el formulario a la derecha.
 */
export default function AuthLayout() {
  const { colors, scheme } = useTheme();
  const navTheme = useNavigationTheme();
  const desktop = useIsDesktop();
  const { height } = useWindowDimensions();
  const pathname = usePathname();
  const signingUp = pathname.startsWith('/crear-cuenta');
  const bandHeight = desktop ? 0 : Math.round(Math.min(Math.max(height * 0.36, 220), 340));

  // Fondo transparente en el navegador de auth: si no, su contenedor tapa el mapa.
  const stack = (
    <ThemeProvider value={{ ...navTheme, colors: { ...navTheme.colors, background: 'transparent', card: 'transparent' } }}>
    <Stack
      screenOptions={{
        headerShown: false,
        // El mapa no se mueve: solo el formulario cambia, con un fundido.
        animation: 'fade',
        contentStyle: { backgroundColor: 'transparent' },
      }}
    />
    </ThemeProvider>
  );

  return (
    <AuthLayoutContext.Provider value={{ desktop, bandHeight }}>
      {desktop ? (
        <View style={[styles.row, { backgroundColor: colors.bg }]}>
          <View style={[styles.mapPane, { borderRightColor: colors.rule }]}>
            {/* El mapa arriba; la frase abajo, sin que las líneas la crucen. */}
            <AuthBackdrop withNewLine={signingUp} style={styles.mapArea} />
            <Animated.View entering={FadeInDown.delay(900).duration(600).easing(easing.emphasizedDecelerate)} style={styles.intro}>
              <NidoWordmark width={200} />
              <Text style={[styles.thesis, { color: colors.ink }]}>La casa de los dos, en una sola línea.</Text>
              <Text tone="muted" style={styles.lede}>
                Tareas, hábitos, dinero y garaje del hogar. Cada uno tiene su línea; lo compartido va por el tronco.
              </Text>
              <View style={styles.legend}>
                <LegendItem colors={[accents.naranja[scheme], accents['verde-azulado'][scheme]]} label="Una línea por persona" />
                <LegendItem colors={[colors.trunk]} label="Lo de los dos" thick />
                {signingUp ? <LegendItem colors={[accents.magenta[scheme]]} label="Tu línea, nueva" /> : null}
              </View>
            </Animated.View>
          </View>
          <View style={styles.formPane}>{stack}</View>
        </View>
      ) : (
        <View style={[styles.flex, { backgroundColor: colors.bg }]}>
          <Animated.View entering={FadeIn.duration(300)} style={[styles.band, { height: bandHeight }]}>
            <AuthBackdrop withNewLine={signingUp} />
          </Animated.View>
          {stack}
        </View>
      )}
    </AuthLayoutContext.Provider>
  );
}

function LegendItem({ colors: lineColors, label, thick }: { colors: string[]; label: string; thick?: boolean }) {
  return (
    <View style={styles.legendItem}>
      <View style={styles.legendLines}>
        {lineColors.map((c) => (
          <View key={c} style={[styles.legendLine, { backgroundColor: c, height: thick ? 8 : 6 }]} />
        ))}
      </View>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flex: 1, flexDirection: 'row' },
  mapPane: { flex: 1.25, overflow: 'hidden', borderRightWidth: StyleSheet.hairlineWidth },
  mapArea: { bottom: '36%' },
  intro: { position: 'absolute', left: space.xxxl, right: space.xxxl, bottom: space.xxxl, gap: space.md, maxWidth: 520 },
  thesis: { fontFamily: fonts.displayHeavy, fontSize: 40, lineHeight: 44, letterSpacing: -0.8 },
  lede: { fontSize: 16, lineHeight: 24, maxWidth: 440 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: space.lg, marginTop: space.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  legendLines: { gap: 3 },
  legendLine: { width: 28, borderRadius: 4 },
  formPane: { width: 520, maxWidth: '45%' },
  band: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
});
