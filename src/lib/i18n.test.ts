import { describe, expect, it } from 'vitest';
import { t } from './i18n';

describe('t', () => {
  it('returns Portuguese translations by default', () => {
    expect(t('extras.empty')).toBe('Você ainda não possui extras.');
    expect(t('common.save')).toBe('Salvar');
  });

  it('returns English translations when requested', () => {
    expect(t('extras.empty', 'en')).toBe("You don't have any extras yet.");
    expect(t('common.save', 'en')).toBe('Save');
  });

  it('falls back to Portuguese for unknown language keys', () => {
    expect(t('app.name', 'en')).toBe('CLIVUS');
  });
});
