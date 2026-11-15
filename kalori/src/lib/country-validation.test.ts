import { describe, expect, it } from 'vitest';
import {
  EMPTY_COUNTRY_FORM,
  countryProfileToForm,
  toCountryPayload,
  validateCountryForm,
  type CountryFormValues,
} from './country-validation';
import type { CountryProfile } from '@/types/world';

const VALID: CountryFormValues = {
  ...EMPTY_COUNTRY_FORM,
  name: 'Testland',
  capital: 'Testholm',
  continent: 'Aurelia',
  leader: 'Ada Vasko',
  population: '5000000',
};

describe('country form validation', () => {
  it('accepts a complete form', () => {
    expect(validateCountryForm(VALID)).toEqual({});
  });

  it('rejects a short name and a short capital', () => {
    const errors = validateCountryForm({ ...VALID, name: 'A', capital: 'X' });

    expect(errors.name).toMatch(/at least 2 characters/);
    expect(errors.capital).toMatch(/at least 2 characters/);
  });

  it('rejects an invalid colour', () => {
    expect(validateCountryForm({ ...VALID, colour: 'blue' }).colour).toMatch(/hex value/);
  });

  it('rejects an implausible population', () => {
    expect(validateCountryForm({ ...VALID, population: '12' }).population).toMatch(/at least 1,000/);
  });

  it('rejects stability outside 0-100', () => {
    expect(validateCountryForm({ ...VALID, stability: '140' }).stability).toMatch(/between 0 and 100/);
  });

  it('rejects a negative GDP and negative personnel', () => {
    const errors = validateCountryForm({ ...VALID, gdp: '-4', personnel: '-1' });

    expect(errors.gdp).toBeDefined();
    expect(errors.personnel).toBeDefined();
  });

  it('rejects a malformed short code', () => {
    expect(validateCountryForm({ ...VALID, shortCode: 'ABC123' }).shortCode).toMatch(/2 to 4 letters/);
  });
});

describe('country payload mapping', () => {
  it('converts form strings into the API payload', () => {
    const payload = toCountryPayload({
      ...VALID,
      shortCode: 'tsl',
      resources: 'grain, timber ,',
      personnel: '12000',
      gdpGrowth: '3.2',
    });

    expect(payload.shortCode).toBe('TSL');
    expect(payload.population).toBe(5_000_000);
    expect(payload.resources).toEqual(['grain', 'timber']);
    expect(payload.military?.personnel).toBe(12_000);
    expect(payload.economy?.gdpGrowth).toBe(3.2);
  });

  it('omits the short code when blank', () => {
    expect(toCountryPayload({ ...VALID, shortCode: '  ' })).not.toHaveProperty('shortCode');
  });

  it('round-trips a profile back into form values', () => {
    const profile = {
      name: 'Testland',
      code: 'TES',
      flag: '🏳️',
      colour: '#445566',
      capital: 'Testholm',
      continent: 'Aurelia',
      population: 5_000_000,
      gdp: 120,
      governmentType: 'Federal Republic',
      leader: 'Ada Vasko',
      stability: 66,
      description: '',
      resources: ['grain'],
      military: { personnel: 1000 },
      economy: { gdpGrowth: 2, inflation: 3, debt: 40, currency: 'Aurel' },
    } as unknown as CountryProfile;

    const form = countryProfileToForm(profile);

    expect(form.name).toBe('Testland');
    expect(form.shortCode).toBe('TES');
    expect(form.personnel).toBe('1000');
    expect(form.resources).toBe('grain');
  });
});
