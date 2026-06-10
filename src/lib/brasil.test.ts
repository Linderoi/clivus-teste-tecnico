import { describe, expect, it } from 'vitest';
import { validateCNPJ, validateCPF } from './brasil';

describe('validateCPF', () => {
  it('accepts valid CPF numbers', () => {
    expect(validateCPF('529.982.247-25')).toBe(true);
    expect(validateCPF('11144477735')).toBe(true);
    expect(validateCPF('39053344705')).toBe(true);
  });

  it('rejects invalid CPF numbers', () => {
    expect(validateCPF('111.111.111-11')).toBe(false);
    expect(validateCPF('123.456.789-00')).toBe(false);
    expect(validateCPF('00000000000')).toBe(false);
    expect(validateCPF('123')).toBe(false);
    expect(validateCPF('')).toBe(false);
  });
});

describe('validateCNPJ', () => {
  it('accepts valid CNPJ numbers', () => {
    expect(validateCNPJ('11.222.333/0001-81')).toBe(true);
    expect(validateCNPJ('00000000000191')).toBe(true);
    expect(validateCNPJ('04.252.011/0001-10')).toBe(true);
  });

  it('rejects invalid CNPJ numbers', () => {
    expect(validateCNPJ('11.111.111/1111-11')).toBe(false);
    expect(validateCNPJ('12.345.678/0001-00')).toBe(false);
    expect(validateCNPJ('00000000000000')).toBe(false);
    expect(validateCNPJ('123')).toBe(false);
    expect(validateCNPJ('')).toBe(false);
  });
});
