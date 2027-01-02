import React, { useState } from 'react';
import {
  Crown,
  FileCheck2,
  FileText,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  X,
  Download,
} from 'lucide-react';
import { getRecommendedDocumentsForCalculator } from '../data/documentsCatalog';
import { getActiveVipPass, saveCalculatorPrefill } from '../utils/pixPassStorage';
import { trackConversionEvent } from '../utils/conversionTracker';

interface PostCalcMonetizationPanelProps {
  calculatorId: string;
  calculatorName: string;
  calculatorCategory: string;
  hasActiveResult: boolean;
  prefillSummaryText?: string;
  suggestedDocValues?: Record<string, string>;
  onOpenLaudoPix: () => void;
  onOpenVipPassPix: () => void;
  onDownloadWithVipPass: () => void;
  onNavigateDocument: (slug: string) => void;
}

export const PostCalcMonetizationPanel: React.FC<PostCalcMonetizationPanelProps> = ({
  calculatorId,
  calculatorName,
  calculatorCategory,
  hasActiveResult,
  prefillSummaryText = '',
  suggestedDocValues = {},
  onOpenLaudoPix,
  onOpenVipPassPix,
  onDownloadWithVipPass,
  onNavigateDocument,
}) => {
  const recommendedDocs = React.useMemo(
    () => getRecommendedDocumentsForCalculator(calculatorId, calculatorCategory),
    [calculatorId, calculatorCategory]
  );

  const vipPass = getActiveVipPass();

  const handleOpenDocument = (slug: string) => {
    saveCalculatorPrefill({
      sourceCalcId: calculatorId,
      sourceCalcName: calculatorName,
      summaryText: prefillSummaryText,
      suggestedValues: suggestedDocValues,
    });
    trackConversionEvent('monetization_cta_click', {
      source: 'post_calc_document_card',
      calculatorId,
      documentSlug: slug,
    });
    onNavigateDocument(slug);
  };

  return (
    <section
      aria-label="Laudo Oficial e Documentos Prontos"
      className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-slate-800 space-y-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {vipPass
                ? `Passe VIP Ativo (${vipPass.protocol})`
                : hasActiveResult
                  ? 'Resultado Pronto — Transforme em Documento Oficial'
                  : 'Documentos Oficiais & Laudos com Protocolo'}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-display font-black tracking-tight text-white">
            Precisa comprovar ou formalizar este resultado agora?
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
            O cálculo na tela é 100% gratuito. Se você precisa apresentar uma{' '}
            <strong className="text-white">memória de cálculo assinada para RH, banco, contador ou advogado</strong>, ou gerar um contrato/carta pronta em PDF + Word:
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
          {vipPass ? (
            <button
              type="button"
              onClick={() => {
                trackConversionEvent('monetization_cta_click', {
                  source: 'post_calc_vip_download',
                  calculatorId,
                });
                onDownloadWithVipPass();
              }}
              className="px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Baixar Laudo Oficial (Passe VIP)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                trackConversionEvent('monetization_cta_click', {
                  source: 'post_calc_laudo_btn',
                  calculatorId,
                });
                onOpenLaudoPix();
              }}
              className="px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md"
            >
              <FileCheck2 className="w-4 h-4" aria-hidden="true" />
              <span>Emitir Laudo Oficial PDF • R$ 5,90</span>
            </button>
          )}
        </div>
      </div>

      {/* Block B: Recommended documents for this exact calculator */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Documentos prontos recomendados para esta etapa:</span>
          </span>
          <a
            href="/documentos"
            onClick={(e) => {
              e.preventDefault();
              onNavigateDocument('');
            }}
            className="text-[11px] font-bold text-slate-300 hover:text-white underline"
          >
            Ver todos os 18 modelos →
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {recommendedDocs.map((doc) => (
            <button
              key={doc.slug}
              type="button"
              onClick={() => handleOpenDocument(doc.slug)}
              className="text-left bg-white/5 hover:bg-white/10 border border-white/15 hover:border-emerald-400/50 rounded-xl p-3.5 transition-all cursor-pointer group flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[9.5px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/20 text-blue-200 border border-blue-400/30">
                    {doc.badge}
                  </span>
                  <span className="text-xs font-black text-emerald-300">
                    {vipPass ? 'Incluso no Passe' : `R$ ${doc.price.toFixed(2).replace('.', ',')}`}
                  </span>
                </div>
                <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                  {doc.shortTitle}
                </h4>
                <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-2">{doc.subtitle}</p>
              </div>
              <div className="flex items-center justify-between text-[11px] font-bold text-emerald-300 pt-1 border-t border-white/10">
                <span>Gerar em PDF + Word Editável</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom VIP strip */}
      {!vipPass && (
        <div className="bg-amber-400/10 border border-amber-400/30 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5">
            <Crown className="w-5 h-5 text-amber-300 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <div className="text-xs text-amber-100 leading-snug">
              <strong className="text-amber-300">Passe VIP 30 Dias (R$ 19,90):</strong> libere TODOS os 18 contratos, orçamentos, recibos e laudos oficiais sem pagar por cada arquivo.
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              trackConversionEvent('monetization_cta_click', {
                source: 'post_calc_vip_pass_btn',
                calculatorId,
              });
              onOpenVipPassPix();
            }}
            className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shrink-0 cursor-pointer transition-colors inline-flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ativar Passe 30d</span>
          </button>
        </div>
      )}
    </section>
  );
};

interface MobileStickyMonetizationBarProps {
  visible: boolean;
  onOpenLaudoPix: () => void;
  onOpenDocuments: () => void;
}

export const MobileStickyMonetizationBar: React.FC<MobileStickyMonetizationBarProps> = ({
  visible,
  onOpenLaudoPix,
  onOpenDocuments,
}) => {
  const [dismissed, setDismissed] = useState(false);

  if (!visible || dismissed) return null;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-700 px-3 py-2.5 shadow-2xl">
      <div className="flex items-center justify-between gap-2 max-w-lg mx-auto">
        <button
          type="button"
          onClick={() => {
            trackConversionEvent('monetization_cta_click', { source: 'mobile_sticky_laudo' });
            onOpenLaudoPix();
          }}
          className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Laudo PDF (R$ 5,90)</span>
        </button>
        <button
          type="button"
          onClick={() => {
            trackConversionEvent('monetization_cta_click', { source: 'mobile_sticky_docs' });
            onOpenDocuments();
          }}
          className="flex-1 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <FileText className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Contratos Prontos</span>
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Fechar barra de atalho"
          className="p-2 text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
