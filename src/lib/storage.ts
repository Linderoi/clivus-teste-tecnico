export const STORAGE_RESOURCES = [
  'storage_total_mb',
  'storage_documents_mb',
  'storage_attachments_mb',
  'storage_reports_mb',
  'storage_imports_mb',
  'storage_exports_mb',
  'storage_backups_mb',
  'max_file_size_mb',
  'max_files_count',
  'monthly_upload_mb',
] as const;

export type StorageResource = (typeof STORAGE_RESOURCES)[number];

const STORAGE_RESOURCE_LABELS: Record<StorageResource, string> = {
  storage_total_mb: 'Armazenamento total',
  storage_documents_mb: 'Documentos',
  storage_attachments_mb: 'Anexos',
  storage_reports_mb: 'Relatórios',
  storage_imports_mb: 'Importações',
  storage_exports_mb: 'Exportações',
  storage_backups_mb: 'Backups',
  max_file_size_mb: 'Tamanho máximo por arquivo',
  max_files_count: 'Quantidade máxima de arquivos',
  monthly_upload_mb: 'Upload mensal',
};

const STORAGE_ADDON_RESOURCES = new Set<StorageResource>([
  'storage_total_mb',
  'storage_documents_mb',
  'storage_attachments_mb',
  'storage_reports_mb',
  'storage_imports_mb',
  'storage_exports_mb',
  'storage_backups_mb',
  'monthly_upload_mb',
]);

export function formatStorageMB(mb: number): string {
  if (mb >= 1024) {
    const gb = mb / 1024;
    const formatted = Number.isInteger(gb) ? gb.toString() : gb.toFixed(1);
    return `${formatted} GB`;
  }
  return `${mb} MB`;
}

export function storageResourceLabel(resource: string): string {
  if (isStorageResource(resource)) {
    return STORAGE_RESOURCE_LABELS[resource];
  }
  return resource;
}

export function storageQuantityLabel(qty: number, unit: 'mb' | 'count' = 'mb'): string {
  if (unit === 'count') {
    return qty === 1 ? '1 arquivo' : `${qty} arquivos`;
  }
  return formatStorageMB(qty);
}

export function isStorageResource(resource: string): resource is StorageResource {
  return (STORAGE_RESOURCES as readonly string[]).includes(resource);
}

export function isStorageAddonResource(resource: string): boolean {
  return isStorageResource(resource) && STORAGE_ADDON_RESOURCES.has(resource);
}
