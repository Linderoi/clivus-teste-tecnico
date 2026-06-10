export type PaymentMethod = 'pix' | 'credit_card' | 'debit_card' | 'boleto' | 'manual';

export type BillingCycle = 'monthly' | 'yearly' | 'once';

export type CheckoutProductType =
  | 'plano'
  | 'addon'
  | 'upsell'
  | 'order_bump'
  | 'armazenamento'
  | 'cnpj_extra'
  | 'empresa_extra'
  | 'usuario_extra';

export interface CheckoutMetadata {
  produto_tipo: CheckoutProductType;
  produto_id: string;
  produto_nome: string;
  valor_centavos: number;
  forma_pagamento: PaymentMethod;
  ciclo: BillingCycle;
  gateway_provider: string;
  gateway_fallback: string | null;
  empresa_id?: string;
  quantidade?: number;
  quantidade_mb?: number;
  unidade?: 'mb' | 'count';
  recurso?: string;
}

export interface PendingTransaction {
  id: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  paymentMethod: PaymentMethod;
  billingCycle: BillingCycle;
  gatewayProvider: string;
  gatewayFallback: string | null;
  metadata: CheckoutMetadata;
  createdAt: string;
}

export interface BuildCheckoutMetadataParams {
  produtoTipo: CheckoutProductType;
  produtoId: string;
  produtoNome: string;
  valorCentavos: number;
  formaPagamento: PaymentMethod;
  ciclo?: BillingCycle;
  empresaId?: string;
  quantidade?: number;
  quantidadeMb?: number;
  unidade?: 'mb' | 'count';
  recurso?: string;
  gatewayProvider?: string;
  gatewayFallback?: string | null;
}

export interface GatewayPlaceholder {
  provider: 'manual';
  label: string;
  supportsFallback: false;
}

export function resolveGatewayPlaceholder(): GatewayPlaceholder {
  return {
    provider: 'manual',
    label: 'Gateway manual (placeholder)',
    supportsFallback: false,
  };
}

export function buildCheckoutMetadata(params: BuildCheckoutMetadataParams): CheckoutMetadata {
  const gateway = resolveGatewayPlaceholder();

  return {
    produto_tipo: params.produtoTipo,
    produto_id: params.produtoId,
    produto_nome: params.produtoNome,
    valor_centavos: params.valorCentavos,
    forma_pagamento: params.formaPagamento,
    ciclo: params.ciclo ?? 'once',
    gateway_provider: params.gatewayProvider ?? gateway.provider,
    gateway_fallback: params.gatewayFallback ?? null,
    ...(params.empresaId ? { empresa_id: params.empresaId } : {}),
    ...(params.quantidade !== undefined ? { quantidade: params.quantidade } : {}),
    ...(params.quantidadeMb !== undefined ? { quantidade_mb: params.quantidadeMb } : {}),
    ...(params.unidade ? { unidade: params.unidade } : {}),
    ...(params.recurso ? { recurso: params.recurso } : {}),
  };
}

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  pix: 'PIX',
  credit_card: 'Cartão de crédito',
  debit_card: 'Cartão de débito',
  boleto: 'Boleto',
  manual: 'Pagamento manual',
};

export function formatPaymentMethod(method: PaymentMethod): string {
  return PAYMENT_METHOD_LABELS[method];
}
