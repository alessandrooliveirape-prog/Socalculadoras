import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  FileCheck2,
  FileText,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  DOCUMENT_CATEGORY_LABELS,
  DOCUMENTS_CATALOG,
  DocumentCategory,
  getDocumentBySlug,
} from '../data/documentsCatalog';
import { DocumentGeneratorView } from './DocumentGeneratorView';
import { PixCheckoutModal, PixUnlockResult } from './PixCheckoutModal';
import { getActiveVipPass } from '../utils/pixPassStorage';

interface DocumentsHubViewProps {
  activeSlug: string | null;
  onNavigate: (path: string) => void;
  onSelectCalculator: (calcId: string) => void;
  onToast?: (msg: string) => void;
}

export const DocumentsHubView: React.FC<DocumentsHubViewProps> = ({
  activeSlug,
  onNavigate,
  onSelectCalculator,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | DocumentCategory>('all');
  const [vipModalOpen, setVipModalOpen] = useState(false);

  const activeDoc = activeSlug ? getDocumentBySlug(activeSlug) : undefined;
  const vipPass = getActiveVipPass();

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DOCUMENTS_CATALOG.filter((doc) => {
      const catOk = selectedCategory === 'all' || doc.category === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.shortTitle.toLowerCase().includes(q) ||
        doc.subtitle.toLowerCase().includes(q) ||
        DOCUMENT_CATEGORY_LABELS[doc.category].toLowerCase().includes(q)
      );
    });
  }, [search, selectedCategory]);

  if (activeDoc) {
    return (
      <DocumentGeneratorView
        docDef={activeDoc}
        onBackToHub={() => onNavigate('/documentos')}
        onSelectCalculator={onSelectCalculator}
        onSelectDocument={(slug) => onNavigate(`/documentos/${slug}`)}
        onToast={onToast}
      />
    );
  }

  return (
    <div className="space-y-8 font-sans">
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white rounded-3xl p-6 sm:p-10 shadow-lg border border-slate-800">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Central de Documentos &amp; Contratos Prontos</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-display font-black leading-tight">
              Contratos, Cartas, Recibos e Orçamentos em PDF + Word em 1 minuto
            </h1>
            <p className="text-xs sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Preencha um formulário guiado, confira a prévia ao vivo gratuitamente e desbloqueie via PIX o documento formatado pronto para imprimir, enviar no WhatsApp ou assinar no Gov.br.
            </p>
            <div className="flex flex-wrap gap-3 text-xs text-slate-200 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Sem cadastro nem mensalidade</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>PDF A4 + Word (.doc) Editável</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>A partir de R$ 7,90 via PIX</span>
              </span>
            </div>
          </div>

          {/* VIP Pass Highlight Card */}
          <div className="lg:col-span-4 bg-white/10 backdrop-blur-md border border-amber-400/40 rounded-2xl p-5 space-y-3">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-amber-300">
              <Crown className="w-4 h-4" aria-hidden="true" />
              <span>{vipPass ? 'PASSE VIP ATIVO' : 'PASSE VIP 30 DIAS'}</span>
            </div>
            <h2 className="text-lg font-black text-white">
              {vipPass
                ? `Todos os 18 documentos liberados (${vipPass.protocol})`
                : 'Acesso Ilimitado por 30 Dias'}
            </h2>
            <p className="text-xs text-slate-200 leading-relaxed">
              Ideal para autônomos, MEIs, corretores e escritórios: baixe quantos contratos, recibos, orçamentos e laudos quiser por um único PIX.
            </p>
            {!vipPass && (
              <>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-amber-300">R$ 19,90</span>
                  <span className="text-xs text-slate-300">válido por 30 dias</span>
                </div>
                <button
                  type="button"
                  onClick={() => setVipModalOpen(true)}
                  className="w-full py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer transition-colors"
                >
                  Ativar Passe VIP 30 Dias Agora
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Search & Category Filter */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" aria-hidden="true" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Busque por contrato de aluguel, veículo, pedido de demissão, orçamento, multa..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-blue-600"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              selectedCategory === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Todos ({DOCUMENTS_CATALOG.length})
          </button>
          {(Object.keys(DOCUMENT_CATEGORY_LABELS) as DocumentCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {DOCUMENT_CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocs.map((doc) => (
          <a
            key={doc.slug}
            href={`/documentos/${doc.slug}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`/documentos/${doc.slug}`);
            }}
            className="bg-white border border-slate-200 hover:border-blue-400 hover:shadow-md rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all no-underline group"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  {DOCUMENT_CATEGORY_LABELS[doc.category]}
                </span>
                <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  {vipPass ? 'VIP Liberado' : `R$ ${doc.price.toFixed(2).replace('.', ',')}`}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-display font-black text-slate-900 group-hover:text-blue-700 transition-colors leading-snug">
                {doc.shortTitle}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">{doc.subtitle}</p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs font-bold text-blue-700">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>Preencher &amp; Ver Prévia Grátis</span>
              </span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </a>
        ))}
      </div>

      {/* How it works 3 steps */}
      <section className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
        <h2 className="text-base sm:text-lg font-display font-black text-slate-900">
          Como funciona em 3 passos simples
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-1.5">
            <div className="text-xs font-black text-blue-600">PASSO 1</div>
            <h3 className="text-sm font-black text-slate-900">Escolha e preencha</h3>
            <p className="text-xs text-slate-600">
              Selecione o modelo ideal e preencha o formulário guiado em menos de 1 minuto (com botão de exemplo se quiser testar).
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-1.5">
            <div className="text-xs font-black text-emerald-600">PASSO 2</div>
            <h3 className="text-sm font-black text-slate-900">Confira a prévia e pague via PIX</h3>
            <p className="text-xs text-slate-600">
              Veja seu documento montado na hora e desbloqueie via PIX Mercado Pago (Copia e Cola ou QR Code).
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-1.5">
            <div className="text-xs font-black text-slate-900">PASSO 3</div>
            <h3 className="text-sm font-black text-slate-900">Baixe em PDF e Word</h3>
            <p className="text-xs text-slate-600">
              Em segundos após o pagamento, faça o download do PDF A4 pronto para assinar no Gov.br e do arquivo Word editável.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-600 pt-1">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            Pagamento processado diretamente via API oficial do Mercado Pago com protocolo de verificação.
          </span>
        </div>
      </section>

      <PixCheckoutModal
        open={vipModalOpen}
        onClose={() => setVipModalOpen(false)}
        calculatorName="Passe VIP 30 Dias (18 Documentos + Laudos)"
        calculatorId="passe-vip-30d"
        resourceId="passe-vip-30d"
        productId="passe_documentos_30d"
        productTitle="Passe VIP 30 Dias — Acesso Ilimitado"
        productSubtitle="Libere todos os 18 contratos, recibos, orçamentos e laudos oficiais ilimitados por 30 dias."
        price={19.9}
        showHolderFields={false}
        onUnlocked={(res: PixUnlockResult) => {
          onToast?.(`👑 Passe VIP 30 Dias ativado! Protocolo ${res.protocol}`);
        }}
      />
    </div>
  );
};
