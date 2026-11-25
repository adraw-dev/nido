import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NidoMark } from './metro/NidoMark';
import { Text } from './primitives/Text';
import { useTheme } from './theme';
import { radius, space, WIDE_MIN } from './tokens';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export type TabIcons = Record<string, { active: IconName; inactive: IconName }>;

/** Pantalla ancha (PC, tableta): la navegación va en un riel lateral. */
export function useIsWide(): boolean {
  return useWindowDimensions().width >= WIDE_MIN;
}

/**
 * Navegación de Material 3 con indicador en píldora: barra inferior en el
 * celular y riel lateral desde 600 dp (la posición la decide el layout de pestañas).
 */
export function TabBar({ state, descriptors, emitter, navigateToTab, icons }: BottomTabBarProps & { icons: TabIcons }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const wide = useIsWide();

  return (
    <View
      accessibilityRole="tablist"
      style={
        wide
          ? [
              styles.rail,
              {
                backgroundColor: colors.surface,
                borderRightColor: colors.rule,
                paddingTop: insets.top + space.lg,
                paddingBottom: insets.bottom + space.lg,
              },
            ]
          : [
              styles.bar,
              { backgroundColor: colors.surface, borderTopColor: colors.rule, paddingBottom: insets.bottom + space.sm },
            ]
      }
    >
      {wide ? (
        <View style={styles.railMark}>
          <NidoMark size={40} />
        </View>
      ) : null}
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const { options } = descriptors[route.key];
        const label = typeof options.title === 'string' ? options.title : route.name;
        const icon = icons[route.name];

        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) {
            Haptics.selectionAsync().catch(() => {});
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            onPress={onPress}
            onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
            style={({ hovered }) => [
              wide ? styles.railItem : styles.item,
              hovered && !focused ? { opacity: 0.8 } : null,
            ]}
          >
            <View
              style={[
                wide ? styles.railIndicator : styles.indicator,
                focused && { backgroundColor: colors.indicator },
              ]}
            >
              {icon ? (
                <MaterialCommunityIcons
                  name={focused ? icon.active : icon.inactive}
                  size={24}
                  color={focused ? colors.ink : colors.inkMuted}
                />
              ) : null}
            </View>
            <Text
              variant="label"
              color={focused ? colors.ink : colors.inkMuted}
              style={[styles.label, focused && styles.labelActive]}
              numberOfLines={1}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: space.md,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: space.xs,
    minHeight: 56,
  },
  indicator: {
    width: 64,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rail: {
    width: 88,
    alignItems: 'center',
    gap: space.md,
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  railMark: {
    marginBottom: space.lg,
  },
  railItem: {
    width: 88,
    alignItems: 'center',
    gap: space.xs,
    paddingVertical: space.xs,
  },
  railIndicator: {
    width: 56,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
  },
  labelActive: {
    fontFamily: 'Roboto_700Bold',
  },
});
