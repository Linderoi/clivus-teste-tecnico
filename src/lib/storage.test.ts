import { describe, expect, it } from 'vitest';
import {
  formatStorageMB,
  isStorageAddonResource,
  isStorageResource,
  storageQuantityLabel,
  storageResourceLabel,
} from './storage';

describe('formatStorageMB', () => {
  it('formats megabytes and gigabytes', () => {
    expect(formatStorageMB(512)).toBe('512 MB');
    expect(formatStorageMB(1024)).toBe('1 GB');
    expect(formatStorageMB(1536)).toBe('1.5 GB');
  });
});

describe('storageResourceLabel', () => {
  it('returns labels for known storage resources', () => {
    expect(storageResourceLabel('storage_total_mb')).toBe('Armazenamento total');
    expect(storageResourceLabel('storage_documents_mb')).toBe('Documentos');
  });

  it('returns the raw key for unknown resources', () => {
    expect(storageResourceLabel('unknown_resource')).toBe('unknown_resource');
  });
});

describe('storageQuantityLabel', () => {
  it('formats storage quantities by unit', () => {
    expect(storageQuantityLabel(250, 'mb')).toBe('250 MB');
    expect(storageQuantityLabel(1, 'count')).toBe('1 arquivo');
    expect(storageQuantityLabel(5, 'count')).toBe('5 arquivos');
  });
});

describe('storage resource guards', () => {
  it('identifies storage and addon resources', () => {
    expect(isStorageResource('storage_total_mb')).toBe(true);
    expect(isStorageResource('invalid')).toBe(false);
    expect(isStorageAddonResource('storage_total_mb')).toBe(true);
    expect(isStorageAddonResource('max_files_count')).toBe(false);
  });
});
