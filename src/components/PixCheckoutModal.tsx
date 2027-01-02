import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  Check,
  Loader2,
  ShieldCheck,
  X,
  QrCode,
  AlertCircle,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { savePixUnlock } from '../utils/pixPassStorage';
import { trackConversionEvent } from '../utils/conversionTracker';

export interface PixUnlockResult {
  unlockToken: string;
  orderId: string;
  protocol: string;
  productId: string;
  holderName: string;
  holderDoc: string;
  expiresAt?: number;
  unlocksAll?: boolean;
}

export interface PixUpgradeOffer {
  productId: string;
  price: number;
  title: string;
  badge: string;
  description: string;
}

interface PixCheckoutModalProps {
  open: boolean;
  onClose: () => void;
  calculatorName: string;
  calculatorId: string;
  onUnlocked: (result: PixUnlockResult) => void;
  productId?: string;
  productTitle?: string;
  productSubtitle?: string;
  price?: number;
  resourceId?: string;
  showHolderFields?: boolean;
  initialHolderName?: string;
  initialHolderDoc?: string;
  upgradeOffer?: PixUpgradeOffer;
}

const PIX_DURATION_SECONDS = 30 * 60;

function fmtBRL(value: number): string {
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
}

export const PixCheckoutModal: React.FC<PixCheckoutModalProps> = ({
  open,
  onClose,
  calculatorName,
  calculatorId,
  onUnlocked,
  productId = 'laudo_pdf_oficial',
  productTitle = 'Laudo e Memória de Cálculo Oficial PDF',
  productSubtitle = 'PDF A4 formatado para RH, contador, advogado ou banco, com identificação e protocolo verificável.',
  price = 5.9,
  resourceId,
  showHolderFields = true,
  initialHolderName = '',
  initialHolderDoc = '',
  upgradeOffer,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [email, setEmail] = useState('');
  const [holderName, setHolderName] = useState(initialHolderName);
  const [holderDoc, setHolderDoc] = useState(initialHolderDoc);
  const [upgradeSelected, setUpgradeSelected] = useState(false);
  const [step, setStep] = useState<'form' | 'qr' | 'approved'>('form');
  const [loading, setLoading] = useState(false);
  const [checkingNow, setCheckingNow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState('');
  const [qrCodeBase64, setQrCodeBase64] = useState('');
  const [orderToken, setOrderToken] = useState('');
  const [orderId, setOrderId] = useState('');
  const [protocol, setProtocol] = useState('');
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState(PIX_DURATION_SECONDS);

  const isPollingInFlightRef = useRef(false);
  const hasApprovedOnceRef = useRef(false);

  const activeProductId = upgradeSelected && upgradeOffer ? upgradeOffer.productId : productId;
  const activePrice = upgradeSelected && upgradeOffer ? upgradeOffer.price : price;
  const activeResourceId = resourceId || calculatorId || 'default';
  const activeTitle = upgradeSelected && upgradeOffer ? upgradeOffer.title : productTitle;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
      setUpgradeSelected(false);
      if (initialHolderName && !holderName) setHolderName(initialHolderName);
      if (initialHolderDoc && !holderDoc) setHolderDoc(initialHolderDoc);
      trackConversionEvent('pix_modal_opened', {
        productId,
        resourceId: activeResourceId,
        price,
      });
    } else {
      if (dialog.open) dialog.close();
      setStep('form');
      setError(null);
      setQrCode('');
      setQrCodeBase64('');
      setOrderToken('');
      setOrderId('');
      setProtocol('');
      setCheckingNow(false);
      setUpgradeSelected(false);
      setTimeLeft(PIX_DURATION_SECONDS);
      isPollingInFlightRef.current = false;
      hasApprovedOnceRef.current = false;
    }
  }, [open]);

  const checkPixStatusOnce = useCallback(
    async (manual = false) => {
      if (!orderToken || isPollingInFlightRef.current || hasApprovedOnceRef.current) return;
      isPollingInFlightRef.current = true;
      if (manual) {
        setCheckingNow(true);
        setError(null);
      }
      try {
        const res = await fetch(`/api/pix/status?orderToken=${encodeURIComponent(orderToken)}`);
        const data = await res.json().catch(() => ({}));
        if (res.ok && data?.isApproved && data?.unlockToken && !hasApprovedOnceRef.current) {
          hasApprovedOnceRef.current = true;
          const approvedProtocol =
            data.protocol || `BC-${String(data.orderId || orderId).slice(0, 8).toUpperCase()}`;
          const finalProductId = String(data.productId || activeProductId);
          const finalResourceId = String(data.resourceId || activeResourceId);

          savePixUnlock({
            unlockToken: data.unlockToken,
            productId: finalProductId,
            resourceId: finalResourceId,
            protocol: approvedProtocol,
            orderId: data.orderId || orderId,
            expiresAt: data.expiresAt,
            unlocksAll: Boolean(data.unlocksAll),
          });

          trackConversionEvent('pix_paid_unlocked', {
            productId: finalProductId,
            resourceId: finalResourceId,
            price: activePrice,
          });

          setProtocol(approvedProtocol);
          setStep('approved');
          onUnlocked({
            unlockToken: data.unlockToken,
            orderId: data.orderId || orderId,
            protocol: approvedProtocol,
            productId: finalProductId,
            holderName: holderName.trim(),
            holderDoc: holderDoc.trim(),
            expiresAt: data.expiresAt,
            unlocksAll: Boolean(data.unlocksAll),
          });
        } else if (manual) {
          setError('Pagamento ainda não confirmado pelo banco. Aguarde alguns segundos após pagar e tente novamente.');
        }
      } catch {
        if (manual) {
          setError('Erro temporário ao verificar o status. A verificação automática continua ativa.');
        }
      } finally {
        isPollingInFlightRef.current = false;
        if (manual) setCheckingNow(false);
      }
    },
    [orderToken, orderId, activeProductId, activeResourceId, activePrice, holderName, holderDoc, onUnlocked]
  );

  useEffect(() => {
    if (!open || step !== 'qr' || !orderToken) return;

    const countdown = window.setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    const poll = window.setInterval(() => {
      void checkPixStatusOnce(false);
    }, 4000);

    return () => {
      window.clearInterval(countdown);
      window.clearInterval(poll);
    };
  }, [open, step, orderToken, checkPixStatusOnce]);

  const handleGeneratePix = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setError('Informe um e-mail válido para emissão do comprovante.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/pix/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: activeProductId,
          resourceId: activeResourceId,
          email: cleanEmail,
          meta: {
            calculatorName,
            holderName: holderName.trim(),
            holderDoc: holderDoc.trim(),
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success || !data?.qrCode || !data?.orderToken) {
        setError(data?.error || 'Não foi possível gerar o QR Code PIX no momento.');
        return;
      }

      setQrCode(data.qrCode);
      setQrCodeBase64(data.qrCodeBase64 || '');
      setOrderToken(data.orderToken);
      setOrderId(data.orderId || '');
      setTimeLeft(PIX_DURATION_SECONDS);
      hasApprovedOnceRef.current = false;
      setStep('qr');

      trackConversionEvent('pix_qr_generated', {
        productId: activeProductId,
        resourceId: activeResourceId,
        price: activePrice,
      });
    } catch {
      setError('Erro de conexão ao gerar o PIX. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!qrCode) return;
    try {
      await navigator.clipboard.writeText(qrCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setError('Selecione e copie o código PIX manualmente.');
    }
  };

  const handleToggleUpgrade = () => {
    if (!upgradeOffer) return;
    const next = !upgradeSelected;
    setUpgradeSelected(next);
    trackConversionEvent('pix_order_bump_toggled', {
      selected: next,
      upgradeProductId: upgradeOffer.productId,
      baseProductId: productId,
    });
  };

  const minutes = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const seconds = String(timeLeft % 60).padStart(2, '0');

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="bc-pix-title"
      className="w-full max-w-lg rounded-2xl bg-white p-0 shadow-2xl border border-slate-200 backdrop:bg-slate-950/60"
    >
      <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between gap-3 rounded-t-2xl">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>PIX Instantâneo • Mercado Pago</span>
          </div>
          <h2 id="bc-pix-title" className="text-base font-black leading-tight mt-0.5 truncate">
            {activeTitle}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar checkout PIX"
          className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-5 sm:p-6 space-y-4 font-sans">
        <div className="flex items-center justify-between gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
          <div className="text-xs text-slate-700 leading-snug">
            <strong>{calculatorName}</strong> — {upgradeSelected && upgradeOffer ? upgradeOffer.description : productSubtitle}
          </div>
          <div className="text-lg font-black text-emerald-700 shrink-0">{fmtBRL(activePrice)}</div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700 font-medium"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {step === 'form' && (
          <form onSubmit={handleGeneratePix} className="space-y-3">
            {upgradeOffer && (
              <button
                type="button"
                onClick={handleToggleUpgrade}
                className={`w-full text-left rounded-xl border-2 p-3.5 transition-all cursor-pointer ${
                  upgradeSelected
                    ? 'border-amber-500 bg-amber-50 shadow-xs'
                    : 'border-dashed border-amber-300 bg-amber-50/40 hover:bg-amber-50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={upgradeSelected}
                      readOnly
                      aria-label={upgradeOffer.title}
                      className="mt-1 w-4 h-4 accent-amber-600 rounded"
                    />
                    <div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-amber-200/80 text-amber-950 px-2 py-0.5 rounded mb-1">
                        <Sparkles className="w-3 h-3" aria-hidden="true" />
                        {upgradeOffer.badge}
                      </span>
                      <div className="text-xs font-black text-slate-900">{upgradeOffer.title}</div>
                      <p className="text-[11px] text-slate-600 leading-snug mt-0.5">
                        {upgradeOffer.description}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-amber-800 shrink-0">
                    {fmtBRL(upgradeOffer.price)}
                  </span>
                </div>
              </button>
            )}

            <div>
              <label htmlFor="bc-pix-email" className="block text-xs font-bold text-slate-700 mb-1">
                Seu E-mail (comprovante e protocolo) *
              </label>
              <input
                id="bc-pix-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seuemail@exemplo.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
              />
            </div>

            {showHolderFields && (
              <>
                <div>
                  <label htmlFor="bc-pix-holder" className="block text-xs font-bold text-slate-700 mb-1">
                    Nome Completo ou Empresa (opcional — sai no PDF)
                  </label>
                  <input
                    id="bc-pix-holder"
                    type="text"
                    value={holderName}
                    onChange={(e) => setHolderName(e.target.value)}
                    placeholder="Ex: Maria Silva / Empresa Ltda"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label htmlFor="bc-pix-doc" className="block text-xs font-bold text-slate-700 mb-1">
                    CPF ou CNPJ (opcional — sai no PDF)
                  </label>
                  <input
                    id="bc-pix-doc"
                    type="text"
                    value={holderDoc}
                    onChange={(e) => setHolderDoc(e.target.value)}
                    placeholder="Ex: 000.000.000-00"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-black text-sm shadow-md transition-colors cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Gerando QR Code PIX...</span>
                </>
              ) : (
                <>
                  <QrCode className="w-4 h-4" aria-hidden="true" />
                  <span>Gerar PIX Agora ({fmtBRL(activePrice)})</span>
                </>
              )}
            </button>

            <p className="text-[10.5px] text-center text-slate-500">
              Liberação automática em segundos após a confirmação do PIX • Sem mensalidade oculta
            </p>
          </form>
        )}

        {step === 'qr' && (
          <div className="space-y-3.5 text-center">
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl py-2 px-3">
              <Clock className="w-4 h-4" aria-hidden="true" />
              <span>
                Aguardando pagamento PIX • Expira em {minutes}:{seconds}
              </span>
            </div>

            {/* Mobile-first Copia e Cola CTA right at the top */}
            <div className="text-left bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
              <button
                type="button"
                onClick={handleCopy}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs sm:text-sm cursor-pointer shadow-sm"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Código PIX Copiado! Cole no app do banco' : 'Copiar Código PIX (Copia e Cola)'}</span>
              </button>
              <input
                id="bc-pix-code"
                aria-label="Código PIX Copia e Cola"
                type="text"
                readOnly
                value={qrCode}
                onClick={(e) => (e.target as HTMLInputElement).select()}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-[11px] font-mono text-slate-600"
              />
            </div>

            {qrCodeBase64 && (
              <div className="flex justify-center">
                <img
                  src={qrCodeBase64}
                  alt="QR Code PIX Mercado Pago"
                  width={185}
                  height={185}
                  className="rounded-xl border border-slate-200 p-2 bg-white shadow-xs"
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => void checkPixStatusOnce(true)}
              disabled={checkingNow}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checkingNow ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{checkingNow ? 'Verificando no Mercado Pago...' : 'Já paguei — verificar agora'}</span>
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" aria-hidden="true" />
              <span>Verificação automática a cada 4 segundos...</span>
            </div>
          </div>
        )}

        {step === 'approved' && (
          <div className="text-center py-4 space-y-3">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-black text-slate-900">Pagamento Confirmado & Liberado!</h3>
            <p className="text-xs sm:text-sm text-slate-600">
              Protocolo oficial: <strong className="font-mono text-slate-900">{protocol}</strong>. Seu acesso foi desbloqueado imediatamente.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
            >
              Continuar e Baixar
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
};
