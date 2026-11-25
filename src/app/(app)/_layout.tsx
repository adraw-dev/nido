import { Stack } from 'expo-router';

import { useFinanceRealtime } from '@/features/finance/hooks';
import { useHabitRealtime } from '@/features/habits/hooks';
import { useCurrentHousehold } from '@/features/household/hooks';
import { useOpenFromNotification, useReminderSync } from '@/features/notifications/useReminders';
import { useTaskRealtime } from '@/features/tasks/hooks';
import { useVehicleRealtime } from '@/features/vehicles/hooks';
import { fonts, useTheme } from '@/ui';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function AppLayout() {
  const { colors } = useTheme();
  const { household } = useCurrentHousehold();
  // Lo que hace la pareja aparece en segundos.
  useTaskRealtime(household.id);
  useHabitRealtime(household.id);
  useFinanceRealtime(household.id);
  useVehicleRealtime(household.id);
  // Recordatorios locales de tareas y hábitos; tocar un aviso abre su pantalla.
  useReminderSync(household.id);
  useOpenFromNotification();

  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.ink,
        headerTitleStyle: { fontFamily: fonts.display, fontSize: 20 },
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="hogar" options={{ title: 'Hogar' }} />
      <Stack.Screen name="recordatorios" options={{ title: 'Recordatorios' }} />
      <Stack.Screen name="tareas/nueva" options={{ title: 'Nueva tarea', presentation: 'modal' }} />
      <Stack.Screen name="tareas/[id]" options={{ title: '' }} />
      <Stack.Screen name="tareas/[id]/editar" options={{ title: 'Editar tarea', presentation: 'modal' }} />
      <Stack.Screen name="habitos/nuevo" options={{ title: 'Nuevo hábito', presentation: 'modal' }} />
      <Stack.Screen name="habitos/[id]" options={{ title: '' }} />
      <Stack.Screen name="habitos/[id]/editar" options={{ title: 'Editar hábito', presentation: 'modal' }} />
      <Stack.Screen name="dinero/nuevo" options={{ title: 'Registrar', presentation: 'modal' }} />
      <Stack.Screen name="dinero/[id]" options={{ title: 'Movimiento', presentation: 'modal' }} />
      <Stack.Screen name="dinero/importar" options={{ title: 'Importar del banco' }} />
      <Stack.Screen name="dinero/metas/nueva" options={{ title: 'Nueva meta', presentation: 'modal' }} />
      <Stack.Screen name="dinero/metas/[id]" options={{ title: '' }} />
      <Stack.Screen name="dinero/metas/[id]/editar" options={{ title: 'Editar meta', presentation: 'modal' }} />
      <Stack.Screen name="dinero/pagar" options={{ title: 'Pagar', presentation: 'modal' }} />
      <Stack.Screen name="dinero/fijos/nuevo" options={{ title: 'Nuevo gasto fijo', presentation: 'modal' }} />
      <Stack.Screen name="dinero/fijos/[id]" options={{ title: '' }} />
      <Stack.Screen name="dinero/fijos/[id]/editar" options={{ title: 'Editar gasto fijo', presentation: 'modal' }} />
      <Stack.Screen name="dinero/deudas/nueva" options={{ title: 'Nueva deuda', presentation: 'modal' }} />
      <Stack.Screen name="dinero/deudas/[id]" options={{ title: '' }} />
      <Stack.Screen name="dinero/deudas/[id]/editar" options={{ title: 'Editar deuda', presentation: 'modal' }} />
      <Stack.Screen name="garaje/nuevo" options={{ title: 'Nuevo vehículo', presentation: 'modal' }} />
      <Stack.Screen name="garaje/[id]" options={{ title: '' }} />
      <Stack.Screen name="garaje/[id]/editar" options={{ title: 'Editar vehículo', presentation: 'modal' }} />
      <Stack.Screen name="garaje/registro/nuevo" options={{ title: 'Registrar', presentation: 'modal' }} />
      <Stack.Screen name="garaje/registro/[id]" options={{ title: 'Registro', presentation: 'modal' }} />
      <Stack.Screen name="garaje/plan/nuevo" options={{ title: 'Programar mantenimiento', presentation: 'modal' }} />
      <Stack.Screen name="garaje/plan/[id]" options={{ title: 'Mantenimiento', presentation: 'modal' }} />
      <Stack.Screen name="dinero/anual" options={{ title: 'Resumen del año' }} />
    </Stack>
  );
}
