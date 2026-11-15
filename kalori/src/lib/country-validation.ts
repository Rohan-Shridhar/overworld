import type { CountryInputPayload, CountryProfile } from '@/types/world';

export interface CountryFormValues {
  name: string;
  shortCode: string;
  flag: string;
  colour: string;
  capital: string;
  continent: string;
  population: string;
  gdp: string;
  governmentType: string;
  leader: string;
  stability: string;
  description: string;
  resources: string;
  personnel: string;
  gdpGrowth: string;
  inflation: string;
  debt: string;
  currency: string;
}

export const EMPTY_COUNTRY_FORM: CountryFormValues = {
  name: '',
  shortCode: '',
  flag: '🏳️',
  colour: '#4a6fa5',
  capital: '',
  continent: '',
  population: '1000000',
  gdp: '50',
  governmentType: 'Federal Republic',
  leader: '',
  stability: '60',
  description: '',
  resources: '',
  personnel: '0',
  gdpGrowth: '2',
  inflation: '3',
  debt: '45',
  currency: 'Aurel',
};

const isBlank = (value: string): boolean => value.trim().length === 0;

/** Client-side mirror of the server's Zod rules, with field-level messages. */
export function validateCountryForm(values: CountryFormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  const population = Number(values.population);
  const gdp = Number(values.gdp);
  const stability = Number(values.stability);
  const personnel = Number(values.personnel === '' ? 0 : values.personnel);

  if (values.name.trim().length < 2) errors.name = 'Name needs at least 2 characters';
  if (!isBlank(values.shortCode) && !/^[A-Za-z]{2,4}$/.test(values.shortCode.trim())) {
    errors.shortCode = 'Code must be 2 to 4 letters';
  }
  if (isBlank(values.flag)) errors.flag = 'Choose a flag';
  if (!/^#[0-9a-fA-F]{6}$/.test(values.colour.trim())) {
    errors.colour = 'Colour must be a hex value like #4a6fa5';
  }
  if (values.capital.trim().length < 2) errors.capital = 'Capital needs at least 2 characters';
  if (isBlank(values.continent)) errors.continent = 'Choose a continent';
  if (!Number.isFinite(population) || population < 1_000) {
    errors.population = 'Population must be at least 1,000';
  }
  if (!Number.isFinite(gdp) || gdp < 0) errors.gdp = 'GDP cannot be negative';
  if (values.governmentType.trim().length < 2) {
    errors.governmentType = 'Government type needs at least 2 characters';
  }
  if (values.leader.trim().length < 2) errors.leader = 'Leader needs at least 2 characters';
  if (!Number.isFinite(stability) || stability < 0 || stability > 100) {
    errors.stability = 'Stability must be between 0 and 100';
  }
  if (!Number.isFinite(personnel) || personnel < 0) errors.personnel = 'Personnel cannot be negative';

  return errors;
}

export function toCountryPayload(values: CountryFormValues): CountryInputPayload {
  const resources = values.resources
    .split(',')
    .map((resource) => resource.trim())
    .filter((resource) => resource.length > 0);

  return {
    name: values.name.trim(),
    ...(isBlank(values.shortCode) ? {} : { shortCode: values.shortCode.trim().toUpperCase() }),
    flag: values.flag.trim(),
    colour: values.colour.trim(),
    capital: values.capital.trim(),
    continent: values.continent.trim(),
    population: Math.round(Number(values.population)),
    gdp: Number(values.gdp),
    governmentType: values.governmentType.trim(),
    leader: values.leader.trim(),
    stability: Math.round(Number(values.stability)),
    description: values.description.trim(),
    resources,
    economy: {
      gdpGrowth: Number(values.gdpGrowth),
      inflation: Number(values.inflation),
      debt: Number(values.debt),
      currency: values.currency.trim() || 'Credits',
    },
    military: { personnel: Math.round(Number(values.personnel)) },
  };
}

export function countryProfileToForm(profile: CountryProfile): CountryFormValues {
  return {
    name: profile.name,
    shortCode: profile.code,
    flag: profile.flag,
    colour: profile.colour,
    capital: profile.capital,
    continent: profile.continent,
    population: String(profile.population),
    gdp: String(profile.gdp),
    governmentType: profile.governmentType,
    leader: profile.leader,
    stability: String(profile.stability),
    description: profile.description,
    resources: profile.resources.join(', '),
    personnel: String(profile.military.personnel),
    gdpGrowth: String(profile.economy.gdpGrowth),
    inflation: String(profile.economy.inflation),
    debt: String(profile.economy.debt),
    currency: profile.economy.currency,
  };
}
