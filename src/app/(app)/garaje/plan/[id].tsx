import { router, useLocalSearchParams } from 'expo-router';

import { useCurrentHousehold } from '@/features/household/hooks';
import { vehicleErrorMessage } from '@/features/vehicles/api';
import { PlanForm } from '@/features/vehicles/components/PlanForm';
import { useDeletePlan, usePlans, useSavePlan, useVehicles } from '@/features/vehicles/hooks';
import { RECORD_META } from '@/features/vehicles/types';
import { Alert } from '@/lib/alert';
import { Button, Screen, Text } from '@/ui';

export default function EditPlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { household } = useCurrentHousehold();
  const vehicles = useVehicles(household.id);
  const plans = usePlans(household.id);
  const save = useSavePlan(household.id);
  const remove = useDeletePlan(household.id);
  const plan = plans.data?.find((p) => p.id === id);
  const vehicle = vehicles.data?.find((v) => v.id === plan?.vehicle_id);

  if (!plan || !vehicle) {
    return (
      <Screen edges={['bottom']}>
        <Text tone="muted">{plans.isPending || vehicles.isPending ? 'Cargando…' : 'Este mantenimiento ya no existe.'}</Text>
      </Screen>
    );
  }

  function confirmDelete() {
    Alert.alert(
      `¿Quitar ${RECORD_META[plan!.type].label.toLowerCase()}?`,
      'Nido deja de avisar. Los registros del historial se conservan.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Quitar',
          style: 'destructive',
          onPress: () =>
            remove.mutate(plan!.id, {
              onSuccess: () => router.back(),
              onError: (e) => Alert.alert('No se pudo quitar', vehicleErrorMessage(e)),
            }),
        },
      ],
    );
  }

  return (
    <PlanForm
      vehicle={vehicle}
      initial={plan}
      takenTypes={[]}
      submitting={save.isPending}
      error={save.isError ? vehicleErrorMessage(save.error) : null}
      onSubmit={(input) => save.mutate({ id: plan.id, input }, { onSuccess: () => router.back() })}
      footerExtra={<Button label="Quitar mantenimiento" variant="text" onPress={confirmDelete} loading={remove.isPending} />}
    />
  );
}
