import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import {
  Calculator,
  Search,
  DollarSign,
  HeartPulse,
  Clock,
  Download,
  HelpCircle,
  Menu,
  X,
  Share2,
  TrendingUp,
  Sparkles,
  History,
  Coins,
  MonitorPlay,
  CheckCircle,
  FileDown,
  Copy,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Zap,
  BookOpen
} from 'lucide-react';
import { useLocation } from 'wouter';

// Custom imports
import { CalculatorId, CalculatorCategory, CalculatorDef, HistoryEntry } from './types';
import { AdSenseBanner } from './components/AdSenseBanner';
import { AffiliateRecommendationCard } from './components/AffiliateRecommendationCard';
import { PixCheckoutModal, PixUnlockResult } from './components/PixCheckoutModal';
import { PostCalcMonetizationPanel, MobileStickyMonetizationBar } from './components/PostCalcMonetizationPanel';
import { SiteHeader } from './components/SiteHeader';
import { FooterAndLegals } from './components/FooterAndLegals';
import { HomepageView } from './components/HomepageView';

const GuidesView = lazy(() => import('./components/GuidesView').then(m => ({ default: m.GuidesView })));
const DocumentsHubView = lazy(() => import('./components/DocumentsHubView').then(m => ({ default: m.DocumentsHubView })));
const LegalPage = lazy(() => import('./components/LegalPages').then(m => ({ default: m.LegalPage })));
const DesenvolvedoresView = lazy(() => import('./components/DesenvolvedoresView').then(m => ({ default: m.DesenvolvedoresView })));
const CompoundInterestCalc = lazy(() => import('./components/CompoundInterestCalc').then(m => ({ default: m.CompoundInterestCalc })));
const CltVsPjCalc = lazy(() => import('./components/CltVsPjCalc').then(m => ({ default: m.CltVsPjCalc })));
const ProfitMarginCalc = lazy(() => import('./components/ProfitMarginCalc').then(m => ({ default: m.ProfitMarginCalc })));
const IbcCaloricoTracker = lazy(() => import('./components/IbcCaloricoTracker').then(m => ({ default: m.IbcCaloricoTracker })));
const TimeSheetHoursCalc = lazy(() => import('./components/TimeSheetHoursCalc').then(m => ({ default: m.TimeSheetHoursCalc })));
const RuleOf3AndTextTools = lazy(() => import('./components/RuleOf3AndTextTools').then(m => ({ default: m.RuleOf3AndTextTools })));
const CalculatorHistory = lazy(() => import('./components/CalculatorHistory').then(m => ({ default: m.CalculatorHistory })));
const RescisaoCLTCalc = lazy(() => import('./components/RescisaoCLTCalc').then(m => ({ default: m.RescisaoCLTCalc })));
const DecimoTerceiroCalc = lazy(() => import('./components/DecimoTerceiroCalc').then(m => ({ default: m.DecimoTerceiroCalc })));
const FeriasCLTCalc = lazy(() => import('./components/FeriasCLTCalc').then(m => ({ default: m.FeriasCLTCalc })));
const HorasExtrasCalc = lazy(() => import('./components/HorasExtrasCalc').then(m => ({ default: m.HorasExtrasCalc })));
const AposentadoriaINSSCalc = lazy(() => import('./components/AposentadoriaINSSCalc').then(m => ({ default: m.AposentadoriaINSSCalc })));
const GenericDynamicCalc = lazy(() => import('./components/GenericDynamicCalc').then(m => ({ default: m.GenericDynamicCalc })));
const SimplePercentageCalc = lazy(() => import('./components/SimplePercentageCalc').then(m => ({ default: m.SimplePercentageCalc })));
const CarFinanceCalc = lazy(() => import('./components/CarFinanceCalc').then(m => ({ default: m.CarFinanceCalc })));
const AdSenseEarningsCalc = lazy(() => import('./components/AdSenseEarningsCalc').then(m => ({ default: m.AdSenseEarningsCalc })));
import { CALCULATORS_CATALOG, CATEGORY_MAP } from './data/calculatorsCatalog';
import { DOCUMENTS_CATALOG, getDocumentBySlug } from './data/documentsCatalog';
import { getActiveVipPass, getStoredUnlockFor, verifyStoredUnlockWithServer } from './utils/pixPassStorage';
import { buildHistorySummary } from './utils/historyManager';
import { handleExportCSV } from './utils/exportCSV';
import {
  getSeoContentForCalculator,
  getCategoryHubContent,
  CATEGORY_SLUG_MAP,
  CATEGORY_KEY_TO_SLUG,
  CATEGORY_MAP_RAW
} from './utils/seoContentGenerator';
import { GUIDES_ARTICLES, getRelatedGuidesForCalculator } from './data/guidesArticles';
import { logSeoInteraction } from './utils/seoMonitor';


const Breadcrumbs: React.FC<{ catKey?: string; calcName?: string; catSlug?: string }> = ({ catKey, calcName, catSlug }) => {
  if (!catKey) return null;
  const [_, setLocation] = useLocation();
  const catLabel = CATEGORY_MAP_RAW[catKey] || catKey;
  return (
    <nav className="flex items-center gap-1.5 text-[11px] font-sans text-slate-400 font-semibold mb-4 bg-white/70 border border-slate-200/50 p-2.5 px-4 rounded-xl shadow-xs w-fit select-none">
      <span className="cursor-pointer hover:text-blue-600 transition-colors" onClick={() => setLocation('/')}>Início</span>
      <span className="text-slate-300">/</span>
      {calcName ? (
        <>
          <span className="cursor-pointer hover:text-blue-600 transition-colors" onClick={() => setLocation('/' + catSlug)}>{catLabel}</span>
          <span className="text-slate-300">/</span>
          <span className="text-slate-700">{calcName}</span>
        </>
      ) : (
        <span className="text-slate-700">{catLabel}</span>
      )}
    </nav>
  );
};

const getComplementaryCalculators = (id: string, category: string) => {
  const map: Record<string, string[]> = {
    'calculo-fgts-acumulado': ['calculadora-de-rescisao-clt', 'calculadora-de-ferias-clt', 'calculadora-de-decimo-terceiro'],
    'juros-compostos': ['rendimento-poupanca', 'conversor-inflacao-ipca', 'roi-investimento-comum'],
    'clt-pj': ['calculadora-de-rescisao-clt', 'simulador-inss-salario', 'calculo-fgts-acumulado'],
    'calculadora-de-rescisao-clt': ['calculadora-de-decimo-terceiro', 'calculadora-de-ferias-clt', 'calculo-fgts-acumulado'],
    'calculadora-de-decimo-terceiro': ['calculadora-de-ferias-clt', 'calculadora-de-horas-extras', 'calculadora-de-rescisao-clt'],
    'calculadora-de-ferias-clt': ['calculadora-de-decimo-terceiro', 'calculadora-de-horas-extras', 'calculadora-de-rescisao-clt'],
    'simulador-de-aposentadoria-inss': ['simulador-inss-salario', 'simulador-irrf-salario', 'juros-compostos']
  };

  const matchedIds = map[id] || [];
  if (matchedIds.length > 0) {
    return CALCULATORS_CATALOG.filter(c => matchedIds.includes(c.id));
  }

  return CALCULATORS_CATALOG.filter(c => c.id !== id && c.category !== category).slice(0, 3);
};

const POPULAR_GLOBAL_IDS = [
  'calculo-fgts-acumulado',
  'juros-compostos',
  'clt-pj',
  'calculadora-de-rescisao-clt',
  'calculadora-de-decimo-terceiro',
  'simulador-de-aposentadoria-inss'
];
const getPopularCalculators = (currentId: string) => {
  return CALCULATORS_CATALOG.filter(c => c.id !== currentId && POPULAR_GLOBAL_IDS.includes(c.id)).slice(0, 3);
};

export function normalizeSearchText(text: string): string {
  return (text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function matchesSearchTokens(target: string, queryTokens: string[]): boolean {
  if (queryTokens.length === 0) return true;
  const normalizedTarget = normalizeSearchText(target);
  return queryTokens.every(tok => normalizedTarget.includes(tok));
}

const CANONICAL_LEGAL_SLUGS = [
  'politica-de-privacidade',
  'termos-de-uso',
  'sobre',
  'contato',
  'cookies',
  'transparencia-adsense',
  'anunciantes',
  'desenvolvedores'
];

const LOTTERY_CONTEST_PATTERN = /(concurso|resultado|sorteio|loteria|mega-sena|lotofacil|quina|lotomania|timemania|dupla-sena|federal|dia-de-sorte|super-sete|mais-milionaria)[-/]\d+/i;

function safeDecodePath(p: string): string {
  try {
    return decodeURIComponent(p || '');
  } catch {
    return p || '';
  }
}

export function shouldNoIndexRoute(pathname: string, search: string): boolean {
  const decodedPath = safeDecodePath(pathname);
  const cleanPath = decodedPath.replace(/^\//, '').replace(/\/$/, '');
  if (LOTTERY_CONTEST_PATTERN.test(decodedPath)) return true;
  if (search && /[?&](q|admin|utm_|ref|page|sort|filter)=/i.test(search)) return true;
  if (cleanPath === '') return false; // Home is indexable
  if (cleanPath === 'api' || cleanPath === 'quimica-fizica-ciencia') return true; // Non-canonical aliases
  if (cleanPath === 'guias') return false;
  if (cleanPath.startsWith('guias/')) {
    const slug = cleanPath.slice('guias/'.length);
    return !GUIDES_ARTICLES.some(g => g.slug === slug);
  }
  if (cleanPath === 'documentos') return false;
  if (cleanPath.startsWith('documentos/')) {
    const slug = cleanPath.slice('documentos/'.length);
    return !DOCUMENTS_CATALOG.some(d => d.slug === slug);
  }
  if (CANONICAL_LEGAL_SLUGS.includes(cleanPath)) return false;
  if (Object.values(CATEGORY_KEY_TO_SLUG).includes(cleanPath)) return false;
  if (CALCULATORS_CATALOG.some(c => c.id === cleanPath)) return false;
  // Any unknown / Soft-404 route must be noindex, follow
  return true;
}

export default function App() {
  const [location, setLocation] = useLocation();
  const [activeCalculator, setActiveCalculator] = useState<CalculatorId>(() => {
    try {
      const path = safeDecodePath(window.location.pathname).replace(/^\//, '').replace(/\/$/, '');
      const matched = CALCULATORS_CATALOG.find(c => c.id === path);
      return matched ? matched.id : 'juros-compostos';
    } catch {
      return 'juros-compostos';
    }
  });
  const [activeCategory, setActiveCategory] = useState<CalculatorCategory>(() => {
    try {
      const path = safeDecodePath(window.location.pathname).replace(/^\//, '').replace(/\/$/, '');
      if (CATEGORY_SLUG_MAP[path]) return CATEGORY_SLUG_MAP[path];
      const matched = CALCULATORS_CATALOG.find(c => c.id === path);
      return matched ? matched.category : 'todos';
    } catch {
      return 'todos';
    }
  });
  const [activeCategoryHub, setActiveCategoryHub] = useState<string | null>(() => {
    try {
      const path = safeDecodePath(window.location.pathname).replace(/^\//, '').replace(/\/$/, '');
      return CATEGORY_SLUG_MAP[path] || null;
    } catch {
      return null;
    }
  });

  const categoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = {
      todos: CALCULATORS_CATALOG.length,
    };
    Object.keys(CATEGORY_MAP).forEach(cat => {
      counts[cat] = CALCULATORS_CATALOG.filter(c => c.category === cat).length;
    });
    return counts;
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [showPublisherDashboard, setShowPublisherDashboard] = useState(false);

  // Checks and states for owner/admin mode (to hide/reveal simulated AdSense control panel)
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    try {
      return localStorage.getItem('adsense_admin') === 'true' || window.location.search.includes('admin=true');
    } catch {
      return false;
    }
  });
  const [logoClicks, setLogoClicks] = useState(0);

  useEffect(() => {
    try {
      const searchParams = new URL(window.location.href).searchParams;
      if (searchParams.get('admin') === 'true' || window.location.hash.includes('admin=true')) {
        setIsAdmin(true);
        localStorage.setItem('adsense_admin', 'true');
      } else if (searchParams.get('admin') === 'false') {
        setIsAdmin(false);
        localStorage.removeItem('adsense_admin');
        setShowPublisherDashboard(false);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // States for dynamic calculators input/output synchronization
  const [dynamicCalcInputs, setDynamicCalcInputs] = useState<Record<string, any>>({});
  const [dynamicCalcOutputs, setDynamicCalcOutputs] = useState<Record<string, any>>({});

  // States for calculation outputs storage (to allow dynamic exports)
  const [compoundInterestResults, setCompoundInterestResults] = useState<any>(null);
  const [cltVsPjResults, setCltVsPjResults] = useState<any>(null);
  const [profitMarginResults, setProfitMarginResults] = useState<any>(null);
  const [healthResults, setHealthResults] = useState<any>(null);
  const [timeSheetResults, setTimeSheetResults] = useState<any>(null);
  const [rule3Results, setRule3Results] = useState<any>(null);
  const [rescisaoCLTResults, setRescisaoCLTResults] = useState<any>(null);
  const [decimoTerceiroResults, setDecimoTerceiroResults] = useState<any>(null);
  const [feriasCLTResults, setFeriasCLTResults] = useState<any>(null);
  const [horasExtrasResults, setHorasExtrasResults] = useState<any>(null);
  const [aposentadoriaINSSResults, setAposentadoriaINSSResults] = useState<any>(null);
  const [porcentagemSimplesResults, setPorcentagemSimplesResults] = useState<any>(null);
  const [financiamentoVeiculoResults, setFinanciamentoVeiculoResults] = useState<any>(null);
  const [adsenseEarningsResults, setAdsenseEarningsResults] = useState<any>(null);

  // Simulated ad stats states
  const [adImpressions, setAdImpressions] = useState(24);
  const [adClicks, setAdClicks] = useState(2);
  const [adRefreshTrigger, setAdRefreshTrigger] = useState(0);

  // In-app alert messaging state
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Local storage history state
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Initialization: Load past logs and trigger basic impression
  useEffect(() => {
    try {
      const stored = localStorage.getItem('calc_history');
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);


  // Route-based sub-page router for search engines / direct links
  useEffect(() => {
    // Parse legacy hash on initial landing to redirect to proper route
    if (window.location.hash) {
      const hashRoute = window.location.hash.replace('#', '');
      if (hashRoute && CALCULATORS_CATALOG.find(c => c.id === hashRoute)) {
        window.location.hash = '';
        setLocation('/' + hashRoute, { replace: true });
        return;
      }
    }

    const path = safeDecodePath(location).replace(/^\//, '').replace(/\/$/, '');
    if (path) {
      if (
        ['politica-de-privacidade', 'termos-de-uso', 'sobre', 'contato', 'cookies', 'transparencia-adsense', 'anunciantes', 'desenvolvedores', 'api', 'guias'].includes(path) ||
        path.startsWith('guias/')
      ) {
        setActiveCategoryHub(null);
        return;
      }
      if (CATEGORY_SLUG_MAP[path]) {
        const cat = CATEGORY_SLUG_MAP[path];
        setActiveCategoryHub(cat);
        setActiveCategory(cat);
      } else {
        const matched = CALCULATORS_CATALOG.find(c => c.id === path);
        if (matched) {
          setActiveCategoryHub(null);
          setActiveCalculator(prev => {
            if (prev !== matched.id) {
              return matched.id as CalculatorId;
            }
            return prev;
          });
          setActiveCategory(matched.category);
        }
      }
    } else {
      setActiveCategoryHub(null);
      setActiveCalculator('juros-compostos');
      setActiveCategory('todos');
    }
  }, [location, setLocation]);

  const updateMetaTag = (attributeType: 'name' | 'property', attributeValue: string, contentValue: string) => {
    let tag = document.querySelector(`meta[${attributeType}="${attributeValue}"]`);
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute(attributeType, attributeValue);
      document.head.appendChild(tag);
    }
    tag.setAttribute('content', contentValue);
  };

  const checkSeoOverrides = (canonicalUrl: string) => {
    const centralSupaUrl = import.meta.env.VITE_SUPABASE_URL;
    const centralSupaKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    const siteId = import.meta.env.VITE_SITE_ID || 'sc-domain:brasilcalculadoras.com.br';

    if (!centralSupaUrl || !centralSupaKey || centralSupaUrl.includes('tezwamjdetiigwigvayt.supabase.co')) {
      return;
    }

    const reqUrl = `${centralSupaUrl}/rest/v1/seo_overrides?site_id=eq.${siteId}&url=eq.${encodeURIComponent(canonicalUrl)}&approved=eq.true&select=optimized_title,optimized_meta`;

    fetch(reqUrl, {
      headers: {
        'apikey': centralSupaKey,
        'Authorization': `Bearer ${centralSupaKey}`
      }
    })
      .then(res => {
        if (res.ok) return res.json();
        throw new Error();
      })
      .then(data => {
        const override = data?.[0];
        if (override) {
          console.log(`[SEO Central] Aplicando override REST para: ${canonicalUrl}`);
          document.title = override.optimized_title;
          const metaDesc = document.querySelector('meta[name="description"]');
          if (metaDesc) {
            metaDesc.setAttribute('content', override.optimized_meta);
          }
          updateMetaTag('property', 'og:title', override.optimized_title);
          updateMetaTag('property', 'og:description', override.optimized_meta);
          updateMetaTag('name', 'twitter:title', override.optimized_title);
          updateMetaTag('name', 'twitter:description', override.optimized_meta);
        }
      })
      .catch(() => { });
  };

  const injectCalculatorSchema = (calc: any, seoData: any, canonicalUrl: string) => {
    try {
      let script = document.getElementById('jsonld-seo') as HTMLScriptElement;
      if (!script) {
        script = document.createElement('script');
        script.id = 'jsonld-seo';
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }

      const webAppSchema = {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "@id": `${canonicalUrl}#webapp`,
        "name": calc.name,
        "operatingSystem": "All",
        "browserRequirements": "Requires JavaScript",
        "applicationCategory": calc.category === 'financas' || calc.category === 'imobiliario' || calc.category === 'aposentadoria' ? "FinanceApplication" : "UtilitiesApplication",
        "isAccessibleForFree": true,
        "inLanguage": "pt-BR",
        "description": seoData.description,
        "url": canonicalUrl
      };

      const catLabel = CATEGORY_MAP_RAW[calc.category] || calc.category;
      const catSlug = CATEGORY_KEY_TO_SLUG[calc.category] || '';
      const breadcrumbSchema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Início",
            "item": "https://www.brasilcalculadoras.com.br/"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": catLabel,
            "item": `https://www.brasilcalculadoras.com.br/${catSlug}`
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": calc.name,
            "item": canonicalUrl
          }
        ]
      };

      const schemas: any[] = [webAppSchema, breadcrumbSchema];
      if (seoData.faq && seoData.faq.length > 0) {
        schemas.push({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${canonicalUrl}#faq`,
          "mainEntity": seoData.faq.map((q: any) => ({
            "@type": "Question",
            "name": q.q,
            "acceptedAnswer": {
              "@type": "Answer",
              "text": q.a
            }
          }))
        });
      }

      script.textContent = JSON.stringify(schemas);
    } catch (e) {
      console.warn('Failed to inject calculator schema:', e);
    }
  };

  const injectCategorySchema = (catKey: string, hubData: any, canonicalUrl: string) => {
    try {
      let script = document.getElementById('jsonld-seo') as HTMLScriptElement;
      if (!script) {
        script = document.createElement('script');
        script.id = 'jsonld-seo';
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }

      const collectionSchema = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": `${canonicalUrl}#collection`,
        "name": hubData.title,
        "description": hubData.description,
        "url": canonicalUrl
      };

      const breadcrumbSchema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Início",
            "item": "https://www.brasilcalculadoras.com.br/"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": CATEGORY_MAP_RAW[catKey] || catKey,
            "item": canonicalUrl
          }
        ]
      };

      script.textContent = JSON.stringify([collectionSchema, breadcrumbSchema]);
    } catch (e) {
      console.warn('Failed to inject category schema:', e);
    }
  };

  // Dynamic Page Title & SEO Meta Updates on calculator or category change
  useEffect(() => {
    const isNoIndex = shouldNoIndexRoute(window.location.pathname, window.location.search);
    updateMetaTag(
      'name',
      'robots',
      isNoIndex
        ? 'noindex, follow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );

    const normalizedPath = (location || '').replace(/\/$/, '') || '/';
    if (['/politica-de-privacidade', '/termos-de-uso', '/sobre', '/contato', '/cookies', '/transparencia-adsense', '/anunciantes', '/desenvolvedores', '/api'].includes(normalizedPath)) {
      const legalTitles: Record<string, { title: string; desc: string }> = {
        '/politica-de-privacidade': {
          title: 'Política de Privacidade | Brasil Calculadoras',
          desc: 'Confira nossa Política de Privacidade. Saiba como seus dados são protegidos e como utilizamos cookies em conformidade com a LGPD e nossos parceiros de publicidade.'
        },
        '/termos-de-uso': {
          title: 'Termos e Condições de Uso | Brasil Calculadoras',
          desc: 'Conheça os Termos e Condições de Uso da plataforma Brasil Calculadoras e entenda a natureza informativa de nossas ferramentas gratuitas.'
        },
        '/sobre': {
          title: 'Sobre a Central | Brasil Calculadoras',
          desc: 'Saiba mais sobre a missão do Brasil Calculadoras, nossa equipe técnica e nosso compromisso com a exatidão matemática e utilidade pública.'
        },
        '/contato': {
          title: 'Contato e Suporte | Brasil Calculadoras',
          desc: 'Entre em contato com a equipe do Brasil Calculadoras para tirar dúvidas, enviar sugestões ou reportar pontos de melhoria.'
        },
        '/cookies': {
          title: 'Política de Cookies e Publicidade (LGPD) | Brasil Calculadoras',
          desc: 'Saiba como o Brasil Calculadoras utiliza cookies técnicos, analíticos (GA4) e publicitários (Monetag) em conformidade com a LGPD.'
        },
        '/transparencia-adsense': {
          title: 'Transparência de Publicidade e Modelo de Sustentação | Brasil Calculadoras',
          desc: 'Entenda nosso modelo de sustentação através de publicidade programática (Monetag), nossas políticas contra anúncios invasivos e o compromisso com a privacidade e gratuidade dos simuladores.'
        },
        '/anunciantes': {
          title: 'Mídia, Publicidade e Parcerias Comerciais | Brasil Calculadoras',
          desc: 'Conheça as oportunidades de mídia, veiculação programática via Monetag e parcerias institucionais no portal Brasil Calculadoras.'
        },
        '/desenvolvedores': {
          title: 'API Pública & Ferramentas para Desenvolvedores | Brasil Calculadoras',
          desc: 'Acesse endpoints JSON gratuitos das tabelas oficiais de INSS, IRRF, parâmetros trabalhistas e índices econômicos. Widgets embebíveis para blogs e portais.'
        },
        '/api': {
          title: 'API Pública & Ferramentas para Desenvolvedores | Brasil Calculadoras',
          desc: 'Acesse endpoints JSON gratuitos das tabelas oficiais de INSS, IRRF, parâmetros trabalhistas e índices econômicos. Widgets embebíveis para blogs e portais.'
        }
      };
      const current = legalTitles[normalizedPath];
      if (current) {
        document.title = current.title;
        let metaDesc = document.querySelector('meta[name="description"]');
        if (!metaDesc) {
          metaDesc = document.createElement('meta');
          metaDesc.setAttribute('name', 'description');
          document.head.appendChild(metaDesc);
        }
        metaDesc.setAttribute('content', current.desc);

        let canonicalLink = document.querySelector('link[rel="canonical"]');
        if (!canonicalLink) {
          canonicalLink = document.createElement('link');
          canonicalLink.setAttribute('rel', 'canonical');
          document.head.appendChild(canonicalLink);
        }
        const canonicalPath = normalizedPath === '/api' ? '/desenvolvedores' : normalizedPath;
        canonicalLink.setAttribute('href', 'https://www.brasilcalculadoras.com.br' + canonicalPath);

        updateMetaTag('property', 'og:title', current.title);
        updateMetaTag('property', 'og:description', current.desc);
        updateMetaTag('property', 'og:url', 'https://www.brasilcalculadoras.com.br' + canonicalPath);
        updateMetaTag('property', 'og:type', 'website');
        updateMetaTag('name', 'twitter:title', current.title);
        updateMetaTag('name', 'twitter:description', current.desc);

        if (normalizedPath === '/desenvolvedores' || normalizedPath === '/api') {
          try {
            let script = document.getElementById('jsonld-seo') as HTMLScriptElement;
            if (!script) {
              script = document.createElement('script');
              script.id = 'jsonld-seo';
              script.type = 'application/ld+json';
              document.head.appendChild(script);
            }
            const apiSchema = {
              "@context": "https://schema.org",
              "@type": "WebAPI",
              "name": "Brasil Calculadoras Public Data API",
              "description": current.desc,
              "url": "https://www.brasilcalculadoras.com.br/desenvolvedores",
              "documentation": "https://www.brasilcalculadoras.com.br/desenvolvedores",
              "provider": {
                "@type": "Organization",
                "name": "Brasil Calculadoras",
                "url": "https://www.brasilcalculadoras.com.br"
              }
            };
            script.textContent = JSON.stringify(apiSchema);
          } catch (e) { }
        }

        checkSeoOverrides('https://www.brasilcalculadoras.com.br' + normalizedPath);
      }
      return;
    }

    if (normalizedPath === '/guias' || normalizedPath.startsWith('/guias/')) {
      const slug = normalizedPath === '/guias' ? null : normalizedPath.slice('/guias/'.length);
      const article = slug ? GUIDES_ARTICLES.find(g => g.slug === slug) : undefined;
      const guideTitle = article
        ? `${article.title} | Brasil Calculadoras`
        : 'Guias Educativos, Manuais Técnicos & Tutoriais | Brasil Calculadoras';
      const guideDesc = article
        ? article.metaDescription
        : 'Artigos aprofundados e guias completos sobre finanças, direitos trabalhistas CLT vs PJ, juros compostos, financiamento imobiliário e saúde quantitativa.';
      const canonicalUrl = article
        ? `https://www.brasilcalculadoras.com.br/guias/${article.slug}`
        : 'https://www.brasilcalculadoras.com.br/guias';

      document.title = guideTitle;

      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', guideDesc);

      let canonicalLink = document.querySelector('link[rel="canonical"]');
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute('href', canonicalUrl);

      updateMetaTag('property', 'og:title', guideTitle);
      updateMetaTag('property', 'og:description', guideDesc);
      updateMetaTag('property', 'og:url', canonicalUrl);
      updateMetaTag('property', 'og:type', article ? 'article' : 'website');
      updateMetaTag('name', 'twitter:card', 'summary_large_image');
      updateMetaTag('name', 'twitter:title', guideTitle);
      updateMetaTag('name', 'twitter:description', guideDesc);

      try {
        let script = document.getElementById('jsonld-seo') as HTMLScriptElement;
        if (!script) {
          script = document.createElement('script');
          script.id = 'jsonld-seo';
          script.type = 'application/ld+json';
          document.head.appendChild(script);
        }
        const schemas: any[] = [];
        if (article) {
          schemas.push({
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": article.title,
            "description": article.metaDescription,
            "datePublished": article.publishedAt,
            "dateModified": article.updatedAt,
            "author": { "@type": "Organization", "name": article.author },
            "publisher": { "@type": "Organization", "name": "Brasil Calculadoras", "url": "https://www.brasilcalculadoras.com.br" },
            "mainEntityOfPage": canonicalUrl
          });
          if (article.faq.length > 0) {
            schemas.push({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": article.faq.map(f => ({
                "@type": "Question",
                "name": f.q,
                "acceptedAnswer": { "@type": "Answer", "text": f.a }
              }))
            });
          }
          schemas.push({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Início", "item": "https://www.brasilcalculadoras.com.br/" },
              { "@type": "ListItem", "position": 2, "name": "Guias & Artigos", "item": "https://www.brasilcalculadoras.com.br/guias" },
              { "@type": "ListItem", "position": 3, "name": article.title, "item": canonicalUrl }
            ]
          });
        } else {
          schemas.push({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": guideTitle,
            "description": guideDesc,
            "url": canonicalUrl
          });
          schemas.push({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Início", "item": "https://www.brasilcalculadoras.com.br/" },
              { "@type": "ListItem", "position": 2, "name": "Guias & Artigos", "item": canonicalUrl }
            ]
          });
        }
        script.textContent = JSON.stringify(schemas);
      } catch (e) { }

      logSeoInteraction(normalizedPath, 'view');
      setAdRefreshTrigger(prev => prev + 1);
      checkSeoOverrides(canonicalUrl);
      return;
    }

    if (normalizedPath === '/documentos' || normalizedPath.startsWith('/documentos/')) {
      const slug = normalizedPath === '/documentos' ? null : normalizedPath.slice('/documentos/'.length);
      const docDef = slug ? getDocumentBySlug(slug) : undefined;
      const docTitle = docDef
        ? docDef.seoTitle
        : 'Central de Documentos, Contratos e Orçamentos Prontos em PDF e Word | Brasil Calculadoras';
      const docDesc = docDef
        ? docDef.seoDescription
        : 'Gere contratos de aluguel, compra e venda de veículo, pedido de demissão, recibos, recursos de multa e orçamentos em PDF A4 e Word editável em 1 minuto.';
      const canonicalUrl = docDef
        ? `https://www.brasilcalculadoras.com.br/documentos/${docDef.slug}`
        : 'https://www.brasilcalculadoras.com.br/documentos';

      document.title = docTitle;

      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', docDesc);

      let canonicalLink = document.querySelector('link[rel="canonical"]');
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute('href', canonicalUrl);

      updateMetaTag('property', 'og:title', docTitle);
      updateMetaTag('property', 'og:description', docDesc);
      updateMetaTag('property', 'og:url', canonicalUrl);
      updateMetaTag('property', 'og:type', 'website');
      updateMetaTag('name', 'twitter:card', 'summary_large_image');
      updateMetaTag('name', 'twitter:title', docTitle);
      updateMetaTag('name', 'twitter:description', docDesc);

      try {
        let script = document.getElementById('jsonld-seo') as HTMLScriptElement;
        if (!script) {
          script = document.createElement('script');
          script.id = 'jsonld-seo';
          script.type = 'application/ld+json';
          document.head.appendChild(script);
        }
        const schemas: any[] = [];
        if (docDef) {
          schemas.push({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": docDef.title,
            "description": docDef.seoDescription,
            "url": canonicalUrl,
            "applicationCategory": "BusinessApplication",
            "operatingSystem": "All",
            "offers": {
              "@type": "Offer",
              "price": docDef.price.toFixed(2),
              "priceCurrency": "BRL"
            }
          });
          if (docDef.faq.length > 0) {
            schemas.push({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": docDef.faq.map(f => ({
                "@type": "Question",
                "name": f.q,
                "acceptedAnswer": { "@type": "Answer", "text": f.a }
              }))
            });
          }
          schemas.push({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Início", "item": "https://www.brasilcalculadoras.com.br/" },
              { "@type": "ListItem", "position": 2, "name": "Documentos & Contratos", "item": "https://www.brasilcalculadoras.com.br/documentos" },
              { "@type": "ListItem", "position": 3, "name": docDef.shortTitle, "item": canonicalUrl }
            ]
          });
        } else {
          schemas.push({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": docTitle,
            "description": docDesc,
            "url": canonicalUrl
          });
          schemas.push({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Início", "item": "https://www.brasilcalculadoras.com.br/" },
              { "@type": "ListItem", "position": 2, "name": "Documentos & Contratos", "item": canonicalUrl }
            ]
          });
        }
        script.textContent = JSON.stringify(schemas);
      } catch (e) { }

      logSeoInteraction(normalizedPath, 'view');
      setAdRefreshTrigger(prev => prev + 1);
      checkSeoOverrides(canonicalUrl);
      return;
    }

    const isHome = location === '/' || location === '';
    if (isHome) {
      const homeTitle = 'Brasil Calculadoras | Calculadoras Online Gratuitas Finanças, Trabalho e Saúde';
      const homeDesc = 'Calculadoras online gratuitas para finanças, trabalho, saúde, estudos, veículos e muito mais. Simulações rápidas, sem cadastro e 100% gratuitas.';
      const canonicalUrl = 'https://www.brasilcalculadoras.com.br/';

      document.title = homeTitle;

      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', homeDesc);

      let canonicalLink = document.querySelector('link[rel="canonical"]');
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute('href', canonicalUrl);

      updateMetaTag('property', 'og:title', homeTitle);
      updateMetaTag('property', 'og:description', homeDesc);
      updateMetaTag('property', 'og:url', canonicalUrl);
      updateMetaTag('property', 'og:type', 'website');

      updateMetaTag('name', 'twitter:card', 'summary_large_image');
      updateMetaTag('name', 'twitter:title', homeTitle);
      updateMetaTag('name', 'twitter:description', homeDesc);

      // Schema injection for Homepage
      try {
        let script = document.getElementById('jsonld-seo') as HTMLScriptElement;
        if (!script) {
          script = document.createElement('script');
          script.id = 'jsonld-seo';
          script.type = 'application/ld+json';
          document.head.appendChild(script);
        }
        const homepageSchema = {
          "@context": "https://schema.org",
          "@type": "WebSite",
          "name": "Brasil Calculadoras",
          "url": "https://www.brasilcalculadoras.com.br/",
          "description": homeDesc,
          "potentialAction": {
            "@type": "SearchAction",
            "target": "https://www.brasilcalculadoras.com.br/?q={search_term_string}",
            "query-input": "required name=search_term_string"
          }
        };
        script.textContent = JSON.stringify(homepageSchema);
      } catch (e) { }

      logSeoInteraction('/', 'view');
      setAdRefreshTrigger(prev => prev + 1);
      checkSeoOverrides(canonicalUrl);
      return;
    }

    if (activeCategoryHub) {
      const hubData = getCategoryHubContent(activeCategoryHub);
      const canonicalUrl = `https://www.brasilcalculadoras.com.br/${CATEGORY_KEY_TO_SLUG[activeCategoryHub]}`;

      document.title = hubData.title;

      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', hubData.description);

      let canonicalLink = document.querySelector('link[rel="canonical"]');
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute('href', canonicalUrl);

      updateMetaTag('property', 'og:title', hubData.title);
      updateMetaTag('property', 'og:description', hubData.description);
      updateMetaTag('property', 'og:url', canonicalUrl);
      updateMetaTag('property', 'og:type', 'website');

      updateMetaTag('name', 'twitter:card', 'summary_large_image');
      updateMetaTag('name', 'twitter:title', hubData.title);
      updateMetaTag('name', 'twitter:description', hubData.description);

      injectCategorySchema(activeCategoryHub, hubData, canonicalUrl);
      logSeoInteraction('/' + CATEGORY_KEY_TO_SLUG[activeCategoryHub], 'view');

      setAdRefreshTrigger(prev => prev + 1);
      checkSeoOverrides(canonicalUrl);
      return;
    }

    const activeCalc = CALCULATORS_CATALOG.find(c => c.id === activeCalculator);
    if (!activeCalc) return;

    const seoData = getSeoContentForCalculator(activeCalc);
    const canonicalUrl = `https://www.brasilcalculadoras.com.br/${activeCalculator}`;

    document.title = seoData.title;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', seoData.description);

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    updateMetaTag('property', 'og:title', seoData.title);
    updateMetaTag('property', 'og:description', seoData.description);
    updateMetaTag('property', 'og:url', canonicalUrl);
    updateMetaTag('property', 'og:type', 'website');

    updateMetaTag('name', 'twitter:card', 'summary_large_image');
    updateMetaTag('name', 'twitter:title', seoData.title);
    updateMetaTag('name', 'twitter:description', seoData.description);

    injectCalculatorSchema(activeCalc, seoData, canonicalUrl);
    logSeoInteraction('/' + activeCalculator, 'view');

    setAdRefreshTrigger(prev => prev + 1);
    checkSeoOverrides(canonicalUrl);
  }, [activeCalculator, activeCategoryHub, location]);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg(null);
    }, 3800);
  };

  // Logo secret administrative unlock (Clicking 5 times toggles Admin Dashboard visibility)
  const handleLogoClick = () => {
    setLogoClicks(prev => {
      const next = prev + 1;
      if (next >= 5) {
        setIsAdmin(curr => {
          const updated = !curr;
          try {
            if (updated) {
              localStorage.setItem('adsense_admin', 'true');
              triggerToast('✨ Modo Admin Ativado! O Painel AdSense de Simulação foi desbloqueado no topo.');
            } else {
              localStorage.removeItem('adsense_admin');
              setShowPublisherDashboard(false);
              triggerToast('✨ Modo Admin Desativado! Painel Ocultado.');
            }
          } catch (e) { }
          return updated;
        });
        return 0;
      }
      return next;
    });
    // Still reset to compost interest calculator on normal brand click
    selectCalculator('juros-compostos');
  };

  // Switch Calculator instantly
  const selectCalculator = (id: CalculatorId) => {
    setSearchQuery('');
    setMenuOpen(false);

    try {
      const key = 'brasilcalculadoras_recent_tools_v1';
      const raw = localStorage.getItem(key);
      const list = raw ? JSON.parse(raw) : [];
      const updated = [id, ...list.filter((x: string) => x !== id)].slice(0, 8);
      localStorage.setItem(key, JSON.stringify(updated));
    } catch { }

    // Increment Ad stats (loading ads is a visual monetisation feature)
    setAdImpressions(prev => prev + 2);

    setLocation('/' + id);
  };

  // Simulated click on ads
  const handleAdClicked = () => {
    setAdClicks(prev => prev + 1);
    triggerToast('📈 Clique em anúncio registrado! Seus ganhos simulados de publicidade aumentaram.');
  };

  // Dynamic calculated Publisher metrics
  const publisherStats = React.useMemo(() => {
    const impressions = adImpressions;
    const clicks = adClicks;
    const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
    const rpm = 18.50; // simulated CPM/RPM of page in BRL
    const earnings = (impressions * (rpm / 1000)) + (clicks * 0.45); // R$ 0.45 per click approximation

    return {
      impressions,
      clicks,
      ctr,
      rpm,
      earnings
    };
  }, [adImpressions, adClicks]);

  // Handle calculator-specific output synchronization & save to history log
  const handleCompoundInterestCalc = React.useCallback((results: any) => {
    setCompoundInterestResults(results);
  }, []);

  const handleCltVsPjCalc = React.useCallback((results: any) => {
    setCltVsPjResults(results);
  }, []);

  const handleProfitMarginCalc = React.useCallback((results: any) => {
    setProfitMarginResults(results);
  }, []);

  const handleIbcCaloricoTracker = React.useCallback((results: any) => {
    setHealthResults(results);
  }, []);

  const handleTimeSheetHoursCalc = React.useCallback((results: any) => {
    setTimeSheetResults(results);
  }, []);

  const handleRuleOf3AndTextTools = React.useCallback((results: any) => {
    setRule3Results(results);
  }, []);

  const handleRescisaoCLTCalc = React.useCallback((results: any) => {
    setRescisaoCLTResults(results);
  }, []);

  const handleDecimoTerceiroCalc = React.useCallback((results: any) => {
    setDecimoTerceiroResults(results);
  }, []);

  const handleFeriasCLTCalc = React.useCallback((results: any) => {
    setFeriasCLTResults(results);
  }, []);

  const handleHorasExtrasCalc = React.useCallback((results: any) => {
    setHorasExtrasResults(results);
  }, []);

  const handleAposentadoriaINSSCalc = React.useCallback((results: any) => {
    setAposentadoriaINSSResults(results);
  }, []);

  const handlePorcentagemSimplesCalc = React.useCallback((results: any) => {
    setPorcentagemSimplesResults(results);
    if (results) {
      setDynamicCalcInputs({
        valor: results.valor,
        percentual: results.percentual,
        operacao: results.operacao
      });
      setDynamicCalcOutputs({
        resultado: results.resultado,
        diferenca: results.diferenca
      });
    }
  }, []);

  const handleFinanciamentoVeiculoCalc = React.useCallback((results: any) => {
    setFinanciamentoVeiculoResults(results);
    if (results) {
      setDynamicCalcInputs({
        valor_veiculo: results.valor_veiculo,
        entrada: results.entrada,
        taxa_mensal: results.taxa_mensal,
        parcelas: results.parcelas
      });
      setDynamicCalcOutputs({
        valor_parcela: results.valor_parcela,
        total_pago: results.total_pago,
        juros_totais: results.juros_totais
      });
    }
  }, []);

  const handleAdSenseEarningsCalc = React.useCallback((results: any) => {
    setAdsenseEarningsResults(results);
  }, []);

  const handleDynamicCalc = React.useCallback((inputs: Record<string, any>, outputs: Record<string, any>) => {
    setDynamicCalcInputs(inputs);
    setDynamicCalcOutputs(outputs);
  }, []);


  const getStatePayload = (): CalcStatePayload => ({
    activeCalculator,
    activeCalcDef: CALCULATORS_CATALOG.find(c => c.id === activeCalculator),
    compoundInterestResults,
    cltVsPjResults,
    profitMarginResults,
    healthResults,
    timeSheetResults,
    rule3Results,
    rescisaoCLTResults,
    decimoTerceiroResults,
    feriasCLTResults,
    horasExtrasResults,
    aposentadoriaINSSResults,
    dynamicCalcInputs,
    dynamicCalcOutputs,
    porcentagemSimplesResults,
    financiamentoVeiculoResults,
    adsenseEarningsResults
  });

  // Save current operation to historical log
  const handleSaveToHistory = () => {
    const payload = getStatePayload();
    if (!payload.activeCalcDef) return;

    const res = buildHistorySummary(payload);
    if (!res.summaryText) {
      triggerToast('Nenhum resultado de cálculo ativo pronto ou alterado para salvar.');
      return;
    }

    const logEntry: HistoryEntry = {
      id: Date.now().toString(),
      calculatorId: activeCalculator,
      calculatorName: payload.activeCalcDef.name,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      inputs: res.inputsObj,
      outputs: res.outputsObj,
      summary: res.summaryText
    };

    const newHistory = [logEntry, ...history].slice(0, 10);
    setHistory(newHistory);
    localStorage.setItem('calc_history', JSON.stringify(newHistory));

    setAdImpressions(prev => prev + 1);
    setAdRefreshTrigger(prev => prev + 1);
    triggerToast('✅ Operação gravada com sucesso no histórico local da sessão!');
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem('calc_history');
    triggerToast('Histórico limpo com sucesso.');
  };

  // Re-populate active calculator parameters simply by clicking history
  const handleSelectHistoryEntry = (entry: HistoryEntry) => {
    selectCalculator(entry.calculatorId);
    triggerToast(`Retornando para ${entry.calculatorName}`);
  };

  // Filtered calculators catalog matching active category filters and query
  const filteredCalculators = CALCULATORS_CATALOG.filter(calc => {
    const matchesCategory = activeCategory === 'todos' || calc.category === activeCategory;
    const isSearching = searchQuery.trim() !== '';
    if (!isSearching) return matchesCategory;

    const tokens = normalizeSearchText(searchQuery).split(/\s+/).filter(Boolean);
    const haystack = `${calc.name} ${calc.description} ${(calc.tags || []).join(' ')}`;
    return matchesSearchTokens(haystack, tokens);
  });

  // Export Results back as a clean structured Spreadsheet (Excel CSV file format)
  const exportToCSV = () => {
    handleExportCSV(getStatePayload());
    setAdImpressions(prev => prev + 1);
    setAdRefreshTrigger(prev => prev + 1);
    triggerToast('📥 Planilha Excel / CSV baixada com sucesso!');
  };

  const [pixLaudoOpen, setPixLaudoOpen] = useState(false);
  const [pixModalMode, setPixModalMode] = useState<'laudo' | 'vip'>('laudo');

  const handleOpenLaudoOrVip = async (mode: 'laudo' | 'vip' = 'laudo') => {
    if (mode === 'laudo') {
      const stored = getStoredUnlockFor('laudo_pdf_oficial', activeCalculator);
      if (stored) {
        const valid = await verifyStoredUnlockWithServer(stored, 'laudo_pdf_oficial');
        if (valid) {
          const { handleExportOfficialLaudoPDF } = await import('./utils/exportPDF');
          await handleExportOfficialLaudoPDF(getStatePayload(), {
            holderName: '',
            holderDoc: '',
            orderId: stored.orderId,
            protocol: stored.protocol,
          });
          triggerToast(`✅ Laudo Oficial liberado pelo seu passe (${stored.protocol})!`);
          return;
        }
      }
    }
    setPixModalMode(mode);
    setPixLaudoOpen(true);
  };

  // Export Results back as a clean, styled, and ready-to-print official PDF report using standard PDF canvas library
  const exportToPDF = async () => {
    const { handleExportPDF } = await import('./utils/exportPDF');
    await handleExportPDF(getStatePayload());
    setAdImpressions(prev => prev + 1);
    setAdRefreshTrigger(prev => prev + 1);
    triggerToast('📥 Resumo PDF Gerado e Exportado com Sucesso!');
  };

  const activeCalc = React.useMemo(() => {
    return CALCULATORS_CATALOG.find(c => c.id === activeCalculator);
  }, [activeCalculator]);

  const activeFaq = React.useMemo(() => {
    return activeCalc?.faq?.map(f => ({
      question: f.question || (f as any).q || '',
      answer: f.answer || (f as any).a || ''
    })).filter(f => f.question && f.answer) || [];
  }, [activeCalc]);

  const [activeAppFaqIdx, setActiveAppFaqIdx] = useState<number | null>(null);

  // Reset active FAQ when active calculator changes
  useEffect(() => {
    setActiveAppFaqIdx(null);
  }, [activeCalculator]);

  const hasActiveResult = React.useMemo(() => {
    if (activeCalculator === 'juros-compostos') return !!compoundInterestResults;
    if (activeCalculator === 'clt-pj') return !!cltVsPjResults;
    if (activeCalculator === 'margem-lucro') return !!profitMarginResults;
    if (activeCalculator === 'imc') return !!healthResults;
    if (activeCalculator === 'registro-horas') return !!timeSheetResults;
    if (activeCalculator === 'calculadora-de-rescisao-clt') return !!rescisaoCLTResults;
    if (activeCalculator === 'calculadora-de-decimo-terceiro') return !!decimoTerceiroResults;
    if (activeCalculator === 'calculadora-de-ferias-clt') return !!feriasCLTResults;
    if (activeCalculator === 'calculadora-de-horas-extras') return !!horasExtrasResults;
    if (activeCalculator === 'simulador-de-aposentadoria-inss') return !!aposentadoriaINSSResults;
    if (activeCalculator === 'porcentagem-simples') return !!porcentagemSimplesResults;
    if (activeCalculator === 'financiamento-veiculo') return !!financiamentoVeiculoResults;
    if (activeCalculator === 'calculadora-ganhos-adsense') return !!adsenseEarningsResults;
    if (activeCalc?.isDynamic) return Object.keys(dynamicCalcOutputs).length > 0;
    return false;
  }, [
    activeCalculator, activeCalc, compoundInterestResults, cltVsPjResults, profitMarginResults,
    healthResults, timeSheetResults, rescisaoCLTResults, decimoTerceiroResults, feriasCLTResults,
    horasExtrasResults, aposentadoriaINSSResults, dynamicCalcOutputs, porcentagemSimplesResults,
    financiamentoVeiculoResults, adsenseEarningsResults
  ]);

  const getShareableText = () => {
    if (!activeCalc) return '';

    let text = `*${activeCalc.name}* - Brasil Calculadoras\n`;
    text += `🔗 ${window.location.origin}/${activeCalculator}\n\n`;
    text += `*Resultados Simulados:*\n`;

    if (activeCalculator === 'juros-compostos' && compoundInterestResults) {
      text += `• Montante Final: R$ ${compoundInterestResults.finalAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
      text += `• Total Investido: R$ ${compoundInterestResults.totalInvested.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
      text += `• Total em Juros: R$ ${compoundInterestResults.totalInterest.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
    } else if (activeCalculator === 'clt-pj' && cltVsPjResults) {
      text += `• Opção Recomendada: ${cltVsPjResults.isPjBetter ? 'Pessoa Jurídica (PJ)' : 'Trabalho CLT'}\n`;
      text += `• Diferença Líquida: R$ ${cltVsPjResults.difference.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês\n`;
      text += `• CLT Líquido: R$ ${cltVsPjResults.cltNet?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
      text += `• PJ Líquido: R$ ${cltVsPjResults.pjNet?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
    } else if (activeCalculator === 'margem-lucro' && profitMarginResults) {
      text += `• Margem Líquida: ${profitMarginResults.netMargin.toFixed(2)}%\n`;
      text += `• Lucro Líquido: R$ ${profitMarginResults.netProfit.toFixed(2)}\n`;
      text += `• Markup Aplicado: ${(profitMarginResults.markup / 100 + 1).toFixed(2)}x\n`;
    } else if (activeCalculator === 'imc' && healthResults) {
      text += `• Índice de Massa Corporal (IMC): ${healthResults.bmi.toFixed(1)}\n`;
      text += `• Classificação: ${healthResults.bmiClass}\n`;
      text += `• Meta Energética Diária: ${Math.round(healthResults.targetCalories)} kcal\n`;
      text += `• Água Recomendada: ${(healthResults.waterNeeds / 1000).toFixed(2)}L/dia\n`;
    } else if (activeCalculator === 'registro-horas' && timeSheetResults) {
      text += `• Faturamento Total: R$ ${timeSheetResults.totalAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
      text += `• Horas de Trabalho Acumuladas: ${timeSheetResults.totalHours.toFixed(2)}h\n`;
    } else if (activeCalculator === 'calculadora-de-rescisao-clt' && rescisaoCLTResults) {
      text += `• Líquido a Receber: R$ ${rescisaoCLTResults.netAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
      text += `• Motivo do Desligamento: ${rescisaoCLTResults.reasonLabel}\n`;
    } else if (activeCalculator === 'calculadora-de-decimo-terceiro' && decimoTerceiroResults) {
      text += `• Líquido Calculado: R$ ${decimoTerceiroResults.netValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
      text += `• Parcela: ${decimoTerceiroResults.parcelLabel}\n`;
    } else if (activeCalculator === 'calculadora-de-ferias-clt' && feriasCLTResults) {
      text += `• Férias Líquidas Totais: R$ ${feriasCLTResults.netVacationAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
      text += `• Dias de Férias: ${feriasCLTResults.vacationDays} dias\n`;
    } else if (activeCalculator === 'calculadora-de-horas-extras' && horasExtrasResults) {
      text += `• Adicional Bruto: R$ ${horasExtrasResults.totalExtraAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
    } else if (activeCalculator === 'simulador-de-aposentadoria-inss' && aposentadoriaINSSResults) {
      text += `• Elegível para Aposentadoria: ${aposentadoriaINSSResults.canRetireAtAll ? 'SIM' : 'NÃO'}\n`;
      text += `• Idade Mínima Previdenciária: ${aposentadoriaINSSResults.canRetireByAge ? 'Atingida' : 'Pendente'}\n`;
    } else if (activeCalculator === 'porcentagem-simples' && porcentagemSimplesResults) {
      text += `• Valor Base: R$ ${porcentagemSimplesResults.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
      text += `• Operação: ${porcentagemSimplesResults.operacao === 'calcular' ? 'Porcentagem' : porcentagemSimplesResults.operacao === 'adicionar' ? 'Soma' : 'Desconto'}\n`;
      text += `• Percentual: ${porcentagemSimplesResults.percentual}%\n`;
      text += `• Resultado Final: R$ ${porcentagemSimplesResults.resultado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
    } else if (activeCalculator === 'financiamento-veiculo' && financiamentoVeiculoResults) {
      text += `• Valor do Veículo: R$ ${financiamentoVeiculoResults.valor_veiculo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
      text += `• Entrada: R$ ${financiamentoVeiculoResults.entrada.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
      text += `• Taxa de Juros: ${financiamentoVeiculoResults.taxa_mensal}% a.m.\n`;
      text += `• Parcelas: ${financiamentoVeiculoResults.parcelas}x\n`;
      text += `• Prestação Mensal: R$ ${financiamentoVeiculoResults.valor_parcela.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
      text += `• Juros Totais: R$ ${financiamentoVeiculoResults.juros_totais.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
      text += `• Total Pago: R$ ${financiamentoVeiculoResults.total_pago.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
    } else if (activeCalculator === 'calculadora-ganhos-adsense' && adsenseEarningsResults) {
      text += `• Ganhos Mensais Estimados: R$ ${adsenseEarningsResults.monthlyEarnings.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
      text += `• Faturamento Anual Projetado: R$ ${adsenseEarningsResults.annualEarnings.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
      text += `• RPM Médio: R$ ${adsenseEarningsResults.rpm.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
      text += `• CTR Estimado: ${adsenseEarningsResults.ctr.toFixed(2)}%\n`;
      text += `• CPC Médio: R$ ${adsenseEarningsResults.cpc.toFixed(2)}\n`;
    } else if (activeCalc?.isDynamic && dynamicCalcOutputs) {
      activeCalc.outputs?.forEach(out => {
        const val = dynamicCalcOutputs[out.id];
        const displayVal = typeof val === 'number'
          ? `${out.prefix || ''}${val.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}${out.suffix || ''}`
          : val || '0,00';
        text += `• ${out.label}: ${displayVal}\n`;
      });
    } else {
      text += `• Cálculo realizado com sucesso.\n`;
    }

    text += `\nCalcule o seu gratuitamente em: ${window.location.origin}/${activeCalculator}`;
    return text;
  };

  const getSeoText = () => {
    switch (activeCalc?.category) {
      case 'financas':
        return 'Planejar finanças pessoais, projetar rendimentos de previdência privada, comparar propostas de trabalho CLT ou PJ, ou definir a margem correta e markup comercial são pilares essenciais para o sucesso financeiro. Esta ferramenta gratuita ajuda você a fazer simulações precisas em segundos, gerando relatórios PDF e Excel completos.';
      case 'saude':
        return 'Acompanhar dados vitais, metrificar taxas metabólicas, calcular IMC (Índice de Massa Corporal) e estimar as necessidades diárias de macronutrientes da dieta são atalhos para uma vida saudável. Nossas calculadoras de saúde usam fórmulas validadas cientificamente para oferecer estimativas rápidas e orientações de apoio à nutrição.';
      case 'logistica':
        return 'Cálculos de transporte de cargas, taxas de cubagem, leis de estadia de caminhoneiros e custos por quilômetro rodado de frotas exigem agilidade e precisão comercial. Esta central simplifica o dia a dia da logística rodoviária brasileira com cálculos rápidos e conformidade legal.';
      case 'agronegocio':
        return 'O agronegócio de sucesso une campo e tecnologia. Estimar o Peso de Mil Sementes (PMS), calcular calagem e adubação teórica do solo, e guiar a distribuição linear de grãos maximiza a germinação industrial e as colheitas. Use os simuladores rurais para otimizar seus insumos agrícolas.';
      case 'pets':
        return 'Calcular a ração ideal por peso e atividade, acompanhar a ingestão diária de água recomendada para cães e gatos, e estimar a idade equivalente do pet em anos humanos garante uma vida longa e saudável ao seu animal de estimação. Use nossas ferramentas veterinárias gratuitas.';
      default:
        return 'Esta calculadora rápida e intuitiva foi desenhada para facilitar o seu dia a dia, automatizando fórmulas complexas em respostas imediatas de uso profissional. Salve seus resultados, exporte em PDF de alta qualidade e compartilhe relatórios completos de forma 100% gratuita.';
    }
  };

  const relatedCalculators = React.useMemo(() => {
    if (!activeCalc) return [];

    // Try to find up to 3 other calculators from the SAME category first
    const sameCategory = CALCULATORS_CATALOG.filter(c => c.id !== activeCalculator && c.category === activeCalc.category);

    if (sameCategory.length >= 3) {
      return sameCategory.slice(0, 3);
    }

    // If less than 3, fill with other popular calculators from other categories
    const others = CALCULATORS_CATALOG.filter(c => c.id !== activeCalculator && c.category !== activeCalc.category);
    return [...sameCategory, ...others].slice(0, 3);
  }, [activeCalculator, activeCalc]);

  const handleCopyResults = () => {
    const text = getShareableText();
    navigator.clipboard.writeText(text);
    triggerToast('📋 Resultados copiados em formato profissional para a sua área de transferência!');
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(getShareableText());
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
    triggerToast('💬 Abrindo compartilhamento de WhatsApp...');
  };

  const handleCopyShortLink = () => {
    const link = `${window.location.origin}/${activeCalculator}`;
    navigator.clipboard.writeText(link);
    triggerToast('🔗 Link direto desta calculadora copiado para a área de transferência!');
  };

  const normalizedLocation = (location || '').replace(/\/$/, '') || '/';

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans leading-relaxed text-slate-800 antialiased selection:bg-slate-900 selection:text-white">
      <a href="#conteudo-principal" className="visually-hidden skip-link no-underline">
        Pular para o conteúdo principal
      </a>

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white font-medium text-xs py-3 px-6 rounded-xl shadow-xl flex items-center gap-2 border border-slate-800"
        >
          <Sparkles className="w-4.5 h-4.5 text-yellow-400 animate-spin" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Utility Promotional Ribbon / Custom Header - Only displayed for Admin/Owner */}
      {isAdmin && (
        <div className="bg-slate-900 text-white font-medium text-xs py-2 px-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="bg-amber-400 text-slate-950 font-extrabold text-[9px] px-2 py-0.5 rounded-sm select-none uppercase tracking-widest leading-none">VIP ADM</span>
            <span className="text-gray-300">Site 100% Gratuito para Usuários com simulador avançado AdSense.</span>
          </div>
          <div className="flex items-center gap-4">
            {/* AdSense Publisher toggle button */}
            <button
              onClick={() => {
                setShowPublisherDashboard(!showPublisherDashboard);
                triggerToast(showPublisherDashboard ? 'Voltando para visão limpa de usuário' : 'Painel de Lucros AdSense Aberto!');
              }}
              className="text-[11px] font-bold text-amber-300 hover:text-amber-200 flex items-center gap-1.5 cursor-pointer bg-slate-800/80 py-1 px-2.5 rounded border border-slate-750 hover:bg-slate-800 transition-all active:scale-95 text-xs font-mono font-bold"
            >
              <Coins className="w-3.5 h-3.5" />
              <span>{showPublisherDashboard ? 'Ocultar Painel AdSense' : 'Ver Lucros AdSense (Modo Admin)'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Unified Shared Site Header across all routes */}
      <SiteHeader
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen(!menuOpen)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filteredCalculators={filteredCalculators}
        onSelectCalculator={selectCalculator}
        onNavigate={(path) => {
          setMenuOpen(false);
          setSearchQuery('');
          if (path === '/') {
            setActiveCategory('todos');
            setActiveCategoryHub(null);
          }
          setLocation(path);
        }}
        onShare={() => {
          navigator.clipboard.writeText(window.location.href);
          triggerToast('🔗 Link da Central Copiado! Compartilhe o site com seus amigos.');
        }}
        activePath={normalizedLocation}
      />

      {/* Main content grid view */}
      <main id="conteudo-principal" tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-6 flex flex-col gap-6">
        <Suspense fallback={
          <div className="min-h-[40vh] flex items-center justify-center text-sm font-medium text-slate-600">
            Carregando ferramenta...
          </div>
        }>
          {normalizedLocation === '/politica-de-privacidade' ? (
            <LegalPage type="privacy" onNavigateHome={() => setLocation('/')} />
          ) : normalizedLocation === '/termos-de-uso' ? (
            <LegalPage type="terms" onNavigateHome={() => setLocation('/')} />
          ) : normalizedLocation === '/sobre' ? (
            <LegalPage type="about" onNavigateHome={() => setLocation('/')} />
          ) : normalizedLocation === '/contato' ? (
            <LegalPage type="contact" onNavigateHome={() => setLocation('/')} />
          ) : normalizedLocation === '/cookies' ? (
            <LegalPage type="cookies" onNavigateHome={() => setLocation('/')} />
          ) : normalizedLocation === '/transparencia-adsense' ? (
            <LegalPage type="transparency" onNavigateHome={() => setLocation('/')} />
          ) : normalizedLocation === '/anunciantes' ? (
            <LegalPage type="advertisers" onNavigateHome={() => setLocation('/')} />
          ) : normalizedLocation === '/desenvolvedores' || normalizedLocation === '/api' ? (
            <DesenvolvedoresView onNavigateHome={() => setLocation('/')} />
          ) : normalizedLocation === '/guias' || normalizedLocation.startsWith('/guias/') ? (
            <GuidesView
              activeSlug={normalizedLocation === '/guias' ? null : normalizedLocation.slice('/guias/'.length)}
              onNavigate={(path) => setLocation(path)}
              onSelectCalculator={(id) => selectCalculator(id as CalculatorId)}
            />
          ) : normalizedLocation === '/documentos' || normalizedLocation.startsWith('/documentos/') ? (
            <DocumentsHubView
              activeSlug={normalizedLocation === '/documentos' ? null : normalizedLocation.slice('/documentos/'.length)}
              onNavigate={(path) => setLocation(path)}
              onSelectCalculator={(id) => selectCalculator(id as CalculatorId)}
              onToast={triggerToast}
            />
          ) : normalizedLocation === '/' ? (
            <HomepageView
              onSelectCalculator={selectCalculator}
              onSelectCategory={(catKey) => {
                const slug = CATEGORY_KEY_TO_SLUG[catKey];
                if (slug) {
                  setLocation('/' + slug);
                } else {
                  setActiveCategory(catKey);
                }
              }}
              onNavigate={(path) => setLocation(path)}
              categoryCounts={categoryCounts}
            />
          ) : (
            /* Central Core Workstation split layout */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

              {/* Side Drawer menu - Categories selector list */}
              <aside className={`lg:col-span-3 flex-col gap-5 ${menuOpen ? 'flex fixed inset-y-0 left-0 bg-white w-72 p-6 z-50 border-r shadow-2xl overflow-y-auto' : 'hidden lg:flex'}`}>

                {/* Draw heading for mobile */}
                <div className="flex lg:hidden items-center justify-between border-b pb-3 mb-1">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-widest">Navegação Principal</span>
                  <button
                    onClick={() => setMenuOpen(false)}
                    className="p-1 text-gray-400 hover:bg-slate-50 hover:text-slate-900 border rounded cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* In-app Category filter pills list */}
                <div className="flex flex-col gap-1 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-2 select-none">Filtrar Segmentos</span>
                  <button
                    onClick={() => {
                      setActiveCategory('todos');
                      setActiveCategoryHub(null);
                      setLocation('/');
                      setMenuOpen(false);
                    }}
                    className={`w-full text-left py-2 px-3 text-xs font-semibold rounded-lg flex items-center justify-between transition-all cursor-pointer ${activeCategory === 'todos' && !activeCategoryHub
                        ? 'bg-blue-50 text-blue-700 font-medium shadow-xs'
                        : 'text-slate-600 hover:bg-slate-50'
                      }`}
                  >
                    <span>🚀 Todas as Ferramentas</span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${activeCategory === 'todos' && !activeCategoryHub ? 'bg-blue-101 bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>{categoryCounts.todos}</span>
                  </button>

                  <a
                    href="/guias"
                    onClick={(e) => {
                      e.preventDefault();
                      setLocation('/guias');
                      setMenuOpen(false);
                    }}
                    className="w-full text-left py-2 px-3 text-xs font-bold rounded-lg flex items-center justify-between transition-all text-blue-700 bg-blue-50/70 hover:bg-blue-100 border border-blue-200/60"
                  >
                    <span>📖 Guias &amp; Artigos</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded font-bold bg-white text-blue-700">
                      {GUIDES_ARTICLES.length}
                    </span>
                  </a>

                  {Object.entries(CATEGORY_MAP).map(([key, label]) => {
                    const isSelected = activeCategory === key;
                    return (
                      <button
                        key={key}
                        onClick={() => {
                          const slug = CATEGORY_KEY_TO_SLUG[key];
                          if (slug) {
                            setLocation('/' + slug);
                          } else {
                            setActiveCategory(key);
                          }
                          setMenuOpen(false);
                        }}
                        className={`w-full text-left py-2 px-3 text-xs font-semibold rounded-lg flex items-center justify-between transition-all cursor-pointer ${isSelected
                            ? 'bg-blue-50 text-blue-700 font-medium shadow-xs'
                            : 'text-slate-600 hover:bg-slate-50'
                          }`}
                      >
                        <div className="flex items-center gap-1.5 truncate">
                          <span className="shrink-0 text-xs">
                            {key === 'financas' ? '📊' : key === 'saude' ? '🍎' : key === 'profissoes' ? '👔' : key === 'matematica' ? '📐' : key === 'imobiliario' ? '🏠' : key === 'veiculos' ? '🚗' : key === 'estatistica' ? '📈' : key === 'juridico' ? '⚖️' : key === 'utilitarios' ? '💡' : key === 'aposentadoria' ? '⏳' : key === 'agronegocio' ? '🚜' : key === 'logistica' ? '🚚' : key === 'construcao' ? '🧱' : key === 'eventos' ? '🥩' : key === 'energia' ? '☀️' : key === 'educacao' ? '📚' : key === 'quimica_fisica' ? '🧪' : key === 'tecnologia' ? '💻' : key === 'pets' ? '🐾' : '⏱️'}
                          </span>
                          <span className="truncate">{CATEGORY_MAP_RAW[key] || label}</span>
                        </div>
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold shrink-0 ${isSelected ? 'bg-blue-101 bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                          {categoryCounts[key] || 0}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* List of active filtered calculators */}
                <div className="flex flex-col gap-1.5 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex-1">
                  <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1.5 px-2 select-none">Catálogo de Ferramentas</span>
                  <div className="flex flex-col gap-1 max-h-[300px] lg:max-h-[500px] overflow-y-auto pr-1">
                    {filteredCalculators.map(c => {
                      const isActive = c.id === activeCalculator;
                      return (
                        <button
                          type="button"
                          key={c.id}
                          onClick={() => selectCalculator(c.id)}
                          className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer ${isActive
                              ? 'bg-blue-50/40 border-blue-200/50 text-blue-700 font-medium shadow-xs'
                              : 'bg-white border-transparent hover:bg-slate-50 text-slate-700'
                            }`}
                        >
                          <span className="block text-xs font-bold text-slate-800 truncate">{c.name}</span>
                          <p className="text-[10px] text-slate-600 line-clamp-1 mt-0.5 leading-snug">{c.description}</p>
                        </button>
                      );
                    })}

                    {filteredCalculators.length === 0 && (
                      <p className="text-[11px] text-slate-600 text-center py-4 font-mono select-none">Nenhuma ferramenta encontrada.</p>
                    )}
                  </div>
                </div>

                {/* Embed Sessions History Component directly in the sidebar for desktop */}
                <CalculatorHistory
                  history={history}
                  onClearHistory={handleClearHistory}
                  onSelectEntry={handleSelectHistoryEntry}
                />

                {/* AdSense Vertical Banner in the sidebar (Visible only on Desktop) */}
                <div className="hidden lg:block w-full mt-2">
                  <AdSenseBanner
                    category={activeCalc?.category || 'financas'}
                    layout="vertical"
                    onAdClicked={handleAdClicked}
                    refreshTrigger={adRefreshTrigger + 20}
                  />
                </div>
              </aside>

              {/* Active Calculator Workstation Space */}
              {/* Active Calculator Workstation Space */}
              <section className="lg:col-span-9 flex flex-col gap-6">
                {activeCategoryHub ? (
                  // Category Hub View
                  <div className="flex flex-col gap-6 animate-fadeIn">
                    {/* Breadcrumbs for Category Hub */}
                    <Breadcrumbs catKey={activeCategoryHub} />

                    {/* Hub Header Card & Semantic Editorial Guide */}
                    <article className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 md:p-8 flex flex-col gap-5 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 -z-10 blur-xl opacity-50" />
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">
                          {activeCategoryHub === 'financas' ? '📊' : activeCategoryHub === 'saude' ? '🍎' : activeCategoryHub === 'profissoes' ? '⚖️' : activeCategoryHub === 'matematica' ? '🧮' : '⚙️'}
                        </span>
                        <span className="text-[10px] font-extrabold text-blue-600 tracking-wider font-mono uppercase bg-blue-50 px-2.5 py-1 rounded-md">
                          Categoria Principal
                        </span>
                      </div>
                      <h1 className="text-xl md:text-2xl font-display font-black text-slate-800 tracking-tight">
                        {getCategoryHubContent(activeCategoryHub).title}
                      </h1>
                      <p className="text-xs md:text-sm text-slate-600 leading-relaxed font-normal">
                        {getCategoryHubContent(activeCategoryHub).introduction}
                      </p>
                      <div className="border-t border-slate-100 pt-4">
                        <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                          Por que planejar nesta categoria?
                        </h2>
                        <p className="text-xs text-slate-600 leading-relaxed font-normal">
                          {getCategoryHubContent(activeCategoryHub).importance}
                        </p>
                      </div>
                      {getCategoryHubContent(activeCategoryHub).methodology && (
                        <div className="border-t border-slate-100 pt-4">
                          <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                            Metodologia e Rigor Matemático dos Cálculos
                          </h2>
                          <p className="text-xs text-slate-600 leading-relaxed font-normal">
                            {getCategoryHubContent(activeCategoryHub).methodology}
                          </p>
                        </div>
                      )}
                      {getCategoryHubContent(activeCategoryHub).practicalApplications && getCategoryHubContent(activeCategoryHub).practicalApplications!.length > 0 && (
                        <div className="border-t border-slate-100 pt-4">
                          <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                            Principais Aplicações Práticas
                          </h2>
                          <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600 leading-relaxed">
                            {getCategoryHubContent(activeCategoryHub).practicalApplications!.map((appItem, aIdx) => (
                              <li key={aIdx}>{appItem}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </article>

                    {/* Tools Grid */}
                    <div className="flex flex-col gap-4">
                      <h2 className="text-sm font-bold text-slate-800 font-display flex items-center gap-2 px-1">
                        <span className="h-5 w-1 bg-blue-600 rounded-full" />
                        Simuladores de {CATEGORY_MAP_RAW[activeCategoryHub] || activeCategoryHub}
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {CALCULATORS_CATALOG.filter(c => c.category === activeCategoryHub).map(c => (
                          <div
                            key={c.id}
                            onClick={() => selectCalculator(c.id)}
                            className="group bg-white border border-slate-200 hover:border-blue-200 hover:bg-blue-50/10 p-5 rounded-2xl cursor-pointer transition-all hover:shadow-md flex flex-col justify-between min-h-[140px]"
                          >
                            <div>
                              <h3 className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-2">{c.name}</h3>
                              <p className="text-[10px] text-slate-500 mt-2 line-clamp-3 leading-relaxed font-normal">{c.description}</p>
                            </div>
                            <span className="text-[9px] font-mono font-bold text-blue-600 uppercase inline-flex items-center gap-1 group-hover:underline mt-4">
                              Abrir Calculadora <ExternalLink className="w-2.5 h-2.5" />
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recomendação Contextual Afiliada da Categoria */}
                    <AffiliateRecommendationCard
                      category={activeCategoryHub}
                      variant="horizontal"
                      placement="category_hub"
                    />

                    {/* Guias Editoriais desta Categoria */}
                    {(() => {
                      const catGuides = GUIDES_ARTICLES.filter(g => g.categoryKey === activeCategoryHub);
                      const displayGuides = catGuides.length > 0 ? catGuides : GUIDES_ARTICLES.slice(0, 2);
                      return (
                        <section className="bg-blue-50/50 border border-blue-200/70 rounded-2xl p-6 flex flex-col gap-4">
                          <div className="flex items-center justify-between gap-2">
                            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                              <BookOpen className="w-4.5 h-4.5 text-blue-600" />
                              Guias Editoriais de Aprofundamento
                            </h2>
                            <a
                              href="/guias"
                              onClick={(e) => {
                                e.preventDefault();
                                setLocation('/guias');
                              }}
                              className="text-xs font-bold text-blue-600 hover:underline"
                            >
                              Todos os Guias →
                            </a>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {displayGuides.map(guide => (
                              <a
                                key={guide.slug}
                                href={`/guias/${guide.slug}`}
                                onClick={(e) => {
                                  e.preventDefault();
                                  setLocation(`/guias/${guide.slug}`);
                                }}
                                className="p-4 rounded-xl bg-white border border-blue-100 hover:border-blue-400 transition-all block"
                              >
                                <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">{guide.categoryLabel}</span>
                                <h3 className="text-xs font-bold text-slate-900 mt-1 leading-snug">{guide.title}</h3>
                                <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">{guide.excerpt}</p>
                              </a>
                            ))}
                          </div>
                        </section>
                      );
                    })()}

                    {/* Category FAQs (Always visible in DOM for SEO & Helpful Content) */}
                    {getCategoryHubContent(activeCategoryHub).faq.length > 0 && (
                      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
                        <h2 className="text-sm font-bold text-slate-800 font-display flex items-center gap-2 border-b border-slate-100 pb-3">
                          <HelpCircle className="w-4.5 h-4.5 text-blue-500" />
                          Perguntas Frequentes da Categoria
                        </h2>
                        <div className="flex flex-col gap-3">
                          {getCategoryHubContent(activeCategoryHub).faq.map((q, idx) => {
                            const faqKey = `cat-${activeCategoryHub}-faq-${idx}`;
                            const isSelected = activeAppFaqIdx === idx + 100;
                            return (
                              <div
                                key={faqKey}
                                onClick={() => setActiveAppFaqIdx(isSelected ? null : idx + 100)}
                                className={`border rounded-xl px-4 py-3.5 transition-all cursor-pointer ${isSelected ? 'bg-blue-50/40 border-blue-200' : 'border-slate-100 bg-slate-50/50 hover:bg-slate-50'
                                  }`}
                              >
                                <h3 className="text-xs font-bold text-slate-800 mb-1.5">
                                  {q.q}
                                </h3>
                                <p className="text-[11.5px] text-slate-600 font-sans font-normal leading-relaxed">
                                  {q.a}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    )}

                    {/* Other Categories list navigation */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
                      <h3 className="text-sm font-bold text-slate-800 font-display">Navegar por Outros Segmentos</h3>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(CATEGORY_MAP).filter(([key]) => key !== activeCategoryHub).map(([key, label]) => {
                          const slug = CATEGORY_KEY_TO_SLUG[key];
                          return (
                            <button
                              key={key}
                              onClick={() => {
                                if (slug) {
                                  setLocation('/' + slug);
                                } else {
                                  setActiveCategoryHub(key);
                                }
                              }}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  // Normal Calculator view
                  <>
                    {/* Breadcrumbs at the top of content area */}
                    {activeCalc && (
                      <Breadcrumbs
                        catKey={activeCalc.category}
                        calcName={activeCalc.name}
                        catSlug={CATEGORY_KEY_TO_SLUG[activeCalc.category]}
                      />
                    )}

                    {/* Header Title with instant Export Actions */}
                    <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sticky top-18 z-25">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] uppercase font-bold text-slate-400 font-mono tracking-wider">
                            ESTADO ATIVO DA CENTRAL
                          </span>
                          <span className="text-[8px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded select-none">ATIVO</span>
                        </div>
                        <h1 className="text-lg font-display font-bold text-slate-800 mt-1">
                          {activeCalc?.name}
                        </h1>
                      </div>

                      {/* Action operations export links */}
                      <div className="flex flex-wrap gap-2 pt-1 sm:pt-0">
                        <button
                          onClick={handleSaveToHistory}
                          className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 active:scale-95 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-xs"
                          title="Salva na lista local para reuso"
                        >
                          <History className="w-3.5 h-3.5" />
                          <span>Salvar Operação</span>
                        </button>

                        <button
                          onClick={exportToCSV}
                          className="px-3.5 py-2 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100/80 border border-blue-200 active:scale-95 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-xs shrink-0"
                          title="Gera um arquivo de planilha .csv pronto para Excel"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Planilha Excel</span>
                        </button>

                        <button
                          onClick={exportToPDF}
                          className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 active:scale-95 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-xs shrink-0"
                          title="Resumo básico em PDF para conferência rápida"
                        >
                          <FileDown className="w-3.5 h-3.5" />
                          <span>Resumo PDF</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleOpenLaudoOrVip('laudo')}
                          className="px-3.5 py-2 text-xs font-black text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-sm shrink-0"
                          title="Memória de cálculo oficial com identificação do titular e protocolo verificável via PIX"
                        >
                          <FileDown className="w-3.5 h-3.5" />
                          <span>{getActiveVipPass() ? 'Baixar Laudo Oficial (VIP)' : 'Laudo Oficial PDF (R$ 5,90)'}</span>
                        </button>
                      </div>
                    </div>

                    <PixCheckoutModal
                      open={pixLaudoOpen}
                      onClose={() => setPixLaudoOpen(false)}
                      calculatorName={
                        pixModalMode === 'vip'
                          ? 'Passe VIP 30 Dias (Documentos + Laudos)'
                          : activeCalc
                            ? activeCalc.name
                            : activeCalculator
                      }
                      calculatorId={pixModalMode === 'vip' ? 'passe-vip-30d' : activeCalculator}
                      resourceId={pixModalMode === 'vip' ? 'passe-vip-30d' : activeCalculator}
                      productId={pixModalMode === 'vip' ? 'passe_documentos_30d' : 'laudo_pdf_oficial'}
                      productTitle={
                        pixModalMode === 'vip'
                          ? 'Passe VIP 30 Dias — Documentos & Laudos Ilimitados'
                          : 'Laudo e Memória de Cálculo Oficial PDF'
                      }
                      productSubtitle={
                        pixModalMode === 'vip'
                          ? 'Libere todos os 18 contratos, orçamentos, recibos e laudos oficiais ilimitados por 30 dias.'
                          : 'PDF A4 formatado para RH, contador, advogado ou banco, com identificação e protocolo verificável.'
                      }
                      price={pixModalMode === 'vip' ? 19.9 : 5.9}
                      showHolderFields={pixModalMode === 'laudo'}
                      upgradeOffer={
                        pixModalMode === 'laudo'
                          ? {
                              productId: 'combo_laudo_documento',
                              price: 11.9,
                              badge: 'COMBO ECONOMIA',
                              title: 'Combo: Laudo Oficial + 1 Contrato/Documento Pronto',
                              description:
                                'Leve o Laudo Oficial deste cálculo + qualquer 1 documento/contrato da Central em PDF e Word (economize R$ 3,90).',
                            }
                          : undefined
                      }
                      onUnlocked={async (result: PixUnlockResult) => {
                        const verifyProductId =
                          result.productId === 'passe_documentos_30d'
                            ? 'passe_documentos_30d'
                            : 'laudo_pdf_oficial';
                        const verifyRes = await fetch('/api/pix/verify-unlock', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            unlockToken: result.unlockToken,
                            productId: verifyProductId,
                          }),
                        });
                        if (verifyRes.ok) {
                          if (result.productId === 'passe_documentos_30d') {
                            triggerToast(`👑 Passe VIP 30 Dias ativado! Protocolo ${result.protocol}`);
                          } else if (result.productId === 'combo_laudo_documento') {
                            triggerToast(
                              `✅ Combo liberado (${result.protocol})! Laudo baixado + 1 Documento/Contrato desbloqueado na Central.`
                            );
                          } else {
                            triggerToast(`✅ Laudo Oficial PDF liberado! Protocolo ${result.protocol}`);
                          }

                          if (hasActiveResult || result.productId !== 'passe_documentos_30d') {
                            const { handleExportOfficialLaudoPDF } = await import('./utils/exportPDF');
                            await handleExportOfficialLaudoPDF(getStatePayload(), {
                              holderName: result.holderName,
                              holderDoc: result.holderDoc,
                              orderId: result.orderId,
                              protocol: result.protocol,
                            });
                          }
                        }
                      }}
                    />

                    {/* Primary content component view portal */}
                    <div className="transition-all duration-300">
                      {activeCalculator === 'juros-compostos' && (
                        <CompoundInterestCalc onCalculate={handleCompoundInterestCalc} />
                      )}
                      {activeCalculator === 'clt-pj' && (
                        <CltVsPjCalc onCalculate={handleCltVsPjCalc} />
                      )}
                      {activeCalculator === 'margem-lucro' && (
                        <ProfitMarginCalc onCalculate={handleProfitMarginCalc} />
                      )}
                      {activeCalculator === 'imc' && (
                        <IbcCaloricoTracker onCalculate={handleIbcCaloricoTracker} />
                      )}
                      {activeCalculator === 'registro-horas' && (
                        <TimeSheetHoursCalc onCalculate={handleTimeSheetHoursCalc} />
                      )}
                      {activeCalculator === 'regra-tres' && (
                        <RuleOf3AndTextTools onCalculate={handleRuleOf3AndTextTools} />
                      )}
                      {activeCalculator === 'contador-texto' && (
                        <RuleOf3AndTextTools onCalculate={handleRuleOf3AndTextTools} />
                      )}
                      {activeCalculator === 'calculadora-de-rescisao-clt' && (
                        <RescisaoCLTCalc onCalculate={handleRescisaoCLTCalc} />
                      )}
                      {activeCalculator === 'calculadora-de-decimo-terceiro' && (
                        <DecimoTerceiroCalc onCalculate={handleDecimoTerceiroCalc} />
                      )}
                      {activeCalculator === 'calculadora-de-ferias-clt' && (
                        <FeriasCLTCalc onCalculate={handleFeriasCLTCalc} />
                      )}
                      {activeCalculator === 'calculadora-de-horas-extras' && (
                        <HorasExtrasCalc onCalculate={handleHorasExtrasCalc} />
                      )}
                      {activeCalculator === 'simulador-de-aposentadoria-inss' && (
                        <AposentadoriaINSSCalc onCalculate={handleAposentadoriaINSSCalc} />
                      )}
                      {activeCalculator === 'porcentagem-simples' && (
                        <SimplePercentageCalc onCalculate={handlePorcentagemSimplesCalc} />
                      )}
                      {activeCalculator === 'financiamento-veiculo' && (
                        <CarFinanceCalc onCalculate={handleFinanciamentoVeiculoCalc} />
                      )}
                      {activeCalculator === 'calculadora-ganhos-adsense' && (
                        <AdSenseEarningsCalc onCalculate={handleAdSenseEarningsCalc} />
                      )}
                      {activeCalc?.isDynamic && activeCalculator !== 'porcentagem-simples' && activeCalculator !== 'financiamento-veiculo' && activeCalculator !== 'calculadora-ganhos-adsense' && (
                        <GenericDynamicCalc
                          calculator={activeCalc}
                          onCalculate={handleDynamicCalc}
                        />
                      )}
                    </div>

                    {/* SEO, Monetization & Sharing Retention Enhancers */}
                    <div className="flex flex-col gap-6 mt-6">
                      {activeCalc && (
                        <PostCalcMonetizationPanel
                          calculatorId={activeCalculator}
                          calculatorName={activeCalc.name}
                          calculatorCategory={activeCalc.category}
                          hasActiveResult={hasActiveResult}
                          suggestedDocValues={(() => {
                            const suggested: Record<string, string> = {};
                            if (rescisaoCLTResults) {
                              const total = rescisaoCLTResults.totalLiquido ?? rescisaoCLTResults.totalRescisao ?? rescisaoCLTResults.netAmount;
                              if (total) suggested.valorEstimado = Number(total).toFixed(2).replace('.', ',');
                            }
                            if (financiamentoVeiculoResults?.valor_veiculo) {
                              suggested.valorTotal = Number(financiamentoVeiculoResults.valor_veiculo).toFixed(2).replace('.', ',');
                            }
                            if (dynamicCalcOutputs) {
                              const firstNumeric = Object.values(dynamicCalcOutputs).find(v => typeof v === 'number' && v > 0);
                              if (typeof firstNumeric === 'number') {
                                const formatted = firstNumeric.toFixed(2).replace('.', ',');
                                suggested.valorTotal = suggested.valorTotal || formatted;
                                suggested.valorFrete = formatted;
                              }
                            }
                            return suggested;
                          })()}
                          onOpenLaudoPix={() => void handleOpenLaudoOrVip('laudo')}
                          onOpenVipPassPix={() => void handleOpenLaudoOrVip('vip')}
                          onDownloadWithVipPass={() => void handleOpenLaudoOrVip('laudo')}
                          onNavigateDocument={(slug) => setLocation(slug ? `/documentos/${slug}` : '/documentos')}
                        />
                      )}

                      {/* Box 1: Sharing & Viral referrals (If results are generated) */}
                      {hasActiveResult && (
                        <div className="bg-white border border-blue-150 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                              <Share2 className="w-5 h-5 animate-pulse" />
                            </div>
                            <div>
                              <h3 className="text-xs font-bold text-slate-800">Gostou do Resultado?</h3>
                              <p className="text-[11px] text-slate-500 mt-0.5 font-sans leading-tight">
                                Copie os resultados formatados no padrão de relatório ou envie diretamente no WhatsApp de clientes e parceiros!
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto shrink-0 justify-end">
                            <button
                              onClick={handleCopyShortLink}
                              className="flex-1 md:flex-none px-4 py-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 active:scale-95 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-xs"
                              title="Copiar link direto para esta calculadora"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Copiar Link</span>
                            </button>
                            <button
                              onClick={handleCopyResults}
                              className="flex-1 md:flex-none px-4 py-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 active:scale-95 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-xs"
                              title="Copiar text formatado pronto"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copiar Resultados</span>
                            </button>
                            <button
                              onClick={handleShareWhatsApp}
                              className="flex-1 md:flex-none px-4 py-2 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 active:scale-95 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-sm"
                              title="Enviar pelo WhatsApp corporativo ou pessoal"
                            >
                              <span className="text-sm font-bold leading-none">💬</span>
                              <span>Enviar no WhatsApp</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Quick-Switch Bar entre Ferramentas Irmãs */}
                      {activeCalc && (
                        <div id="tool-quick-switch-bar" className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 shadow-xs">
                          <div className="flex items-center justify-between mb-2.5">
                            <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                              <Zap className="w-3.5 h-3.5 text-blue-600" />
                              <span>Outras Ferramentas em {CATEGORY_MAP_RAW[activeCalc.category] || activeCalc.category}</span>
                            </span>
                            <a
                              href={`/${CATEGORY_KEY_TO_SLUG[activeCalc.category] || activeCalc.category}`}
                              onClick={(e) => {
                                e.preventDefault();
                                setLocation('/' + (CATEGORY_KEY_TO_SLUG[activeCalc.category] || activeCalc.category));
                              }}
                              className="text-[10px] font-bold text-blue-600 hover:underline"
                            >
                              Ver todas →
                            </a>
                          </div>
                          <div className="flex items-center gap-2 overflow-x-auto pb-1">
                            {CALCULATORS_CATALOG.filter(c => c.category === activeCalc.category && c.id !== activeCalc.id).slice(0, 8).map(sibling => (
                              <button
                                key={sibling.id}
                                onClick={() => selectCalculator(sibling.id as any)}
                                className="px-3 py-1.5 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-[11px] font-bold text-slate-700 hover:text-blue-700 whitespace-nowrap transition-all shadow-2xs shrink-0 cursor-pointer"
                              >
                                {sibling.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Recomendação Prática Contextual Pós-Cálculo */}
                      {activeCalc && (
                        <AffiliateRecommendationCard
                          category={activeCalc.category}
                          variant="horizontal"
                          placement="post_calculator"
                        />
                      )}

                      {/* Homepage Category Hub Portal Directory (Only shown on the root path) */}
                      {(location === '/' || location === '') && (
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-6">
                          <div className="border-b border-slate-100 pb-4">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-extrabold text-blue-600 tracking-wider font-mono uppercase bg-blue-50 px-2.5 py-1 rounded-md">
                                Central de Simuladores
                              </span>
                              <span className="text-[8px] bg-slate-100 text-slate-500 font-bold px-1.5 py-0.5 rounded font-mono select-none">
                                18 SEGMENTOS
                              </span>
                            </div>
                            <h3 className="text-base font-display font-bold text-slate-800 mt-3 mb-1">
                              Explore Mais de 160 Calculadoras Gratuitas
                            </h3>
                            <p className="text-[11.5px] text-slate-500 leading-relaxed font-normal">
                              O Brasil Calculadoras é um ecossistema completo de ferramentas matemáticas, financeiras e de utilidade pública. Selecione uma categoria abaixo para navegar por simuladores adicionais dedicados a cada necessidade:
                            </p>
                          </div>

                          {/* Premium Grid showing all categories */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                            {Object.entries(CATEGORY_MAP).map(([key, label]) => {
                              const slug = CATEGORY_KEY_TO_SLUG[key];
                              const emoji = key === 'financas' ? '📊' : key === 'saude' ? '🍎' : key === 'profissoes' ? '👔' : key === 'matematica' ? '📐' : key === 'imobiliario' ? '🏠' : key === 'veiculos' ? '🚗' : key === 'estatistica' ? '📈' : key === 'juridico' ? '⚖️' : key === 'utilitarios' ? '💡' : key === 'aposentadoria' ? '⏳' : key === 'agronegocio' ? '🚜' : key === 'logistica' ? '🚚' : key === 'construcao' ? '🧱' : key === 'eventos' ? '🥩' : key === 'energia' ? '☀️' : key === 'educacao' ? '📚' : key === 'quimica_fisica' ? '🧪' : key === 'tecnologia' ? '💻' : key === 'pets' ? '🐾' : '⏱️';
                              const rawLabel = CATEGORY_MAP_RAW[key] || label;
                              const count = categoryCounts[key] || 0;

                              // Short description for each category to look rich and premium
                              const categoryDescriptions: Record<string, string> = {
                                financas: 'Juros, investimentos, empréstimos, taxas e rentabilidade financeira.',
                                saude: 'Cálculos nutricionais, IMC, metabolismo e bem-estar corporal.',
                                profissoes: 'Rescisão CLT, horas extras, 13º salário e tributação profissional.',
                                matematica: 'Regra de três, frações, estatísticas escolares e equações.',
                                imobiliario: 'Financiamento, aluguel, amortização SAC/Price e valorização.',
                                veiculos: 'Consumo de combustível, IPVA, depreciação FIPE e viagens.',
                                estatistica: 'Médias ponderadas, desvio padrão, probabilidade e combinatória.',
                                juridico: 'Imposto de renda, taxas de cartório, multas e honorários.',
                                utilitarios: 'Medições domésticas, conversão de unidades e consumo diário.',
                                aposentadoria: 'Simulação de INSS, previdência privada e idade mínima.',
                                agronegocio: 'Cálculos de sementes, fertilizantes, gado e produtividade agrícola.',
                                logistica: 'Cálculo de frete, cubagem de carga, rotas e pedágios.',
                                construcao: 'Materiais de construção, tijolos, cimento e área de pintura.',
                                eventos: 'Quantidade de comida e bebida por pessoa para festas e churrascos.',
                                energia: 'Dimensionamento solar fotovoltaico, consumo KWh e economia.',
                                educacao: 'Média do ENEM, nota de corte de vestibulares e histórico escolar.',
                                quimica_fisica: 'Velocidade, densidade, conversor de temperatura e gases.',
                                tecnologia: 'Conversão de bases, tempo de download, aspect ratio e lucros do AdSense.',
                                pets: 'Metas de ração diária, hidratação e idade humana de cães e gatos.'
                              };

                              const desc = categoryDescriptions[key] || 'Ferramentas de precisão matemática para o dia a dia.';

                              return (
                                <div
                                  key={key}
                                  onClick={() => {
                                    if (slug) {
                                      setLocation('/' + slug);
                                    } else {
                                      setActiveCategory(key);
                                    }
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                  }}
                                  className="group border border-slate-150 hover:border-blue-200 hover:bg-blue-50/10 p-4 rounded-xl cursor-pointer transition-all hover:shadow-xs flex flex-col justify-between h-32"
                                >
                                  <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                      <span className="text-lg">{emoji}</span>
                                      <span className="bg-slate-100 text-slate-500 font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-md group-hover:bg-blue-50 group-hover:text-blue-700 transition-colors">
                                        {count} {count === 1 ? 'ferramenta' : 'ferramentas'}
                                      </span>
                                    </div>
                                    <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-1">
                                      {rawLabel}
                                    </h4>
                                    <p className="text-[10.2px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                                      {desc}
                                    </p>
                                  </div>
                                  <span className="text-[9px] font-mono font-semibold text-blue-600 uppercase inline-flex items-center gap-1 group-hover:underline mt-2">
                                    Acessar Segmento <ChevronRight className="w-3.5 h-3.5" />
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Box 2: Semantic Editorial Technical Guide & Visible FAQs */}
                      {activeCalc && (() => {
                        const calcSeo = getSeoContentForCalculator(activeCalc);
                        const relatedGuides = getRelatedGuidesForCalculator(activeCalc.id, activeCalc.category);
                        return (
                          <article className="deferred-section bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-6">
                            {/* Detailed semantic sections */}
                            <div className="flex flex-col gap-5">
                              <section>
                                <span className="text-[10px] font-extrabold text-blue-600 tracking-wider font-mono uppercase bg-blue-50 px-2.5 py-1 rounded-md">
                                  Guia Técnico Completo
                                </span>
                                <h2 className="text-sm sm:text-base font-bold text-slate-900 mt-2.5 mb-2">
                                  O que é e para que serve: {activeCalc.name}
                                </h2>
                                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-normal">
                                  {calcSeo.whatIs}
                                </p>
                              </section>

                              {calcSeo.stepByStep && calcSeo.stepByStep.length > 0 && (
                                <section className="border-t border-slate-100 pt-4">
                                  <h2 className="text-sm font-bold text-slate-900 mb-2.5">
                                    Como usar esta calculadora passo a passo
                                  </h2>
                                  <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600 leading-relaxed">
                                    {calcSeo.stepByStep.map((step, sIdx) => (
                                      <li key={sIdx}>{step}</li>
                                    ))}
                                  </ul>
                                </section>
                              )}

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                                <section>
                                  <h3 className="text-xs font-extrabold text-slate-800 font-mono uppercase tracking-wider mb-1.5">
                                    Fórmula e Lógica do Cálculo
                                  </h3>
                                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                                    {calcSeo.howItWorks}
                                  </p>
                                </section>
                                <section>
                                  <h3 className="text-xs font-extrabold text-slate-800 font-mono uppercase tracking-wider mb-1.5">
                                    Exemplo Prático Numérico
                                  </h3>
                                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                                    {calcSeo.practicalExample}
                                  </p>
                                </section>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                                <section>
                                  <h3 className="text-xs font-extrabold text-slate-800 font-mono uppercase tracking-wider mb-1.5">
                                    Quando Utilizar esta Ferramenta
                                  </h3>
                                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                                    {calcSeo.whenToUse}
                                  </p>
                                </section>
                                <section>
                                  <h3 className="text-xs font-extrabold text-slate-800 font-mono uppercase tracking-wider mb-1.5">
                                    Dicas, Limites e Recomendações
                                  </h3>
                                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                                    {calcSeo.importantTips}
                                  </p>
                                </section>
                              </div>

                              {calcSeo.referenceTable && (
                            <section className="border-t border-slate-100 pt-4">
                              <h2 className="text-sm font-bold text-slate-900 mb-2">
                                {calcSeo.referenceTable.heading}
                              </h2>
                              {calcSeo.referenceTable.caption && (
                                <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                                  {calcSeo.referenceTable.caption}
                                </p>
                              )}
                              <div className="overflow-x-auto rounded-xl border border-slate-200">
                                <table className="w-full text-left border-collapse text-xs">
                                  <thead className="bg-slate-50 text-slate-800 border-b border-slate-200">
                                    <tr>
                                      {calcSeo.referenceTable.headers.map((h, hIdx) => (
                                        <th key={hIdx} scope="col" className="px-3.5 py-2.5 font-bold whitespace-nowrap">
                                          {h}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100 text-slate-700">
                                    {calcSeo.referenceTable.rows.map((row, rIdx) => (
                                      <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-slate-50/50' : 'bg-white'}>
                                        {row.map((cell, cIdx) => (
                                          <td key={cIdx} className={`px-3.5 py-2.5 ${cIdx === 0 ? 'font-semibold text-slate-900' : ''}`}>
                                            {cell}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                              {calcSeo.referenceTable.note && (
                                <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                                  {calcSeo.referenceTable.note}
                                </p>
                              )}
                            </section>
                          )}

                          {calcSeo.extraSections && calcSeo.extraSections.length > 0 && (
                            <div className="flex flex-col gap-5 border-t border-slate-100 pt-4">
                              {calcSeo.extraSections.map((sec, secIdx) => (
                                <section key={secIdx} className="flex flex-col gap-2">
                                  <h2 className="text-sm font-bold text-slate-900">
                                    {sec.heading}
                                  </h2>
                                  {sec.paragraphs.map((p, pIdx) => (
                                    <p key={pIdx} className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-normal">
                                      {p}
                                    </p>
                                  ))}
                                  {sec.bullets && sec.bullets.length > 0 && (
                                    <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600 leading-relaxed mt-1">
                                      {sec.bullets.map((b, bIdx) => (
                                        <li key={bIdx}>{b}</li>
                                      ))}
                                    </ul>
                                  )}
                                </section>
                              ))}
                            </div>
                          )}

                          {calcSeo.methodologyNote && (
                                <section className="border-t border-slate-100 pt-4">
                                  <h3 className="text-xs font-extrabold text-slate-800 font-mono uppercase tracking-wider mb-1.5">
                                    Metodologia, Precisão e Atualização 2026
                                  </h3>
                                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                                    {calcSeo.methodologyNote}
                                  </p>
                                </section>
                              )}
                            </div>

                            {/* Contextual Internal Links to Curated Guides */}
                            {relatedGuides.length > 0 && (
                              <section className="border-t border-slate-100 pt-4 bg-blue-50/40 rounded-xl p-4 border border-blue-100/80">
                                <div className="flex items-center justify-between gap-2 mb-3">
                                  <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                                    <BookOpen className="w-4 h-4 text-blue-600" />
                                    Guias Editoriais Relacionados
                                  </h3>
                                  <a
                                    href="/guias"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      setLocation('/guias');
                                    }}
                                    className="text-[11px] font-bold text-blue-600 hover:underline"
                                  >
                                    Central de Guias →
                                  </a>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                                  {relatedGuides.map((guide) => (
                                    <a
                                      key={guide.slug}
                                      href={`/guias/${guide.slug}`}
                                      onClick={(e) => {
                                        e.preventDefault();
                                        setLocation(`/guias/${guide.slug}`);
                                      }}
                                      className="p-3 rounded-lg bg-white border border-blue-100 hover:border-blue-400 transition-all block"
                                    >
                                      <span className="text-[9px] font-bold text-blue-700 uppercase">{guide.categoryLabel}</span>
                                      <p className="text-[11px] font-bold text-slate-900 mt-0.5 line-clamp-2 leading-snug">
                                        {guide.title}
                                      </p>
                                    </a>
                                  ))}
                                </div>
                              </section>
                            )}

                            {/* EEAT Block: Fontes Oficiais e Data de Revisão */}
                            {calcSeo.sources.length > 0 && (
                              <div className="border-t border-slate-150 pt-4 mt-1 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 bg-slate-50/60 p-4 rounded-xl border border-slate-200/60">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-bold text-slate-500 font-mono uppercase">Fontes e Referências Oficiais</span>
                                </div>
                                <div className="flex flex-wrap gap-3">
                                  {calcSeo.sources.map((src, sIdx) => (
                                    <a
                                      key={sIdx}
                                      href={src.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[10px] text-blue-600 hover:text-blue-800 font-bold inline-flex items-center gap-1 transition-colors hover:underline"
                                    >
                                      {src.name} <ExternalLink className="w-2.5 h-2.5" />
                                    </a>
                                  ))}
                                  <span className="text-[10px] text-slate-500 flex items-center gap-1 font-mono">
                                    Atualizado em: {calcSeo.lastUpdated}
                                  </span>
                                </div>
                              </div>
                            )}

                            {/* FAQ Section (Always visible in DOM for Helpful Content & SEO) */}
                            {calcSeo.faq.length > 0 && (
                              <section className="flex flex-col gap-3 border-t border-slate-100 pt-5">
                                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                                  <HelpCircle className="w-4 h-4 text-blue-600" />
                                  Perguntas Frequentes (FAQ) — {activeCalc.name}
                                </h2>
                                <div className="flex flex-col gap-2.5">
                                  {calcSeo.faq.map((q, idx) => {
                                    const isSelected = activeAppFaqIdx === idx;
                                    return (
                                      <div
                                        key={idx}
                                        onClick={() => setActiveAppFaqIdx(isSelected ? null : idx)}
                                        className={`border rounded-xl px-4 py-3.5 transition-all cursor-pointer ${isSelected ? 'bg-blue-50/40 border-blue-200' : 'border-slate-100 bg-slate-50/50 hover:bg-slate-50'
                                          }`}
                                      >
                                        <h3 className="text-xs font-bold text-slate-800 mb-1.5">{q.q}</h3>
                                        <p className="text-[11.5px] text-slate-600 font-sans font-normal leading-relaxed">
                                          {q.a}
                                        </p>
                                      </div>
                                    );
                                  })}
                                </div>
                              </section>
                            )}
                          </article>
                        );
                      })()}

                      {/* Box 3: Advanced Internal Linking grids (3 categories: Related, Complementary, Popular) */}
                      {activeCalc && (
                        <div className="deferred-section flex flex-col gap-6">

                          {/* Grid 1: Calculadoras da mesma Categoria */}
                          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
                            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                              <div className="h-4 w-1 bg-blue-600 rounded-full" />
                              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 font-display">
                                Calculadoras da mesma Categoria ({CATEGORY_MAP_RAW[activeCalc.category] || activeCalc.category})
                              </h3>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                              {relatedCalculators.map(c => (
                                <button
                                  type="button"
                                  key={c.id}
                                  onClick={() => selectCalculator(c.id as any)}
                                  className="w-full text-left group border border-slate-150 hover:border-blue-200 hover:bg-blue-50/10 p-4 rounded-xl cursor-pointer transition-all hover:shadow-xs flex flex-col justify-between h-32"
                                >
                                  <div>
                                    <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-1">{c.name}</h4>
                                    <p className="text-[10px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">{c.description}</p>
                                  </div>
                                  <span className="text-[9px] font-mono font-semibold text-blue-600 uppercase inline-flex items-center gap-1 group-hover:underline mt-2">
                                    Calcular Agora <ExternalLink className="w-2.5 h-2.5" />
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Grid 2: Você também pode precisar (Ferramentas Complementares) */}
                          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
                            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                              <div className="h-4 w-1 bg-amber-500 rounded-full" />
                              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 font-display">
                                Você também pode precisar (Ferramentas Complementares)
                              </h3>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                              {getComplementaryCalculators(activeCalculator, activeCalc.category).map(c => (
                                <button
                                  type="button"
                                  key={c.id}
                                  onClick={() => selectCalculator(c.id as any)}
                                  className="w-full text-left group border border-slate-150 hover:border-amber-200 hover:bg-amber-50/10 p-4 rounded-xl cursor-pointer transition-all hover:shadow-xs flex flex-col justify-between h-32"
                                >
                                  <div>
                                    <h4 className="text-xs font-bold text-slate-800 group-hover:text-amber-600 transition-colors line-clamp-1">{c.name}</h4>
                                    <p className="text-[10px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">{c.description}</p>
                                  </div>
                                  <span className="text-[9px] font-mono font-semibold text-amber-600 uppercase inline-flex items-center gap-1 group-hover:underline mt-2">
                                    Acessar Ferramenta <ExternalLink className="w-2.5 h-2.5" />
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Grid 3: Mais Utilizadas (Popular Global Links) */}
                          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
                            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                              <div className="h-4 w-1 bg-emerald-500 rounded-full" />
                              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 font-display">
                                Mais Utilizadas da Central (Mais Acessadas)
                              </h3>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                              {getPopularCalculators(activeCalculator).map(c => (
                                <button
                                  type="button"
                                  key={c.id}
                                  onClick={() => selectCalculator(c.id as any)}
                                  className="w-full text-left group border border-slate-150 hover:border-emerald-200 hover:bg-emerald-50/10 p-4 rounded-xl cursor-pointer transition-all hover:shadow-xs flex flex-col justify-between h-32"
                                >
                                  <div>
                                    <h4 className="text-xs font-bold text-slate-800 group-hover:text-emerald-600 transition-colors line-clamp-1">{c.name}</h4>
                                    <p className="text-[10px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">{c.description}</p>
                                  </div>
                                  <span className="text-[9px] font-mono font-semibold text-emerald-600 uppercase inline-flex items-center gap-1 group-hover:underline mt-2">
                                    Simular Agora <ExternalLink className="w-2.5 h-2.5" />
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>

                        </div>
                      )}

                    </div>
                  </>
                )}

                {/* AdSense Secondary banner footer container */}
                <div className="w-full mt-4">
                  <AdSenseBanner
                    category={activeCalc?.category || 'financas'}
                    layout="horizontal"
                    onAdClicked={handleAdClicked}
                    refreshTrigger={adRefreshTrigger + 10} // different trigger to alternate ads
                  />
                </div>

              </section>
            </div>
          )}
        </Suspense>
      </main>

      {/* Advanced AdSense and LGPD Compliant Footer with Modals */}
      <FooterAndLegals
        onCategoryClick={setActiveCategory}
        onCalculatorClick={selectCalculator}
        categories={CATEGORY_MAP}
      />

      <MobileStickyMonetizationBar
        visible={Boolean(
          hasActiveResult &&
          !activeCategoryHub &&
          normalizedLocation !== '/' &&
          !normalizedLocation.startsWith('/guias') &&
          !normalizedLocation.startsWith('/documentos') &&
          ![
            '/politica-de-privacidade',
            '/termos-de-uso',
            '/sobre',
            '/contato',
            '/cookies',
            '/transparencia-adsense',
            '/anunciantes',
            '/desenvolvedores',
            '/api',
          ].includes(normalizedLocation)
        )}
        onOpenLaudoPix={() => void handleOpenLaudoOrVip('laudo')}
        onOpenDocuments={() => setLocation('/documentos')}
      />
    </div>
  );
}


export interface CalcStatePayload {
  activeCalculator: any;
  activeCalcDef: any;
  compoundInterestResults: any;
  cltVsPjResults: any;
  profitMarginResults: any;
  healthResults: any;
  timeSheetResults: any;
  rule3Results: any;
  rescisaoCLTResults: any;
  decimoTerceiroResults: any;
  feriasCLTResults: any;
  horasExtrasResults: any;
  aposentadoriaINSSResults: any;
  dynamicCalcInputs: any;
  dynamicCalcOutputs: any;
  porcentagemSimplesResults?: any;
  financiamentoVeiculoResults?: any;
  adsenseEarningsResults?: any;
}
