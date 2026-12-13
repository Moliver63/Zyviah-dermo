// Constantes compartilhadas entre client e server.

// Fonte única das categorias — ordem, rótulo e descrição usados em
// Header, Home, Catálogo, ProdutoCard, ProdutoDetalhe e no admin.
export const CATEGORIAS = [
  { valor: "limpeza", label: "Limpeza e Bruma", descricao: "Gel de limpeza e bruma facial." },
  { valor: "seruns", label: "Séruns", descricao: "GHK-Cu e PDRN + Exossomos." },
  { valor: "cremes", label: "Cremes", descricao: "Hidratante facial e creme para olhos." },
  { valor: "kits", label: "Kits", descricao: "Rotinas combinadas em um só pedido." },
] as const;

export const CATEGORIAS_VALIDAS = ["limpeza", "seruns", "cremes", "kits"] as const;

export type Categoria = (typeof CATEGORIAS_VALIDAS)[number];

export function labelCategoria(valor: string): string {
  return CATEGORIAS.find((c) => c.valor === valor)?.label ?? valor;
}

export const ROTA_NAO_ENCONTRADA_MSG = "Rota não encontrada.";
export const ERRO_INTERNO_MSG = "Erro interno do servidor.";

// Fonte única dos status de pedido — ordem do fluxo, rótulo e cor do
// badge usados no admin (lista e detalhe de pedidos).
export const STATUS_PEDIDO = [
  { valor: "aguardando_pagamento", label: "Aguardando pagamento", cor: "bg-linha text-tinta" },
  { valor: "pago", label: "Pago", cor: "bg-ghk-claro text-ghk" },
  { valor: "em_separacao", label: "Em separação", cor: "bg-ouro/20 text-ouro" },
  { valor: "pronto_envio", label: "Pronto para envio", cor: "bg-ouro/20 text-ouro" },
  { valor: "enviado", label: "Enviado", cor: "bg-ghk-claro text-ghk" },
  { valor: "entregue", label: "Entregue", cor: "bg-ghk text-marfim" },
  { valor: "cancelado", label: "Cancelado", cor: "bg-red-100 text-red-700" },
] as const;

export function labelStatusPedido(valor: string): string {
  return STATUS_PEDIDO.find((s) => s.valor === valor)?.label ?? valor;
}

export function corStatusPedido(valor: string): string {
  return STATUS_PEDIDO.find((s) => s.valor === valor)?.cor ?? "bg-linha text-tinta";
}
