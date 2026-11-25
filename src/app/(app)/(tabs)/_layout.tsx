import { Tabs } from 'expo-router/js-tabs';

import { useReducedMotion } from '@/ui';
import { TabBar, useIsWide, type TabIcons } from '@/ui/TabBar';

const icons: TabIcons = {
  index: { active: 'home-variant', inactive: 'home-variant-outline' },
  tareas: { active: 'checkbox-marked-circle', inactive: 'checkbox-marked-circle-outline' },
  habitos: { active: 'sprout', inactive: 'sprout-outline' },
  dinero: { active: 'wallet', inactive: 'wallet-outline' },
  garaje: { active: 'car', inactive: 'car-outline' },
};

export default function TabsLayout() {
  const reduced = useReducedMotion();
  const wide = useIsWide();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // Celular: barra inferior. PC o tableta: riel lateral.
        tabBarPosition: wide ? 'left' : 'bottom',
        // Desplazamiento corto entre pestañas (eje compartido); sin animación si se pidió quitarlas.
        animation: reduced ? 'none' : 'shift',
      }}
      tabBar={(props) => <TabBar {...props} icons={icons} />}
    >
      <Tabs.Screen name="index" options={{ title: 'Hoy' }} />
      <Tabs.Screen name="tareas" options={{ title: 'Tareas' }} />
      <Tabs.Screen name="habitos" options={{ title: 'Hábitos' }} />
      <Tabs.Screen name="dinero" options={{ title: 'Dinero' }} />
      <Tabs.Screen name="garaje" options={{ title: 'Garaje' }} />
    </Tabs>
  );
}
