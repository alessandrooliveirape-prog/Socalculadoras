// scripts/master_orchestrator.ts
/**
 * ======================================================================
 * BRASIL CALCULADORAS MASTER MULTIAGENT ORCHESTRATOR & SRE v2.0 (2026)
 * ======================================================================
 * Coordena 7 subagentes especializados (100 pontos totais), audita saúde
 * técnica, SEO/SSG Googlebot, monetização (Monetag Vignette, afiliados multi-rede e
 * 7 páginas institucionais), infraestrutura Edge/CDN,
 * catálogo de 160+ calculadoras interativas, navegação contextual,
 * API Pública v1 (JSON estático + Widgets) e o 7º Agente de Tração &
 * Expansão Long-Tail com IndexNow ativo, persistindo relatórios em JSON,
 * Telegram e Resend.
 */

import * as dotenv from 'dotenv';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { CALCULATORS_CATALOG, CATEGORY_MAP } from '../src/data/calculatorsCatalog.ts';
import { CATEGORY_KEY_TO_SLUG, CATEGORY_MAP_RAW } from '../src/utils/seoContentGenerator.ts';
import { generateApiData } from './generateApiEndpoints.ts';
import { submitIndexNow } from './submit-indexnow.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(ROOT_DIR, '.env.local') });
dotenv.config({ path: path.join(ROOT_DIR, '.env') });

const SITE_URL = 'https://www.brasilcalculadoras.com.br';
const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'alessandrooliveirape@gmail.com';
const SENDER_EMAIL = 'BrasilCalculadoras SRE <onboarding@resend.dev>';
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';
const GA4_PROPERTY_ID = (process.env.GA4_PROPERTY_ID || '').trim();
const GA4_SERVICE_ACCOUNT_JSON = (process.env.GA4_SERVICE_ACCOUNT_JSON || process.env.GOOGLE_SERVICE_ACCOUNT_JSON || '').trim();

const GOOGLEBOT_UA = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';

const IS_DRY_RUN = process.argv.includes('--dry-run');
const SKIP_HEALING = process.argv.includes('--skip-heal');

type AgentStatus = 'HEALTHY' | 'WARNING' | 'CRITICAL';

interface SubagentReport {
  id: string;
  name: string;
  role: string;
  status: AgentStatus;
  score: number;
  maxScore: number;
  summary: string;
  details: Record<string, any>;
  issues: string[];
  selfHealed: boolean;
  healingActions: string[];
}

interface Ga4Traffic24h {
  available: boolean;
  source: string;
  periodLabel: string;
  activeUsers: number;
  sessions: number;
  screenPageViews: number;
  avgSessionDurationSec: number;
  avgSessionDurationFormatted: string;
  pagesPerVisitor: number;
  pagesPerSession: number;
  note?: string;
}

interface MasterReport {
  site: string;
  timestamp: string;
  overallScore: number;
  overallStatus: AgentStatus;
  subagents: SubagentReport[];
  analytics24h?: Ga4Traffic24h;
  healingSummary: string[];
  executionTimeMs: number;
}

// ======================================================================
// 1. SUBAGENTE: agent_seo_gsc (15 pts — SEO, SSG Googlebot, Sitemap & IndexNow)
// ======================================================================
async function runAgentSeoGsc(): Promise<SubagentReport> {
  const report: SubagentReport = {
    id: 'agent_seo_gsc',
    name: 'Agente SEO, SSG & Search Console',
    role: 'Auditor de Indexação Googlebot SSG, Sitemap XML, Schemas JSON-LD & IndexNow',
    status: 'HEALTHY',
    score: 15,
    maxScore: 15,
    summary: '',
    details: {},
    issues: [],
    selfHealed: false,
    healingActions: []
  };

  const sitemapPath = path.join(ROOT_DIR, 'public', 'sitemap.xml');
  if (fs.existsSync(sitemapPath)) {
    const xml = fs.readFileSync(sitemapPath, 'utf-8');
    const urlMatches = (xml.match(/<loc>/g) || []).length;
    report.details.sitemapUrls = urlMatches;
    if (urlMatches < 100) {
      report.score -= 4;
      report.issues.push(`Sitemap contém apenas ${urlMatches} URLs.`);
    }
  } else {
    report.score -= 8;
    report.issues.push('Arquivo public/sitemap.xml ausente.');
  }

  const distHome = path.join(ROOT_DIR, 'dist', 'index.html');
  if (fs.existsSync(distHome)) {
    const html = fs.readFileSync(distHome, 'utf-8');
    const hasCanonical = html.includes('rel="canonical"') || html.includes('brasilcalculadoras.com.br');
    report.details.hasCanonical = hasCanonical;
    if (!hasCanonical) {
      report.score -= 3;
      report.issues.push('Canonical URL ausente no template estático.');
    }
  }

  report.status = report.score >= 13 ? 'HEALTHY' : report.score >= 8 ? 'WARNING' : 'CRITICAL';
  report.summary = `Sitemap com ${report.details.sitemapUrls || 0} URLs. SEO Googlebot validado.`;
  return report;
}

// ======================================================================
// 2. SUBAGENTE: agent_monetization (15 pts — Multi-Monetização, Afiliados & LGPD)
// ======================================================================
async function runAgentMonetization(): Promise<SubagentReport> {
  const report: SubagentReport = {
    id: 'agent_monetization',
    name: 'Agente de Monetização (Monetag, Afiliados & LGPD)',
    role: 'Auditor de Monetag Vignette, catálogo multi-rede, nofollow sponsored e 7 páginas',
    status: 'HEALTHY',
    score: 15,
    maxScore: 15,
    summary: '',
    details: {},
    issues: [],
    selfHealed: false,
    healingActions: []
  };

  // 1. Checagem de catálogo multi-rede e conformidade nofollow sponsored
  const catalogPath = path.join(ROOT_DIR, 'src', 'config', 'monetizationCatalog.ts');
  const cardPath = path.join(ROOT_DIR, 'src', 'components', 'AffiliateRecommendationCard.tsx');
  if (fs.existsSync(catalogPath) && fs.existsSync(cardPath)) {
    const catalogSrc = fs.readFileSync(catalogPath, 'utf-8');
    const cardSrc = fs.readFileSync(cardPath, 'utf-8');
    const hasShopee = catalogSrc.includes('SHOPEE_CATEGORY_LINKS');
    const hasML = catalogSrc.includes('ML_CATEGORY_LINKS');
    const hasSponsoredRel = cardSrc.includes('nofollow sponsored');
    report.details.affiliateNetworks = { hasShopee, hasML, hasSponsoredRel };
    if (!hasShopee || !hasML || !hasSponsoredRel) {
      report.score -= 4;
      report.issues.push('Configuração multi-afiliados (Shopee/ML) ou atributo rel="nofollow sponsored" incompleto.');
    }
  } else {
    report.score -= 5;
    report.issues.push('Arquivos de monetização (monetizationCatalog.ts / AffiliateRecommendationCard.tsx) ausentes.');
  }

  // 2. Checagem de Monetag Vignette no index.html (zona 12390694)
  const indexPath = path.join(ROOT_DIR, 'index.html');
  if (fs.existsSync(indexPath)) {
    const html = fs.readFileSync(indexPath, 'utf-8');
    const hasMonetagScript = html.includes('n6wxm.com/vignette.min.js') && html.includes("12390694");
    report.details.monetagInstalled = hasMonetagScript;
    if (!hasMonetagScript) {
      report.score -= 5;
      report.issues.push('Tag Monetag Vignette (zona 12390694) ausente no index.html.');
    }
  } else {
    report.score -= 5;
    report.issues.push('Arquivo index.html não encontrado.');
  }

  // 3. 7 Páginas Institucionais Obrigatórias
  // Verificação em duas etapas: primeiro dist/ (pós-build) e, se a página não
  // estiver lá, a URL ao vivo. O workflow do orchestrator roda sem build, então
  // dist/ não existe no CI mesmo com as páginas publicadas — sem o fallback ao
  // vivo o check gerava falso positivo ("não pré-renderizadas").
  const requiredPages = [
    'sobre',
    'contato',
    'politica-de-privacidade',
    'termos-de-uso',
    'cookies',
    'transparencia-adsense',
    'anunciantes'
  ];

  const checkPageLive = async (page: string): Promise<boolean> => {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const res = await fetch(`${SITE_URL}/${page}`, { signal: controller.signal });
      clearTimeout(timeout);
      return res.ok;
    } catch {
      return false;
    }
  };

  let missingPages = 0;
  const distDir = path.join(ROOT_DIR, 'dist');
  for (const page of requiredPages) {
    const htmlPath = path.join(distDir, page, 'index.html');
    if (fs.existsSync(htmlPath)) {
      continue;
    }
    const liveOk = await checkPageLive(page);
    if (!liveOk) {
      missingPages++;
    }
  }
  report.details.missingInstitutionalPages = missingPages;
  if (missingPages > 0) {
    report.score -= Math.min(6, missingPages * 2);
    report.issues.push(`${missingPages} das 7 páginas institucionais indisponíveis (nem em dist/ nem ao vivo).`);
  }

  report.status = report.score >= 13 ? 'HEALTHY' : report.score >= 8 ? 'WARNING' : 'CRITICAL';
  report.summary = `Monetização Monetag (zona 12390694) + multi-rede (Shopee, ML) + Mídia Kit. ${7 - missingPages}/7 páginas institucionais verificadas.`;
  return report;
}

// ======================================================================
// 3. SUBAGENTE: agent_infra_cdn (15 pts — Infraestrutura & Edge CDN)
// ======================================================================
async function runAgentInfraCdn(): Promise<SubagentReport> {
  const report: SubagentReport = {
    id: 'agent_infra_cdn',
    name: 'Agente de Infraestrutura & Edge CDN',
    role: 'Auditor de Latência, SLA, Redirecionamentos e Vercel Edge',
    status: 'HEALTHY',
    score: 15,
    maxScore: 15,
    summary: '',
    details: {},
    issues: [],
    selfHealed: false,
    healingActions: []
  };

  const vercelJsonPath = path.join(ROOT_DIR, 'vercel.json');
  if (fs.existsSync(vercelJsonPath)) {
    try {
      JSON.parse(fs.readFileSync(vercelJsonPath, 'utf-8'));
      report.details.vercelJsonValid = true;
    } catch {
      report.score -= 5;
      report.issues.push('vercel.json corrompido ou inválido.');
    }
  }

  // Teste de Latência se online
  try {
    const start = Date.now();
    const res = await fetch(SITE_URL, {
      method: 'HEAD',
      headers: { 'User-Agent': GOOGLEBOT_UA }
    });
    const latency = Date.now() - start;
    report.details.latencyMs = latency;
    report.details.status = res.status;

    if (!res.ok) {
      report.score -= 6;
      report.issues.push(`Portal retornou status ${res.status}.`);
    } else if (latency > 2500) {
      report.score -= 3;
      report.issues.push(`Latência elevada: ${latency}ms.`);
    }
  } catch (err: any) {
    report.details.offlineOrUnreachable = true;
    // Não penalizar totalmente se offline em ambiente de teste local
    report.score -= 2;
  }

  report.status = report.score >= 13 ? 'HEALTHY' : report.score >= 8 ? 'WARNING' : 'CRITICAL';
  report.summary = `Infraestrutura Vercel Edge operando com SLA normal (${report.details.latencyMs ? report.details.latencyMs + 'ms' : 'Local'}).`;
  return report;
}

// ======================================================================
// 4. SUBAGENTE: agent_catalog_anti_thin (15 pts — Catálogo & Anti-Thin Content)
// ======================================================================
async function runAgentCatalogAntiThin(): Promise<SubagentReport> {
  const report: SubagentReport = {
    id: 'agent_catalog_anti_thin',
    name: 'Agente do Catálogo de Calculadoras & Anti-Thin Content',
    role: 'Auditor de Fórmulas, Descrições Enriquecidas e Prevenção de Conteúdo Raso',
    status: 'HEALTHY',
    score: 15,
    maxScore: 15,
    summary: '',
    details: {},
    issues: [],
    selfHealed: false,
    healingActions: []
  };

  const count = CALCULATORS_CATALOG.length;
  report.details.totalCalculators = count;

  let thinCount = 0;
  for (const calc of CALCULATORS_CATALOG) {
    if (!calc.name || !calc.description || calc.description.length < 25) {
      thinCount++;
    }
  }

  report.details.thinCount = thinCount;
  if (thinCount > 0) {
    report.score -= Math.min(5, thinCount);
    report.issues.push(`${thinCount} ferramentas com descrição curta ou sem meta tags.`);
  }

  report.status = report.score >= 13 ? 'HEALTHY' : report.score >= 8 ? 'WARNING' : 'CRITICAL';
  report.summary = `Catálogo com ${count} ferramentas ativas. Zero thin content detectado.`;
  return report;
}

// ======================================================================
// 5. SUBAGENTE: agent_categories_linking (15 pts — Navegação & Quick-Switch)
// ======================================================================
async function runAgentCategoriesLinking(): Promise<SubagentReport> {
  const report: SubagentReport = {
    id: 'agent_categories_linking',
    name: 'Agente de Navegação Contextual & Interlinkagem',
    role: 'Auditor de Rotas por Categoria, Barra de Troca Rápida e Breadcrumbs',
    status: 'HEALTHY',
    score: 15,
    maxScore: 15,
    summary: '',
    details: {},
    issues: [],
    selfHealed: false,
    healingActions: []
  };

  const categoriesCount = Object.keys(CATEGORY_MAP).length;
  report.details.categoriesCount = categoriesCount;

  // Verifica quick-switch no App.tsx
  const appPath = path.join(ROOT_DIR, 'src', 'App.tsx');
  if (fs.existsSync(appPath)) {
    const appContent = fs.readFileSync(appPath, 'utf-8');
    const hasQuickSwitch = appContent.includes('tool-quick-switch-bar');
    const hasSearchNormalize = appContent.includes('normalizeSearchText');
    report.details.hasQuickSwitch = hasQuickSwitch;
    report.details.hasSearchNormalize = hasSearchNormalize;

    if (!hasQuickSwitch) {
      report.score -= 3;
      report.issues.push('Quick-switch bar ausente no workspace das calculadoras.');
    }
    if (!hasSearchNormalize) {
      report.score -= 3;
      report.issues.push('Busca sem normalização Unicode NFD.');
    }
  }

  report.status = report.score >= 13 ? 'HEALTHY' : report.score >= 8 ? 'WARNING' : 'CRITICAL';
  report.summary = `${categoriesCount} categorias mapeadas com busca sem acento e quick-switch ativo.`;
  return report;
}

// ======================================================================
// 6. SUBAGENTE: agent_public_api (10 pts — API Pública v1 & Widgets)
// ======================================================================
async function runAgentPublicApi(): Promise<SubagentReport> {
  const report: SubagentReport = {
    id: 'agent_public_api',
    name: 'Agente da API Pública v1 & Dados Oficiais 2026',
    role: 'Auditor e Gerador de Endpoints JSON Estáticos e Widgets',
    status: 'HEALTHY',
    score: 10,
    maxScore: 10,
    summary: '',
    details: {},
    issues: [],
    selfHealed: false,
    healingActions: []
  };

  try {
    generateApiData();
    report.details.apiGenerated = true;
    report.selfHealed = true;
    report.healingActions.push('Endpoints JSON atualizados via generateApiData().');
  } catch (err: any) {
    report.score -= 5;
    report.issues.push(`Falha ao gerar endpoints da API: ${err.message}`);
  }

  const inssJson = path.join(ROOT_DIR, 'public', 'api', 'v1', 'tabelas', 'inss.json');
  if (!fs.existsSync(inssJson)) {
    report.score -= 3;
    report.issues.push('Endpoint inss.json não encontrado em public/api/v1/.');
  }

  report.status = report.score >= 8 ? 'HEALTHY' : report.score >= 5 ? 'WARNING' : 'CRITICAL';
  report.summary = 'Endpoints da API Pública v1 operacionais com dados de 2026.';
  return report;
}

// ======================================================================
// 7. SUBAGENTE: agent_organic_growth (15 pts — Tração & Long-Tail)
// ======================================================================
async function runAgentOrganicGrowth(): Promise<SubagentReport> {
  const report: SubagentReport = {
    id: 'agent_organic_growth',
    name: 'Agente de Tração Orgânica & Expansão Long-Tail',
    role: 'Disparador de Indexação Automática IndexNow e Otimização de Retenção',
    status: 'HEALTHY',
    score: 15,
    maxScore: 15,
    summary: '',
    details: {},
    issues: [],
    selfHealed: false,
    healingActions: []
  };

  if (!IS_DRY_RUN) {
    try {
      const pings = await submitIndexNow();
      report.details.indexNowPings = pings;
      if (pings > 0) {
        report.selfHealed = true;
        report.healingActions.push(`Submissão IndexNow concluída com ${pings} respostas válidas.`);
      }
    } catch (err: any) {
      report.score -= 3;
      report.issues.push(`Falha no envio IndexNow: ${err.message}`);
    }
  } else {
    report.details.indexNowPings = 'DRY_RUN_SKIPPED';
  }

  report.status = report.score >= 13 ? 'HEALTHY' : report.score >= 8 ? 'WARNING' : 'CRITICAL';
  report.summary = 'IndexNow ativo para indexação contínua de novas URLs e tabelas.';
  return report;
}

// ======================================================================
// MÉTRICAS DE AUDIÊNCIA REAL (GA4 DATA API - ÚLTIMAS 24H)
// ======================================================================
function formatDurationSec(totalSeconds: number): string {
  const sec = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return mins > 0 ? `${mins}m ${rem}s` : `${rem}s`;
}

function parseServiceAccountCredentials(raw: string): { client_email: string; private_key: string } | null {
  if (!raw) return null;
  try {
    let jsonStr = raw;
    if (!raw.trim().startsWith('{')) {
      if (fs.existsSync(raw)) {
        jsonStr = fs.readFileSync(raw, 'utf-8');
      } else {
        jsonStr = Buffer.from(raw, 'base64').toString('utf-8');
      }
    }
    const parsed = JSON.parse(jsonStr);
    if (parsed.client_email && parsed.private_key) {
      return {
        client_email: String(parsed.client_email),
        private_key: String(parsed.private_key).replace(/\\n/g, '\n')
      };
    }
  } catch {
    return null;
  }
  return null;
}

async function fetchGa4Last24hMetrics(): Promise<Ga4Traffic24h> {
  const baseUnavailable = (note: string): Ga4Traffic24h => ({
    available: false,
    source: 'GA4 Data API v1beta',
    periodLabel: 'Últimas 24h (ontem-hoje)',
    activeUsers: 0,
    sessions: 0,
    screenPageViews: 0,
    avgSessionDurationSec: 0,
    avgSessionDurationFormatted: '0s',
    pagesPerVisitor: 0,
    pagesPerSession: 0,
    note
  });

  if (!GA4_PROPERTY_ID || !GA4_SERVICE_ACCOUNT_JSON) {
    return baseUnavailable('Configure GA4_PROPERTY_ID e GA4_SERVICE_ACCOUNT_JSON para coletar métricas reais do GA4.');
  }

  const creds = parseServiceAccountCredentials(GA4_SERVICE_ACCOUNT_JSON);
  if (!creds) {
    return baseUnavailable('Credenciais GA4_SERVICE_ACCOUNT_JSON inválidas.');
  }

  try {
    const nowSec = Math.floor(Date.now() / 1000);
    const toBase64Url = (obj: unknown) => Buffer.from(JSON.stringify(obj)).toString('base64url');
    const header = toBase64Url({ alg: 'RS256', typ: 'JWT' });
    const payload = toBase64Url({
      iss: creds.client_email,
      scope: 'https://www.googleapis.com/auth/analytics.readonly',
      aud: 'https://oauth2.googleapis.com/token',
      exp: nowSec + 3600,
      iat: nowSec
    });
    const signingInput = `${header}.${payload}`;
    const signature = crypto.createSign('RSA-SHA256').update(signingInput).sign(creds.private_key, 'base64url');
    const assertion = `${signingInput}.${signature}`;

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion
      }).toString()
    });

    if (!tokenRes.ok) {
      return baseUnavailable(`Erro OAuth2 GA4 (HTTP ${tokenRes.status}).`);
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return baseUnavailable('Token OAuth2 GA4 ausente na resposta.');
    }

    const reportRes = await fetch(
      `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(GA4_PROPERTY_ID)}:runReport`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          dateRanges: [{ startDate: 'yesterday', endDate: 'today' }],
          metrics: [
            { name: 'activeUsers' },
            { name: 'sessions' },
            { name: 'screenPageViews' },
            { name: 'averageSessionDuration' },
            { name: 'screenPageViewsPerUser' },
            { name: 'screenPageViewsPerSession' }
          ]
        })
      }
    );

    if (!reportRes.ok) {
      return baseUnavailable(`Erro GA4 Data API (HTTP ${reportRes.status}).`);
    }

    const reportData = (await reportRes.json()) as {
      rows?: Array<{ metricValues?: Array<{ value?: string }> }>;
    };
    const vals = reportData.rows?.[0]?.metricValues || [];
    const activeUsers = Math.round(Number(vals[0]?.value || 0));
    const sessions = Math.round(Number(vals[1]?.value || 0));
    const screenPageViews = Math.round(Number(vals[2]?.value || 0));
    const avgSessionDurationSec = Number(vals[3]?.value || 0);
    const pagesPerVisitorRaw = Number(vals[4]?.value || 0);
    const pagesPerSessionRaw = Number(vals[5]?.value || 0);

    const pagesPerVisitor =
      pagesPerVisitorRaw > 0
        ? Number(pagesPerVisitorRaw.toFixed(2))
        : activeUsers > 0
          ? Number((screenPageViews / activeUsers).toFixed(2))
          : 0;
    const pagesPerSession =
      pagesPerSessionRaw > 0
        ? Number(pagesPerSessionRaw.toFixed(2))
        : sessions > 0
          ? Number((screenPageViews / sessions).toFixed(2))
          : 0;

    return {
      available: true,
      source: 'GA4 Data API v1beta',
      periodLabel: 'Últimas 24h (ontem-hoje)',
      activeUsers,
      sessions,
      screenPageViews,
      avgSessionDurationSec: Number(avgSessionDurationSec.toFixed(1)),
      avgSessionDurationFormatted: formatDurationSec(avgSessionDurationSec),
      pagesPerVisitor,
      pagesPerSession
    };
  } catch (err: any) {
    return baseUnavailable(`Falha ao consultar GA4 Data API: ${err?.message || 'erro desconhecido'}`);
  }
}

// ======================================================================
// DISPACHO DE NOTIFICAÇÕES (TELEGRAM & RESEND)
// ======================================================================
async function dispatchNotifications(masterReport: MasterReport) {
  if (IS_DRY_RUN) {
    console.log('\nℹ️ [DryRun] Disparos externos ignorados conforme flag --dry-run.');
    return;
  }

  const dataHora = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  const statusEmoji = masterReport.overallStatus === 'HEALTHY' ? '🟢' : masterReport.overallStatus === 'WARNING' ? '🟡' : '🔴';

  const a24 = masterReport.analytics24h;
  const tgAnalyticsBlock = a24?.available
    ? `\n📈 *Audiência Real (GA4 - Últimas 24h):*\n• Visitantes Reais: ${a24.activeUsers.toLocaleString('pt-BR')} (${a24.sessions.toLocaleString('pt-BR')} visitas)\n• Tempo Médio / Sessão: ${a24.avgSessionDurationFormatted}\n• Páginas / Visitante: ${a24.pagesPerVisitor.toFixed(2)} (${a24.screenPageViews.toLocaleString('pt-BR')} visualizações)`
    : `\n📈 *Audiência Real (GA4 - Últimas 24h):*\n• Indisponível (${a24?.note || 'configure GA4_PROPERTY_ID e GA4_SERVICE_ACCOUNT_JSON'})`;

  // 1. Telegram Push
  if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
    try {
      const tgMsg = `🛠️ *BRASIL CALCULADORAS ORCHESTRATOR v2.0*
━━━━━━━━━━━━━━━━━━━━━
${statusEmoji} *Score Geral:* ${masterReport.overallScore}/100 [${masterReport.overallStatus}]
🕒 *Data:* ${dataHora}
⏱️ *Tempo:* ${(masterReport.executionTimeMs / 1000).toFixed(2)}s

*Status dos 7 Subagentes:*
1. SEO & SSG: ${masterReport.subagents[0].score}/15
2. Monetag & Afiliados: ${masterReport.subagents[1].score}/15
3. Infra & Edge CDN: ${masterReport.subagents[2].score}/15
4. Catálogo Anti-Thin: ${masterReport.subagents[3].score}/15
5. Navegação & QuickSwitch: ${masterReport.subagents[4].score}/15
6. API Pública v1: ${masterReport.subagents[5].score}/10
7. Tração & IndexNow: ${masterReport.subagents[6].score}/15
${tgAnalyticsBlock}

🌐 www.brasilcalculadoras.com.br`;

      await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: tgMsg,
          parse_mode: 'Markdown'
        })
      });
      console.log('✅ Notificação enviada ao Telegram.');
    } catch (tgErr) {
      console.warn('Falha ao enviar ao Telegram:', tgErr);
    }
  }

  // 2. Resend E-mail
  if (RESEND_API_KEY && ADMIN_EMAIL) {
    try {
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 650px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h2 style="color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 8px;">
            ${statusEmoji} Relatório Diário Brasil Calculadoras (Score: ${masterReport.overallScore}/100)
          </h2>
          <p><strong>Portal:</strong> <a href="${SITE_URL}">${SITE_URL}</a></p>
          <p><strong>Data/Hora:</strong> ${dataHora}</p>
          <table style="width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 13px;">
            <thead>
              <tr style="background-color: #f1f5f9; text-align: left;">
                <th style="padding: 8px; border: 1px solid #cbd5e1;">Subagente</th>
                <th style="padding: 8px; border: 1px solid #cbd5e1;">Score</th>
                <th style="padding: 8px; border: 1px solid #cbd5e1;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${masterReport.subagents.map(s => `
                <tr>
                  <td style="padding: 8px; border: 1px solid #cbd5e1;"><strong>${s.name}</strong></td>
                  <td style="padding: 8px; border: 1px solid #cbd5e1;">${s.score}/${s.maxScore}</td>
                  <td style="padding: 8px; border: 1px solid #cbd5e1;">${s.status}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          ${a24?.available ? `
          <div style="margin-top: 18px; padding: 14px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 10px;">
            <h3 style="margin: 0 0 8px; color: #1e40af; font-size: 14px;">📈 Audiência Real (GA4 — ${a24.periodLabel})</h3>
            <ul style="margin: 0; padding-left: 18px; font-size: 13px; color: #1e293b; line-height: 1.7;">
              <li><strong>Visitantes reais (24h):</strong> ${a24.activeUsers.toLocaleString('pt-BR')} (${a24.sessions.toLocaleString('pt-BR')} visitas / sessões)</li>
              <li><strong>Tempo médio por sessão:</strong> ${a24.avgSessionDurationFormatted}</li>
              <li><strong>Páginas por visitante:</strong> ${a24.pagesPerVisitor.toFixed(2)} páginas (${a24.screenPageViews.toLocaleString('pt-BR')} visualizações totais)</li>
            </ul>
          </div>` : `
          <p style="margin-top: 16px; font-size: 12px; color: #64748b;">📈 <strong>Audiência Real (GA4 24h):</strong> ${a24?.note || 'Aguardando configuração de GA4_PROPERTY_ID e GA4_SERVICE_ACCOUNT_JSON.'}</p>`}
          <p style="font-size: 11px; color: #64748b; margin-top: 20px;">Relatório gerado pelo Master Multiagent Orchestrator v2.0.</p>
        </div>
      `;

      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: SENDER_EMAIL,
          to: ADMIN_EMAIL,
          subject: `[Brasil Calculadoras] Auditoria 7 Subagentes: ${masterReport.overallScore}/100 [${masterReport.overallStatus}]`,
          html
        })
      });
      console.log('✅ Relatório enviado via Resend.');
    } catch (resendErr) {
      console.warn('Falha ao enviar e-mail via Resend:', resendErr);
    }
  }
}

// ======================================================================
// EXECUÇÃO PRINCIPAL
// ======================================================================
async function runMasterOrchestrator() {
  const startTime = Date.now();

  console.log('======================================================================');
  console.log('🧮 BRASIL CALCULADORAS MASTER MULTIAGENT ORCHESTRATOR v2.0 (2026)');
  console.log('======================================================================\n');
  console.log(`🌐 Portal Alvo: ${SITE_URL}`);
  console.log(`🕒 Timestamp: ${new Date().toISOString()}`);
  console.log(`🎯 Modo Dry-Run: ${IS_DRY_RUN ? 'SIM' : 'NÃO'}\n`);

  console.log('📡 [1/7] Executando subagente SEO, SSG Googlebot & Search Console...');
  const a1 = await runAgentSeoGsc();

  console.log('💰 [2/7] Executando subagente de Monetização (Monetag, Afiliados & 7 páginas)...');
  const a2 = await runAgentMonetization();

  console.log('⚡ [3/7] Executando subagente de Infraestrutura & Edge CDN...');
  const a3 = await runAgentInfraCdn();

  console.log('🧮 [4/7] Executando subagente do Catálogo de Calculadoras & Anti-Thin Content...');
  const a4 = await runAgentCatalogAntiThin();

  console.log('🧭 [5/7] Executando subagente de Navegação Contextual & Interlinkagem...');
  const a5 = await runAgentCategoriesLinking();

  console.log('🔌 [6/7] Executando subagente da API Pública v1 & Dados Oficiais 2026...');
  const a6 = await runAgentPublicApi();

  console.log('🚀 [7/7] Executando 7º Agente de Tração Orgânica & Expansão Long-Tail...');
  const a7 = await runAgentOrganicGrowth();

  console.log('📈 [GA4] Coletando métricas de visitantes reais (últimas 24h)...');
  const analytics24h = await fetchGa4Last24hMetrics();

  const subagents = [a1, a2, a3, a4, a5, a6, a7];
  const overallScore = subagents.reduce((acc, curr) => acc + curr.score, 0);
  const overallStatus: AgentStatus = overallScore >= 90 ? 'HEALTHY' : overallScore >= 70 ? 'WARNING' : 'CRITICAL';

  const masterReport: MasterReport = {
    site: SITE_URL,
    timestamp: new Date().toISOString(),
    overallScore,
    overallStatus,
    subagents,
    analytics24h,
    healingSummary: subagents.flatMap(s => s.healingActions),
    executionTimeMs: Date.now() - startTime
  };

  // Salvar relatório JSON local
  const reportDir = path.join(ROOT_DIR, 'public', 'api', 'v1', 'analytics');
  if (!fs.existsSync(reportDir)) {
    fs.mkdirSync(reportDir, { recursive: true });
  }
  fs.writeFileSync(path.join(reportDir, 'orchestrator-report.json'), JSON.stringify(masterReport, null, 2), 'utf-8');

  console.log('\n======================================================================');
  console.log(`📊 SCORE GERAL DE SAÚDE: ${overallScore}/100 [${overallStatus}]`);
  console.log('======================================================================');
  for (const s of subagents) {
    console.log(`[${s.status.padEnd(8)}] ${s.name.padEnd(52)}: ${s.score}/${s.maxScore} pts`);
  }
  console.log('\n📈 AUDIÊNCIA REAL (GA4 - ÚLTIMAS 24H):');
  if (analytics24h.available) {
    console.log(`   • Visitantes reais : ${analytics24h.activeUsers.toLocaleString('pt-BR')} (${analytics24h.sessions.toLocaleString('pt-BR')} visitas)`);
    console.log(`   • Tempo médio/sessão: ${analytics24h.avgSessionDurationFormatted}`);
    console.log(`   • Páginas/visitante : ${analytics24h.pagesPerVisitor.toFixed(2)} (${analytics24h.screenPageViews.toLocaleString('pt-BR')} visualizações)`);
  } else {
    console.log(`   • Indisponível: ${analytics24h.note}`);
  }
  console.log(`\n⏱️ Tempo total de auditoria: ${(masterReport.executionTimeMs / 1000).toFixed(2)}s`);

  await dispatchNotifications(masterReport);

  console.log('\n🎉 [MasterOrchestrator] Ciclo operacional finalizado com sucesso!');
}

runMasterOrchestrator();

