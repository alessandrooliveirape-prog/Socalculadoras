import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkRateLimit,
  computeIdempotencyKey,
  escapeHtml,
  handlePixCreate,
  handlePixStatus,
  handlePixVerifyUnlock,
  isSafePublicImageUrl,
  PIX_PRODUCTS,
  resetPixTestState,
  signToken,
  verifyToken,
} from '../api/_pixEngine';
import { DOCUMENTS_CATALOG, getRecommendedDocumentsForCalculator } from '../src/data/documentsCatalog';
import { CALCULATORS_CATALOG } from '../src/data/calculatorsCatalog';

const TEST_SECRET = 'test-hmac-secret-brasilcalculadoras-2026-abcdef012345';
const TEST_MP_TOKEN = 'APP_USR-test-bc-token-888888';

function createMockRes() {
  const res: any = {
    statusCode: 200,
    headers: {} as Record<string, string>,
    body: null as any,
    setHeader(k: string, v: string) {
      this.headers[k] = v;
    },
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(data: any) {
      this.body = data;
      return this;
    },
    end() {
      return this;
    },
  };
  return res;
}

test('Layer 1 (Unit): HMAC sign/verify, SSRF guard, HTML escaping & rate limit', async () => {
  resetPixTestState();
  const tok = await signToken({ kind: 'unlock', site: 'brasilcalculadoras', exp: Date.now() + 60_000 }, TEST_SECRET);
  assert.equal((await verifyToken(tok, TEST_SECRET))?.site, 'brasilcalculadoras');
  assert.equal(await verifyToken(tok.slice(0, -2) + 'xx', TEST_SECRET), null);
  assert.equal(isSafePublicImageUrl('https://cdn.example.com/logo.png'), true);
  assert.equal(isSafePublicImageUrl('https://169.254.169.254/latest/meta-data/'), false);
  assert.equal(isSafePublicImageUrl('http://localhost:3000/img.png'), false);
  assert.equal(escapeHtml('<b>"xss"</b>'), '&lt;b&gt;&quot;xss&quot;&lt;/b&gt;');
  assert.equal(checkRateLimit('bc:rl', 1, 60_000), true);
  assert.equal(checkRateLimit('bc:rl', 1, 60_000), false);
});

test('Layer 2 (Idempotency): deterministic 15-min idempotency key', async () => {
  const now = 1_800_000_000_000;
  const a = await computeIdempotencyKey({ productId: 'laudo_pdf_oficial', resourceId: 'rescisao', email: 'u@x.com', nowMs: now, secret: TEST_SECRET });
  const b = await computeIdempotencyKey({ productId: 'laudo_pdf_oficial', resourceId: 'rescisao', email: 'U@X.COM', nowMs: now + 30_000, secret: TEST_SECRET });
  assert.equal(a, b);
});

test('Layer 3 (Race Condition): parallel Promise.all status checks fire alert strictly once', async () => {
  resetPixTestState();
  process.env.MERCADOPAGO_ACCESS_TOKEN = TEST_MP_TOKEN;
  process.env.PAYMENT_HMAC_SECRET = TEST_SECRET;
  process.env.TELEGRAM_BOT_TOKEN = 'tg-token';
  process.env.TELEGRAM_CHAT_ID = '12345';

  const origFetch = globalThis.fetch;
  let tgCount = 0;
  globalThis.fetch = (async (url: any) => {
    const u = String(url);
    if (u.includes('api.mercadopago.com/v1/payments/777111')) {
      return new Response(
        JSON.stringify({ id: 777111, status: 'approved', transaction_amount: 5.9, external_reference: 'bc-race-01' }),
        { status: 200 }
      );
    }
    if (u.includes('api.telegram.org')) {
      await new Promise((r) => setTimeout(r, 20));
      tgCount += 1;
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }
    return new Response('{}', { status: 200 });
  }) as any;

  try {
    const orderToken = await signToken(
      {
        kind: 'order',
        site: 'brasilcalculadoras',
        orderId: 'bc-race-01',
        externalId: '777111',
        productId: 'laudo_pdf_oficial',
        resourceId: 'calculadora-de-rescisao-clt',
        email: 'cliente@teste.com',
        amountCents: 590,
        meta: {},
        iat: Date.now(),
        exp: Date.now() + 60_000,
      },
      TEST_SECRET
    );

    const results = await Promise.all(
      Array.from({ length: 5 }, async () => {
        const res = createMockRes();
        await handlePixStatus({ method: 'GET', headers: {}, query: { orderToken } }, res);
        return res;
      })
    );

    results.forEach((r) => {
      assert.equal(r.statusCode, 200);
      assert.equal(r.body.isApproved, true);
      assert.ok(r.body.unlockToken);
    });
    assert.equal(tgCount, 1);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('Layer 4 (Security / Pentest): prod blocks simulate=true (403), missing MP token (503), and forged unlockToken (403)', async () => {
  resetPixTestState();
  process.env.NODE_ENV = 'production';
  process.env.MERCADOPAGO_ACCESS_TOKEN = TEST_MP_TOKEN;
  process.env.PAYMENT_HMAC_SECRET = TEST_SECRET;

  const simRes = createMockRes();
  await handlePixCreate({ method: 'POST', headers: {}, body: { productId: 'laudo_pdf_oficial', email: 'a@b.com', simulate: true } }, simRes);
  assert.equal(simRes.statusCode, 403);

  process.env.MERCADOPAGO_ACCESS_TOKEN = '';
  const noMpRes = createMockRes();
  await handlePixCreate({ method: 'POST', headers: {}, body: { productId: 'laudo_pdf_oficial', email: 'a@b.com' } }, noMpRes);
  assert.equal(noMpRes.statusCode, 503);
  assert.equal(JSON.stringify(noMpRes.body).includes('SIM-'), false);

  const forgedRes = createMockRes();
  await handlePixVerifyUnlock({ method: 'POST', headers: {}, body: { unlockToken: 'fake.sig', productId: 'laudo_pdf_oficial', is_unlocked: true } }, forgedRes);
  assert.equal(forgedRes.statusCode, 403);
});

test('Layer 5 (E2E): create PIX (R$ 5,90) -> approved status -> verify-unlock succeeds', async () => {
  resetPixTestState();
  process.env.NODE_ENV = 'production';
  process.env.MERCADOPAGO_ACCESS_TOKEN = TEST_MP_TOKEN;
  process.env.PAYMENT_HMAC_SECRET = TEST_SECRET;

  const origFetch = globalThis.fetch;
  let idempKey = '';
  let sentAmount = 0;

  globalThis.fetch = (async (url: any, init: any = {}) => {
    const u = String(url);
    if (u === 'https://api.mercadopago.com/v1/payments' && init.method === 'POST') {
      idempKey = init.headers['X-Idempotency-Key'];
      sentAmount = JSON.parse(init.body).transaction_amount;
      return new Response(
        JSON.stringify({
          id: 901234,
          status: 'pending',
          point_of_interaction: { transaction_data: { qr_code: '000201PIX...', qr_code_base64: 'iVBORw0KGgo=' } },
        }),
        { status: 201 }
      );
    }
    if (u.includes('api.mercadopago.com/v1/payments/901234')) {
      return new Response(
        JSON.stringify({ id: 901234, status: 'approved', transaction_amount: 5.9, external_reference: idempKey }),
        { status: 200 }
      );
    }
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  }) as any;

  try {
    const createRes = createMockRes();
    await handlePixCreate(
      { method: 'POST', headers: {}, body: { productId: 'laudo_pdf_oficial', resourceId: 'juros-compostos', email: 'cli@bc.com', amount: 0.01 } },
      createRes
    );
    assert.equal(createRes.statusCode, 200);
    assert.equal(sentAmount, 5.9);
    assert.ok(createRes.body.orderToken);

    const statusRes = createMockRes();
    await handlePixStatus({ method: 'GET', headers: {}, query: { orderToken: createRes.body.orderToken } }, statusRes);
    assert.equal(statusRes.statusCode, 200);
    assert.equal(statusRes.body.isApproved, true);

    const verifyRes = createMockRes();
    await handlePixVerifyUnlock(
      { method: 'POST', headers: {}, body: { unlockToken: statusRes.body.unlockToken, productId: 'laudo_pdf_oficial' } },
      verifyRes
    );
    assert.equal(verifyRes.statusCode, 200);
    assert.equal(verifyRes.body.valid, true);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('Layer 6 (Multi-Product PIX): server enforces exact price for all 5 catalog products regardless of client amount', async () => {
  resetPixTestState();
  process.env.NODE_ENV = 'production';
  process.env.MERCADOPAGO_ACCESS_TOKEN = TEST_MP_TOKEN;
  process.env.PAYMENT_HMAC_SECRET = TEST_SECRET;

  const expectedPrices: Record<string, number> = {
    laudo_pdf_oficial: 5.9,
    documento_avulso_pdf: 7.9,
    contrato_completo_pro: 9.9,
    combo_laudo_documento: 11.9,
    passe_documentos_30d: 19.9,
  };

  assert.deepEqual(Object.keys(PIX_PRODUCTS).sort(), Object.keys(expectedPrices).sort());

  const origFetch = globalThis.fetch;
  let lastSentAmount = 0;

  globalThis.fetch = (async (_url: any, init: any = {}) => {
    const body = JSON.parse(init.body || '{}');
    lastSentAmount = body.transaction_amount;
    return new Response(
      JSON.stringify({
        id: 888999,
        status: 'pending',
        point_of_interaction: { transaction_data: { qr_code: '000201PIX...', qr_code_base64: 'iVBORw0KGgo=' } },
      }),
      { status: 201 }
    );
  }) as any;

  try {
    for (const [productId, expectedAmount] of Object.entries(expectedPrices)) {
      const res = createMockRes();
      await handlePixCreate(
        {
          method: 'POST',
          headers: {},
          body: { productId, resourceId: 'doc-teste', email: `${productId}@bc.com`, amount: 0.01 },
        },
        res
      );
      assert.equal(res.statusCode, 200);
      assert.equal(lastSentAmount, expectedAmount);
      assert.equal(res.body.amount, expectedAmount);
    }
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('Layer 7 (VIP 30d & Combo Authorization): VIP unlocks all for 30 days, combo unlocks laudo/docs only, laudo is scoped', async () => {
  resetPixTestState();
  process.env.NODE_ENV = 'production';
  process.env.MERCADOPAGO_ACCESS_TOKEN = TEST_MP_TOKEN;
  process.env.PAYMENT_HMAC_SECRET = TEST_SECRET;

  const origFetch = globalThis.fetch;
  let idempKey = '';

  globalThis.fetch = (async (url: any, init: any = {}) => {
    const u = String(url);
    if (u === 'https://api.mercadopago.com/v1/payments' && init.method === 'POST') {
      idempKey = init.headers['X-Idempotency-Key'];
      return new Response(
        JSON.stringify({
          id: 950001,
          status: 'pending',
          point_of_interaction: { transaction_data: { qr_code: '000201VIP...', qr_code_base64: 'iVBORw0KGgo=' } },
        }),
        { status: 201 }
      );
    }
    if (u.includes('api.mercadopago.com/v1/payments/950001')) {
      return new Response(
        JSON.stringify({ id: 950001, status: 'approved', transaction_amount: 19.9, external_reference: idempKey }),
        { status: 200 }
      );
    }
    return new Response('{}', { status: 200 });
  }) as any;

  try {
    // 1) VIP 30 days flow
    const vipCreate = createMockRes();
    await handlePixCreate(
      { method: 'POST', headers: {}, body: { productId: 'passe_documentos_30d', resourceId: 'passe-vip-30d', email: 'vip@bc.com' } },
      vipCreate
    );
    assert.equal(vipCreate.statusCode, 200);

    const vipStatus = createMockRes();
    await handlePixStatus({ method: 'GET', headers: {}, query: { orderToken: vipCreate.body.orderToken } }, vipStatus);
    assert.equal(vipStatus.statusCode, 200);
    assert.equal(vipStatus.body.isApproved, true);
    assert.equal(vipStatus.body.unlocksAll, true);
    assert.ok(vipStatus.body.expiresAt - Date.now() > 29 * 24 * 60 * 60 * 1000);

    for (const target of ['laudo_pdf_oficial', 'documento_avulso_pdf', 'contrato_completo_pro', 'passe_documentos_30d']) {
      const verify = createMockRes();
      await handlePixVerifyUnlock(
        { method: 'POST', headers: {}, body: { unlockToken: vipStatus.body.unlockToken, productId: target } },
        verify
      );
      assert.equal(verify.statusCode, 200);
      assert.equal(verify.body.valid, true);
    }

    // 2) Combo token unlocks laudo & docs, but NOT passe_documentos_30d
    const comboToken = await signToken(
      {
        kind: 'unlock',
        site: 'brasilcalculadoras',
        orderId: 'combo-01',
        externalId: '888',
        productId: 'combo_laudo_documento',
        resourceId: 'calculadora-de-rescisao-clt',
        email: 'combo@bc.com',
        amountCents: 1190,
        protocol: 'BC-COMBO001',
        iat: Date.now(),
        exp: Date.now() + 60_000,
      },
      TEST_SECRET
    );

    for (const target of ['laudo_pdf_oficial', 'documento_avulso_pdf', 'contrato_completo_pro']) {
      const v = createMockRes();
      await handlePixVerifyUnlock({ method: 'POST', headers: {}, body: { unlockToken: comboToken, productId: target } }, v);
      assert.equal(v.statusCode, 200);
    }
    const comboDenied = createMockRes();
    await handlePixVerifyUnlock(
      { method: 'POST', headers: {}, body: { unlockToken: comboToken, productId: 'passe_documentos_30d' } },
      comboDenied
    );
    assert.equal(comboDenied.statusCode, 403);

    // 3) Single laudo token CANNOT unlock contrato_completo_pro or passe_documentos_30d
    const laudoToken = await signToken(
      {
        kind: 'unlock',
        site: 'brasilcalculadoras',
        orderId: 'laudo-01',
        externalId: '777',
        productId: 'laudo_pdf_oficial',
        resourceId: 'juros-compostos',
        email: 'laudo@bc.com',
        amountCents: 590,
        protocol: 'BC-LAUDO001',
        iat: Date.now(),
        exp: Date.now() + 60_000,
      },
      TEST_SECRET
    );

    for (const forbidden of ['contrato_completo_pro', 'documento_avulso_pdf', 'passe_documentos_30d']) {
      const denied = createMockRes();
      await handlePixVerifyUnlock(
        { method: 'POST', headers: {}, body: { unlockToken: laudoToken, productId: forbidden } },
        denied
      );
      assert.equal(denied.statusCode, 403);
    }
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('Layer 8 (Catalog Integrity): 18 unique documents, valid calculator cross-links, and renderSections output', () => {
  assert.equal(DOCUMENTS_CATALOG.length, 18);

  const slugs = new Set<string>();
  const calcIds = new Set(CALCULATORS_CATALOG.map((c) => c.id));

  for (const doc of DOCUMENTS_CATALOG) {
    assert.ok(doc.slug && !slugs.has(doc.slug), `Duplicate or empty slug: ${doc.slug}`);
    slugs.add(doc.slug);

    assert.ok(PIX_PRODUCTS[doc.productId], `Invalid productId on ${doc.slug}: ${doc.productId}`);
    assert.equal(doc.price, PIX_PRODUCTS[doc.productId].amount, `Price mismatch on ${doc.slug}`);
    assert.ok(doc.relatedCalculatorIds.length >= 2, `Expected >=2 related calcs on ${doc.slug}`);

    for (const cid of doc.relatedCalculatorIds) {
      assert.ok(calcIds.has(cid), `Broken relatedCalculatorId "${cid}" in ${doc.slug}`);
    }

    const sections = doc.renderSections(doc.exampleValues);
    assert.ok(sections.length >= 2, `Expected >=2 sections for ${doc.slug}`);
    for (const sec of sections) {
      assert.ok(sec.heading.trim().length > 0);
      assert.ok(sec.paragraphs.length >= 1);
      assert.ok(sec.paragraphs.every((p) => p.trim().length > 10));
    }
  }

  const recs = getRecommendedDocumentsForCalculator('calculadora-de-rescisao-clt', 'profissoes');
  assert.equal(recs.length, 2);
});

