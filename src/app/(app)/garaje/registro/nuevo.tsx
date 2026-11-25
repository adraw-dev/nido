import { router, useLocalSearchParams } from 'expo-router';

import { useCurrentHousehold } from '@/features/household/hooks';
import { vehicleErrorMessage } from '@/features/vehicles/api';
import { RecordForm } from '@/features/vehicles/components/RecordForm';
import { useSaveRecord, useVehicles } from '@/features/vehicles/hooks';
import { RECORD_META, type RecordType } from '@/features/vehicles/types';
import { Screen, Text } from '@/ui';

export default function NewRecordScreen() {
  const { vehicle, type } = useLocalSearchParams<{ vehicle?: string; type?: string }>();
  const { household } = useCurrentHousehold();
  const vehicles = useVehicles(household.id);
  const save = useSaveRecord(household.id);

  if (!vehicles.data?.length) {
    return (
      <Screen edges={['bottom']}>
        <Text tone="muted">{vehicles.isPending ? 'Cargando…' : 'Primero agrega un vehículo.'}</Text>
      </Screen>
    );
  }

  return (
    <RecordForm
      vehicles={vehicles.data}
      defaultVehicleId={vehicle}
      defaultType={type && type in RECORD_META ? (type as RecordType) : undefined}
      submitting={save.isPending}
      error={save.isError ? vehicleErrorMessage(save.error) : null}
      onSubmit={(input, v) => save.mutate({ input, nickname: v.nickname }, { onSuccess: () => router.back() })}
    />
  );
}
