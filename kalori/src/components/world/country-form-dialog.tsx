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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useCreateCountry, useUpdateCountry } from '@/hooks/use-world';
import {
  EMPTY_COUNTRY_FORM,
  countryProfileToForm,
  toCountryPayload,
  validateCountryForm,
  type CountryFormValues,
} from '@/lib/country-validation';
import type { CountryInputPayload, CountryProfile } from '@/types/world';

interface CountryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  continents: string[];
  profile?: CountryProfile;
}

type FieldKey = keyof CountryFormValues;

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <Label htmlFor={id} className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
        {label}
      </Label>
      {children}
      {error ? (
        <p role="alert" className="text-[10.5px] text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function initialValuesFor(profile: CountryProfile | undefined, continents: string[]): CountryFormValues {
  return profile
    ? countryProfileToForm(profile)
    : { ...EMPTY_COUNTRY_FORM, continent: continents[0] ?? '' };
}

/**
 * The form mounts with the dialog content, so every opening starts from the
 * profile it was opened with and any previous attempt is discarded.
 */
function CountryForm({
  initial,
  profile,
  continents,
  onSaved,
}: {
  initial: CountryFormValues;
  profile?: CountryProfile;
  continents: string[];
  onSaved: () => void;
}) {
  const isEdit = Boolean(profile);
  const [values, setValues] = useState<CountryFormValues>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createMutation = useCreateCountry();
  const updateMutation = useUpdateCountry();
  const pending = createMutation.isPending || updateMutation.isPending;
  const serverError = createMutation.error ?? updateMutation.error;

  const setField = (key: FieldKey, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const nextErrors = validateCountryForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    const payload = toCountryPayload(values);

    try {
      if (profile) {
        const updatePayload: Partial<CountryInputPayload> = { ...payload };
        delete updatePayload.shortCode;
        await updateMutation.mutateAsync({ code: profile.code, payload: updatePayload });
      } else {
        await createMutation.mutateAsync(payload);
      }

      onSaved();
    } catch {
      // The mutation error is rendered below the form.
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field id="country-name" label="Name" error={errors.name}>
          <Input
            id="country-name"
            value={values.name}
            onChange={(event) => setField('name', event.target.value)}
          />
        </Field>

        <Field id="country-code" label="Short code" error={errors.shortCode}>
          <Input
            id="country-code"
            value={values.shortCode}
            disabled={isEdit}
            placeholder="Auto from name"
            onChange={(event) => setField('shortCode', event.target.value.toUpperCase())}
          />
        </Field>

        <Field id="country-capital" label="Capital" error={errors.capital}>
          <Input
            id="country-capital"
            value={values.capital}
            onChange={(event) => setField('capital', event.target.value)}
          />
        </Field>

        <Field id="country-flag" label="Flag" error={errors.flag}>
          <Input
            id="country-flag"
            value={values.flag}
            onChange={(event) => setField('flag', event.target.value)}
          />
        </Field>

        <Field id="country-continent" label="Continent" error={errors.continent}>
          <Select
            value={values.continent}
            onValueChange={(value) => setField('continent', value)}
            disabled={isEdit}
          >
            <SelectTrigger id="country-continent" className="w-full">
              <SelectValue placeholder="Select a continent" />
            </SelectTrigger>
            <SelectContent>
              {continents.map((continent) => (
                <SelectItem key={continent} value={continent}>
                  {continent}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field id="country-colour" label="Colour" error={errors.colour}>
          <Input
            id="country-colour"
            value={values.colour}
            onChange={(event) => setField('colour', event.target.value)}
          />
        </Field>

        <Field id="country-population" label="Population" error={errors.population}>
          <Input
            id="country-population"
            inputMode="numeric"
            value={values.population}
            onChange={(event) => setField('population', event.target.value)}
          />
        </Field>

        <Field id="country-gdp" label="GDP (USD bn)" error={errors.gdp}>
          <Input
            id="country-gdp"
            inputMode="decimal"
            value={values.gdp}
            onChange={(event) => setField('gdp', event.target.value)}
          />
        </Field>

        <Field id="country-government" label="Government" error={errors.governmentType}>
          <Input
            id="country-government"
            value={values.governmentType}
            onChange={(event) => setField('governmentType', event.target.value)}
          />
        </Field>

        <Field id="country-leader" label="Leader" error={errors.leader}>
          <Input
            id="country-leader"
            value={values.leader}
            onChange={(event) => setField('leader', event.target.value)}
          />
        </Field>

        <Field id="country-stability" label="Stability (0-100)" error={errors.stability}>
          <Input
            id="country-stability"
            inputMode="numeric"
            value={values.stability}
            onChange={(event) => setField('stability', event.target.value)}
          />
        </Field>

        <Field id="country-personnel" label="Military personnel" error={errors.personnel}>
          <Input
            id="country-personnel"
            inputMode="numeric"
            value={values.personnel}
            onChange={(event) => setField('personnel', event.target.value)}
          />
        </Field>

        <Field id="country-growth" label="GDP growth %">
          <Input
            id="country-growth"
            inputMode="decimal"
            value={values.gdpGrowth}
            onChange={(event) => setField('gdpGrowth', event.target.value)}
          />
        </Field>

        <Field id="country-inflation" label="Inflation %">
          <Input
            id="country-inflation"
            inputMode="decimal"
            value={values.inflation}
            onChange={(event) => setField('inflation', event.target.value)}
          />
        </Field>

        <Field id="country-debt" label="Debt (% of GDP)">
          <Input
            id="country-debt"
            inputMode="decimal"
            value={values.debt}
            onChange={(event) => setField('debt', event.target.value)}
          />
        </Field>

        <Field id="country-currency" label="Currency">
          <Input
            id="country-currency"
            value={values.currency}
            onChange={(event) => setField('currency', event.target.value)}
          />
        </Field>
      </div>

      <Field id="country-resources" label="Resources (comma separated)">
        <Input
          id="country-resources"
          value={values.resources}
          onChange={(event) => setField('resources', event.target.value)}
        />
      </Field>

      <Field id="country-description" label="Description">
        <Textarea
          id="country-description"
          rows={2}
          value={values.description}
          onChange={(event) => setField('description', event.target.value)}
        />
      </Field>

      {Object.keys(errors).length > 0 ? (
        <p role="alert" className="text-[11.5px] text-destructive">
          Fix {Object.keys(errors).length} field
          {Object.keys(errors).length === 1 ? '' : 's'} before saving.
        </p>
      ) : null}

      {serverError ? (
        <p role="alert" className="text-[11.5px] text-destructive">
          {serverError.message}
        </p>
      ) : null}

      <DialogFooter>
        <Button type="button" variant="ghost" size="sm" onClick={onSaved}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? 'Saving' : isEdit ? 'Save changes' : 'Create country'}
        </Button>
      </DialogFooter>
    </form>
  );
}

/** One dialog for both administrative creation and editing. */
export function CountryFormDialog({ open, onOpenChange, continents, profile }: CountryFormDialogProps) {
  const isEdit = Boolean(profile);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[86vh] overflow-y-auto sm:max-w-[620px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? `Edit ${profile?.name}` : 'Create a country'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Changes are validated, logged in the country history and persisted to Atlas.'
              : 'The new state claims unoccupied territory inside the chosen continent.'}
          </DialogDescription>
        </DialogHeader>

        <CountryForm
          key={profile?.id ?? 'new'}
          initial={initialValuesFor(profile, continents)}
          profile={profile}
          continents={continents}
          onSaved={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
