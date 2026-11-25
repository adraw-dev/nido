import { createContext, useContext, useEffect, useMemo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  cancelAnimation,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { accents, easing, metro, useReducedMotion, useTheme } from '@/ui';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

type Pt = readonly [number, number];

/**
 * Mapa del hogar en un lienzo de 360 × 320, solo con tramos rectos y a 45°
 * (como un plano de metro). Las líneas salen del borde y se juntan en el
 * transbordo; de ahí sale el tronco azul de lo compartido.
 */
const HUB = { x: 180, y: 190, w: 44, h: 16 };
const LINE_A: Pt[] = [[-40, 70], [90, 70], [166, 146], [166, 190]];
const LINE_B: Pt[] = [[400, 40], [270, 40], [194, 116], [194, 190]];
const TRUNK: Pt[] = [[180, 190], [180, 250], [230, 300], [400, 300]];
/** "Tu línea": aparece al crear la cuenta. */
const LINE_NEW: Pt[] = [[-40, 280], [100, 280], [166, 214], [166, 190]];

function lengthOf(points: readonly Pt[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  return total;
}
const toD = (points: readonly Pt[]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');

/** Estaciones: distancia desde el inicio de su línea. */
type StationDef = { at: Pt; d: number };
function stationsOn(points: readonly Pt[], fractions: number[]): StationDef[] {
  const total = lengthOf(points);
  return fractions.map((f) => {
    let target = f * total;
    for (let i = 1; i < points.length; i++) {
      const [x0, y0] = points[i - 1];
      const [x1, y1] = points[i];
      const seg = Math.hypot(x1 - x0, y1 - y0);
      if (target <= seg) {
        const t = target / seg;
        return { at: [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t] as Pt, d: f * total };
      }
      target -= seg;
    }
    return { at: points[points.length - 1], d: total };
  });
}

const travel = Easing.bezier(0.35, 0, 0.25, 1);
const DRAW_MS = 1100;
const TRUNK_MS = 700;
const TRAIN_MS = 9000;

/**
 * Sacudida corta del formulario cuando algo falla (6 px, ~300 ms). Con
 * "quitar animaciones" no se mueve: el mensaje de error basta.
 */
export function useShake() {
  const reduced = useReducedMotion();
  const x = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const shake = () => {
    if (reduced) return;
    const step = (to: number) => withTiming(to, { duration: 50, easing: Easing.out(Easing.quad) });
    x.set(withSequence(step(-6), step(6), step(-4), step(4), step(0)));
  };
  return { style, shake };
}

/** Entrada escalonada del formulario mientras el mapa se dibuja (Reanimated respeta "quitar animaciones"). */
export const enter = (i: number, base = 260) => FadeInDown.delay(base + i * 70).duration(480).easing(easing.emphasizedDecelerate);

export type AuthLayoutInfo = { desktop: boolean; bandHeight: number };
export const AuthLayoutContext = createContext<AuthLayoutInfo>({ desktop: false, bandHeight: 0 });
export const useAuthLayout = () => useContext(AuthLayoutContext);

/**
 * Fondo animado del inicio de sesión: el mapa del hogar se dibuja. Rieles
 * tenues (como el splash), las líneas llegan desde el borde, cada estación se
 * llena desde el centro cuando su línea pasa, el transbordo se abre y sale el
 * tronco. Luego circulan trenes lentos. Con `withNewLine`, "tu línea" se suma
 * al tronco (crear cuenta). Con "quitar animaciones", todo aparece completo y quieto.
 */
export function AuthBackdrop({ withNewLine, style }: { withNewLine: boolean; style?: StyleProp<ViewStyle> }) {
  const { colors, scheme } = useTheme();
  const reduced = useReducedMotion();
  const a = useSharedValue(0);
  const trunk = useSharedValue(0);
  const fresh = useSharedValue(0);
  const trainA = useSharedValue(0);
  const trainB = useSharedValue(0);

  const lenA = lengthOf(LINE_A);
  const lenB = lengthOf(LINE_B);
  const lenT = lengthOf(TRUNK);
  const lenN = lengthOf(LINE_NEW);

  const lineA = accents.naranja[scheme];
  const lineB = accents['verde-azulado'][scheme];
  const lineN = accents.magenta[scheme];

  useEffect(() => {
    if (reduced) {
      a.set(1);
      trunk.set(1);
      return;
    }
    a.set(withTiming(1, { duration: DRAW_MS, easing: travel }));
    trunk.set(withDelay(DRAW_MS - 80, withTiming(1, { duration: TRUNK_MS, easing: travel })));
    // Trenes: recorren una línea y el tronco; entran por turnos y siguen en bucle.
    const loop = () => withRepeat(withSequence(withTiming(1, { duration: TRAIN_MS, easing: Easing.linear }), withTiming(0, { duration: 0 })), -1);
    trainA.set(withDelay(DRAW_MS + TRUNK_MS, loop()));
    trainB.set(withDelay(DRAW_MS + TRUNK_MS + TRAIN_MS / 2, loop()));
    return () => {
      cancelAnimation(a);
      cancelAnimation(trunk);
      cancelAnimation(trainA);
      cancelAnimation(trainB);
    };
  }, [reduced, a, trunk, trainA, trainB]);

  useEffect(() => {
    if (reduced) {
      fresh.set(withNewLine ? 1 : 0);
      return;
    }
    fresh.set(withTiming(withNewLine ? 1 : 0, { duration: withNewLine ? 900 : 450, easing: travel }));
  }, [withNewLine, reduced, fresh]);

  const stA = useMemo(() => stationsOn(LINE_A, [0.22, 0.55]), []);
  const stB = useMemo(() => stationsOn(LINE_B, [0.2, 0.6]), []);
  const stT = useMemo(() => stationsOn(TRUNK, [0.28, 0.78]), []);
  const stN = useMemo(() => stationsOn(LINE_NEW, [0.24, 0.62]), []);
  const routeA = useMemo(() => [...LINE_A, ...TRUNK.slice(1)], []);
  const routeB = useMemo(() => [...LINE_B, ...TRUNK.slice(1)], []);

  return (
    <View style={[styles.fill, style]} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" viewBox="0 0 360 320" preserveAspectRatio="xMidYMid slice">
        {/* Rieles tenues: el mapa se adivina antes de dibujarse. */}
        {[LINE_A, LINE_B, LINE_NEW].map((p, i) => (
          <Path key={i} d={toD(p)} stroke={colors.rule} strokeWidth={metro.lineWidth} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        ))}
        <Path d={toD(TRUNK)} stroke={colors.rule} strokeWidth={metro.trunkWidth} strokeLinecap="round" strokeLinejoin="round" fill="none" />

        <DrawnLine points={LINE_NEW} length={lenN} progress={fresh} color={lineN} width={metro.lineWidth} />
        <DrawnLine points={LINE_A} length={lenA} progress={a} color={lineA} width={metro.lineWidth} />
        <DrawnLine points={LINE_B} length={lenB} progress={a} color={lineB} width={metro.lineWidth} />
        <DrawnLine points={TRUNK} length={lenT} progress={trunk} color={colors.trunk} width={metro.trunkWidth} />

        {stA.map((s, i) => <FillingStation key={`a${i}`} station={s} length={lenA} progress={a} color={lineA} bg={colors.bg} />)}
        {stB.map((s, i) => <FillingStation key={`b${i}`} station={s} length={lenB} progress={a} color={lineB} bg={colors.bg} />)}
        {stT.map((s, i) => <FillingStation key={`t${i}`} station={s} length={lenT} progress={trunk} color={colors.trunk} bg={colors.bg} />)}
        {stN.map((s, i) => <FillingStation key={`n${i}`} station={s} length={lenN} progress={fresh} color={lineN} bg={colors.bg} hideBeforeFill />)}

        <Hub progress={trunk} ink={colors.ink} bg={colors.bg} />

        {reduced ? null : (
          <>
            <Train route={routeA} progress={trainA} color={lineA} bg={colors.bg} />
            <Train route={routeB} progress={trainB} color={lineB} bg={colors.bg} />
          </>
        )}
      </Svg>
    </View>
  );
}

function DrawnLine({ points, length, progress, color, width }: { points: readonly Pt[]; length: number; progress: SharedValue<number>; color: string; width: number }) {
  const props = useAnimatedProps(() => ({
    strokeDashoffset: length * (1 - progress.value),
    opacity: progress.value > 0.001 ? 1 : 0,
  }));
  return (
    <AnimatedPath
      d={toD(points)}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      strokeDasharray={[length, length]}
      animatedProps={props}
    />
  );
}

/** Anillo de estación que se llena desde el centro cuando su línea pasa (el movimiento firma de Nido). */
function FillingStation({
  station,
  length,
  progress,
  color,
  bg,
  hideBeforeFill,
}: {
  station: StationDef;
  length: number;
  progress: SharedValue<number>;
  color: string;
  bg: string;
  hideBeforeFill?: boolean;
}) {
  const at = station.d / length;
  const ring = useAnimatedProps(() => {
    const reached = progress.value >= at - 0.04;
    return { opacity: hideBeforeFill ? (reached ? 1 : 0) : 1 };
  });
  const dot = useAnimatedProps(() => {
    // 0 → 1 en el tramo justo después de que la punta pasa por la estación.
    const t = Math.min(Math.max((progress.value - at) / 0.12, 0), 1);
    const eased = 1 - Math.pow(1 - t, 3);
    return { r: 4 * eased };
  });
  return (
    <>
      <AnimatedCircle cx={station.at[0]} cy={station.at[1]} r={7} fill={bg} stroke={color} strokeWidth={3} animatedProps={ring} />
      <AnimatedCircle cx={station.at[0]} cy={station.at[1]} r={0} fill={color} animatedProps={dot} />
    </>
  );
}

/** Transbordo del tronco: se abre cuando las dos líneas llegan. */
function Hub({ progress, ink, bg }: { progress: SharedValue<number>; ink: string; bg: string }) {
  const props = useAnimatedProps(() => {
    const s = Math.min(progress.value / 0.15, 1);
    const w = HUB.w * s;
    const h = HUB.h * s;
    return { x: HUB.x - w / 2, y: HUB.y - h / 2, width: w, height: h, rx: h / 2, opacity: s > 0 ? 1 : 0 };
  });
  return <AnimatedRect x={HUB.x} y={HUB.y} width={0} height={0} fill={bg} stroke={ink} strokeWidth={3} animatedProps={props} />;
}

/** Un tren (punto con anillo) que recorre una línea y luego el tronco; entra y sale suave por los bordes. */
function Train({ route, progress, color, bg }: { route: readonly Pt[]; progress: SharedValue<number>; color: string; bg: string }) {
  const xs = route.map((p) => p[0]);
  const ys = route.map((p) => p[1]);
  const cum: number[] = [0];
  for (let i = 1; i < route.length; i++) cum.push(cum[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]));
  const total = cum[cum.length - 1];
  const props = useAnimatedProps(() => {
    const target = progress.value * total;
    let i = 1;
    while (i < cum.length - 1 && cum[i] < target) i++;
    const seg = cum[i] - cum[i - 1] || 1;
    const t = Math.min(Math.max((target - cum[i - 1]) / seg, 0), 1);
    const edge = Math.min(progress.value / 0.06, (1 - progress.value) / 0.06, 1);
    return { cx: xs[i - 1] + (xs[i] - xs[i - 1]) * t, cy: ys[i - 1] + (ys[i] - ys[i - 1]) * t, opacity: progress.value > 0 ? Math.max(edge, 0) : 0 };
  });
  return <AnimatedCircle cx={route[0][0]} cy={route[0][1]} r={5} fill={color} stroke={bg} strokeWidth={2.5} animatedProps={props} />;
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill },
});
