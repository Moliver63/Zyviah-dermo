import "dotenv/config";
import { db } from "../db";
import { produtos } from "../../shared/schema";

// Séruns à venda; os demais entram como "Sob consulta" até ter preço.
// Preços podem ser alterados em /admin/produtos.
async function seed() {
  console.log("Populando catálogo Zyviah...");

  const PRECOS: Record<string, string> = {
    "serum-ghk-cu": "199.90",
    "serum-pdrn-exossomos": "199.90",
  };

  const catalogo = [
      {
        nome: "Gel de Limpeza",
        slug: "gel-de-limpeza",
        categoria: "limpeza" as const,
        conteudo: "150 mL",
        descricao: "Gel para a limpeza do rosto.",
        ativos: [],
        imagens: ["/produtos/gel-de-limpeza.jpg"],
      },
      {
        nome: "Bruma Facial",
        slug: "bruma-facial",
        categoria: "limpeza" as const,
        conteudo: "100 mL",
        descricao: "Bruma em spray para refrescar a pele do rosto.",
        ativos: [],
        imagens: ["/produtos/bruma-facial.jpg"],
      },
      {
        nome: "Sérum GHK-Cu",
        slug: "serum-ghk-cu",
        categoria: "seruns" as const,
        conteudo: "30 mL",
        descricao: "Sérum facial com peptídeo de cobre. Ajuda a melhorar a aparência de firmeza e elasticidade da pele.",
        ativos: ["GHK-Cu (peptídeo de cobre)"],
        imagens: ["/produtos/serum-ghk-cu.jpg"],
      },
      {
        nome: "Sérum PDRN + Exossomos",
        slug: "serum-pdrn-exossomos",
        categoria: "seruns" as const,
        conteudo: "30 mL",
        descricao: "Sérum facial com ativos coreanos. Hidrata e melhora a aparência da textura da pele.",
        ativos: ["PDRN", "Exossomos"],
        imagens: ["/produtos/serum-pdrn-exossomos.jpg"],
      },
      {
        nome: "Creme para Olhos",
        slug: "creme-para-olhos",
        categoria: "cremes" as const,
        conteudo: "15 g",
        descricao: "Creme para o cuidado da área dos olhos.",
        ativos: [],
        imagens: ["/produtos/creme-para-olhos.jpg"],
      },
      {
        nome: "Creme Hidratante",
        slug: "creme-hidratante",
        categoria: "cremes" as const,
        conteudo: "50 g",
        descricao: "Creme hidratante para o rosto.",
        ativos: [],
        imagens: ["/produtos/creme-hidratante.jpg"],
      },
  ];

  await db
    .insert(produtos)
    .values(
      catalogo.map((p) => {
        const preco = PRECOS[p.slug];
        // sem preço definido, o produto entra como "Sob consulta"
        return { ...p, precoBase: preco ?? "0", precoSobConsulta: !preco };
      })
    )
    .onConflictDoNothing();

  console.log("Pronto: 6 produtos.");
  process.exit(0);
}

seed().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
