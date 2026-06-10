export const COMMERCIAL_RESOURCES = [
  'empresas',
  'cnpjs',
  'empresa_extra',
  'cnpj_extra',
  'armazenamento',
  'usuarios',
] as const;

export type CommercialResource = (typeof COMMERCIAL_RESOURCES)[number];

const COMMERCIAL_RESOURCE_LABELS: Record<CommercialResource, string> = {
  empresas: 'Empresas',
  cnpjs: 'CNPJs',
  empresa_extra: 'Empresa extra',
  cnpj_extra: 'CNPJ extra',
  armazenamento: 'Armazenamento',
  usuarios: 'Usuários',
};

const CNPJ_EXTRA_RESOURCES = new Set<CommercialResource>(['cnpj_extra']);

export function commercialResourceLabel(key: string): string {
  if (isCommercialResource(key)) {
    return COMMERCIAL_RESOURCE_LABELS[key];
  }
  return key;
}

export function isCnpjExtraResource(key: string): boolean {
  return isCommercialResource(key) && CNPJ_EXTRA_RESOURCES.has(key);
}

function isCommercialResource(key: string): key is CommercialResource {
  return (COMMERCIAL_RESOURCES as readonly string[]).includes(key);
}
