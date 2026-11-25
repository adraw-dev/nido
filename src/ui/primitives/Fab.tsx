import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { useIsDesktop } from '../layout';
import { useTheme } from '../theme';
import { Text } from './Text';
import { radius, space } from '../tokens';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/**
 * Botón de acción flotante de Material 3, en el azul del tronco. En escritorio
 * es extendido (ícono + texto): con mouse no hay prisa y el nombre se descubre solo.
 */
export function Fab({
  label,
  onPress,
  icon = 'plus',
  expanded,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  /** Para un menú desplegable: indica si está abierto. */
  expanded?: boolean;
}) {
  const { colors } = useTheme();
  const desktop = useIsDesktop();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={expanded === undefined ? undefined : { expanded }}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        onPress();
      }}
      style={({ pressed, hovered }) => [
        styles.fab,
        desktop && styles.extended,
        hovered && styles.hover,
        { backgroundColor: colors.trunk, transform: [{ scale: pressed ? 0.96 : 1 }] },
      ]}
    >
      <MaterialCommunityIcons name={icon} size={desktop ? 24 : 28} color="#FFFFFF" />
      {desktop ? (
        <Text variant="label" color="#FFFFFF" style={styles.extendedLabel}>
          {label}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: space.lg,
    bottom: space.lg,
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  extended: {
    width: 'auto',
    flexDirection: 'row',
    gap: space.sm,
    paddingLeft: space.lg,
    paddingRight: space.xl - 4,
    right: space.xl,
    bottom: space.xl,
  },
  extendedLabel: { fontSize: 15 },
  hover: { shadowOpacity: 0.26, shadowRadius: 10, shadowOffset: { width: 0, height: 5 } },
});
