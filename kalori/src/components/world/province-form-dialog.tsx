import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCreateProvince, useUpdateProvince } from '@/hooks/use-world';
import type { ProvinceInputPayload, ProvinceSummary } from '@/types/world';

interface ProvinceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  countryCode: string;
  province?: ProvinceSummary;
}

interface FormState {
  name: string;
  population: string;
  terrain: string;
  resources: string;
  infrastructure: string;
}

const EMPTY: FormState = {
  name: '',
  population: '250000',
  terrain: 'coastal plain',
  resources: 'grain',
  infrastructure: '45',
};

function toFormState(province?: ProvinceSummary): FormState {
  if (!province) return EMPTY;

  return {
    name: province.name,
    population: String(province.population),
    terrain: province.terrain,
    resources: province.resources.join(', '),
    infrastructure: String(province.infrastructure),
  };
}

/** Mounts with the dialog, so each opening starts from the province passed in. */
function ProvinceForm({
  initial,
  province,
  countryCode,
  onSaved,
}: {
  initial: FormState;
  province?: ProvinceSummary;
  countryCode: string;
  onSaved: () => void;
}) {
  const isEdit = Boolean(province);
  const [values, setValues] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createMutation = useCreateProvince();
  const updateMutation = useUpdateProvince();
  const pending = createMutation.isPending || updateMutation.isPending;
  const serverError = createMutation.error ?? updateMutation.error;

  const setField = (key: keyof FormState, value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const nextErrors: Record<string, string> = {};
    const infrastructure = Number(values.infrastructure);
    const population = Number(values.population);

    if (values.name.trim().length < 2) nextErrors.name = 'Name needs at least 2 characters';
    if (!Number.isFinite(population) || population < 0) {
      nextErrors.population = 'Population cannot be negative';
    }
    if (values.terrain.trim().length < 2) nextErrors.terrain = 'Describe the terrain';
    if (!Number.isFinite(infrastructure) || infrastructure < 0 || infrastructure > 100) {
      nextErrors.infrastructure = 'Infrastructure must be between 0 and 100';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    const payload: ProvinceInputPayload = {
      name: values.name.trim(),
      population: Math.round(population),
      terrain: values.terrain.trim(),
      resources: values.resources
        .split(',')
        .map((resource) => resource.trim())
        .filter(Boolean),
      infrastructure: Math.round(infrastructure),
    };

    try {
      if (province) {
        await updateMutation.mutateAsync({ provinceId: province.id, payload });
      } else {
        await createMutation.mutateAsync({ countryCode, payload });
      }

      onSaved();
    } catch {
      // The mutation error renders below the form.
    }
  };

  return (
    <form className="space-y-3" onSubmit={handleSubmit} noValidate>
      <div className="space-y-1">
        <Label htmlFor="province-name" className="text-[11px]">
          Name
        </Label>
        <Input
          id="province-name"
          value={values.name}
          onChange={(event) => setField('name', event.target.value)}
        />
        {errors.name ? <p className="text-[10.5px] text-destructive">{errors.name}</p> : null}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label htmlFor="province-population" className="text-[11px]">
            Population
          </Label>
          <Input
            id="province-population"
            inputMode="numeric"
            value={values.population}
            onChange={(event) => setField('population', event.target.value)}
          />
          {errors.population ? (
            <p className="text-[10.5px] text-destructive">{errors.population}</p>
          ) : null}
        </div>

        <div className="space-y-1">
          <Label htmlFor="province-infrastructure" className="text-[11px]">
            Infrastructure
          </Label>
          <Input
            id="province-infrastructure"
            inputMode="numeric"
            value={values.infrastructure}
            onChange={(event) => setField('infrastructure', event.target.value)}
          />
          {errors.infrastructure ? (
            <p className="text-[10.5px] text-destructive">{errors.infrastructure}</p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor="province-terrain" className="text-[11px]">
          Terrain
        </Label>
        <Input
          id="province-terrain"
          value={values.terrain}
          onChange={(event) => setField('terrain', event.target.value)}
        />
        {errors.terrain ? <p className="text-[10.5px] text-destructive">{errors.terrain}</p> : null}
      </div>

      <div className="space-y-1">
        <Label htmlFor="province-resources" className="text-[11px]">
          Resources (comma separated)
        </Label>
        <Input
          id="province-resources"
          value={values.resources}
          onChange={(event) => setField('resources', event.target.value)}
        />
      </div>

      {serverError ? (
        <p role="alert" className="text-[11px] text-destructive">
          {serverError.message}
        </p>
      ) : null}

      <DialogFooter>
        <Button type="button" variant="ghost" size="sm" onClick={onSaved}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? 'Saving' : isEdit ? 'Save province' : 'Add province'}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function ProvinceFormDialog({
  open,
  onOpenChange,
  countryCode,
  province,
}: ProvinceFormDialogProps) {
  const isEdit = Boolean(province);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? `Edit ${province?.name}` : 'Add a province'}</DialogTitle>
          <DialogDescription>
            Province statistics persist to Atlas and the country area is recalculated.
          </DialogDescription>
        </DialogHeader>

        <ProvinceForm
          key={province?.id ?? 'new'}
          initial={toFormState(province)}
          province={province}
          countryCode={countryCode}
          onSaved={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
