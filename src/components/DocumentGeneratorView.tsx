import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  FileDown,
  FileText,
  HelpCircle,
  Lock,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  DOCUMENT_CATEGORY_LABELS,
  DocumentTemplateDef,
} from '../data/documentsCatalog';
import { CALCULATORS_CATALOG } from '../data/calculatorsCatalog';
import {
  consumeCalculatorPrefill,
  getStoredUnlockFor,
  StoredPixUnlock,
  verifyStoredUnlockWithServer,
} from '../utils/pixPassStorage';
import {
  buildDocumentPlainText,
  exportDocumentToDoc,
  exportDocumentToPDF,
} from '../utils/documentExport';
import { PixCheckoutModal, PixUnlockResult } from './PixCheckoutModal';
import { trackConversionEvent } from '../utils/conversionTracker';

interface DocumentGeneratorViewProps {
  docDef: DocumentTemplateDef;
  onBackToHub: () => void;
  onSelectCalculator: (calcId: string) => void;
  onSelectDocument: (slug: string) => void;
  onToast?: (msg: string) => void;
}

export const DocumentGeneratorView: React.FC<DocumentGeneratorViewProps> = ({
  docDef,
  onBackToHub,
  onSelectCalculator,
  onToast,
}) => {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    docDef.fields.forEach((f) => {
      if (f.type === 'select' && f.options && f.options.length > 0) {
        initial[f.id] = f.options[0].value;
      } else {
        initial[f.id] = '';
      }
    });
    return initial;
  });

  const [prefillNotice, setPrefillNotice] = useState<string | null>(null);
  const [pixOpen, setPixOpen] = useState(false);
  const [pixProductOverride, setPixProductOverride] = useState<'default' | 'vip'>('default');
  const [unlockedMeta, setUnlockedMeta] = useState<StoredPixUnlock | null>(null);
  const [verifyingStored, setVerifyingStored] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Reset form and check stored VIP/unlock token when docDef changes
  useEffect(() => {
    const nextValues: Record<string, string> = {};
    docDef.fields.forEach((f) => {
      if (f.type === 'select' && f.options && f.options.length > 0) {
        nextValues[f.id] = f.options[0].value;
      } else {
        nextValues[f.id] = '';
      }
    });

    const prefill = consumeCalculatorPrefill();
    if (prefill && prefill.suggestedValues) {
      let applied = 0;
      Object.entries(prefill.suggestedValues).forEach(([k, v]) => {
        if (k in nextValues && v) {
          nextValues[k] = v;
          applied += 1;
        }
      });
      if (applied > 0 || prefill.summaryText) {
        setPrefillNotice(
          `Dados aproveitados da calculadora "${prefill.sourceCalcName}". Confira e complete os campos restantes.`
        );
      } else {
        setPrefillNotice(null);
      }
    } else {
      setPrefillNotice(null);
    }

    setValues(nextValues);
    setUnlockedMeta(null);

    const stored = getStoredUnlockFor(docDef.productId, docDef.slug);
    if (stored) {
      setVerifyingStored(true);
      void verifyStoredUnlockWithServer(stored, docDef.productId)
        .then((valid) => {
          if (valid) setUnlockedMeta(stored);
        })
        .finally(() => setVerifyingStored(false));
    }

    trackConversionEvent('document_preview_ready', {
      slug: docDef.slug,
      category: docDef.category,
      price: docDef.price,
    });
  }, [docDef]);

  const sections = useMemo(() => docDef.renderSections(values), [docDef, values]);

  const relatedCalcs = useMemo(
    () =>
      docDef.relatedCalculatorIds
        .map((id) => CALCULATORS_CATALOG.find((c) => c.id === id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [docDef]
  );

  const handleFieldChange = (id: string, val: string) => {
    setValues((prev) => ({ ...prev, [id]: val }));
  };

  const handleFillExample = () => {
    setValues((prev) => ({ ...prev, ...docDef.exampleValues }));
    onToast?.('Exemplo preenchido! Edite com seus dados reais antes de baixar.');
  };

  const handleOpenCheckout = (mode: 'default' | 'vip') => {
    setPixProductOverride(mode);
    setPixOpen(true);
  };

  const handleUnlocked = async (result: PixUnlockResult) => {
    const verifyRes = await fetch('/api/pix/verify-unlock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        unlockToken: result.unlockToken,
        productId: docDef.productId,
      }),
    });
    if (verifyRes.ok) {
      const unlockRecord: StoredPixUnlock = {
        unlockToken: result.unlockToken,
        productId: result.productId,
        resourceId: docDef.slug,
        protocol: result.protocol,
        orderId: result.orderId,
        expiresAt: result.expiresAt || Date.now() + 24 * 60 * 60 * 1000,
        unlocksAll: Boolean(result.unlocksAll || result.productId === 'passe_documentos_30d'),
        savedAt: Date.now(),
      };
      setUnlockedMeta(unlockRecord);
      onToast?.(`✅ Documento liberado! Protocolo ${result.protocol}`);
    }
  };

  const handleDownloadPDF = async () => {
    if (!unlockedMeta) return;
    await exportDocumentToPDF(docDef, values, {
      protocol: unlockedMeta.protocol,
      orderId: unlockedMeta.orderId,
    });
    trackConversionEvent('document_downloaded', {
      format: 'pdf',
      slug: docDef.slug,
      protocol: unlockedMeta.protocol,
    });
    onToast?.('📥 PDF gerado e baixado com sucesso!');
  };

  const handleDownloadDoc = () => {
    if (!unlockedMeta) return;
    exportDocumentToDoc(docDef, values, {
      protocol: unlockedMeta.protocol,
      orderId: unlockedMeta.orderId,
    });
    trackConversionEvent('document_downloaded', {
      format: 'doc',
      slug: docDef.slug,
      protocol: unlockedMeta.protocol,
    });
    onToast?.('📥 Arquivo Word (.doc) editável baixado!');
  };

  const handleCopyPlainText = async () => {
    if (!unlockedMeta) return;
    const text = buildDocumentPlainText(docDef, values, {
      protocol: unlockedMeta.protocol,
      orderId: unlockedMeta.orderId,
    });
    await navigator.clipboard.writeText(text);
    setCopiedText(true);
    trackConversionEvent('document_downloaded', {
      format: 'clipboard',
      slug: docDef.slug,
      protocol: unlockedMeta.protocol,
    });
    window.setTimeout(() => setCopiedText(false), 2500);
    onToast?.('📋 Texto completo copiado para colar no WhatsApp ou Word!');
  };

  const visibleSections = unlockedMeta
    ? sections
    : sections.slice(0, docDef.previewClauseCount);
  const lockedSections = unlockedMeta
    ? []
    : sections.slice(docDef.previewClauseCount);

  return (
    <div className="space-y-6 font-sans">
      {/* Breadcrumb & Back */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onBackToHub}
            className="inline-flex items-center gap-1 text-blue-700 hover:underline font-bold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Central de Documentos</span>
          </button>
          <span>/</span>
          <span className="text-slate-500">{DOCUMENT_CATEGORY_LABELS[docDef.category]}</span>
          <span>/</span>
          <span className="font-semibold text-slate-900">{docDef.shortTitle}</span>
        </div>
      </nav>

      {/* Hero header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
                {DOCUMENT_CATEGORY_LABELS[docDef.category]}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                {docDef.badge}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                PDF + Word (.doc) Editável
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-display font-black text-slate-900 leading-tight">
              {docDef.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{docDef.subtitle}</p>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 shrink-0 text-center min-w-[200px]">
            {unlockedMeta ? (
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1 text-emerald-700 font-black text-xs">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>ACESSO LIBERADO</span>
                </div>
                <div className="text-[11px] font-mono text-slate-600">
                  Protocolo {unlockedMeta.protocol}
                </div>
              </div>
            ) : (
              <>
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  Pagamento único via PIX
                </div>
                <div className="text-2xl font-black text-emerald-700 my-0.5">
                  R$ {docDef.price.toFixed(2).replace('.', ',')}
                </div>
                <div className="text-[10.5px] text-slate-600">
                  Liberação imediata sem assinatura
                </div>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mt-5 pt-4 border-t border-slate-100">
          {docDef.benefits.map((b, idx) => (
            <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{b}</span>
            </div>
          ))}
        </div>
      </div>

      {prefillNotice && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-xs text-blue-900 font-medium flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
          <span>{prefillNotice}</span>
        </div>
      )}

      {/* Main Split Builder + Live A4 Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Guided Form */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-black text-slate-900">1. Preencha os Dados</h2>
              <p className="text-[11px] text-slate-500">
                A prévia ao lado atualiza automaticamente em tempo real.
              </p>
            </div>
            <button
              type="button"
              onClick={handleFillExample}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold cursor-pointer transition-colors shrink-0"
            >
              <Wand2 className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
              <span>Preencher Exemplo</span>
            </button>
          </div>

          <div className="space-y-3">
            {docDef.fields.map((field) => (
              <div key={field.id}>
                <label
                  htmlFor={`doc-field-${field.id}`}
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {field.label} {field.required && <span className="text-rose-500">*</span>}
                </label>

                {field.type === 'textarea' ? (
                  <textarea
                    id={`doc-field-${field.id}`}
                    rows={3}
                    value={values[field.id] || ''}
                    onChange={(e) => handleFieldChange(field.id, e.target.value)}
                    placeholder={field.placeholder}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                ) : field.type === 'select' ? (
                  <select
                    id={`doc-field-${field.id}`}
                    value={values[field.id] || ''}
                    onChange={(e) => handleFieldChange(field.id, e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                  >
                    {(field.options || []).map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={`doc-field-${field.id}`}
                    type={field.type === 'date' ? 'date' : 'text'}
                    value={values[field.id] || ''}
                    onChange={(e) => handleFieldChange(field.id, e.target.value)}
                    placeholder={field.placeholder}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Live A4 Preview + Download / Paywall */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            {/* Preview Top Bar */}
            <div className="bg-slate-900 text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  {unlockedMeta ? 'Documento Completo Liberado' : 'Prévia ao Vivo do Documento'}
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-300">
                {unlockedMeta ? `Protocolo ${unlockedMeta.protocol}` : 'Formato A4 • Pronto para Gov.br'}
              </span>
            </div>

            {/* Paper content */}
            <div className="p-5 sm:p-7 space-y-4 bg-white">
              <div className="border-b-2 border-slate-900 pb-3 text-center">
                <h2 className="text-sm sm:text-base font-black text-slate-900 uppercase">
                  {docDef.title}
                </h2>
                <p className="text-[11px] text-slate-500 mt-1">
                  Brasil Calculadoras • Documento Profissional Estruturado
                </p>
              </div>

              {visibleSections.map((sec, idx) => (
                <div key={idx} className="space-y-2">
                  <h3 className="text-xs font-black text-slate-900 border-b border-slate-200 pb-1">
                    {sec.heading}
                  </h3>
                  {sec.paragraphs.map((p, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-xs sm:text-[13px] text-slate-700 leading-relaxed whitespace-pre-line"
                    >
                      {p}
                    </p>
                  ))}
                </div>
              ))}

              {/* Blurred locked clauses + CTA when not unlocked */}
              {!unlockedMeta && (
                <div className="relative rounded-xl border border-slate-200 overflow-hidden mt-3">
                  <div
                    aria-hidden="true"
                    className="p-4 space-y-3 select-none blur-[4px] opacity-60 pointer-events-none"
                  >
                    {(lockedSections.length > 0 ? lockedSections : sections.slice(0, 1)).map(
                      (sec, idx) => (
                        <div key={idx} className="space-y-1.5">
                          <h4 className="text-xs font-black text-slate-900">{sec.heading}</h4>
                          {sec.paragraphs.map((p, pIdx) => (
                            <p key={pIdx} className="text-xs text-slate-700 leading-relaxed">
                              {p}
                            </p>
                          ))}
                        </div>
                      )
                    )}
                    <div className="pt-4 border-t border-slate-300 grid grid-cols-2 gap-6 text-center text-xs">
                      <div className="border-t border-slate-500 pt-1">{docDef.signatureLabels.partyA}</div>
                      <div className="border-t border-slate-500 pt-1">{docDef.signatureLabels.partyB}</div>
                    </div>
                  </div>

                  {/* Overlay CTA */}
                  <div className="relative sm:absolute sm:inset-0 bg-gradient-to-t from-white via-white/95 to-white/75 flex flex-col items-center justify-center p-5 text-center space-y-3">
                    <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <Lock className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1 max-w-md">
                      <h3 className="text-sm sm:text-base font-black text-slate-900">
                        {verifyingStored
                          ? 'Verificando seu Passe...'
                          : `Faltam ${Math.max(lockedSections.length, 1)} seções finais + Assinaturas + Checklist`}
                      </h3>
                      <p className="text-xs text-slate-600">
                        Desbloqueie agora o arquivo completo em <strong>PDF A4</strong> +{' '}
                        <strong>Word (.doc) Editável</strong> + versão pronta para WhatsApp.
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5 w-full max-w-md">
                      <button
                        type="button"
                        onClick={() => handleOpenCheckout('default')}
                        className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm shadow-md cursor-pointer transition-colors"
                      >
                        Baixar PDF + Word • R$ {docDef.price.toFixed(2).replace('.', ',')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenCheckout('vip')}
                        className="py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Crown className="w-4 h-4" aria-hidden="true" />
                        <span>Passe 30d • R$ 19,90</span>
                      </button>
                    </div>
                    <span className="text-[10.5px] text-slate-500 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      <span>Pagamento único via PIX Mercado Pago • Liberação instantânea</span>
                    </span>
                  </div>
                </div>
              )}

              {/* Unlocked download action bar */}
              {unlockedMeta && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-3 mt-4">
                  <div className="flex items-center gap-2 text-xs font-black text-emerald-800">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      Documento completo desbloqueado! Edite qualquer campo à esquerda antes de baixar quantas vezes quiser.
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => void handleDownloadPDF()}
                      className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <FileDown className="w-4 h-4" />
                      <span>Baixar PDF Oficial</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadDoc}
                      className="py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Baixar Word (.doc)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopyPlainText()}
                      className="py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      {copiedText ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedText ? 'Copiado!' : 'Copiar Texto'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Educational SEO + Checklist + Related Calculators */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-display font-black text-slate-900">
            Como usar e garantir validade jurídica deste documento
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {docDef.educationalSummary}
          </p>
          <div className="space-y-2 pt-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
              Checklist Prático antes de Assinar ou Enviar:
            </h3>
            <ul className="space-y-2">
              {docDef.checklist.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-blue-50 text-blue-700 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-display font-black text-slate-900">
            Calculadoras Relacionadas (Grátis)
          </h2>
          <p className="text-xs text-slate-600">
            Valide os números exatos antes de fechar seu documento:
          </p>
          <div className="space-y-2.5">
            {relatedCalcs.map((calc) => (
              <button
                key={calc.id}
                type="button"
                onClick={() => onSelectCalculator(calc.id)}
                className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 transition-all cursor-pointer"
              >
                <div className="text-xs font-black text-slate-900">{calc.name}</div>
                <p className="text-[11px] text-slate-600 line-clamp-1 mt-0.5">{calc.description}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" aria-hidden="true" />
          <h2 className="text-base font-display font-black text-slate-900">
            Dúvidas Frequentes — {docDef.shortTitle}
          </h2>
        </div>
        <div className="space-y-2">
          {docDef.faq.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={idx} className="border border-slate-200 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full text-left px-4 py-3 bg-slate-50 hover:bg-slate-100 text-xs sm:text-sm font-bold text-slate-900 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span>{item.q}</span>
                  <span className="text-blue-600 font-black">{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && (
                  <div className="px-4 py-3 text-xs text-slate-600 leading-relaxed bg-white border-t border-slate-100">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* PIX Checkout Modal */}
      <PixCheckoutModal
        open={pixOpen}
        onClose={() => setPixOpen(false)}
        calculatorName={docDef.shortTitle}
        calculatorId={docDef.slug}
        resourceId={docDef.slug}
        productId={pixProductOverride === 'vip' ? 'passe_documentos_30d' : docDef.productId}
        productTitle={
          pixProductOverride === 'vip'
            ? 'Passe VIP 30 Dias — Documentos & Laudos Ilimitados'
            : docDef.shortTitle
        }
        productSubtitle={
          pixProductOverride === 'vip'
            ? 'Acesso ilimitado por 30 dias a todos os 18 documentos, contratos, orçamentos e laudos oficiais.'
            : 'PDF A4 pronto para assinar + arquivo Word (.doc) editável + checklist completo.'
        }
        price={pixProductOverride === 'vip' ? 19.9 : docDef.price}
        showHolderFields={false}
        upgradeOffer={
          pixProductOverride === 'default'
            ? {
                productId: 'passe_documentos_30d',
                price: 19.9,
                title: 'Upgrade: Passe VIP 30 Dias Ilimitado',
                badge: 'MAIS VANTAJOSO',
                description:
                  'Leve TODOS os 18 contratos, orçamentos, recibos e laudos oficiais ilimitados por 30 dias.',
              }
            : undefined
        }
        onUnlocked={handleUnlocked}
      />
    </div>
  );
};
