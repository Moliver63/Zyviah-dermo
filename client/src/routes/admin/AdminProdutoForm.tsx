import { useEffect, useState, type ReactNode } from "react";
import { useLocation, useParams } from "wouter";
import { trpc } from "../../lib/trpc";
import { CATEGORIAS, type Categoria } from "@shared/const";
import AdminGuard from "./AdminGuard";
import AdminLayout from "./AdminLayout";
import { Card, Botao, Label, campoBase } from "./AdminUI";

function gerarSlug(nome: string) {
  return nome
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const LIMITE_IMAGENS = 10;

function Secao({
  titulo,
  descricao,
  children,
}: {
  titulo: string;
  descricao?: string;
  children: ReactNode;
}) {
  return (
    <Card className="p-6">
      <p className="text-sm font-semibold text-[#1B1714]">{titulo}</p>
      {descricao && <p className="mt-0.5 text-xs text-[#6F675C]">{descricao}</p>}
      <div className="mt-5 space-y-4">{children}</div>
    </Card>
  );
}

function Formulario() {
  const { slug: slugEdicao } = useParams<{ slug?: string }>();
  const editando = !!slugEdicao;
  const [, navegar] = useLocation();
  const utils = trpc.useUtils();

  const { data: produtoExistente } = trpc.produtos.buscarPorSlug.useQuery(
    { slug: slugEdicao ?? "" },
    { enabled: editando }
  );

  const [nome, setNome] = useState(produtoExistente?.nome ?? "");
  const [slug, setSlug] = useState(produtoExistente?.slug ?? "");
  const [slugEditadoManualmente, setSlugEditadoManualmente] = useState(editando);
  const [categoria, setCategoria] = useState<Categoria>(
    produtoExistente?.categoria ?? "seruns"
  );
  const [descricao, setDescricao] = useState(produtoExistente?.descricao ?? "");
  const [precoBase, setPrecoBase] = useState(produtoExistente?.precoBase ?? "");
  const [precoSobConsulta, setPrecoSobConsulta] = useState(
    produtoExistente?.precoSobConsulta ?? false
  );
  const [conteudo, setConteudo] = useState("");
  const [ativos, setAtivos] = useState("");
  const [modoDeUso, setModoDeUso] = useState("");
  const [composicao, setComposicao] = useState("");
  const [advertencias, setAdvertencias] = useState("");
  const [processoAnvisa, setProcessoAnvisa] = useState("");
  const [ativo, setAtivo] = useState(produtoExistente?.ativo ?? true);
  const [controlarEstoque, setControlarEstoque] = useState(
    produtoExistente?.controlarEstoque ?? false
  );
  const [estoque, setEstoque] = useState(produtoExistente?.estoque ?? 0);
  const [imagens, setImagens] = useState<string[]>(produtoExistente?.imagens ?? []);
  const [enviandoImagem, setEnviandoImagem] = useState(false);
  const [progressoUpload, setProgressoUpload] = useState<{ atual: number; total: number } | null>(
    null
  );
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!produtoExistente) return;
    setNome(produtoExistente.nome);
    setSlug(produtoExistente.slug);
    setCategoria(produtoExistente.categoria);
    setDescricao(produtoExistente.descricao ?? "");
    setPrecoBase(produtoExistente.precoBase);
    setPrecoSobConsulta(produtoExistente.precoSobConsulta);
    setControlarEstoque(produtoExistente.controlarEstoque);
    setEstoque(produtoExistente.estoque);
    setConteudo(produtoExistente.conteudo ?? "");
    setAtivos(produtoExistente.ativos?.join(", ") ?? "");
    setModoDeUso(produtoExistente.modoDeUso ?? "");
    setComposicao(produtoExistente.composicao ?? "");
    setAdvertencias(produtoExistente.advertencias ?? "");
    setProcessoAnvisa(produtoExistente.processoAnvisa ?? "");
    setAtivo(produtoExistente.ativo);
    setImagens(produtoExistente.imagens ?? []);
  }, [produtoExistente]);

  const gerarUpload = trpc.admin.gerarUploadCloudflare.useMutation();
  const criar = trpc.produtos.criar.useMutation();
  const atualizar = trpc.produtos.atualizar.useMutation();
  const notificarNovidade = trpc.produtos.notificarNovidade.useMutation();
  const salvando = criar.isPending || atualizar.isPending;

  async function handleUploadImagens(arquivos: FileList) {
    const lista = Array.from(arquivos);
    const vagas = LIMITE_IMAGENS - imagens.length;

    if (vagas <= 0) {
      setErro(`Limite de ${LIMITE_IMAGENS} imagens por produto atingido.`);
      return;
    }

    const paraEnviar = lista.slice(0, vagas);
    if (lista.length > vagas) {
      setErro(
        `Só cabem mais ${vagas} imagem(ns) (limite de ${LIMITE_IMAGENS}). As demais foram ignoradas.`
      );
    } else {
      setErro(null);
    }

    for (let i = 0; i < paraEnviar.length; i++) {
      setProgressoUpload({ atual: i + 1, total: paraEnviar.length });
      await handleUploadImagem(paraEnviar[i]);
    }
    setProgressoUpload(null);
  }

  async function handleUploadImagem(arquivo: File) {
    if (imagens.length >= LIMITE_IMAGENS) {
      setErro(`Limite de ${LIMITE_IMAGENS} imagens por produto atingido.`);
      return;
    }

    setErro(null);
    setEnviandoImagem(true);
    try {
      const { uploadURL } = await gerarUpload.mutateAsync();

      const formData = new FormData();
      formData.append("file", arquivo);

      const resposta = await fetch(uploadURL, { method: "POST", body: formData });
      const dados = await resposta.json();

      if (!resposta.ok || !dados.success) {
        throw new Error(dados?.errors?.[0]?.message ?? "Falha no upload da imagem.");
      }

      const urlImagem = dados.result.variants[0] as string;
      setImagens((atual) => [...atual, urlImagem]);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha no upload da imagem.");
    } finally {
      setEnviandoImagem(false);
    }
  }

  function removerImagem(url: string) {
    setImagens((atual) => atual.filter((i) => i !== url));
  }

  async function salvar() {
    setErro(null);

    if (!nome.trim() || !slug.trim() || (!precoSobConsulta && !(Number(precoBase) > 0))) {
      setErro("Preencha ao menos nome, slug e preço base (ou marque 'sob consulta').");
      return;
    }

    const dadosComuns = {
      nome,
      slug,
      categoria,
      descricao: descricao || undefined,
      precoBase: precoBase || "0",
      precoSobConsulta,
      controlarEstoque,
      estoque: Number(estoque),
      conteudo: conteudo.trim() || null,
      ativos: ativos.split(",").map((a) => a.trim()).filter(Boolean),
      modoDeUso: modoDeUso || null,
      composicao: composicao || null,
      advertencias: advertencias || null,
      processoAnvisa: processoAnvisa || null,
      imagens,
      ativo,
    };

    try {
      if (editando && produtoExistente) {
        await atualizar.mutateAsync({ id: produtoExistente.id, dados: dadosComuns });
      } else {
        await criar.mutateAsync({ ...dadosComuns, ehKit: false });
      }
      await utils.produtos.listar.invalidate();
      navegar("/admin/produtos");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível salvar o produto.");
    }
  }

  return (
    <AdminLayout
      titulo={editando ? "Editar produto" : "Novo produto"}
      acoes={
        <>
          {editando && produtoExistente && (
            <Botao
              variante="secundario"
              onClick={() => notificarNovidade.mutate({ produtoId: produtoExistente.id })}
              disabled={notificarNovidade.isPending}
            >
              {notificarNovidade.isPending
                ? "Enviando…"
                : notificarNovidade.isSuccess
                ? `Avisados ${notificarNovidade.data.enviados}`
                : "Avisar assinantes"}
            </Botao>
          )}
          <Botao variante="secundario" onClick={() => navegar("/admin/produtos")}>
            Cancelar
          </Botao>
          <Botao variante="primario" onClick={salvar} disabled={salvando || enviandoImagem}>
            {salvando ? "Salvando…" : "Salvar produto"}
          </Botao>
        </>
      }
    >
      <div className="mx-auto max-w-2xl space-y-6">
        {erro && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erro}</p>
        )}

        <Secao titulo="Informações básicas">
          <div>
            <Label>Nome</Label>
            <input
              value={nome}
              onChange={(e) => {
                setNome(e.target.value);
                if (!slugEditadoManualmente) setSlug(gerarSlug(e.target.value));
              }}
              className={campoBase}
            />
          </div>

          <div>
            <Label>Slug (URL do produto)</Label>
            <input
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value);
                setSlugEditadoManualmente(true);
              }}
              className={`${campoBase} font-mono`}
            />
          </div>

          <div>
            <Label>Categoria</Label>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value as Categoria)}
              className={campoBase}
            >
              {CATEGORIAS.map((c) => (
                <option key={c.valor} value={c.valor}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label>Descrição</Label>
            <textarea
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              rows={3}
              className={campoBase}
            />
          </div>
        </Secao>

        <Secao titulo="Preço">
          <label className="flex items-center gap-2.5 text-sm text-[#1B1714]">
            <input
              type="checkbox"
              checked={precoSobConsulta}
              onChange={(e) => setPrecoSobConsulta(e.target.checked)}
            />
            Preço sob consulta (não mostra valor fixo na vitrine)
          </label>

          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex-1">
              <Label>Preço base (R$){precoSobConsulta && " — opcional"}</Label>
              <input
                value={precoBase}
                onChange={(e) => setPrecoBase(e.target.value)}
                placeholder="129.90"
                className={campoBase}
              />
            </div>
          </div>
        </Secao>

        <Secao titulo="Ficha do produto" descricao="Copie do rótulo aprovado. Campo vazio não aparece na loja.">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="w-32">
              <Label>Conteúdo</Label>
              <input value={conteudo} placeholder="30 mL" onChange={(e) => setConteudo(e.target.value)} className={campoBase} />
            </div>
            <div className="flex-1">
              <Label>Processo Anvisa</Label>
              <input value={processoAnvisa} onChange={(e) => setProcessoAnvisa(e.target.value)} className={campoBase} />
            </div>
          </div>
          <div>
            <Label>Ativos (separados por vírgula)</Label>
            <input value={ativos} onChange={(e) => setAtivos(e.target.value)} className={campoBase} />
          </div>
          <div>
            <Label>Modo de uso</Label>
            <textarea value={modoDeUso} onChange={(e) => setModoDeUso(e.target.value)} rows={3} className={campoBase} />
          </div>
          <div>
            <Label>Composição (INCI)</Label>
            <textarea value={composicao} onChange={(e) => setComposicao(e.target.value)} rows={4} className={campoBase} />
          </div>
          <div>
            <Label>Advertências</Label>
            <textarea value={advertencias} onChange={(e) => setAdvertencias(e.target.value)} rows={2} className={campoBase} />
          </div>
        </Secao>

        <Secao titulo="Estoque">
          <label className="flex items-center gap-2.5 text-sm text-[#1B1714]">
            <input
              type="checkbox"
              checked={controlarEstoque}
              onChange={(e) => setControlarEstoque(e.target.checked)}
            />
            Controlar estoque (desmarcado = sem limite)
          </label>

          {controlarEstoque && (
            <div className="max-w-[10rem]">
              <Label>Unidades em estoque</Label>
              <input
                type="number"
                min={0}
                value={estoque}
                onChange={(e) => setEstoque(Number(e.target.value))}
                className={campoBase}
              />
            </div>
          )}
        </Secao>

        <Secao titulo="Imagens" descricao={`${imagens.length}/${LIMITE_IMAGENS} usadas`}>
          <div className="flex flex-wrap gap-3">
            {imagens.map((url) => (
              <div key={url} className="relative h-24 w-24 overflow-hidden rounded-lg border border-black/5">
                <img src={url} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removerImagem(url)}
                  className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-xs text-white"
                  aria-label="Remover imagem"
                >
                  ×
                </button>
              </div>
            ))}

            {imagens.length < LIMITE_IMAGENS && (
              <label className="flex h-24 w-24 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-black/10 text-center text-xs text-[#6F675C] hover:border-ouro">
                {progressoUpload
                  ? `Enviando ${progressoUpload.atual}/${progressoUpload.total}…`
                  : "+ Imagens"}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  disabled={enviandoImagem}
                  onChange={(e) => {
                    const arquivos = e.target.files;
                    if (arquivos && arquivos.length > 0) handleUploadImagens(arquivos);
                    e.target.value = "";
                  }}
                />
              </label>
            )}
          </div>
        </Secao>

        <Secao titulo="Visibilidade">
          <label className="flex items-center gap-2.5 text-sm text-[#1B1714]">
            <input type="checkbox" checked={ativo} onChange={(e) => setAtivo(e.target.checked)} />
            Ativo (visível no catálogo)
          </label>
        </Secao>

      </div>
    </AdminLayout>
  );
}

export default function AdminProdutoForm() {
  return (
    <AdminGuard>
      <Formulario />
    </AdminGuard>
  );
}
