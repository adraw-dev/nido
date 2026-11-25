import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, usePathname, type Href } from 'expo-router';
import { useEffect, useState, type ComponentProps } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { useCurrentHousehold, useLineLookup } from '@/features/household/hooks';
import { useUserId } from '@/features/session/SessionProvider';
import { useQuickActions } from '@/features/today/QuickAdd';
import { Avatar, NidoWordmark, Text, fonts, radius, space, useTheme } from '@/ui';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

type Section = { key: string; label: string; href: Href; icon: IconName; iconActive: IconName; match: (path: string) => boolean };

const SECTIONS: Section[] = [
  { key: 'hoy', label: 'Hoy', href: '/', icon: 'home-variant-outline', iconActive: 'home-variant', match: (p) => p === '/' || p === '' },
  { key: 'tareas', label: 'Tareas', href: '/tareas', icon: 'checkbox-marked-circle-outline', iconActive: 'checkbox-marked-circle', match: (p) => p.startsWith('/tareas') },
  { key: 'habitos', label: 'Hábitos', href: '/habitos', icon: 'sprout-outline', iconActive: 'sprout', match: (p) => p.startsWith('/habitos') },
  { key: 'dinero', label: 'Dinero', href: '/dinero', icon: 'wallet-outline', iconActive: 'wallet', match: (p) => p.startsWith('/dinero') && !p.startsWith('/dinero/anual') },
  { key: 'garaje', label: 'Garaje', href: '/garaje', icon: 'car-outline', iconActive: 'car', match: (p) => p.startsWith('/garaje') },
];

const EXTRA: Section[] = [
  { key: 'anual', label: 'Resumen del año', href: '/dinero/anual', icon: 'chart-timeline-variant', iconActive: 'chart-timeline-variant', match: (p) => p.startsWith('/dinero/anual') },
];

/** Escribiendo en un campo, las teclas no son atajos. */
function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

/**
 * Barra lateral del escritorio (navigation drawer de Material 3, siempre
 * visible): marca, "Nuevo", las cinco secciones con su atajo, la leyenda de
 * líneas del hogar y el perfil. Queda fija también en detalles y formularios.
 */
export function Sidebar() {
  const { colors } = useTheme();
  const pathname = usePathname();
  const userId = useUserId();
  const { household } = useCurrentHousehold();
  const { lines, trunkName } = useLineLookup(household.id);
  const actions = useQuickActions(household.id);
  const [menuOpen, setMenuOpen] = useState(false);
  const me = lines.find((l) => l.user_id === userId);

  // Atajos: 1–5 cambian de sección, N abre "Nuevo", Esc lo cierra.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      if (e.key === 'Escape') {
        setMenuOpen(false);
        return;
      }
      const n = Number(e.key);
      if (n >= 1 && n <= SECTIONS.length) {
        e.preventDefault();
        setMenuOpen(false);
        router.navigate(SECTIONS[n - 1].href);
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setMenuOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function go(href: Href) {
    setMenuOpen(false);
    router.navigate(href);
  }

  return (
    <View style={[styles.sidebar, { backgroundColor: colors.surface, borderRightColor: colors.rule }]}>
      <View style={styles.brand}>
        <NidoWordmark width={104} />
      </View>

      <View style={styles.newWrap}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Nuevo: tarea, gasto, ingreso o hábito"
          accessibilityState={{ expanded: menuOpen }}
          onPress={() => setMenuOpen((o) => !o)}
          style={({ hovered, pressed }) => [
            styles.newButton,
            { backgroundColor: colors.trunk, opacity: pressed ? 0.9 : 1 },
            hovered ? styles.newHover : null,
          ]}
        >
          <MaterialCommunityIcons name={menuOpen ? 'close' : 'plus'} size={22} color="#FFFFFF" />
          <Text variant="label" color="#FFFFFF" style={styles.newLabel}>
            Nuevo
          </Text>
          <Kbd label="N" onColor />
        </Pressable>

        {menuOpen ? (
          <Animated.View
            entering={FadeIn.duration(120)}
            exiting={FadeOut.duration(100)}
            accessibilityRole="menu"
            style={[styles.menu, { backgroundColor: colors.surface, borderColor: colors.rule }]}
          >
            {actions.map((a) => (
              <Pressable
                key={a.key}
                accessibilityRole="menuitem"
                accessibilityLabel={`Agregar ${a.label.toLowerCase()}`}
                onPress={() => {
                  setMenuOpen(false);
                  router.push(a.href);
                }}
                style={({ hovered }) => [styles.menuItem, hovered ? { backgroundColor: colors.surfaceMuted } : null]}
              >
                <MaterialCommunityIcons name={a.icon} size={20} color={colors.trunk} />
                <Text>{a.label}</Text>
              </Pressable>
            ))}
          </Animated.View>
        ) : null}
      </View>

      <View accessibilityRole="tablist" style={styles.nav}>
        {SECTIONS.map((s, i) => (
          <NavItem key={s.key} section={s} active={s.match(pathname)} shortcut={String(i + 1)} onPress={() => go(s.href)} />
        ))}
      </View>

      <View style={[styles.rule, { backgroundColor: colors.rule }]} />

      <View style={styles.nav}>
        {EXTRA.map((s) => (
          <NavItem key={s.key} section={s} active={s.match(pathname)} onPress={() => go(s.href)} />
        ))}
      </View>

      <View style={styles.flex} />

      {/* Leyenda del diagrama: cada integrante es una línea; lo compartido, el tronco. */}
      <View style={styles.legend} accessibilityLabel={`Líneas del hogar: ${[...lines.map((l) => l.firstName), trunkName].join(', ')}`}>
        <Text variant="plate" tone="muted">
          Líneas
        </Text>
        {lines.map((l) => (
          <View key={l.user_id} style={styles.legendRow}>
            <View style={[styles.legendLine, { backgroundColor: l.color }]} />
            <Text variant="caption" numberOfLines={1}>
              {l.firstName}
            </Text>
          </View>
        ))}
        <View style={styles.legendRow}>
          <View style={[styles.legendLine, styles.trunkLine, { backgroundColor: colors.trunk }]} />
          <Text variant="caption" numberOfLines={1}>
            {trunkName}
          </Text>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Hogar y perfil"
        onPress={() => go('/hogar')}
        style={({ hovered }) => [
          styles.profile,
          { borderTopColor: colors.rule },
          hovered || pathname.startsWith('/hogar') ? { backgroundColor: colors.surfaceMuted } : null,
        ]}
      >
        <Avatar name={me?.profile.display_name ?? '?'} color={me?.color ?? colors.inkSubtle} size={36} />
        <View style={styles.flex}>
          <Text variant="bodyStrong" numberOfLines={1}>
            {me?.profile.display_name ?? ''}
          </Text>
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {household.name}
          </Text>
        </View>
        <MaterialCommunityIcons name="cog-outline" size={20} color={colors.inkMuted} />
      </Pressable>
    </View>
  );
}

function NavItem({ section, active, shortcut, onPress }: { section: Section; active: boolean; shortcut?: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={shortcut ? `${section.label} (tecla ${shortcut})` : section.label}
      onPress={onPress}
      style={({ hovered }) => [
        styles.item,
        active ? { backgroundColor: colors.indicator } : hovered ? { backgroundColor: colors.surfaceMuted } : null,
      ]}
    >
      <MaterialCommunityIcons name={active ? section.iconActive : section.icon} size={22} color={active ? colors.ink : colors.inkMuted} />
      <Text variant="label" color={active ? colors.ink : colors.inkMuted} style={[styles.itemLabel, active && styles.itemLabelActive]}>
        {section.label}
      </Text>
      {shortcut ? <Kbd label={shortcut} /> : null}
    </Pressable>
  );
}

/** Tecla de atajo, como en los menús de escritorio. */
function Kbd({ label, onColor }: { label: string; onColor?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.kbd, { borderColor: onColor ? 'rgba(255,255,255,0.45)' : colors.rule }]}>
      <Text variant="caption" color={onColor ? 'rgba(255,255,255,0.9)' : colors.inkSubtle} style={styles.kbdText}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  sidebar: {
    width: 256,
    borderRightWidth: StyleSheet.hairlineWidth,
    paddingTop: space.lg,
    zIndex: 10,
  },
  brand: { paddingHorizontal: space.xl, paddingBottom: space.lg },
  newWrap: { paddingHorizontal: space.md, paddingBottom: space.lg, zIndex: 20 },
  newButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    height: 48,
    paddingHorizontal: space.lg,
    borderRadius: radius.lg,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  newHover: { shadowOpacity: 0.22, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
  newLabel: { flex: 1, fontFamily: fonts.display, fontSize: 15 },
  menu: {
    position: 'absolute',
    top: 52,
    left: space.md,
    right: space.md,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: space.xs,
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: space.md, height: 44, paddingHorizontal: space.lg },
  nav: { paddingHorizontal: space.md, gap: 2 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    height: 48,
    paddingLeft: space.lg,
    paddingRight: space.md,
    borderRadius: radius.pill,
  },
  itemLabel: { flex: 1, fontSize: 14 },
  itemLabelActive: { fontFamily: 'Roboto_700Bold' },
  rule: { height: StyleSheet.hairlineWidth, marginHorizontal: space.xl, marginVertical: space.md },
  legend: { paddingHorizontal: space.xl, paddingBottom: space.lg, gap: space.sm },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  legendLine: { width: 28, height: 4, borderRadius: 2 },
  trunkLine: { height: 6, borderRadius: 3 },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  kbd: { minWidth: 20, height: 20, paddingHorizontal: 5, borderWidth: 1, borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
  kbdText: { fontSize: 11, lineHeight: 14, fontVariant: ['tabular-nums'] },
});
