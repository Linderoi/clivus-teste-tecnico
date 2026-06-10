export function normalizeDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function formatCPF(value: string): string {
  const d = normalizeDigits(value).slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

export function formatCNPJ(value: string): string {
  const d = normalizeDigits(value).slice(0, 14);
  if (d.length <= 2) return d;
  if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`;
  if (d.length <= 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`;
  if (d.length <= 12) {
    return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8)}`;
  }
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
}

export function formatCEP(value: string): string {
  const d = normalizeDigits(value).slice(0, 8);
  if (d.length <= 5) return d;
  return `${d.slice(0, 5)}-${d.slice(5)}`;
}

export function formatPhone(value: string): string {
  const d = normalizeDigits(value).slice(0, 11);
  if (d.length === 0) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function isRepeatedDigits(digits: string): boolean {
  return /^(\d)\1+$/.test(digits);
}

export function validateCPF(value: string): boolean {
  const d = normalizeDigits(value);
  if (d.length !== 11 || isRepeatedDigits(d)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i += 1) sum += Number(d[i]) * (10 - i);
  let check = (sum * 10) % 11;
  if (check === 10) check = 0;
  if (check !== Number(d[9])) return false;
  sum = 0;
  for (let i = 0; i < 10; i += 1) sum += Number(d[i]) * (11 - i);
  check = (sum * 10) % 11;
  if (check === 10) check = 0;
  return check === Number(d[10]);
}

export function validateCNPJ(value: string): boolean {
  const d = normalizeDigits(value);
  if (d.length !== 14 || isRepeatedDigits(d)) return false;
  const weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  let sum = 0;
  for (let i = 0; i < 12; i += 1) sum += Number(d[i]) * weights1[i];
  let check = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  if (check !== Number(d[12])) return false;
  sum = 0;
  for (let i = 0; i < 13; i += 1) sum += Number(d[i]) * weights2[i];
  check = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  return check === Number(d[13]);
}

export function validateCEP(value: string): boolean {
  return normalizeDigits(value).length === 8;
}

export function validatePhone(value: string): boolean {
  const len = normalizeDigits(value).length;
  return len === 10 || len === 11;
}

export function validateEmail(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export interface CnpjLookupResult {
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string | null;
  situacao: string | null;
  source: 'brasilapi' | 'receitaws' | 'fallback';
}

export interface CepLookupResult {
  cep: string;
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
  source: 'viacep' | 'brasilapi' | 'fallback';
}

interface BrasilApiCnpjResponse {
  cnpj?: string;
  razao_social?: string;
  nome_fantasia?: string;
  descricao_situacao_cadastral?: string;
}

interface ReceitaWsCnpjResponse {
  cnpj?: string;
  nome?: string;
  fantasia?: string;
  situacao?: string;
  status?: string;
}

interface ViaCepResponse {
  cep?: string;
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
  erro?: boolean;
}

interface BrasilApiCepResponse {
  cep?: string;
  street?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
}

function buildFallbackCnpj(cnpj: string): CnpjLookupResult {
  return {
    cnpj,
    razaoSocial: '',
    nomeFantasia: null,
    situacao: null,
    source: 'fallback',
  };
}

function buildFallbackCep(cep: string): CepLookupResult {
  return {
    cep,
    logradouro: '',
    bairro: '',
    localidade: '',
    uf: '',
    source: 'fallback',
  };
}

export async function lookupCNPJ(value: string): Promise<CnpjLookupResult> {
  const cnpj = normalizeDigits(value);
  if (!validateCNPJ(cnpj)) {
    return buildFallbackCnpj(cnpj);
  }

  try {
    const brasilApiResponse = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${cnpj}`);
    if (brasilApiResponse.ok) {
      const data = (await brasilApiResponse.json()) as BrasilApiCnpjResponse;
      return {
        cnpj,
        razaoSocial: data.razao_social ?? '',
        nomeFantasia: data.nome_fantasia ?? null,
        situacao: data.descricao_situacao_cadastral ?? null,
        source: 'brasilapi',
      };
    }
  } catch {
    // Try fallback provider below.
  }

  try {
    const receitaResponse = await fetch(`https://www.receitaws.com.br/v1/cnpj/${cnpj}`);
    if (receitaResponse.ok) {
      const data = (await receitaResponse.json()) as ReceitaWsCnpjResponse;
      if (data.status !== 'ERROR') {
        return {
          cnpj,
          razaoSocial: data.nome ?? '',
          nomeFantasia: data.fantasia ?? null,
          situacao: data.situacao ?? null,
          source: 'receitaws',
        };
      }
    }
  } catch {
    // Return empty fallback below.
  }

  return buildFallbackCnpj(cnpj);
}

export async function lookupCEP(value: string): Promise<CepLookupResult> {
  const cep = normalizeDigits(value);
  if (!validateCEP(cep)) {
    return buildFallbackCep(cep);
  }

  try {
    const viaCepResponse = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    if (viaCepResponse.ok) {
      const data = (await viaCepResponse.json()) as ViaCepResponse;
      if (!data.erro) {
        return {
          cep,
          logradouro: data.logradouro ?? '',
          bairro: data.bairro ?? '',
          localidade: data.localidade ?? '',
          uf: data.uf ?? '',
          source: 'viacep',
        };
      }
    }
  } catch {
    // Try fallback provider below.
  }

  try {
    const brasilApiResponse = await fetch(`https://brasilapi.com.br/api/cep/v1/${cep}`);
    if (brasilApiResponse.ok) {
      const data = (await brasilApiResponse.json()) as BrasilApiCepResponse;
      return {
        cep,
        logradouro: data.street ?? '',
        bairro: data.neighborhood ?? '',
        localidade: data.city ?? '',
        uf: data.state ?? '',
        source: 'brasilapi',
      };
    }
  } catch {
    // Return empty fallback below.
  }

  return buildFallbackCep(cep);
}
