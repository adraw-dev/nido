import { router, useLocalSearchParams } from 'expo-router';

import { useCurrentHousehold } from '@/features/household/hooks';
import { vehicleErrorMessage } from '@/features/vehicles/api';
import { PlanForm } from '@/features/vehicles/components/PlanForm';
import { usePlans, useSavePlan, useVehicles } from '@/features/vehicles/hooks';
import { RECORD_META, type RecordType } from '@/features/vehicles/types';
import { Screen, Text } from '@/ui';

export default function NewPlanScreen() {
  const { vehicle: vehicleId, type } = useLocalSearchParams<{ vehicle: string; type?: string }>();
  const { household } = useCurrentHousehold();
  const vehicles = useVehicles(household.id);
  const plans = usePlans(household.id);
  const save = useSavePlan(household.id);
  const vehicle = vehicles.data?.find((v) => v.id === vehicleId);

  if (!vehicle || plans.isPending) {
    return (
      <Screen edges={['bottom']}>
        <Text tone="muted">{vehicles.isPending || plans.isPending ? 'Cargando…' : 'Este vehículo ya no existe.'}</Text>
      </Screen>
    );
  }

  const taken = (plans.data ?? []).filter((p) => p.vehicle_id === vehicle.id).map((p) => p.type);

  return (
    <PlanForm
      vehicle={vehicle}
      takenTypes={taken}
      defaultType={type && type in RECORD_META ? (type as RecordType) : undefined}
      submitting={save.isPending}
      error={plans.isError ? vehicleErrorMessage(plans.error) : save.isError ? vehicleErrorMessage(save.error) : null}
      onSubmit={(input) => save.mutate({ input }, { onSuccess: () => router.back() })}
    />
  );
}
