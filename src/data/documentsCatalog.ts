export type DocumentCategory =
  | 'trabalhista'
  | 'veiculos'
  | 'imobiliario'
  | 'negocios'
  | 'financeiro'
  | 'consumidor';

export type DocumentPixProductId = 'documento_avulso_pdf' | 'contrato_completo_pro';

export interface DocumentFieldDef {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'date' | 'number' | 'select';
  placeholder?: string;
  required?: boolean;
  options?: { value: string; label: string }[];
  colSpan?: 1 | 2;
}

export interface DocumentSection {
  heading: string;
  paragraphs: string[];
}

export interface DocumentFaqItem {
  q: string;
  a: string;
}

export interface DocumentTemplateDef {
  slug: string;
  title: string;
  shortTitle: string;
  category: DocumentCategory;
  productId: DocumentPixProductId;
  price: number;
  badge: string;
  seoTitle: string;
  seoDescription: string;
  subtitle: string;
  benefits: string[];
  checklist: string[];
  educationalSummary: string;
  previewClauseCount: number;
  signatureLabels: {
    partyA: string;
    partyB: string;
    showWitnesses?: boolean;
  };
  fields: DocumentFieldDef[];
  exampleValues: Record<string, string>;
  renderSections: (values: Record<string, string>) => DocumentSection[];
  faq: DocumentFaqItem[];
  relatedCalculatorIds: string[];
}

export const DOCUMENT_CATEGORY_LABELS: Record<DocumentCategory, string> = {
  trabalhista: 'Trabalhista & CLT',
  veiculos: 'Veículos & Trânsito',
  imobiliario: 'Imóveis & Aluguel',
  negocios: 'PJ, MEI & Orçamentos',
  financeiro: 'Dívidas & Cobranças',
  consumidor: 'Direitos do Consumidor',
};

function val(values: Record<string, string>, key: string, fallback = '[A PREENCHER]'): string {
  const raw = (values[key] ?? '').trim();
  return raw || fallback;
}

function fmtMoney(raw: string, fallback = 'R$ [VALOR]'): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return fallback;
  if (/^r\$/i.test(trimmed)) return trimmed;
  const normalized = trimmed.replace(/\./g, '').replace(',', '.');
  const num = Number(normalized);
  if (!Number.isNaN(num) && Number.isFinite(num)) {
    return `R$ ${num.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `R$ ${trimmed}`;
}

function fmtDateBR(raw: string, fallback = '[DATA]'): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return fallback;
  const iso = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    return `${iso[3]}/${iso[2]}/${iso[1]}`;
  }
  return trimmed;
}

function todayFormattedBR(): string {
  return new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

export const DOCUMENTS_CATALOG: DocumentTemplateDef[] = [
  // 1. CARTA DE PEDIDO DE DEMISSÃO
  {
    slug: 'carta-pedido-de-demissao',
    title: 'Carta de Pedido de Demissão (Pronta para Assinar)',
    shortTitle: 'Carta de Pedido de Demissão',
    category: 'trabalhista',
    productId: 'documento_avulso_pdf',
    price: 7.9,
    badge: 'Mais Buscado CLT',
    seoTitle: 'Carta de Pedido de Demissão Pronta em PDF e Word (2026) | Brasil Calculadoras',
    seoDescription: 'Gere sua Carta de Pedido de Demissão completa com opção de cumprimento ou dispensa do aviso prévio. Baixe em PDF e Word editável pronto para entregar ao RH.',
    subtitle: 'Com opção de aviso prévio trabalhado, pedido de dispensa sem desconto ou dispensa imediata.',
    benefits: [
      'Redação formal aceita por qualquer departamento de RH e contabilidade',
      'Cláusula específica de aviso prévio (cumprimento ou pedido de liberação)',
      'Protocolo duplo de entrega (via do empregado + via da empresa)',
      'Download imediato em PDF A4 e Word (.doc) editável',
    ],
    checklist: [
      'Imprima duas vias idênticas: uma fica com o RH e a outra deve voltar assinada e datada por quem recebeu.',
      'Se preferir enviar por e-mail corporativo ou WhatsApp do RH, anexe o PDF e peça confirmação de recebimento.',
      'Guarde o protocolo para conferir o pagamento das verbas rescisórias em até 10 dias corridos após o desligamento.',
      'Confira saldo de salário, férias proporcionais + 1/3 e 13º proporcional na nossa Calculadora de Rescisão CLT.',
    ],
    educationalSummary: 'A carta de pedido de demissão formaliza a iniciativa do empregado em encerrar o contrato de trabalho (art. 487 da CLT). Deixar claro no texto se o aviso prévio será trabalhado ou se há solicitação de dispensa amigável evita ruídos na homologação e protege o trabalhador na contagem do prazo de 10 dias para quitação rescisória.',
    previewClauseCount: 2,
    signatureLabels: { partyA: 'Empregado(a) Declarante', partyB: 'Recebido por (RH / Empregador)' },
    fields: [
      { id: 'empregadoNome', label: 'Seu Nome Completo', type: 'text', placeholder: 'Ex: Mariana Costa Silva', required: true },
      { id: 'empregadoCpf', label: 'Seu CPF', type: 'text', placeholder: '000.000.000-00', required: true },
      { id: 'cargo', label: 'Cargo / Função', type: 'text', placeholder: 'Ex: Analista Administrativo', required: true },
      { id: 'empresaNome', label: 'Nome da Empresa (Razão Social)', type: 'text', placeholder: 'Ex: Comércio Recife Ltda', required: true },
      { id: 'empresaCnpj', label: 'CNPJ da Empresa (opcional)', type: 'text', placeholder: '00.000.000/0001-00' },
      {
        id: 'tipoAviso',
        label: 'Modalidade do Aviso Prévio',
        type: 'select',
        options: [
          { value: 'trabalhado', label: 'Cumprirei os 30 dias de aviso prévio trabalhado' },
          { value: 'dispensa_amigavel', label: 'Solicito dispensa do aviso prévio (sem desconto)' },
          { value: 'indenizado', label: 'Desligamento imediato (ciente de eventual desconto)' },
        ],
      },
      { id: 'ultimoDia', label: 'Último dia de trabalho', type: 'date', required: true },
      { id: 'cidadeUf', label: 'Cidade / UF', type: 'text', placeholder: 'Ex: Recife/PE', required: true },
    ],
    exampleValues: {
      empregadoNome: 'Mariana Costa Silva',
      empregadoCpf: '123.456.789-00',
      cargo: 'Assistente Financeira',
      empresaNome: 'Atlântico Serviços Empresariais Ltda',
      empresaCnpj: '12.345.678/0001-90',
      tipoAviso: 'dispensa_amigavel',
      ultimoDia: '2026-12-30',
      cidadeUf: 'Recife/PE',
    },
    renderSections: (v) => {
      const tipo = v.tipoAviso || 'trabalhado';
      const avisoTexto =
        tipo === 'dispensa_amigavel'
          ? 'Solicito respeitosamente a dispensa do cumprimento do aviso prévio de 30 (trinta) dias, requerendo a liberação imediata sem o desconto previsto no § 2º do art. 487 da CLT, em razão de novo compromisso profissional/pessoal.'
          : tipo === 'indenizado'
            ? 'Comunico que não poderei cumprir o período de aviso prévio trabalhado, solicitando desligamento imediato nesta data, declarando ciência das disposições do art. 487, § 2º, da Consolidação das Leis do Trabalho.'
            : `Informo que cumprirei integralmente o aviso prévio trabalhado de 30 (trinta) dias nos termos do art. 487 da CLT, encerrando minhas atividades laborais em ${fmtDateBR(v.ultimoDia)}.`;
      return [
        {
          heading: '1. IDENTIFICAÇÃO DO EMPREGADO E EMPREGADOR',
          paragraphs: [
            `À ${val(v, 'empresaNome')} (CNPJ: ${val(v, 'empresaCnpj', 'Não informado')}), departamento de Recursos Humanos / Administração.`,
            `Eu, ${val(v, 'empregadoNome')}, inscrito(a) no CPF sob o nº ${val(v, 'empregadoCpf')}, ocupante do cargo de ${val(v, 'cargo')}, venho por meio deste documento formalizar o meu PEDIDO DE DEMISSÃO por livre e espontânea vontade.`,
          ],
        },
        {
          heading: '2. CONDIÇÕES DO AVISO PRÉVIO',
          paragraphs: [avisoTexto],
        },
        {
          heading: '3. QUITAÇÃO E ENTREGA DE DOCUMENTOS',
          paragraphs: [
            `Fica ajustado como último dia de vínculo/trabalho a data de ${fmtDateBR(v.ultimoDia)}, oportunidade em que me comprometo a devolver eventuais crachás, equipamentos, chaves e uniformes sob minha responsabilidade.`,
            'Requeiro o processamento do Termo de Rescisão do Contrato de Trabalho (TRCT), a anotação da baixa na CTPS Digital, a emissão do extrato para fins de exame demissional e o pagamento das verbas rescisórias no prazo legal de até 10 (dez) dias corridos (art. 477, § 6º, da CLT).',
          ],
        },
        {
          heading: '4. PROTOCOLO DE ENTREGA',
          paragraphs: [
            `Local e data: ${val(v, 'cidadeUf', 'Brasil')}, ${todayFormattedBR()}.`,
            'Documento emitido em duas vias de igual teor e forma, devendo a segunda via ser devolvida ao(à) empregado(a) com assinatura e data de recebimento pelo empregador.',
          ],
        },
      ];
    },
    faq: [
      { q: 'Preciso escrever a carta de próprio punho?', a: 'Não é obrigatório por lei. Você pode imprimir este PDF preenchido e apenas assinar com caneta ou assinar digitalmente pelo Gov.br.' },
      { q: 'O que acontece se eu pedir dispensa do aviso prévio?', a: 'A empresa não é obrigada a aceitar a dispensa sem desconto, mas muitas empresas concedem por acordo administrativo. Caso não conceda, poderá descontar até um mês de salário na rescisão.' },
      { q: 'Em quanto tempo a empresa deve pagar minha rescisão?', a: 'Pelo art. 477 § 6º da CLT, o prazo é de até 10 dias corridos contados a partir do término do contrato.' },
      { q: 'Posso enviar pelo WhatsApp ou e-mail?', a: 'Sim, desde que o canal seja oficial do RH/empresa e você guarde a confirmação de recebimento.' },
    ],
    relatedCalculatorIds: ['calculadora-de-rescisao-clt', 'calculadora-de-decimo-terceiro', 'calculadora-de-ferias-clt'],
  },

  // 2. NOTIFICAÇÃO DE VERBAS RESCISÓRIAS EM ATRASO
  {
    slug: 'notificacao-verbas-rescisorias-atraso',
    title: 'Notificação Extrajudicial de Atraso na Rescisão (Art. 477 CLT)',
    shortTitle: 'Notificação de Rescisão em Atraso',
    category: 'trabalhista',
    productId: 'documento_avulso_pdf',
    price: 7.9,
    badge: 'Proteção CLT',
    seoTitle: 'Modelo de Notificação de Rescisão em Atraso (Art. 477 CLT) | PDF e Word',
    seoDescription: 'Cobre formalmente o pagamento da sua rescisão trabalhista atrasada com base no Art. 477 § 8º da CLT (multa de 1 salário). Gere em PDF e Word pronto para enviar.',
    subtitle: 'Notificação formal fundamentada na CLT para exigir quitação imediata da rescisão e entrega de guias.',
    benefits: [
      'Cita diretamente o art. 477 §§ 6º e 8º da CLT (multa equivalente a 1 salário)',
      'Inclui cobrança de guias do Seguro-Desemprego e chave do FGTS',
      'Serve como prova documental prévia caso precise acionar sindicato ou Justiça',
      'Pronto para envio por WhatsApp, e-mail ou Carta com AR',
    ],
    checklist: [
      'Confirme que já se passaram mais de 10 dias corridos desde o último dia trabalhado ou comunicação da dispensa.',
      'Envie o PDF por e-mail corporativo e WhatsApp oficial do RH para criar registro de data e hora.',
      'Caso não haja pagamento no prazo concedido (48h ou 72h), leve o documento ao sindicato ou advogado trabalhista.',
      'Anexe também o Laudo de Memória de Cálculo da Rescisão para demonstrar o valor apurado.',
    ],
    educationalSummary: 'Quando o empregador ultrapassa o prazo legal de 10 dias corridos para pagar as verbas rescisórias ou entregar os documentos de saque do FGTS e Seguro-Desemprego, o art. 477, § 8º, da CLT prevê multa em favor do trabalhador no valor equivalente ao seu salário. Uma notificação formal bem redigida costuma resolver o impasse rapidamente sem necessidade imediata de processo.',
    previewClauseCount: 2,
    signatureLabels: { partyA: 'Trabalhador(a) Notificante', partyB: 'Ciência do Empregador (opcional)' },
    fields: [
      { id: 'trabalhadorNome', label: 'Seu Nome Completo', type: 'text', placeholder: 'Ex: Carlos Henrique Souza', required: true },
      { id: 'trabalhadorCpf', label: 'Seu CPF', type: 'text', placeholder: '000.000.000-00', required: true },
      { id: 'empresaNome', label: 'Nome da Empresa', type: 'text', placeholder: 'Ex: Construtora Horizonte Ltda', required: true },
      { id: 'empresaCnpj', label: 'CNPJ da Empresa', type: 'text', placeholder: '00.000.000/0001-00' },
      { id: 'dataDesligamento', label: 'Data do Desligamento', type: 'date', required: true },
      { id: 'valorEstimado', label: 'Valor Estimado da Rescisão (R$)', type: 'text', placeholder: 'Ex: 4.850,00', required: true },
      { id: 'chavePix', label: 'Dados Bancários / Chave PIX para Depósito', type: 'text', placeholder: 'Ex: Chave PIX CPF ou Banco/Ag/Conta', required: true },
      { id: 'cidadeUf', label: 'Cidade / UF', type: 'text', placeholder: 'Ex: São Paulo/SP', required: true },
    ],
    exampleValues: {
      trabalhadorNome: 'Carlos Henrique Souza',
      trabalhadorCpf: '234.567.890-11',
      empresaNome: 'Construtora Horizonte Ltda',
      empresaCnpj: '23.456.789/0001-12',
      dataDesligamento: '2026-12-10',
      valorEstimado: '4.850,00',
      chavePix: 'PIX CPF 234.567.890-11 (Banco Nubank)',
      cidadeUf: 'São Paulo/SP',
    },
    renderSections: (v) => [
      {
        heading: '1. QUALIFICAÇÃO DAS PARTES',
        paragraphs: [
          `NOTIFICANTE: ${val(v, 'trabalhadorNome')}, CPF nº ${val(v, 'trabalhadorCpf')}.`,
          `NOTIFICADA: ${val(v, 'empresaNome')}, CNPJ nº ${val(v, 'empresaCnpj', 'Não informado')}.`,
        ],
      },
      {
        heading: '2. DOS FATOS E DO ATRASO LEGAL (ART. 477 DA CLT)',
        paragraphs: [
          `O(A) Notificante manteve vínculo empregatício com a empresa Notificada até a data de ${fmtDateBR(v.dataDesligamento)}. Nos termos do art. 477, § 6º, da Consolidação das Leis do Trabalho (CLT), a entrega dos documentos rescisórios e o pagamento integral das verbas deveriam ter ocorrido em até 10 (dez) dias corridos contados do término do contrato.`,
          `Até a presente data, o pagamento no valor estimado de ${fmtMoney(v.valorEstimado)} e/ou a integralidade das guias de liberação do FGTS e Seguro-Desemprego não foram disponibilizados, configurando mora trabalhista sujeita à multa do art. 477, § 8º, da CLT (equivalente a um salário mensal do empregado), além da multa do art. 467 da CLT sobre parcelas incontroversas.`,
        ],
      },
      {
        heading: '3. REQUERIMENTO DE REGULARIZAÇÃO EM 48 HORAS',
        paragraphs: [
          `Diante do exposto, NOTIFICA-SE a empresa para que, no prazo improrrogável de 48 (quarenta e oito) horas úteis a contar do recebimento desta, efetue a quitação integral das verbas rescisórias (mediante depósito/transferência para ${val(v, 'chavePix')}) e disponibilize o TRCT assinado, chave de movimentação do FGTS e requerimento do Seguro-Desemprego.`,
          'O atendimento no prazo ora concedido evitará a imediata formalização de denúncia junto ao Ministério do Trabalho, sindicato da categoria e propositura de reclamação trabalhista com acréscimo de multas legais, juros e correção monetária.',
        ],
      },
      {
        heading: '4. DISPOSIÇÕES FINAIS',
        paragraphs: [
          `${val(v, 'cidadeUf', 'Brasil')}, ${todayFormattedBR()}.`,
          'Notificação emitida para ciência formal e registro de tentativa amigável de solução extrajudicial.',
        ],
      },
    ],
    faq: [
      { q: 'A multa do art. 477 vale mesmo se o atraso for de 1 dia?', a: 'Sim. A jurisprudência trabalhista aplica a multa de um salário do empregado sempre que o pagamento ultrapassa o 10º dia corrido após o desligamento.' },
      { q: 'Posso cobrar mesmo se pedi demissão?', a: 'Sim. O prazo de 10 dias corridos vale tanto para demissão sem justa causa quanto para pedido de demissão.' },
      { q: 'Preciso de advogado para enviar esta notificação?', a: 'Não. A notificação extrajudicial pode ser enviada diretamente pelo próprio trabalhador por e-mail, WhatsApp ou Correios (AR).' },
      { q: 'E se a empresa parcelar sem meu consentimento?', a: 'O parcelamento unilateral sem previsão em norma coletiva não afasta o atraso legal nem a multa do art. 477 da CLT.' },
    ],
    relatedCalculatorIds: ['calculadora-de-rescisao-clt', 'estimativa-seguro-desemprego', 'calculo-fgts-acumulado'],
  },

  // 3. SOLICITAÇÃO DE ACORDO TRABALHISTA (ART. 484-A CLT)
  {
    slug: 'solicitacao-acordo-trabalhista-clt',
    title: 'Proposta Formal de Acordo Trabalhista (Art. 484-A CLT)',
    shortTitle: 'Proposta de Acordo CLT (484-A)',
    category: 'trabalhista',
    productId: 'documento_avulso_pdf',
    price: 7.9,
    badge: 'Demissão Consensual',
    seoTitle: 'Modelo de Solicitação de Acordo Trabalhista (Art. 484-A CLT) | PDF e Word',
    seoDescription: 'Formalize proposta de demissão por comum acordo conforme Art. 484-A da CLT (80% do FGTS, 20% de multa e 50% do aviso prévio). Gere em PDF e Word.',
    subtitle: 'Para propor ou formalizar desligamento em comum acordo dentro da lei trabalhista vigente.',
    benefits: [
      'Detalha as regras exatas do Art. 484-A da CLT (saque de 80% do FGTS e multa de 20%)',
      'Evita simulações ilegais de demissão ("devolver multa")',
      'Deixa claro que o acordo depende de concordância mútua das partes',
      'Formato executivo pronto para assinatura física ou Gov.br',
    ],
    checklist: [
      'Antes de assinar, confirme na nossa Calculadora de Rescisão CLT quanto você receberá na modalidade "Comum Acordo".',
      'Lembre-se que no acordo do art. 484-A não há direito ao Seguro-Desemprego.',
      'O acordo só tem validade se empregado e empresa concordarem livremente sem coação.',
      'Exija cópia assinada do termo de acordo e do TRCT homologado.',
    ],
    educationalSummary: 'Desde a Reforma Trabalhista, o artigo 484-A da CLT permite a extinção do contrato por mútuo acordo entre empregado e empregador. Nessa modalidade legal, o aviso prévio indenizado e a multa do FGTS são pagos pela metade (50% do aviso e 20% sobre o saldo do FGTS), e o trabalhador movimenta até 80% dos depósitos do FGTS, sem acesso ao Seguro-Desemprego.',
    previewClauseCount: 2,
    signatureLabels: { partyA: 'Empregado(a) Proponente', partyB: 'Empregador(a) / RH' },
    fields: [
      { id: 'empregadoNome', label: 'Nome do Empregado(a)', type: 'text', placeholder: 'Ex: Lucas Pereira Lima', required: true },
      { id: 'empregadoCpf', label: 'CPF do Empregado(a)', type: 'text', placeholder: '000.000.000-00', required: true },
      { id: 'cargo', label: 'Cargo Atual', type: 'text', placeholder: 'Ex: Vendedor Interno', required: true },
      { id: 'empresaNome', label: 'Nome da Empresa', type: 'text', placeholder: 'Ex: Nordeste Distribuidora S.A.', required: true },
      { id: 'dataPretendida', label: 'Data Sugerida de Desligamento', type: 'date', required: true },
      { id: 'observacoes', label: 'Condições / Transição de Atividades', type: 'textarea', placeholder: 'Ex: Disponibilidade para treinar substituto por 15 dias' },
      { id: 'cidadeUf', label: 'Cidade / UF', type: 'text', placeholder: 'Ex: Olinda/PE', required: true },
    ],
    exampleValues: {
      empregadoNome: 'Lucas Pereira Lima',
      empregadoCpf: '345.678.901-22',
      cargo: 'Analista de Logística',
      empresaNome: 'Nordeste Distribuidora S.A.',
      dataPretendida: '2026-12-28',
      observacoes: 'Compromisso de entrega de relatórios e repasse integral de rotinas à equipe.',
      cidadeUf: 'Olinda/PE',
    },
    renderSections: (v) => [
      {
        heading: '1. IDENTIFICAÇÃO E OBJETO',
        paragraphs: [
          `Eu, ${val(v, 'empregadoNome')}, CPF nº ${val(v, 'empregadoCpf')}, ocupante do cargo de ${val(v, 'cargo')} junto à ${val(v, 'empresaNome')}, apresento formalmente a presente PROPOSTA DE EXTINÇÃO DO CONTRATO DE TRABALHO POR MÚTUO ACORDO, nos termos do artigo 484-A da CLT.`,
        ],
      },
      {
        heading: '2. PARÂMETROS LEGAIS DO ACORDO (ART. 484-A DA CLT)',
        paragraphs: [
          'Caso haja concordância da empregadora, o encerramento contratual observará estritamente a legislação trabalhista vigente: pagamento pela metade do aviso prévio (se indenizado) e da indenização sobre o saldo do FGTS (20%), além da integralidade do saldo de salário, férias vencidas/proporcionais + 1/3 e 13º salário proporcional.',
          'O(A) empregado(a) declara ciência de que o acordo legal permite a movimentação de até 80% do saldo da conta vinculada do FGTS, não gerando direito ao ingresso no programa do Seguro-Desemprego (§ 2º do art. 484-A da CLT).',
        ],
      },
      {
        heading: '3. TRANSIÇÃO E DATA SUGERIDA',
        paragraphs: [
          `Sugere-se o encerramento do vínculo em ${fmtDateBR(v.dataPretendida)}.`,
          `Observações adicionais de transição: ${val(v, 'observacoes', 'Sem pendências operacionais adicionais.')}`,
        ],
      },
      {
        heading: '4. MANIFESTAÇÃO DE VONTADE',
        paragraphs: [
          `${val(v, 'cidadeUf', 'Brasil')}, ${todayFormattedBR()}.`,
          'Este documento produzirá efeitos jurídicos mediante assinatura de ambas as partes, atestando a plena liberdade de manifestação sem qualquer vício ou coação.',
        ],
      },
    ],
    faq: [
      { q: 'A empresa é obrigada a aceitar o acordo do art. 484-A?', a: 'Não. O acordo trabalhista exige vontade livre de ambas as partes — nem o empregado nem a empresa podem ser obrigados.' },
      { q: 'Posso receber Seguro-Desemprego nesse acordo?', a: 'Não. A lei prevê saque de até 80% do FGTS + multa de 20%, mas veda o benefício do Seguro-Desemprego.' },
      { q: 'Quanto recebo das férias e 13º?', a: 'Férias vencidas/proporcionais + 1/3, 13º proporcional e saldo de salário são pagos 100% integralmente.' },
      { q: 'Posso assinar digitalmente?', a: 'Sim, pode ser assinado em papel em 2 vias ou via assinatura eletrônica Gov.br.' },
    ],
    relatedCalculatorIds: ['calculadora-de-rescisao-clt', 'calculo-fgts-acumulado', 'calculadora-de-ferias-clt'],
  },

  // 4. RECIBO DE PAGAMENTO / DIÁRIA / ACERTO TRABALHISTA
  {
    slug: 'recibo-pagamento-salario-diaria',
    title: 'Recibo de Pagamento de Salário, Diária ou Acerto',
    shortTitle: 'Recibo de Salário / Diária',
    category: 'trabalhista',
    productId: 'documento_avulso_pdf',
    price: 7.9,
    badge: 'Uso Diário',
    seoTitle: 'Recibo de Pagamento de Diária e Salário Pronto (PDF e Word) | Brasil Calculadoras',
    seoDescription: 'Emita recibo formal de pagamento de diária, serviços eventuais ou acerto salarial com dados completos do pagador, beneficiário e quitação.',
    subtitle: 'Comprovante claro e seguro para quem paga ou recebe diárias, comissões, extras e acertos.',
    benefits: [
      'Evita cobranças duplicadas com discriminação clara do período e referência',
      'Campos prontos para forma de pagamento (PIX, dinheiro ou transferência)',
      'Assinatura de quem recebe e identificação de pagador',
      'Pronto para imprimir ou enviar pelo WhatsApp em PDF',
    ],
    checklist: [
      'Confira se a descrição especifica os dias trabalhados ou o período de referência.',
      'Anexe o comprovante bancário/PIX ao PDF para máxima segurança jurídica.',
      'Peça assinatura do recebedor no ato do pagamento se for em espécie.',
      'Guarde uma cópia por pelo menos 5 anos para comprovação fiscal e trabalhista.',
    ],
    educationalSummary: 'Todo pagamento feito em espécie ou referente a diárias, comissões, horas extras eventuais e acertos precisa de um recibo discriminado (art. 320 do Código Civil e art. 464 da CLT). Sem documento descrevendo exatamente o valor, a data e o período quitado, tanto quem paga quanto quem recebe fica exposto a divergências futuras.',
    previewClauseCount: 2,
    signatureLabels: { partyA: 'Beneficiário (Quem Recebeu)', partyB: 'Pagador / Contratante' },
    fields: [
      { id: 'pagadorNome', label: 'Nome / Empresa Pagadora', type: 'text', placeholder: 'Ex: Padaria Central Ltda', required: true },
      { id: 'pagadorDoc', label: 'CPF ou CNPJ do Pagador', type: 'text', placeholder: '00.000.000/0001-00', required: true },
      { id: 'recebedorNome', label: 'Nome de Quem Recebe', type: 'text', placeholder: 'Ex: José Roberto Alves', required: true },
      { id: 'recebedorDoc', label: 'CPF do Recebedor', type: 'text', placeholder: '000.000.000-00', required: true },
      { id: 'valor', label: 'Valor Pago (R$)', type: 'text', placeholder: 'Ex: 450,00', required: true },
      { id: 'referencia', label: 'Referência / Descrição dos Dias ou Serviço', type: 'textarea', placeholder: 'Ex: 3 diárias de atendimento nos dias 12, 13 e 14/12/2026', required: true },
      { id: 'formaPagamento', label: 'Forma de Pagamento', type: 'select', options: [{ value: 'PIX', label: 'Transferência via PIX' }, { value: 'Dinheiro', label: 'Dinheiro em espécie' }, { value: 'TED/Transferência', label: 'Transferência Bancária (TED/DOC)' }] },
      { id: 'cidadeUf', label: 'Cidade / UF', type: 'text', placeholder: 'Ex: Caruaru/PE', required: true },
    ],
    exampleValues: {
      pagadorNome: 'Mercadinho Boa Vista Ltda',
      pagadorDoc: '33.222.111/0001-44',
      recebedorNome: 'José Roberto Alves',
      recebedorDoc: '456.789.012-33',
      valor: '450,00',
      referencia: 'Pagamento referente a 3 (três) diárias avulsas de apoio logístico realizadas entre 18/12/2026 e 20/12/2026.',
      formaPagamento: 'PIX',
      cidadeUf: 'Caruaru/PE',
    },
    renderSections: (v) => [
      {
        heading: '1. DECLARAÇÃO DE RECEBIMENTO E VALOR',
        paragraphs: [
          `Eu, ${val(v, 'recebedorNome')}, inscrito(a) no CPF sob o nº ${val(v, 'recebedorDoc')}, DECLARO ter recebido nesta data de ${val(v, 'pagadorNome')}, CPF/CNPJ nº ${val(v, 'pagadorDoc')}, a importância líquida de ${fmtMoney(v.valor)}.`,
        ],
      },
      {
        heading: '2. DISCRIMINAÇÃO DA REFERÊNCIA',
        paragraphs: [
          `O valor acima especificado refere-se integralmente a: ${val(v, 'referencia')}.`,
          `Meio de pagamento utilizado: ${val(v, 'formaPagamento', 'PIX')}.`,
        ],
      },
      {
        heading: '3. QUITAÇÃO',
        paragraphs: [
          'Pelo presente recibo, dou plena, geral e irrevogável quitação exclusivamente quanto ao valor e à referência discriminados no item 2, nada mais tendo a reclamar sob o mesmo título após a efetiva compensação do pagamento.',
          `${val(v, 'cidadeUf', 'Brasil')}, ${todayFormattedBR()}.`,
        ],
      },
    ],
    faq: [
      { q: 'O recibo precisa de firma reconhecida?', a: 'Não é obrigatório para recibos comuns. A assinatura das partes e o comprovante bancário/PIX já garantem ótima validade probatória.' },
      { q: 'Posso usar este recibo para diárias ou freelancers?', a: 'Sim, basta especificar na referência os dias exatos e as atividades realizadas.' },
      { q: 'Para pagamento em PIX precisa de recibo?', a: 'Sim, pois o comprovante do banco mostra o valor e os nomes, mas não descreve o motivo do pagamento.' },
      { q: 'Posso gerar vários recibos no mês?', a: 'Sim! Com o Passe VIP 30 Dias você emite quantos recibos e contratos precisar.' },
    ],
    relatedCalculatorIds: ['calculadora-de-salario-liquido', 'diaria-freelancer', 'calculadora-de-horas-extras'],
  },

  // 5. CONTRATO DE COMPRA E VENDA DE VEÍCULO
  {
    slug: 'contrato-compra-venda-veiculo',
    title: 'Contrato de Compra e Venda de Veículo (À Vista ou Parcelado)',
    shortTitle: 'Contrato Compra e Venda Veículo',
    category: 'veiculos',
    productId: 'contrato_completo_pro',
    price: 9.9,
    badge: 'Alta Conversão',
    seoTitle: 'Contrato de Compra e Venda de Veículo PDF e Word (2026) | Brasil Calculadoras',
    seoDescription: 'Gere Contrato de Compra e Venda de Carro ou Moto com cláusulas de multas anteriores, transferência no Detran em 30 dias, garantia e parcelamento.',
    subtitle: 'Protege vendedor contra multas após a entrega e protege comprador contra dívidas/gravames ocultos.',
    benefits: [
      'Responsabilidade clara por multas, IPVA e licenciamento antes e após a entrega',
      'Prazo legal de 30 dias para transferência no DETRAN + multa por atraso',
      'Suporte para pagamento à vista, entrada + parcelas ou financiamento',
      'Inclui bloco para 2 testemunhas (força de título executivo)',
    ],
    checklist: [
      'Consulte placa/RENAVAM no Detran do seu estado antes de assinar para confirmar ausência de bloqueios judiciais.',
      'No ato da entrega do carro ou moto, preencha também o Termo de Entrega com data e hora exatas.',
      'O vendedor deve realizar o Comunicado de Venda no Detran/Cartório imediatamente após assinar o ATPV-e.',
      'Colha a assinatura de 2 testemunhas (ou assinem todos via Gov.br) para validade executiva.',
    ],
    educationalSummary: 'Vender ou comprar um veículo sem contrato assinado é uma das maiores fontes de dor de cabeça no Brasil: multas chegam no nome do antigo dono, ou débitos antigos surpreendem o comprador. Este contrato completo define exatamente o momento da tradição (data e hora da entrega), as condições de pagamento e as obrigações no DETRAN.',
    previewClauseCount: 3,
    signatureLabels: { partyA: 'Vendedor(a)', partyB: 'Comprador(a)', showWitnesses: true },
    fields: [
      { id: 'vendedorNome', label: 'Nome do Vendedor', type: 'text', placeholder: 'Ex: Marcos Antônio Ferreira', required: true },
      { id: 'vendedorCpf', label: 'CPF/CNPJ do Vendedor', type: 'text', placeholder: '000.000.000-00', required: true },
      { id: 'compradorNome', label: 'Nome do Comprador', type: 'text', placeholder: 'Ex: Juliana Mendes Rocha', required: true },
      { id: 'compradorCpf', label: 'CPF/CNPJ do Comprador', type: 'text', placeholder: '000.000.000-00', required: true },
      { id: 'veiculoDesc', label: 'Marca / Modelo / Ano / Cor', type: 'text', placeholder: 'Ex: Hyundai HB20 Comfort 1.0, 2022/2023, Prata', required: true },
      { id: 'placaRenavam', label: 'Placa / Chassi ou RENAVAM', type: 'text', placeholder: 'Ex: Placa ABC-1D23 | RENAVAM 00123456789', required: true },
      { id: 'valorTotal', label: 'Valor Total da Venda (R$)', type: 'text', placeholder: 'Ex: 58.000,00', required: true },
      { id: 'formaPagamento', label: 'Forma de Pagamento e Parcelas', type: 'textarea', placeholder: 'Ex: Entrada de R$ 28.000,00 via PIX na assinatura e 10 parcelas mensais de R$ 3.000,00 todo dia 10.', required: true },
      { id: 'cidadeUf', label: 'Cidade / UF do Foro', type: 'text', placeholder: 'Ex: Recife/PE', required: true },
    ],
    exampleValues: {
      vendedorNome: 'Marcos Antônio Ferreira',
      vendedorCpf: '111.222.333-44',
      compradorNome: 'Juliana Mendes Rocha',
      compradorCpf: '555.666.777-88',
      veiculoDesc: 'Hyundai HB20 Sense 1.0 Flex, Ano/Mod 2022/2023, Cor Prata',
      placaRenavam: 'Placa RTY-4E21 | RENAVAM 01234567890',
      valorTotal: '58.000,00',
      formaPagamento: 'Entrada de R$ 28.000,00 via transferência PIX no ato da assinatura e 10 (dez) parcelas mensais fixas de R$ 3.000,00 vencíveis todo dia 10.',
      cidadeUf: 'Recife/PE',
    },
    renderSections: (v) => [
      {
        heading: 'CLÁUSULA 1ª — DAS PARTES',
        paragraphs: [
          `VENDEDOR(A): ${val(v, 'vendedorNome')}, inscrito(a) no CPF/CNPJ sob o nº ${val(v, 'vendedorCpf')}.`,
          `COMPRADOR(A): ${val(v, 'compradorNome')}, inscrito(a) no CPF/CNPJ sob o nº ${val(v, 'compradorCpf')}.`,
        ],
      },
      {
        heading: 'CLÁUSULA 2ª — DO OBJETO (VEÍCULO)',
        paragraphs: [
          `O(A) VENDEDOR(A) vende ao(à) COMPRADOR(A), livre e desembaraçado de quaisquer ônus judiciais, penhoras ou gravames não declarados, o veículo: ${val(v, 'veiculoDesc')}, identificado por ${val(v, 'placaRenavam')}.`,
          'O(A) COMPRADOR(A) declara ter vistoriado o veículo pessoalmente, conhecendo seu estado de conservação mecânica, funilaria, quilometragem e pneus.',
        ],
      },
      {
        heading: 'CLÁUSULA 3ª — DO PREÇO E FORMA DE PAGAMENTO',
        paragraphs: [
          `O preço certo e ajustado para a presente venda é de ${fmtMoney(v.valorTotal)}, a ser quitado da seguinte forma: ${val(v, 'formaPagamento')}.`,
          'Em caso de pagamento parcelado, o atraso superior a 10 (dez) dias acarretará multa moratória de 2% (dois por cento), juros de 1% ao mês e vencimento antecipado das parcelas restantes, autorizando inclusive a busca e apreensão ou cobrança executiva.',
        ],
      },
      {
        heading: 'CLÁUSULA 4ª — DA POSSE, MULTAS E TRANSFERÊNCIA NO DETRAN',
        paragraphs: [
          'A partir da data e hora da entrega efetiva das chaves, todas as responsabilidades civis, criminais, administrativas e de trânsito (incluindo infrações, pontos na CNH, IPVA futuro e acidentes) passam exclusivamente ao(à) COMPRADOR(A).',
          'Todas as multas, impostos e encargos com fato gerador anterior à entrega do veículo são de exclusiva responsabilidade do(a) VENDEDOR(A), que se obriga a quitá-los para viabilizar a transferência.',
          'O(A) COMPRADOR(A) obriga-se a realizar a transferência de propriedade junto ao DETRAN no prazo legal de 30 (trinta) dias contados do preenchimento do ATPV-e/CRV, sob pena de multa contratual de 10% sobre o valor do negócio, além da comunicação imediata de venda pelo VENDEDOR(A).',
        ],
      },
      {
        heading: 'CLÁUSULA 5ª — DO FORO E DISPOSIÇÕES FINAIS',
        paragraphs: [
          `Para dirimir dúvidas oriundas deste instrumento, as partes elegem o foro da comarca de ${val(v, 'cidadeUf', 'domicílio do vendedor')}, renunciando a qualquer outro.`,
          `E, por estarem justas e contratadas, assinam o presente em 2 (duas) vias na presença de 2 (duas) testemunhas. ${val(v, 'cidadeUf', 'Brasil')}, ${todayFormattedBR()}.`,
        ],
      },
    ],
    faq: [
      { q: 'Esse contrato vale mesmo se o carro for financiado ou parcelado direto?', a: 'Sim. Há cláusula específica detalhando entrada, parcelas e penalidade em caso de atraso, além da validade de título executivo com 2 testemunhas.' },
      { q: 'Preciso ir ao cartório mesmo com o contrato?', a: 'O contrato protege o negócio entre as partes; para transferir o documento (ATPV-e) no Detran, siga também o procedimento digital do Detran ou reconhecimento em cartório.' },
      { q: 'Quem paga multas antigas que aparecerem depois?', a: 'Pela Cláusula 4ª, qualquer multa com data/hora anterior à entrega do veículo deve ser paga pelo vendedor.' },
      { q: 'Funciona para motos, utilitários e caminhões?', a: 'Perfeitamente! Basta informar marca, modelo, ano, placa e RENAVAM corretos.' },
    ],
    relatedCalculatorIds: ['financiamento-veiculo', 'move-brasil', 'depreciacao-fipe', 'ipva-estimado'],
  },

  // 6. RECIBO DE SINAL DE COMPRA DE VEÍCULO
  {
    slug: 'recibo-sinal-compra-veiculo',
    title: 'Recibo de Sinal / Reserva de Compra de Veículo (Arras)',
    shortTitle: 'Recibo de Sinal de Veículo',
    category: 'veiculos',
    productId: 'documento_avulso_pdf',
    price: 7.9,
    badge: 'Segurança na Negociação',
    seoTitle: 'Recibo de Sinal e Reserva de Veículo (Arras) em PDF e Word | Brasil Calculadoras',
    seoDescription: 'Formalize o pagamento de sinal (arras) para reservar carro ou moto com prazo de entrega, devolução em caso de defeito/bloqueio e quitação restante.',
    subtitle: 'Evite perder o sinal ou ter o carro vendido para outro durante o financiamento/vistoria.',
    benefits: [
      'Regido pelos arts. 417 a 420 do Código Civil (Arras Confirmatórias)',
      'Garante devolução do sinal se houver restrição oculta ou reprovação em vistoria',
      'Define data limite para pagamento do saldo restante',
      'Download imediato em PDF e Word',
    ],
    checklist: [
      'Só pague o sinal diretamente na conta bancária do proprietário que consta no documento do veículo (nunca para terceiros).',
      'Anexe o comprovante do PIX ao recibo assinado.',
      'Estabeleça prazo realista para aprovação do financiamento ou laudo cautelar.',
      'Use o Contrato de Compra e Venda definitivo no dia da entrega das chaves.',
    ],
    educationalSummary: 'Ao dar um valor de entrada/reserva (arras) para segurar um automóvel enquanto o financiamento é aprovado ou a vistoria cautelar é feita, um recibo formal protege o comprador de golpes e impede que o vendedor repasse o bem a terceiro antes do prazo.',
    previewClauseCount: 2,
    signatureLabels: { partyA: 'Vendedor(a) Recebedor', partyB: 'Comprador(a) Depositante' },
    fields: [
      { id: 'vendedorNome', label: 'Nome do Vendedor', type: 'text', placeholder: 'Ex: Roberto Carlos Dias', required: true },
      { id: 'vendedorCpf', label: 'CPF/CNPJ do Vendedor', type: 'text', placeholder: '000.000.000-00', required: true },
      { id: 'compradorNome', label: 'Nome do Comprador', type: 'text', placeholder: 'Ex: Fernanda Lima Torres', required: true },
      { id: 'compradorCpf', label: 'CPF do Comprador', type: 'text', placeholder: '000.000.000-00', required: true },
      { id: 'veiculo', label: 'Veículo e Placa', type: 'text', placeholder: 'Ex: Fiat Strada Volcano 2023 - Placa XYZ-9A87', required: true },
      { id: 'valorSinal', label: 'Valor do Sinal Pago (R$)', type: 'text', placeholder: 'Ex: 2.000,00', required: true },
      { id: 'valorTotal', label: 'Preço Combinado Total (R$)', type: 'text', placeholder: 'Ex: 92.000,00', required: true },
      { id: 'prazoSaldo', label: 'Data Limite para Pagamento do Saldo', type: 'date', required: true },
      { id: 'cidadeUf', label: 'Cidade / UF', type: 'text', placeholder: 'Ex: Jaboatão dos Guararapes/PE', required: true },
    ],
    exampleValues: {
      vendedorNome: 'Roberto Carlos Dias',
      vendedorCpf: '222.333.444-55',
      compradorNome: 'Fernanda Lima Torres',
      compradorCpf: '666.777.888-99',
      veiculo: 'Fiat Strada Volcano 1.3 2023 - Placa XYZ-9A87',
      valorSinal: '2.000,00',
      valorTotal: '92.000,00',
      prazoSaldo: '2026-12-30',
      cidadeUf: 'Jaboatão dos Guararapes/PE',
    },
    renderSections: (v) => [
      {
        heading: '1. RECIBO DE SINAL DE NEGÓCIO (ARRAS)',
        paragraphs: [
          `Recebi de ${val(v, 'compradorNome')}, CPF nº ${val(v, 'compradorCpf')}, a quantia de ${fmtMoney(v.valorSinal)} a título de SINAL E PRINCÍPIO DE PAGAMENTO (arras confirmatórias, arts. 417 a 420 do Código Civil) pela reserva e preferência de compra do veículo ${val(v, 'veiculo')}.`,
          `Vendedor(a) declarante: ${val(v, 'vendedorNome')}, CPF/CNPJ nº ${val(v, 'vendedorCpf')}.`,
        ],
      },
      {
        heading: '2. SALDO RESTANTE E PRAZO',
        paragraphs: [
          `O preço total ajustado do veículo é de ${fmtMoney(v.valorTotal)}, restando o saldo complementar após abatimento do sinal a ser quitado até o dia ${fmtDateBR(v.prazoSaldo)}, data prevista para assinatura do contrato definitivo e transferência no DETRAN.`,
        ],
      },
      {
        heading: '3. CONDIÇÕES DE DESISTÊNCIA OU RESTRIÇÃO OCULTA',
        paragraphs: [
          'Durante o prazo de reserva, o(a) Vendedor(a) compromete-se a retirar o veículo de venda para terceiros. Caso seja constatado bloqueio judicial, adulteração ou reprovação em vistoria cautelar por defeito oculto grave, o sinal deverá ser devolvido integralmente em até 24 horas.',
          `${val(v, 'cidadeUf', 'Brasil')}, ${todayFormattedBR()}.`,
        ],
      },
    ],
    faq: [
      { q: 'Se o vendedor desistir depois de receber o sinal, o que acontece?', a: 'Pelo art. 418 do Código Civil, quem recebeu as arras e desistiu injustificadamente deve devolvê-las mais o equivalente (em dobro).' },
      { q: 'E se o financiamento do comprador for negado?', a: 'Recomenda-se registrar por escrito se há devolução integral caso o banco não aprove o crédito; neste modelo há proteção clara para bloqueios e defeitos.' },
      { q: 'O sinal já desconta do preço total?', a: 'Sim, funciona como princípio de pagamento e é abatido do valor final.' },
      { q: 'Posso assinar no celular?', a: 'Sim, você pode baixar o PDF e assinar eletronicamente pelo Gov.br.' },
    ],
    relatedCalculatorIds: ['financiamento-veiculo', 'move-brasil', 'depreciacao-fipe'],
  },

  // 7. RECURSO DE MULTA DE TRÂNSITO (CTB)
  {
    slug: 'recurso-multa-transito-ctb',
    title: 'Defesa Prévia / Recurso de Multa de Trânsito (CTB)',
    shortTitle: 'Recurso de Multa de Trânsito',
    category: 'veiculos',
    productId: 'contrato_completo_pro',
    price: 9.9,
    badge: 'Defesa CTB',
    seoTitle: 'Modelo de Recurso de Multa de Trânsito CTB Pronto (PDF e Word) | Brasil Calculadoras',
    seoDescription: 'Gere Defesa Prévia ou Recurso à JARI fundamentado no CTB e Resoluções do CONTRAN contra multas de trânsito, radar e suspensão da CNH.',
    subtitle: 'Recurso administrativo estruturado com teses formais do CTB para protocolar no Detran/PRF/Órgão Autuador.',
    benefits: [
      'Estrutura oficial aceita por JARI, DETRAN, DER, DNIT e PRF',
      'Teses formais de nulidade (art. 280 e 281 CTB, notificação >30 dias, aferição do radar)',
      'Pedido expresso de efeito suspensivo / cancelamento dos pontos na CNH',
      'Pronto para upload no portal digital do órgão autuador ou protocolo físico',
    ],
    checklist: [
      'Verifique na notificação a data da infração e a data de expedição da notificação: se passou de 30 dias, há nulidade de pleno direito (art. 281, parágrafo único, II, CTB).',
      'Anexe cópia da CNH, CRLV do veículo e da Notificação de Autuação/Penalidade.',
      'Protocole dentro da data limite informada na notificação pelo site do DETRAN/SENATRAN ou Correios com AR.',
      'Enquanto o recurso está em julgamento, a multa não pode impedir o licenciamento nem somar pontos definitivos.',
    ],
    educationalSummary: 'Todo condutor tem direito constitucional ao contraditório e à ampla defesa administrativa (Defesa Prévia, JARI em 1ª instância e CETRAN em 2ª instância). Muitas autuações possuem vícios formais no Auto de Infração (art. 280 do CTB), ausência de sinalização adequada, inconsistência de dados ou atraso na expedição da notificação acima de 30 dias.',
    previewClauseCount: 2,
    signatureLabels: { partyA: 'Recorrente (Condutor/Proprietário)', partyB: 'Protocolo do Órgão (se físico)' },
    fields: [
      { id: 'recorrenteNome', label: 'Nome do Proprietário / Condutor', type: 'text', placeholder: 'Ex: Rafael Oliveira Santos', required: true },
      { id: 'recorrenteCpf', label: 'CPF e Nº da CNH', type: 'text', placeholder: 'Ex: CPF 000.000.000-00 | CNH 00000000000', required: true },
      { id: 'orgaoAutuador', label: 'Órgão Autuador / JARI', type: 'text', placeholder: 'Ex: DETRAN-PE / CTTU / PRF', required: true },
      { id: 'autoInfracao', label: 'Nº do Auto de Infração (AIT)', type: 'text', placeholder: 'Ex: AIT PE-12345678', required: true },
      { id: 'placaVeiculo', label: 'Placa e Modelo do Veículo', type: 'text', placeholder: 'Ex: VW Gol 1.0 - Placa KLM-2B34', required: true },
      { id: 'dataInfracao', label: 'Data da Suposta Infração', type: 'date', required: true },
      {
        id: 'motivoRecurso',
        label: 'Principal Fundamento / Tese de Defesa',
        type: 'select',
        options: [
          { value: 'inconsistencia', label: 'Erro / Inconsistência no Auto de Infração (Art. 281 CTB)' },
          { value: 'sinalizacao', label: 'Ausência ou Deficiência de Sinalização / Radar sem aferição' },
          { value: 'prazo_30', label: 'Notificação expedida após 30 dias da infração' },
          { value: 'merito', label: 'Fatos não condizentes / Caso fortuito ou emergência' },
        ],
      },
      { id: 'narrativa', label: 'Resumo dos Fatos (opcional — detalha sua defesa)', type: 'textarea', placeholder: 'Ex: No local não havia placa R-19 visível indicando o limite de velocidade.' },
      { id: 'cidadeUf', label: 'Cidade / UF', type: 'text', placeholder: 'Ex: Recife/PE', required: true },
    ],
    exampleValues: {
      recorrenteNome: 'Rafael Oliveira Santos',
      recorrenteCpf: 'CPF 333.444.555-66 | CNH 04567891234',
      orgaoAutuador: 'JARI do DETRAN-PE / Órgão Autuador',
      autoInfracao: 'AIT PE-99887766',
      placaVeiculo: 'VW Polo 1.0 TSI - Placa RTY-7G88',
      dataInfracao: '2026-11-20',
      motivoRecurso: 'sinalizacao',
      narrativa: 'Na data mencionada, não havia sinalização vertical regulamentar visível dentro da distância mínima exigida pela Resolução CONTRAN vigente antes do equipamento eletrônico.',
      cidadeUf: 'Recife/PE',
    },
    renderSections: (v) => {
      const teseMap: Record<string, string> = {
        inconsistencia: 'Verifica-se inconsistência formal no preenchimento do Auto de Infração de Trânsito (AIT), violando os requisitos obrigatórios previstos no art. 280 do Código de Trânsito Brasileiro (CTB), o que impõe o arquivamento imediato nos termos do art. 281, parágrafo único, inciso I, do CTB.',
        sinalizacao: 'Nos termos do art. 90, caput, do CTB, não serão aplicadas as sanções previstas no Código por inobservância à sinalização quando esta for insuficiente ou incorreta. Ademais, equipamentos medidores de velocidade exigem verificação metrológica válida pelo INMETRO (Resolução CONTRAN nº 798/2020), cuja comprovação requer-se desde já.',
        prazo_30: 'Conforme determina o art. 281, parágrafo único, inciso II, do CTB, o auto de infração será arquivado e seu registro julgado insubsistente se, no prazo máximo de trinta dias, não for expedida a notificação da autuação.',
        merito: 'As circunstâncias fáticas do caso demonstram ausência de dolo ou culpabilidade do condutor, prevalecendo a presunção de boa-fé e a necessidade de demonstração inequívoca da infração por parte da Administração Pública.',
      };
      return [
        {
          heading: '1. ENDEREÇAMENTO E IDENTIFICAÇÃO',
          paragraphs: [
            `ILUSTRÍSSIMO(A) SENHOR(A) PRESIDENTE DA JUNTA ADMINISTRATIVA DE RECURSOS DE INFRAÇÕES — ${val(v, 'orgaoAutuador')}.`,
            `RECORRENTE: ${val(v, 'recorrenteNome')}, ${val(v, 'recorrenteCpf')}.`,
            `VEÍCULO: ${val(v, 'placaVeiculo')} | AUTO DE INFRAÇÃO Nº: ${val(v, 'autoInfracao')} | DATA DA INFRAÇÃO: ${fmtDateBR(v.dataInfracao)}.`,
          ],
        },
        {
          heading: '2. DOS FATOS E TEMPESTIVIDADE',
          paragraphs: [
            `O(A) Recorrente foi notificado(a) acerca do Auto de Infração de Trânsito nº ${val(v, 'autoInfracao')}, supostamente lavrado em ${fmtDateBR(v.dataInfracao)}. O presente recurso é protocolado tempestivamente dentro do prazo legal constante na notificação, exercendo-se a garantia constitucional da ampla defesa (art. 5º, LV, da CF/88).`,
            `Esclarecimento fático específico: ${val(v, 'narrativa', 'Requer-se a revisão integral do auto de infração e de seus registros probatórios anexos.')}`,
          ],
        },
        {
          heading: '3. FUNDAMENTAÇÃO JURÍDICA (CTB E RESOLUÇÕES CONTRAN)',
          paragraphs: [
            teseMap[v.motivoRecurso || 'inconsistencia'] || teseMap.inconsistencia,
            'Adicionalmente, invoca-se o princípio da motivação dos atos administrativos (art. 50 da Lei nº 9.784/99) e a conversão em advertência por escrito (art. 267 do CTB) caso se trate de infração leve ou média e o condutor não seja reincidente na mesma infração nos últimos 12 meses.',
          ],
        },
        {
          heading: '4. DOS PEDIDOS',
          paragraphs: [
            'Diante do exposto, requer: (a) o recebimento e integral provimento do presente recurso para declarar a nulidade/insubsistência do Auto de Infração nº ' + val(v, 'autoInfracao') + ', cancelando a penalidade pecuniária e a pontuação na CNH; (b) subsidiariamente, a aplicação da advertência por escrito prevista no art. 267 do CTB, se cabível; (c) a concessão do efeito suspensivo caso não julgado no prazo legal (art. 285, § 3º, do CTB).',
            `${val(v, 'cidadeUf', 'Brasil')}, ${todayFormattedBR()}.`,
          ],
        },
      ];
    },
    faq: [
      { q: 'Preciso de advogado para recorrer de multa no Detran?', a: 'Não. O próprio motorista ou proprietário do veículo pode assinar e protocolar a defesa online pelo portal do Detran ou Senatran.' },
      { q: 'O recurso suspende os pontos enquanto não é julgado?', a: 'Sim. Enquanto o processo administrativo estiver em julgamento, os pontos e a multa ficam suspensos.' },
      { q: 'Funciona para Defesa Prévia e para Recurso à JARI?', a: 'Sim, o texto contempla as teses formais exigidas tanto na Defesa Prévia quanto na JARI.' },
      { q: 'Quais documentos devo anexar ao recurso?', a: 'Cópias da CNH, do documento do veículo (CRLV) e da notificação da multa recebida.' },
    ],
    relatedCalculatorIds: ['ipva-estimado', 'custo-km-rodado', 'consumo-combustivel'],
  },

  // 8. CONTRATO DE ALUGUEL RESIDENCIAL
  {
    slug: 'contrato-aluguel-residencial',
    title: 'Contrato de Aluguel Residencial Completo (Lei do Inquilinato)',
    shortTitle: 'Contrato de Aluguel Residencial',
    category: 'imobiliario',
    productId: 'contrato_completo_pro',
    price: 9.9,
    badge: 'Mais Vendido Imóveis',
    seoTitle: 'Contrato de Aluguel Residencial Simples PDF e Word (2026) | Brasil Calculadoras',
    seoDescription: 'Gere Contrato de Locação Residencial completo conforme a Lei 8.245/91 (prazo, caução/garantia, índice de reajuste IPCA/IGPM, multa e vistoria).',
    subtitle: 'Atualizado com a Lei do Inquilinato (Lei 8.245/91), com caução, reajuste e proteção contra inadimplência.',
    benefits: [
      'Cláusulas claras de prazo (30 meses ou ajustado), reajuste e multa proporcional',
      'Opções de garantia: Caução (até 3 aluguéis), Fiador ou Sem Garantia',
      'Responsabilidades por IPTU, condomínio, água, energia e reparos estruturais',
      'Pronto para assinatura com 2 testemunhas (título executivo extrajudicial)',
    ],
    checklist: [
      'Preencha também o Termo de Vistoria do Imóvel com fotos datadas antes de entregar as chaves.',
      'Se optar por caução em dinheiro, o limite legal máximo é de 3 meses de aluguel (art. 38, § 2º, Lei 8.245/91).',
      'Registre os números dos medidores de água e energia no dia da entrada do inquilino.',
      'Assine em 2 vias com 2 testemunhas ou assinatura digital Gov.br.',
    ],
    educationalSummary: 'Alugar uma casa, apartamento ou kitnet com modelo genérico da internet pode inviabilizar a cobrança rápida ou causar brigas sobre reformas, IPTU e devolução de caução. Este contrato aplica integralmente a Lei do Inquilinato (Lei nº 8.245/91) para proteger tanto o proprietário quanto o inquilino.',
    previewClauseCount: 3,
    signatureLabels: { partyA: 'Locador(a) / Proprietário(a)', partyB: 'Locatário(a) / Inquilino(a)', showWitnesses: true },
    fields: [
      { id: 'locadorNome', label: 'Nome do Locador (Proprietário)', type: 'text', placeholder: 'Ex: Antônio José da Silva', required: true },
      { id: 'locadorCpf', label: 'CPF/CNPJ do Locador', type: 'text', placeholder: '000.000.000-00', required: true },
      { id: 'locatarioNome', label: 'Nome do Locatário (Inquilino)', type: 'text', placeholder: 'Ex: Beatriz Almeida Costa', required: true },
      { id: 'locatarioCpf', label: 'CPF do Locatário', type: 'text', placeholder: '000.000.000-00', required: true },
      { id: 'enderecoImovel', label: 'Endereço Completo do Imóvel Alugado', type: 'textarea', placeholder: 'Ex: Rua das Flores, nº 120, Apto 302, Boa Viagem, Recife/PE', required: true },
      { id: 'valorAluguel', label: 'Valor Mensal do Aluguel (R$)', type: 'text', placeholder: 'Ex: 1.650,00', required: true },
      { id: 'diaVencimento', label: 'Dia de Vencimento Mensal', type: 'text', placeholder: 'Ex: dia 05 de cada mês', required: true },
      { id: 'prazoMeses', label: 'Prazo da Locação (meses)', type: 'text', placeholder: 'Ex: 30 meses (ou 12 meses)', required: true },
      { id: 'indiceReajuste', label: 'Índice de Reajuste Anual', type: 'select', options: [{ value: 'IPCA/IBGE', label: 'IPCA (IBGE) — mais usado atualmente' }, { value: 'IGP-M/FGV', label: 'IGP-M (FGV)' }] },
      { id: 'garantia', label: 'Garantia Locatícia', type: 'select', options: [{ value: 'caucao', label: 'Depósito Caução (até 3 aluguéis)' }, { value: 'sem_garantia', label: 'Sem Garantia (Locação Direta)' }, { value: 'fiador', label: 'Fiador / Seguro-Fiança' }] },
      { id: 'cidadeUf', label: 'Cidade / UF do Foro', type: 'text', placeholder: 'Ex: Recife/PE', required: true },
    ],
    exampleValues: {
      locadorNome: 'Antônio José da Silva',
      locadorCpf: '111.333.555-77',
      locatarioNome: 'Beatriz Almeida Costa',
      locatarioCpf: '222.444.666-88',
      enderecoImovel: 'Rua das Flores, nº 120, Apto 302, Boa Viagem, Recife/PE, CEP 51020-000',
      valorAluguel: '1.650,00',
      diaVencimento: '05',
      prazoMeses: '30',
      indiceReajuste: 'IPCA/IBGE',
      garantia: 'caucao',
      cidadeUf: 'Recife/PE',
    },
    renderSections: (v) => {
      const garantiaText =
        v.garantia === 'caucao'
          ? 'Como garantia das obrigações contratuais, o(a) LOCATÁRIO(A) presta depósito CAUÇÃO equivalente a até 3 (três) meses de aluguel, a ser restituído ao término da locação após comprovação de quitação integral de aluguéis, contas de consumo e entrega do imóvel no estado de vistoria.'
          : v.garantia === 'fiador'
            ? 'As partes ajustam garantia por meio de fiança idônea ou seguro-fiança vinculado ao presente instrumento, na forma dos arts. 37 e seguintes da Lei nº 8.245/91.'
            : 'Por acordo expresso entre as partes, a presente locação celebra-se sem exigência de garantia locatícia (art. 42 da Lei nº 8.245/91), aplicando-se os prazos legais de desocupação em caso de inadimplência.';
      return [
        {
          heading: 'CLÁUSULA 1ª — DAS PARTES E DO IMÓVEL OBJETO',
          paragraphs: [
            `LOCADOR(A): ${val(v, 'locadorNome')}, CPF/CNPJ nº ${val(v, 'locadorCpf')}.`,
            `LOCATÁRIO(A): ${val(v, 'locatarioNome')}, CPF nº ${val(v, 'locatarioCpf')}.`,
            `O(A) LOCADOR(A) dá em locação exclusivamente RESIDENCIAL ao(à) LOCATÁRIO(A) o imóvel situado à ${val(v, 'enderecoImovel')}. É proibida a sublocação ou cessão total ou parcial sem consentimento prévio e por escrito.`,
          ],
        },
        {
          heading: 'CLÁUSULA 2ª — DO PRAZO, VALOR E REAJUSTE',
          paragraphs: [
            `O prazo da presente locação é de ${val(v, 'prazoMeses', '30')} meses, iniciando-se na data de assinatura/entrega das chaves. Findo o prazo ajustado, caso o(a) LOCATÁRIO(A) permaneça no imóvel por mais de 30 dias sem oposição, a locação prorrogar-se-á por prazo indeterminado (art. 46 da Lei 8.245/91).`,
            `O aluguel mensal ajustado é de ${fmtMoney(v.valorAluguel)}, com vencimento todo dia ${val(v, 'diaVencimento', '05')} de cada mês, reajustado anualmente pela variação acumulada do índice ${val(v, 'indiceReajuste', 'IPCA/IBGE')}.`,
            'O atraso no pagamento sujeitará o valor devido a multa moratória de 10% (dez por cento), juros de 1% ao mês pro rata die e correção monetária.',
          ],
        },
        {
          heading: 'CLÁUSULA 3ª — DAS DESPESAS, CONSERVAÇÃO E GARANTIA',
          paragraphs: [
            'Caberá ao(à) LOCATÁRIO(A) o pagamento pontual das despesas de consumo individual (energia elétrica, água/esgoto, gás, internet), bem como das despesas ordinárias de condomínio e IPTU proporcional durante o período de ocupação.',
            'O(A) LOCATÁRIO(A) compromete-se a zelar pela conservação do imóvel, devolvendo-o nas mesmas condições recebidas (ressalvado o desgaste natural do uso), mediante Termo de Vistoria.',
            garantiaText,
          ],
        },
        {
          heading: 'CLÁUSULA 4ª — DA RESCISÃO ANTECIPADA E FORO',
          paragraphs: [
            'Caso o(a) LOCATÁRIO(A) devolva o imóvel antes do término do prazo determinado, incidirá multa compensatória equivalente a 3 (três) aluguéis vigentes, calculada de forma estritamente proporcional ao período que faltar para o encerramento do contrato (art. 4º da Lei 8.245/91).',
            `Fica eleito o foro da comarca de ${val(v, 'cidadeUf', 'localização do imóvel')} para dirimir eventuais controvérsias. ${val(v, 'cidadeUf', 'Brasil')}, ${todayFormattedBR()}.`,
          ],
        },
      ];
    },
    faq: [
      { q: 'Qual o melhor prazo para contrato de aluguel: 12 ou 30 meses?', a: 'A Lei do Inquilinato (art. 46) dá maior segurança jurídica de retomada ao proprietário em contratos de 30 meses. Contratos de 12 meses também são válidos, mas têm regras específicas de retomada (art. 47).' },
      { q: 'Qual o limite legal para depósito caução?', a: 'A lei limita a caução em dinheiro a no máximo 3 meses de aluguel.' },
      { q: 'Se o inquilino sair antes, a multa é inteira?', a: 'Não. Pelo art. 4º da Lei do Inquilinato, a multa deve ser reduzida proporcionalmente ao tempo restante de contrato.' },
      { q: 'O contrato vale sem ir ao cartório?', a: 'Sim! Com assinatura das partes e 2 testemunhas (ou Gov.br), o contrato tem plena validade jurídica.' },
    ],
    relatedCalculatorIds: ['reajuste-aluguel', 'alugar-vs-comprar', 'iptu-proporcional', 'valor-metro-quadrado'],
  },

  // 9. CONTRATO DE ALUGUEL COMERCIAL
  {
    slug: 'contrato-aluguel-comercial',
    title: 'Contrato de Aluguel Comercial / Ponto / Sala (Lei 8.245/91)',
    shortTitle: 'Contrato de Aluguel Comercial',
    category: 'imobiliario',
    productId: 'contrato_completo_pro',
    price: 9.9,
    badge: 'Empresas & Lojas',
    seoTitle: 'Contrato de Locação Comercial Pronta em PDF e Word (2026) | Brasil Calculadoras',
    seoDescription: 'Gere Contrato de Aluguel Comercial para lojas, salas, galpões e escritórios com regras de alvará, reformas, IPTU e reajuste anual.',
    subtitle: 'Modelo específico para lojas, salas comerciais, clínicas e galpões com cláusulas de alvará e adequação.',
    benefits: [
      'Autoriza exploração da atividade comercial com responsabilidade por alvará e bombeiros',
      'Regra clara sobre benfeitorias e adequações do ponto comercial',
      'Previsão de pagamento de IPTU, condomínio comercial e seguros',
      'Pronto para assinatura com 2 testemunhas em PDF e Word',
    ],
    checklist: [
      'Confira antes da assinatura se o zoneamento municipal permite a atividade (CNAE) desejada no imóvel.',
      'Registre por escrito quais benfeitorias ou reformas estruturais estão autorizadas pelo proprietário.',
      'Anexe laudo de vistoria com fotos do ponto comercial no estado inicial.',
      'Avalie o reajuste anual na nossa Calculadora de Reajuste de Aluguel.',
    ],
    educationalSummary: 'A locação não residencial (comercial) possui regras diferentes da locação residencial, especialmente quanto a reformas do ponto, obtenção de alvarás de funcionamento, licenças sanitárias e devolução de benfeitorias. Ter um contrato comercial claro evita litígios caros no encerramento do negócio.',
    previewClauseCount: 3,
    signatureLabels: { partyA: 'Locador(a)', partyB: 'Locatária (Empresa/Comerciante)', showWitnesses: true },
    fields: [
      { id: 'locadorNome', label: 'Locador (Proprietário)', type: 'text', placeholder: 'Ex: Imobiliária Recife Centro Ltda', required: true },
      { id: 'locadorDoc', label: 'CPF/CNPJ do Locador', type: 'text', placeholder: '00.000.000/0001-00', required: true },
      { id: 'locatarioNome', label: 'Locatário (Empresa ou MEI)', type: 'text', placeholder: 'Ex: Studio Beleza PE Ltda', required: true },
      { id: 'locatarioDoc', label: 'CNPJ/CPF do Locatário', type: 'text', placeholder: '00.000.000/0001-00', required: true },
      { id: 'imovelEndereco', label: 'Endereço da Sala / Loja / Ponto', type: 'textarea', placeholder: 'Ex: Av. Conde da Boa Vista, nº 500, Loja 04, Recife/PE', required: true },
      { id: 'ramoAtividade', label: 'Atividade Comercial Permitida', type: 'text', placeholder: 'Ex: Comércio varejista / Escritório de contabilidade', required: true },
      { id: 'valorAluguel', label: 'Aluguel Mensal (R$)', type: 'text', placeholder: 'Ex: 3.200,00', required: true },
      { id: 'prazoMeses', label: 'Prazo Contratual (meses)', type: 'text', placeholder: 'Ex: 36 meses', required: true },
      { id: 'cidadeUf', label: 'Cidade / UF', type: 'text', placeholder: 'Ex: Recife/PE', required: true },
    ],
    exampleValues: {
      locadorNome: 'Empreendimentos Boa Vista Ltda',
      locadorDoc: '44.555.666/0001-77',
      locatarioNome: 'Consultoria Digital Recife ME',
      locatarioDoc: '55.666.777/0001-88',
      imovelEndereco: 'Av. Conde da Boa Vista, nº 500, Sala 804, Recife/PE',
      ramoAtividade: 'Serviços de consultoria empresarial e escritório administrativo',
      valorAluguel: '3.200,00',
      prazoMeses: '36',
      cidadeUf: 'Recife/PE',
    },
    renderSections: (v) => [
      {
        heading: 'CLÁUSULA 1ª — PARTES E FINALIDADE COMERCIAL',
        paragraphs: [
          `LOCADOR(A): ${val(v, 'locadorNome')}, CPF/CNPJ nº ${val(v, 'locadorDoc')}.`,
          `LOCATÁRIA: ${val(v, 'locatarioNome')}, CPF/CNPJ nº ${val(v, 'locatarioDoc')}.`,
          `Objeto: imóvel comercial localizado à ${val(v, 'imovelEndereco')}, destinado exclusivamente à atividade de: ${val(v, 'ramoAtividade')}.`,
        ],
      },
      {
        heading: 'CLÁUSULA 2ª — PRAZO, ALUGUEL E REAJUSTE',
        paragraphs: [
          `Prazo determinado de ${val(v, 'prazoMeses', '36')} meses. O aluguel mensal é fixado em ${fmtMoney(v.valorAluguel)}, com reajuste anual pelo índice oficial (IPCA/IBGE) e vencimento todo dia 05.`,
          'O atraso no pagamento acarretará multa moratória de 10% e juros de 1% ao mês.',
        ],
      },
      {
        heading: 'CLÁUSULA 3ª — ALVARÁS, BENFEITORIAS E ENCARGOS',
        paragraphs: [
          'Caberá exclusivamente à LOCATÁRIA a obtenção e renovação de alvarás municipais, AVCB (Bombeiros), licenças sanitárias e adequações internas exigidas para o seu ramo comercial, além do pagamento de IPTU, condomínio, energia e água.',
          'Quaisquer benfeitorias úteis ou voluptuárias dependerão de autorização prévia por escrito do(a) LOCADOR(A) e incorporar-se-ão ao imóvel ao final da locação sem direito a retenção ou indenização, salvo acordo expresso em contrário.',
        ],
      },
      {
        heading: 'CLÁUSULA 4ª — RESCISÃO E FORO',
        paragraphs: [
          'Na devolução antecipada pela LOCATÁRIA incidirá multa compensatória proporcional ao tempo restante, na base de 3 (três) aluguéis vigentes (art. 4º da Lei 8.245/91).',
          `Foro da comarca de ${val(v, 'cidadeUf', 'localização do imóvel')}. ${val(v, 'cidadeUf', 'Brasil')}, ${todayFormattedBR()}.`,
        ],
      },
    ],
    faq: [
      { q: 'Quem paga a adequação de acessibilidade ou bombeiros na loja?', a: 'Em locação comercial, a responsabilidade pela adequação da atividade é geralmente do inquilino, salvo vício estrutural pré-existente do prédio.' },
      { q: 'O inquilino tem direito a indenização por reformas feitas?', a: 'A Lei do Inquilinato permite pactuar livremente a renúncia à indenização por benfeitorias (Súmula 335 do STJ), já contemplada nesta minuta.' },
      { q: 'Posso usar este contrato para MEI ou sala compartilhada?', a: 'Sim, basta informar o CNPJ do MEI ou CPF do profissional autônomo.' },
      { q: 'Qual o prazo para ter direito à renovatória comercial?', a: 'Pelo art. 51 da Lei 8.245/91, a ação renovatória exige contrato escrito de no mínimo 5 anos (ou somatório ininterrupto de 5 anos).' },
    ],
    relatedCalculatorIds: ['reajuste-aluguel', 'iptu-proporcional', 'ponto-de-equilibrio-venda', 'calculadora-das-mei'],
  },

  // 10. TERMO DE VISTORIA DE IMÓVEL
  {
    slug: 'termo-vistoria-imovel',
    title: 'Termo de Vistoria de Imóvel (Entrada e Devolução de Chaves)',
    shortTitle: 'Termo de Vistoria de Imóvel',
    category: 'imobiliario',
    productId: 'documento_avulso_pdf',
    price: 7.9,
    badge: 'Complemento Aluguel',
    seoTitle: 'Termo de Vistoria de Imóvel Pronto em PDF e Word | Brasil Calculadoras',
    seoDescription: 'Documente pintura, pisos, elétrica, hidráulica, chaves e leituras de água/luz na entrada ou saída de inquilino com validade na Lei do Inquilinato.',
    subtitle: 'Checklist detalhado por ambiente + registro dos medidores de luz, água, gás e chaves entregues.',
    benefits: [
      'Protege a caução do inquilino e comprova o estado real ao proprietário',
      'Registra medidores de energia, água e quantidade exata de chaves',
      'Serve tanto para vistoria inicial quanto para entrega final das chaves',
      'Imprima e preencha junto no local ou anexe fotos ao arquivo Word',
    ],
    checklist: [
      'Faça fotos e vídeos com data visível de cada cômodo, principalmente paredes, portas, torneiras e quadro elétrico.',
      'Anote exatamente as leituras dos medidores de energia e água para não pagar consumo do ocupante anterior/posterior.',
      'O prazo padrão para contestar itens ocultos após a entrada costuma ser de 5 a 10 dias.',
      'Assinem ambas as partes em duas vias junto ao contrato de locação.',
    ],
    educationalSummary: 'O artigo 22, V, e o artigo 23, III, da Lei do Inquilinato exigem a entrega e a restituição do imóvel no estado em que foi recebido. Sem o Termo de Vistoria assinado, é praticamente impossível comprovar danos na pintura, vidros ou instalações ao fim do aluguel.',
    previewClauseCount: 2,
    signatureLabels: { partyA: 'Locador(a) / Vistoriador(a)', partyB: 'Locatário(a)' },
    fields: [
      { id: 'tipoVistoria', label: 'Tipo de Vistoria', type: 'select', options: [{ value: 'ENTRADA (Início da Locação)', label: 'Vistoria de Entrada (Entrega de Chaves)' }, { value: 'SAÍDA (Devolução de Chaves)', label: 'Vistoria de Saída (Encerramento)' }] },
      { id: 'locadorNome', label: 'Nome do Proprietário / Imobiliária', type: 'text', placeholder: 'Ex: Maria Aparecida Lima', required: true },
      { id: 'locatarioNome', label: 'Nome do Inquilino', type: 'text', placeholder: 'Ex: Pedro Henrique Costa', required: true },
      { id: 'enderecoImovel', label: 'Endereço do Imóvel', type: 'text', placeholder: 'Ex: Rua Aurora, 400, Apto 101', required: true },
      { id: 'medidores', label: 'Leitura dos Medidores (Energia / Água / Gás)', type: 'text', placeholder: 'Ex: Luz CELPE 014520 kWh | Água COMPESA 00842 m³', required: true },
      { id: 'chaves', label: 'Chaves / Controles Entregues', type: 'text', placeholder: 'Ex: 2 chaves da porta social, 1 chave do portão, 1 tag de garagem', required: true },
      { id: 'estadoGeral', label: 'Estado de Pintura, Pisos, Portas e Instalações', type: 'textarea', placeholder: 'Ex: Pintura nova branca sem manchas; cerâmica íntegra; 2 torneiras e chuveiro funcionando sem vazamentos.', required: true },
      { id: 'cidadeUf', label: 'Cidade / UF', type: 'text', placeholder: 'Ex: Recife/PE', required: true },
    ],
    exampleValues: {
      tipoVistoria: 'ENTRADA (Início da Locação)',
      locadorNome: 'Maria Aparecida Lima',
      locatarioNome: 'Pedro Henrique Costa',
      enderecoImovel: 'Rua da Aurora, nº 400, Apto 101, Santo Amaro, Recife/PE',
      medidores: 'Energia: 014.520 kWh | Água: 00.842 m³',
      chaves: '2 chaves tetra da porta principal, 1 chave da área de serviço e 1 controle remoto da garagem',
      estadoGeral: 'Pintura látex branca em ótimo estado; janelas e fechaduras funcionando normalmente; pias e registros sem vazamentos; tomadas testadas.',
      cidadeUf: 'Recife/PE',
    },
    renderSections: (v) => [
      {
        heading: '1. IDENTIFICAÇÃO DA VISTORIA E IMÓVEL',
        paragraphs: [
          `MODALIDADE: TERMO DE VISTORIA DE ${val(v, 'tipoVistoria', 'ENTRADA')}.`,
          `LOCADOR(A): ${val(v, 'locadorNome')} | LOCATÁRIO(A): ${val(v, 'locatarioNome')}.`,
          `IMÓVEL VISTORIADO: ${val(v, 'enderecoImovel')}.`,
        ],
      },
      {
        heading: '2. MEDIDORES DE CONSUMO E CHAVES',
        paragraphs: [
          `Leituras apuradas no ato: ${val(v, 'medidores')}.`,
          `Relação de chaves e acessórios entregues/devolvidos: ${val(v, 'chaves')}.`,
        ],
      },
      {
        heading: '3. LAUDO DESCRITIVO DE CONSERVAÇÃO',
        paragraphs: [
          `Descrição geral das condições de pintura, pisos, esquadrias, hidráulica e elétrica: ${val(v, 'estadoGeral')}.`,
          'Fica assegurado o prazo de até 5 (cinco) dias úteis após o recebimento das chaves para comunicação por escrito de eventuais vícios ocultos não perceptíveis na vistoria visual imediata (em caso de entrada).',
          `${val(v, 'cidadeUf', 'Brasil')}, ${todayFormattedBR()}.`,
        ],
      },
    ],
    faq: [
      { q: 'Posso usar este termo na entrega de chaves ao sair?', a: 'Sim! Basta selecionar "Vistoria de Saída" no formulário que o documento documenta a devolução final e libera a caução.' },
      { q: 'Fotos têm valor junto com o termo?', a: 'Muita validade. Envie as fotos para o WhatsApp/e-mail da outra parte no mesmo dia da assinatura.' },
      { q: 'Desgaste natural pode ser cobrado do inquilino?', a: 'Não. A lei determina devolver no mesmo estado, ressalvadas as deteriorações decorrentes do uso normal.' },
      { q: 'Funciona para imóveis mobiliados?', a: 'Sim, basta listar os móveis e eletrodomésticos no campo de estado geral.' },
    ],
    relatedCalculatorIds: ['reajuste-aluguel', 'iptu-proporcional', 'valor-metro-quadrado'],
  },

  // 11. NOTIFICAÇÃO DE REAJUSTE OU DESOCUPAÇÃO DE ALUGUEL
  {
    slug: 'notificacao-reajuste-desocupacao-aluguel',
    title: 'Notificação de Desocupação ou Reajuste de Aluguel',
    shortTitle: 'Aviso de Saída / Reajuste Aluguel',
    category: 'imobiliario',
    productId: 'documento_avulso_pdf',
    price: 7.9,
    badge: 'Lei 8.245/91',
    seoTitle: 'Aviso Prévio de Desocupação de Imóvel ou Reajuste (PDF e Word) | Brasil Calculadoras',
    seoDescription: 'Comunique formalmente a saída do imóvel em 30 dias (evitando multa de 1 mês de aluguel) ou notifique o reajuste anual pelo IPCA/IGPM.',
    subtitle: 'Evite pagar 1 mês extra de aluguel na saída cumprindo o aviso formal de 30 dias previsto na lei.',
    benefits: [
      'Cobre tanto o aviso prévio do inquilino (Art. 6º Lei 8.245/91) quanto pedido de retomada/reajuste',
      'Evita cobrança de 1 mês adicional de aluguel por falta de aviso prévio escrito',
      'Agenda data e horário para vistoria de saída e devolução das chaves',
      'Download instantâneo em PDF e Word editável',
    ],
    checklist: [
      'Se você é o inquilino e o contrato está por prazo indeterminado, envie este aviso com no mínimo 30 dias de antecedência.',
      'Guarde o comprovante de envio no WhatsApp/e-mail ou protocole via Carta com AR.',
      'Antes de notificar o reajuste, confirme o índice exato na Calculadora de Reajuste de Aluguel.',
      'Agende a vistoria final no último dia para receber o termo de entrega de chaves.',
    ],
    educationalSummary: 'Pelo art. 6º da Lei do Inquilinato, o inquilino que sai de um contrato por prazo indeterminado precisa avisar o proprietário com 30 dias de antecedência; se não avisar formalmente, o locador pode cobrar a quantia correspondente a 1 mês de aluguel e encargos. Esta notificação formaliza o aviso de forma incontestável.',
    previewClauseCount: 2,
    signatureLabels: { partyA: 'Notificante', partyB: 'Ciência do Destinatário (opcional)' },
    fields: [
      {
        id: 'finalidade',
        label: 'Objetivo da Notificação',
        type: 'select',
        options: [
          { value: 'saida_inquilino', label: 'Inquilino avisando desocupação do imóvel (30 dias)' },
          { value: 'retomada_locador', label: 'Proprietário solicitando desocupação (prazo indeterminado)' },
          { value: 'reajuste_anual', label: 'Notificação formal de reajuste anual do aluguel' },
        ],
      },
      { id: 'remetenteNome', label: 'Seu Nome Completo (Quem Notifica)', type: 'text', placeholder: 'Ex: Camila Ferreira Dias', required: true },
      { id: 'destinatarioNome', label: 'Nome do Destinatário (Locador ou Inquilino)', type: 'text', placeholder: 'Ex: José Carlos Martins', required: true },
      { id: 'enderecoImovel', label: 'Endereço do Imóvel', type: 'text', placeholder: 'Ex: Rua Sete de Setembro, 210, Apto 404', required: true },
      { id: 'dataReferencia', label: 'Data Prevista de Entrega / Vigência', type: 'date', required: true },
      { id: 'detalhesValor', label: 'Novo Valor ou Observação de Vistoria/Caução', type: 'text', placeholder: 'Ex: Sugiro vistoria às 10h; restituição da caução após quitação.' },
      { id: 'cidadeUf', label: 'Cidade / UF', type: 'text', placeholder: 'Ex: Recife/PE', required: true },
    ],
    exampleValues: {
      finalidade: 'saida_inquilino',
      remetenteNome: 'Camila Ferreira Dias',
      destinatarioNome: 'José Carlos Martins',
      enderecoImovel: 'Rua Sete de Setembro, nº 210, Apto 404, Recife/PE',
      dataReferencia: '2027-01-31',
      detalhesValor: 'Solicito agendamento da vistoria de saída e conferência das últimas contas para devolução da caução.',
      cidadeUf: 'Recife/PE',
    },
    renderSections: (v) => {
      const f = v.finalidade || 'saida_inquilino';
      const corpo =
        f === 'retomada_locador'
          ? `Na qualidade de LOCADOR(A) do imóvel situado à ${val(v, 'enderecoImovel')}, encontrando-se o contrato vigente por prazo indeterminado, NOTIFICO Vossa Senhoria para que proceda à desocupação voluntária do imóvel no prazo legal de 30 (trinta) dias, até a data de ${fmtDateBR(v.dataReferencia)}, nos termos do art. 46, § 2º, da Lei nº 8.245/91.`
          : f === 'reajuste_anual'
            ? `Nos termos da cláusula de reajuste anual prevista no contrato de locação do imóvel situado à ${val(v, 'enderecoImovel')}, comunico formalmente a aplicação da atualização monetária anual prevista no contrato, passando a vigorar a partir de ${fmtDateBR(v.dataReferencia)}.`
            : `Na qualidade de LOCATÁRIO(A) do imóvel situado à ${val(v, 'enderecoImovel')}, venho cumprir o aviso prévio legal de 30 (trinta) dias previsto no art. 6º da Lei nº 8.245/91, comunicando minha intenção de rescindir a locação e entregar as chaves em ${fmtDateBR(v.dataReferencia)}.`;
      return [
        {
          heading: '1. NOTIFICAÇÃO FORMAL (LEI Nº 8.245/91)',
          paragraphs: [
            `DE: ${val(v, 'remetenteNome')} | PARA: ${val(v, 'destinatarioNome')}.`,
            corpo,
          ],
        },
        {
          heading: '2. PROVIDÊNCIAS E VISTORIA',
          paragraphs: [
            `Detalhes e solicitação complementar: ${val(v, 'detalhesValor', 'Solicita-se a confirmação do recebimento desta notificação e alinhamento de data/horário para vistoria e entrega de chaves.')}`,
            `${val(v, 'cidadeUf', 'Brasil')}, ${todayFormattedBR()}.`,
          ],
        },
      ];
    },
    faq: [
      { q: 'O aviso de 30 dias evita a multa contratual se o contrato ainda estiver no prazo?', a: 'Não. Se você está saindo antes de terminar o prazo determinado (ex.: 12º mês de um contrato de 30 meses), incide a multa proporcional. O aviso de 30 dias evita a cobrança de 1 aluguel extra nos contratos por prazo indeterminado.' },
      { q: 'O proprietário pode negar o aviso de saída?', a: 'Não, é direito do inquilino devolver o imóvel mediante aviso formal.' },
      { q: 'Vale enviar pelo WhatsApp?', a: 'Sim, especialmente se for o canal habitual de comunicação com o proprietário ou imobiliária.' },
      { q: 'Posso usar para notificar o novo valor do aluguel?', a: 'Sim! Selecione a opção "Notificação formal de reajuste anual".' },
    ],
    relatedCalculatorIds: ['reajuste-aluguel', 'iptu-proporcional', 'alugar-vs-comprar'],
  },

  // 12. CONTRATO DE PRESTAÇÃO DE SERVIÇOS PJ / MEI
  {
    slug: 'contrato-prestacao-servicos-pj-mei',
    title: 'Contrato de Prestação de Serviços (PJ / MEI / Freelancer)',
    shortTitle: 'Contrato Prestação de Serviços',
    category: 'negocios',
    productId: 'contrato_completo_pro',
    price: 9.9,
    badge: 'Essencial PJ & MEI',
    seoTitle: 'Contrato de Prestação de Serviços PJ/MEI Pronto em PDF e Word (2026)',
    seoDescription: 'Gere Contrato de Prestação de Serviços para MEI, PJ ou autônomos com escopo, prazo, pagamento, multa por atraso, sigilo e ausência de vínculo CLT.',
    subtitle: 'Protege o prestador contra calote e protege o contratante garantindo entrega, sigilo e autonomia PJ.',
    benefits: [
      'Cláusula expressa de autonomia técnica e ausência de vínculo empregatício (art. 442-B CLT)',
      'Define escopo exato, prazo de entrega e limite de alterações/revisões',
      'Multa automática por atraso no pagamento ou cancelamento imotivado',
      'Bloco de confidencialidade (LGPD) e 2 testemunhas (força executiva)',
    ],
    checklist: [
      'Descreva o escopo com clareza para evitar pedidos extras fora do combinado ("já que você está aí...").',
      'Para projetos maiores, divida o pagamento em sinal de início (ex.: 40%) + entrega final (60%).',
      'Se você é MEI, lembre-se de emitir a NFS-e conforme a legislação do seu município.',
      'Use nossa Calculadora CLT vs PJ ou DAS MEI para validar sua margem líquida.',
    ],
    educationalSummary: 'Prestar ou contratar serviços de tecnologia, marketing, consultoria, reformas, design ou manutenção sem contrato escrito gera dois grandes riscos: calote/escopo infinito para quem trabalha e risco trabalhista para quem contrata. Este contrato equilibra ambas as pontas em formato executivo profissional.',
    previewClauseCount: 3,
    signatureLabels: { partyA: 'Contratado(a) / Prestador(a)', partyB: 'Contratante / Cliente', showWitnesses: true },
    fields: [
      { id: 'prestadorNome', label: 'Nome / Razão Social do Prestador (MEI/PJ)', type: 'text', placeholder: 'Ex: Soluções Digitais Silva ME', required: true },
      { id: 'prestadorDoc', label: 'CNPJ ou CPF do Prestador', type: 'text', placeholder: '00.000.000/0001-00', required: true },
      { id: 'contratanteNome', label: 'Nome / Razão Social do Cliente', type: 'text', placeholder: 'Ex: Clínica Bem Estar Ltda', required: true },
      { id: 'contratanteDoc', label: 'CNPJ ou CPF do Cliente', type: 'text', placeholder: '00.000.000/0001-00', required: true },
      { id: 'escopo', label: 'Descrição Detalhada dos Serviços Contratados', type: 'textarea', placeholder: 'Ex: Desenvolvimento de site institucional responsivo em 5 páginas, configuração de domínio e SEO básico.', required: true },
      { id: 'valorTotal', label: 'Valor Total / Mensalidade (R$)', type: 'text', placeholder: 'Ex: 3.500,00', required: true },
      { id: 'formaPagamento', label: 'Condições e Prazo de Pagamento', type: 'text', placeholder: 'Ex: 50% na assinatura via PIX e 50% na entrega final', required: true },
      { id: 'prazoExecucao', label: 'Prazo de Execução / Vigência', type: 'text', placeholder: 'Ex: 20 dias úteis (ou 12 meses)', required: true },
      { id: 'cidadeUf', label: 'Cidade / UF do Foro', type: 'text', placeholder: 'Ex: Recife/PE', required: true },
    ],
    exampleValues: {
      prestadorNome: 'Soluções Digitais Silva ME',
      prestadorDoc: '41.234.567/0001-89',
      contratanteNome: 'Clínica Bem Estar Ltda',
      contratanteDoc: '21.987.654/0001-10',
      escopo: 'Criação e implantação de identidade visual, landing page institucional com formulário de agendamento e integração com Google Analytics.',
      valorTotal: '3.500,00',
      formaPagamento: '50% via PIX no início dos trabalhos e 50% na aprovação final da entrega.',
      prazoExecucao: '20 dias úteis a contar do pagamento inicial',
      cidadeUf: 'Recife/PE',
    },
    renderSections: (v) => [
      {
        heading: 'CLÁUSULA 1ª — QUALIFICAÇÃO DAS PARTES',
        paragraphs: [
          `CONTRATADO(A): ${val(v, 'prestadorNome')}, inscrito(a) no CPF/CNPJ sob o nº ${val(v, 'prestadorDoc')}.`,
          `CONTRATANTE: ${val(v, 'contratanteNome')}, inscrito(a) no CPF/CNPJ sob o nº ${val(v, 'contratanteDoc')}.`,
        ],
      },
      {
        heading: 'CLÁUSULA 2ª — DO OBJETO E ESCOPO',
        paragraphs: [
          `O(A) CONTRATADO(A) compromete-se a executar os seguintes serviços especializados com autonomia técnica: ${val(v, 'escopo')}.`,
          'Serviços não expressamente listados neste escopo serão objeto de orçamento complementar e termo aditivo, não estando inclusos no valor pactuado.',
        ],
      },
      {
        heading: 'CLÁUSULA 3ª — DO PREÇO, PRAZO E INADIMPLÊNCIA',
        paragraphs: [
          `Pelos serviços descritos, o(a) CONTRATANTE pagará o valor de ${fmtMoney(v.valorTotal)}, nas seguintes condições: ${val(v, 'formaPagamento')}.`,
          `O prazo estimado para entrega/vigência é de ${val(v, 'prazoExecucao')}, condicionando-se à entrega tempestiva dos materiais e aprovações pelo(a) CONTRATANTE.`,
          'O atraso no pagamento de qualquer parcela incidirá em multa de 2% (dois por cento), juros moratórios de 1% ao mês e suspensão automática das entregas até regularização.',
        ],
      },
      {
        heading: 'CLÁUSULA 4ª — AUTONOMIA, CONFIDENCIALIDADE E RESCISÃO',
        paragraphs: [
          'As partes declaram expressamente que a relação é estritamente civil/empresarial (art. 593 e seguintes do Código Civil e art. 442-B da CLT), inexistindo subordinação jurídica, controle de ponto ou vínculo empregatício.',
          'Ambas as partes comprometem-se a manter sigilo sobre dados estratégicos e pessoais trocados durante o projeto, observando a LGPD (Lei nº 13.709/2018).',
          `Na rescisão imotivada antes da conclusão, a parte que der causa arcará com os serviços já executados proporcionalmente e multa compensatória de 20% sobre o saldo remanescente. Foro: ${val(v, 'cidadeUf', 'domicílio do contratado')}. ${val(v, 'cidadeUf', 'Brasil')}, ${todayFormattedBR()}.`,
        ],
      },
    ],
    faq: [
      { q: 'MEI pode assinar este contrato normalmente?', a: 'Sim! Basta colocar a Razão Social e o CNPJ do seu MEI.' },
      { q: 'Esse contrato serve para trabalho recorrente mensal (retainer)?', a: 'Sim. Informe no valor que se trata de mensalidade e coloque "12 meses" no prazo.' },
      { q: 'Se o cliente cancelar no meio do serviço?', a: 'O contrato garante o recebimento proporcional do que já foi executado + multa de 20% sobre o saldo restante.' },
      { q: 'Posso editar as cláusulas depois de baixar?', a: 'Sim, além do PDF pronto você recebe o arquivo Word (.doc) 100% editável.' },
    ],
    relatedCalculatorIds: ['clt-pj', 'calculadora-das-mei', 'diaria-freelancer', 'margem-lucro'],
  },

  // 13. ORÇAMENTO PROFISSIONAL EM PDF (COM CHAVE PIX)
  {
    slug: 'orcamento-profissional-pdf',
    title: 'Gerador de Orçamento Profissional em PDF (com Chave PIX)',
    shortTitle: 'Orçamento Profissional PDF',
    category: 'negocios',
    productId: 'documento_avulso_pdf',
    price: 7.9,
    badge: 'Autônomos & MEIs',
    seoTitle: 'Gerador de Orçamento Profissional em PDF com Chave PIX | Brasil Calculadoras',
    seoDescription: 'Crie Orçamento Profissional em PDF e Word para enviar no WhatsApp do cliente com itens detalhados, prazo de validade, garantia e sua Chave PIX.',
    subtitle: 'Pare de mandar orçamento solto em mensagem de texto: feche mais serviços com PDF profissional e Chave PIX.',
    benefits: [
      'Layout limpo com dados da sua empresa/profissão e validade da proposta',
      'Destaca sua Chave PIX e condições de parcelamento para fechar na hora',
      'Inclui campo de aceite do cliente e termo de garantia dos serviços',
      'Gera PDF pronto para WhatsApp + Word editável',
    ],
    checklist: [
      'Envie o orçamento sempre em PDF no WhatsApp — clientes percebem muito mais profissionalismo e aprovam mais rápido.',
      'Defina validade curta (ex.: 7 dias) para evitar que o cliente volte meses depois cobrando o mesmo preço dos materiais.',
      'Confira sua margem de lucro e custos antes de enviar na Calculadora de Margem de Lucro.',
      'Quando o cliente aprovar, formalize também o Contrato de Prestação de Serviços.',
    ],
    educationalSummary: 'Prestadores de serviço (eletricistas, pedreiros, técnicos de ar-condicionado, designers, oficinas, marceneiros e consultores) perdem vendas todos os dias enviando preços soltos no WhatsApp. Um orçamento em PDF padronizado com validade, garantia e Chave PIX aumenta imediatamente a confiança e a taxa de aprovação do cliente.',
    previewClauseCount: 2,
    signatureLabels: { partyA: 'Responsável pelo Orçamento', partyB: 'De Acordo / Aprovação do Cliente' },
    fields: [
      { id: 'empresaNome', label: 'Seu Nome / Nome Fantasia da Empresa', type: 'text', placeholder: 'Ex: Climatização Express Recife', required: true },
      { id: 'empresaContato', label: 'Seu Telefone / WhatsApp e CPF/CNPJ', type: 'text', placeholder: 'Ex: (81) 99999-0000 | CNPJ 00.000.000/0001-00', required: true },
      { id: 'clienteNome', label: 'Nome do Cliente / Empresa', type: 'text', placeholder: 'Ex: Condomínio Residencial Atlântico', required: true },
      { id: 'itens', label: 'Descrição dos Serviços / Materiais / Itens', type: 'textarea', placeholder: 'Ex: 1) Instalação de 2 aparelhos Split 12.000 BTUs - R$ 900,00 | 2) Suportes e tubulação de cobre 4m - R$ 380,00', required: true },
      { id: 'valorTotal', label: 'Valor Total do Orçamento (R$)', type: 'text', placeholder: 'Ex: 1.280,00', required: true },
      { id: 'validade', label: 'Validade da Proposta', type: 'text', placeholder: 'Ex: 7 dias corridos', required: true },
      { id: 'garantia', label: 'Prazo de Garantia e Prazo de Execução', type: 'text', placeholder: 'Ex: Execução em 1 dia útil | Garantia de 90 dias sobre a mão de obra', required: true },
      { id: 'chavePix', label: 'Sua Chave PIX e Condições de Pagamento', type: 'text', placeholder: 'Ex: 50% sinal + 50% na entrega | Chave PIX CNPJ 00.000.000/0001-00', required: true },
      { id: 'cidadeUf', label: 'Cidade / UF', type: 'text', placeholder: 'Ex: Recife/PE', required: true },
    ],
    exampleValues: {
      empresaNome: 'Climatização Express Recife',
      empresaContato: 'WhatsApp (81) 99999-0000 | CNPJ 38.111.222/0001-55',
      clienteNome: 'Condomínio Residencial Boa Viagem',
      itens: '• Higienização técnica completa de 03 aparelhos Split (12.000 BTUs): R$ 540,00\n• Recarga de gás refrigerante R410A e teste de estanqueidade: R$ 260,00\n• Troca de isolante térmico das linhas de cobre: R$ 150,00',
      valorTotal: '950,00',
      validade: '7 dias corridos a partir da emissão',
      garantia: 'Execução agendada em até 24h | Garantia de 90 dias sobre os serviços executados',
      chavePix: 'Chave PIX CNPJ 38.111.222/0001-55 (5% de desconto à vista ou em até 2x)',
      cidadeUf: 'Recife/PE',
    },
    renderSections: (v) => [
      {
        heading: '1. DADOS DO PROPONENTE E CLIENTE',
        paragraphs: [
          `EMITENTE / PRESTADOR: ${val(v, 'empresaNome')} — Contato/Doc: ${val(v, 'empresaContato')}.`,
          `CLIENTE DESTINATÁRIO: ${val(v, 'clienteNome')}.`,
          `Data de Emissão: ${todayFormattedBR()} | Validade do Orçamento: ${val(v, 'validade', '7 dias corridos')}.`,
        ],
      },
      {
        heading: '2. DETALHAMENTO DOS SERVIÇOS E MATERIAIS',
        paragraphs: [
          val(v, 'itens'),
          `INVESTIMENTO TOTAL: ${fmtMoney(v.valorTotal)}.`,
        ],
      },
      {
        heading: '3. PAGAMENTO VIA PIX, PRAZO E GARANTIA',
        paragraphs: [
          `Condições e Chave PIX para aprovação/sinal: ${val(v, 'chavePix')}.`,
          `Prazo de execução e garantia: ${val(v, 'garantia', 'Garantia legal de 90 dias sobre os serviços executados.')}`,
          `Aprovação pelo cliente: A assinatura abaixo ou confirmação por WhatsApp/e-mail autoriza o início imediato dos serviços nas condições acima. ${val(v, 'cidadeUf', 'Brasil')}.`,
        ],
      },
    ],
    faq: [
      { q: 'Posso colocar minha chave PIX dentro do orçamento?', a: 'Sim! Há um campo exclusivo que destaca sua chave PIX para facilitar o pagamento do sinal pelo cliente.' },
      { q: 'Qual a validade recomendada de um orçamento?', a: 'Para serviços que envolvem materiais sujeitos a variação de preço, recomenda-se 5 a 10 dias corridos.' },
      { q: 'Com o Passe VIP 30 Dias eu posso gerar orçamentos todo dia?', a: 'Sim! Pelo valor único de R$ 19,90 por 30 dias você gera orçamentos, recibos e contratos ilimitados para todos os seus clientes.' },
      { q: 'Posso mandar no WhatsApp do cliente?', a: 'Sim, basta baixar o PDF gerado e encaminhar direto na conversa.' },
    ],
    relatedCalculatorIds: ['margem-lucro', 'ponto-de-equilibrio-venda', 'diaria-freelancer', 'const-tinta'],
  },

  // 14. CONTRATO DE TRANSPORTE / FRETE AUTÔNOMO
  {
    slug: 'contrato-transporte-frete-autonomo',
    title: 'Contrato de Transporte de Cargas / Frete Autônomo (TAC)',
    shortTitle: 'Contrato de Frete e Transporte',
    category: 'negocios',
    productId: 'contrato_completo_pro',
    price: 9.9,
    badge: 'Logística & Fretes',
    seoTitle: 'Contrato de Frete e Transporte de Cargas Autônomo (PDF e Word) | Brasil Calculadoras',
    seoDescription: 'Gere Contrato de Frete para caminhoneiros autônomos e transportadoras com cláusula de estadia (Lei 11.442/07), pedágio, valor e entrega.',
    subtitle: 'Inclui previsão de estadia pela Lei 11.442/07, responsabilidade pela carga, pedágio e prazo de pagamento.',
    benefits: [
      'Previsão expressa de diária de estadia após 5 horas de espera (Lei 11.442/07)',
      'Define quem paga pedágio, carga/descarga e seguro da mercadoria',
      'Protege o motorista contra retenção ou atraso no saldo do frete',
      'Download imediato em PDF e Word editável',
    ],
    checklist: [
      'Calcule antes o custo por km rodado e valor mínimo do frete nas nossas Calculadoras de Logística.',
      'Exija o pagamento de adiantamento (ex.: 50% a 70% na saída) antes de iniciar viagem longa.',
      'Registre os horários de chegada e saída na portaria para cobrar estadia caso ultrapasse 5 horas.',
      'Exija nota fiscal da carga transportada durante todo o trajeto.',
    ],
    educationalSummary: 'Motoristas autônomos (TAC) e pequenas transportadoras sofrem prejuízos graves quando há atraso no pagamento do saldo, falta de pagamento de pedágio ou caminhão parado por dias na fila de descarga sem receber estadia. Este contrato garante respaldo direto na Lei nº 11.442/2007.',
    previewClauseCount: 2,
    signatureLabels: { partyA: 'Transportador / Motorista', partyB: 'Embarcador / Contratante', showWitnesses: true },
    fields: [
      { id: 'transportadorNome', label: 'Nome do Transportador / Motorista', type: 'text', placeholder: 'Ex: Antônio Carlos Caminhoneiro', required: true },
      { id: 'transportadorDoc', label: 'CPF/CNPJ e Placa do Caminhão', type: 'text', placeholder: 'Ex: CPF 000.000.000-00 | Placa XYZ-1234', required: true },
      { id: 'contratanteNome', label: 'Empresa / Embarcador Contratante', type: 'text', placeholder: 'Ex: Atacado Nordeste Ltda', required: true },
      { id: 'contratanteDoc', label: 'CNPJ/CPF do Contratante', type: 'text', placeholder: '00.000.000/0001-00', required: true },
      { id: 'rotaCarga', label: 'Origem, Destino e Descrição da Carga', type: 'textarea', placeholder: 'Ex: Recife/PE para Salvador/BA — 14 toneladas de alimentos paletizados (NF nº 12345)', required: true },
      { id: 'valorFrete', label: 'Valor Total do Frete + Pedágio (R$)', type: 'text', placeholder: 'Ex: 4.800,00 (pedágio incluso/à parte)', required: true },
      { id: 'pagamento', label: 'Forma de Pagamento (Adiantamento + Saldo)', type: 'text', placeholder: 'Ex: 60% no carregamento via PIX e 40% na comprovação da entrega', required: true },
      { id: 'cidadeUf', label: 'Cidade / UF', type: 'text', placeholder: 'Ex: Recife/PE', required: true },
    ],
    exampleValues: {
      transportadorNome: 'Antônio Carlos Bezerra',
      transportadorDoc: 'CPF 444.555.666-77 | Cavalo/Carreta Placa PEZ-8H90',
      contratanteNome: 'Atacado Agreste Alimentos Ltda',
      contratanteDoc: '14.555.666/0001-22',
      rotaCarga: 'Caruaru/PE até Maceió/AL — 12 toneladas de mercadoria seca paletizada',
      valorFrete: '3.400,00',
      pagamento: '60% na saída após carregamento e 40% via PIX na assinatura do canhoto da NF na entrega.',
      cidadeUf: 'Caruaru/PE',
    },
    renderSections: (v) => [
      {
        heading: 'CLÁUSULA 1ª — PARTES E TRAJETO',
        paragraphs: [
          `TRANSPORTADOR: ${val(v, 'transportadorNome')}, identificado por ${val(v, 'transportadorDoc')}.`,
          `CONTRATANTE/EMBARCADOR: ${val(v, 'contratanteNome')}, CPF/CNPJ nº ${val(v, 'contratanteDoc')}.`,
          `OBJETO E ROTA: Transporte rodoviário da seguinte carga/trajeto: ${val(v, 'rotaCarga')}.`,
        ],
      },
      {
        heading: 'CLÁUSULA 2ª — PREÇO DO FRETE, PEDÁGIO E ESTADIA (LEI 11.442/07)',
        paragraphs: [
          `O valor ajustado do frete é de ${fmtMoney(v.valorFrete)}, com pagamento na seguinte forma: ${val(v, 'pagamento')}.`,
          'Nos termos do art. 11, § 5º, da Lei nº 11.442/2007, ultrapassado o prazo máximo de 5 (cinco) horas para carga ou descarga do veículo após a chegada registrada, será devida indenização de estadia por hora/fração adicional no valor legal vigente por tonelada/hora.',
        ],
      },
      {
        heading: 'CLÁUSULA 3ª — RESPONSABILIDADES E FORO',
        paragraphs: [
          'O Contratante declara que a mercadoria encontra-se regularmente acobertada por Nota Fiscal e seguro obrigatório de carga (RCTR-C), responsabilizando-se por eventuais divergências fiscais.',
          `Foro da comarca de ${val(v, 'cidadeUf', 'origem do frete')}. ${val(v, 'cidadeUf', 'Brasil')}, ${todayFormattedBR()}.`,
        ],
      },
    ],
    faq: [
      { q: 'Como calcular o valor justo da estadia do caminhão parado?', a: 'Use nossa Calculadora da Lei da Estadia na categoria Logística para achar o valor exato atualizado.' },
      { q: 'O vale-pedágio obrigatório está previsto?', a: 'Sim, basta especificar no campo de valor se o pedágio foi antecipado em tag/cartão separado conforme exige a ANTT.' },
      { q: 'Serve para frete de mudança ou utilitário pequeno?', a: 'Sim, funciona para VUC, Fiorino, caminhão toco, truck e carreta.' },
      { q: 'Como assinar rápido com o contratante?', a: 'Envie o PDF pelo WhatsApp para assinatura eletrônica Gov.br ou imprima na coleta.' },
    ],
    relatedCalculatorIds: ['log-calculo-frete', 'log-lei-estadia', 'log-custo-km-rodado'],
  },

  // 15. RECIBO DE PAGAMENTO AUTÔNOMO (RPA)
  {
    slug: 'recibo-pagamento-autonomo-rpa',
    title: 'Recibo de Pagamento Autônomo (RPA) Completo',
    shortTitle: 'Recibo de Autônomo (RPA)',
    category: 'negocios',
    productId: 'documento_avulso_pdf',
    price: 7.9,
    badge: 'Contábil & Fiscal',
    seoTitle: 'Modelo de Recibo RPA (Pagamento Autônomo) em PDF e Word | Brasil Calculadoras',
    seoDescription: 'Emita Recibo de Pagamento Autônomo (RPA) com discriminação de valor bruto, retenções de INSS, IRRF, ISS e valor líquido para pessoas físicas sem CNPJ.',
    subtitle: 'Para empresas ou pessoas contratarem serviços avulsos de profissionais sem CNPJ com transparência fiscal.',
    benefits: [
      'Campos dedicados para Valor Bruto, INSS, IRRF, ISS e Valor Líquido',
      'Identificação do número do PIS/NIT do autônomo',
      'Serve para contabilidade empresarial e prestação de contas',
      'Download imediato em PDF e Word editável',
    ],
    checklist: [
      'Confirme os descontos de INSS e IRRF com a contabilidade da empresa contratante antes de efetuar o depósito.',
      'Se o prestador tiver MEI, prefira emitir Nota Fiscal de Serviço (NFS-e) em vez de RPA.',
      'Guarde o RPA junto com a guia de recolhimento do INSS/ISS.',
      'Use nossos simuladores de INSS e IRRF para conferir as retenções.',
    ],
    educationalSummary: 'Quando uma empresa contrata um profissional autônomo pessoa física (sem CNPJ/MEI) para serviço eventual, o documento hábil para comprovar o pagamento e registrar as retenções previdenciárias/fiscais é o RPA (Recibo de Pagamento Autônomo).',
    previewClauseCount: 2,
    signatureLabels: { partyA: 'Prestador Autônomo', partyB: 'Empresa / Tomador dos Serviços' },
    fields: [
      { id: 'empresaNome', label: 'Nome / Razão Social da Fonte Pagadora', type: 'text', placeholder: 'Ex: Clínica Saúde Total Ltda', required: true },
      { id: 'empresaCnpj', label: 'CNPJ/CPF da Fonte Pagadora', type: 'text', placeholder: '00.000.000/0001-00', required: true },
      { id: 'autonomoNome', label: 'Nome do Profissional Autônomo', type: 'text', placeholder: 'Ex: Marcos Vinícius Rocha', required: true },
      { id: 'autonomoDoc', label: 'CPF e PIS/NIT do Autônomo', type: 'text', placeholder: 'Ex: CPF 000.000.000-00 | PIS 123.45678.90-1', required: true },
      { id: 'servicoDesc', label: 'Descrição do Serviço Eventual Prestado', type: 'textarea', placeholder: 'Ex: Serviços eventuais de manutenção elétrica no prédio sede', required: true },
      { id: 'valorBruto', label: 'Valor Bruto (R$)', type: 'text', placeholder: 'Ex: 1.500,00', required: true },
      { id: 'retencoes', label: 'Descontos / Retenções (INSS / IRRF / ISS)', type: 'text', placeholder: 'Ex: INSS (11%): R$ 165,00 | ISS: R$ 45,00 | IRRF: Isento', required: true },
      { id: 'valorLiquido', label: 'Valor Líquido Pago (R$)', type: 'text', placeholder: 'Ex: 1.290,00', required: true },
      { id: 'cidadeUf', label: 'Cidade / UF', type: 'text', placeholder: 'Ex: Recife/PE', required: true },
    ],
    exampleValues: {
      empresaNome: 'Clínica Saúde Total Ltda',
      empresaCnpj: '11.222.333/0001-44',
      autonomoNome: 'Marcos Vinícius Rocha',
      autonomoDoc: 'CPF 777.888.999-00 | PIS/NIT 123.45678.90-1',
      servicoDesc: 'Serviço técnico eventual de revisão e manutenção preventiva do quadro elétrico',
      valorBruto: '1.500,00',
      retencoes: 'INSS retido (11%): R$ 165,00 | ISS (3%): R$ 45,00 | IRRF: R$ 0,00',
      valorLiquido: '1.290,00',
      cidadeUf: 'Recife/PE',
    },
    renderSections: (v) => [
      {
        heading: '1. IDENTIFICAÇÃO DO PAGADOR E PRESTADOR AUTÔNOMO',
        paragraphs: [
          `FONTE PAGADORA: ${val(v, 'empresaNome')}, CPF/CNPJ nº ${val(v, 'empresaCnpj')}.`,
          `PRESTADOR AUTÔNOMO: ${val(v, 'autonomoNome')}, ${val(v, 'autonomoDoc')}.`,
        ],
      },
      {
        heading: '2. DISCRIMINAÇÃO FINANCEIRA DO RPA',
        paragraphs: [
          `Serviço eventual prestado sem vínculo empregatício: ${val(v, 'servicoDesc')}.`,
          `Valor Bruto do Serviço: ${fmtMoney(v.valorBruto)} | Retenções Fiscais Aplicadas: ${val(v, 'retencoes')} | VALOR LÍQUIDO RECEBIDO: ${fmtMoney(v.valorLiquido)}.`,
        ],
      },
      {
        heading: '3. QUITAÇÃO',
        paragraphs: [
          'Declaro ter recebido o valor líquido acima discriminado, dando quitação do serviço eventual prestado na presente competência.',
          `${val(v, 'cidadeUf', 'Brasil')}, ${todayFormattedBR()}.`,
        ],
      },
    ],
    faq: [
      { q: 'Qual a diferença entre RPA e Nota Fiscal de MEI?', a: 'O RPA é usado quando o profissional é pessoa física (sem CNPJ) e costuma ter retenção de 11% de INSS. Quem tem MEI emite Nota Fiscal com imposto muito menor.' },
      { q: 'RPA gera vínculo empregatício?', a: 'Não, desde que o serviço seja autônomo e eventual, sem subordinação nem habitualidade típica da CLT.' },
      { q: 'Quem recolhe o INSS do RPA?', a: 'Quando o pagador é uma empresa (CNPJ), ela retém os 11% do valor bruto e recolhe a guia ao INSS.' },
      { q: 'Posso editar os campos de imposto no Word?', a: 'Sim, além do PDF você recebe o arquivo .doc editável.' },
    ],
    relatedCalculatorIds: ['simulador-inss-salario', 'simulador-irrf-salario', 'clt-pj', 'calculadora-das-mei'],
  },

  // 16. TERMO DE CONFISSÃO E PARCELAMENTO DE DÍVIDA
  {
    slug: 'termo-confissao-parcelamento-divida',
    title: 'Termo de Confissão e Parcelamento de Dívida (Título Executivo)',
    shortTitle: 'Confissão de Dívida e Parcelamento',
    category: 'financeiro',
    productId: 'contrato_completo_pro',
    price: 9.9,
    badge: 'Alta Segurança',
    seoTitle: 'Termo de Confissão de Dívida com 2 Testemunhas PDF e Word | Brasil Calculadoras',
    seoDescription: 'Transforme um empréstimo ou dívida em aberto em Título Executivo Extrajudicial (Art. 784, III, CPC) com parcelas, juros e vencimento antecipado.',
    subtitle: 'Instrumento jurídico forte (Art. 784, III, do CPC) para formalizar acordos de pagamento parcelado.',
    benefits: [
      'Força de Título Executivo Extrajudicial quando assinado com 2 testemunhas',
      'Previsão de vencimento antecipado imediato se atrasar qualquer parcela',
      'Define chave PIX oficial de pagamento para eliminar desculpas',
      'Download em PDF executivo e Word editável',
    ],
    checklist: [
      'Para valer como título executivo extrajudicial (cobrança direta na Justiça sem fase longa de conhecimento), colha assinatura de 2 testemunhas ou assinatura digital ICP/Gov.br.',
      'Anexe planilha ou print comprovando a origem do débito se necessário.',
      'Calcule juros e parcelas na nossa Calculadora de Empréstimo ou Juros Compostos.',
      'Envie recibo ou confirme no extrato cada parcela quitada.',
    ],
    educationalSummary: 'Emprestar dinheiro ou parcelar uma dívida "de boca" ou apenas por mensagem dificulta muito a recuperação do crédito em caso de calote. Um Termo de Confissão de Dívida assinado pelo devedor e por 2 testemunhas torna-se Título Executivo Extrajudicial (art. 784, III, do Código de Processo Civil), permitindo execução judicial muito mais rápida.',
    previewClauseCount: 2,
    signatureLabels: { partyA: 'Credor(a)', partyB: 'Devedor(a) Confesso(a)', showWitnesses: true },
    fields: [
      { id: 'credorNome', label: 'Nome do Credor (Quem tem a receber)', type: 'text', placeholder: 'Ex: Eduardo Mendes Prado', required: true },
      { id: 'credorDoc', label: 'CPF/CNPJ do Credor', type: 'text', placeholder: '000.000.000-00', required: true },
      { id: 'devedorNome', label: 'Nome do Devedor (Quem vai pagar)', type: 'text', placeholder: 'Ex: Tiago Souza Ramos', required: true },
      { id: 'devedorDoc', label: 'CPF/CNPJ do Devedor', type: 'text', placeholder: '000.000.000-00', required: true },
      { id: 'origemDivida', label: 'Origem / Motivo da Dívida', type: 'textarea', placeholder: 'Ex: Saldo de empréstimo pessoal / serviços prestados / notas em aberto', required: true },
      { id: 'valorTotal', label: 'Valor Total Confessado (R$)', type: 'text', placeholder: 'Ex: 6.000,00', required: true },
      { id: 'planoParcelamento', label: 'Plano de Parcelamento e Datas', type: 'textarea', placeholder: 'Ex: 6 parcelas mensais de R$ 1.000,00 com vencimento todo dia 10, a partir de 10/01/2027', required: true },
      { id: 'chavePix', label: 'Chave PIX / Conta do Credor', type: 'text', placeholder: 'Ex: Chave PIX CPF 000.000.000-00', required: true },
      { id: 'cidadeUf', label: 'Cidade / UF do Foro', type: 'text', placeholder: 'Ex: Recife/PE', required: true },
    ],
    exampleValues: {
      credorNome: 'Eduardo Mendes Prado',
      credorDoc: '123.321.123-00',
      devedorNome: 'Tiago Souza Ramos',
      devedorDoc: '987.789.987-11',
      origemDivida: 'Saldo remanescente de empréstimo financeiro pessoal e despesas comerciais acordadas entre as partes.',
      valorTotal: '6.000,00',
      planoParcelamento: '06 (seis) parcelas mensais iguais e sucessivas de R$ 1.000,00, vencendo a primeira em 10/01/2027 e as demais todo dia 10 dos meses subsequentes.',
      chavePix: 'Chave PIX CPF 123.321.123-00 (Banco Itaú)',
      cidadeUf: 'Recife/PE',
    },
    renderSections: (v) => [
      {
        heading: 'CLÁUSULA 1ª — PARTES E RECONHECIMENTO DA DÍVIDA',
        paragraphs: [
          `CREDOR(A): ${val(v, 'credorNome')}, CPF/CNPJ nº ${val(v, 'credorDoc')}.`,
          `DEVEDOR(A): ${val(v, 'devedorNome')}, CPF/CNPJ nº ${val(v, 'devedorDoc')}.`,
          `O(A) DEVEDOR(A) reconhece e confessa dever, de forma líquida, certa e exigível, a quantia total de ${fmtMoney(v.valorTotal)} ao(à) CREDOR(A), oriunda de: ${val(v, 'origemDivida')}.`,
        ],
      },
      {
        heading: 'CLÁUSULA 2ª — CONDIÇÕES DE PARCELAMENTO E PAGAMENTO',
        paragraphs: [
          `O pagamento da dívida confessada será realizado mediante: ${val(v, 'planoParcelamento')}.`,
          `Os pagamentos deverão ser efetuados exclusivamente via depósito/transferência para: ${val(v, 'chavePix')}, servindo o comprovante bancário identificado como recibo da respectiva parcela.`,
        ],
      },
      {
        heading: 'CLÁUSULA 3ª — INADIMPLÊNCIA E VENCIMENTO ANTECIPADO',
        paragraphs: [
          'O atraso no pagamento de qualquer parcela por prazo superior a 10 (dez) dias acarretará o VENCIMENTO ANTECIPADO automático de toda a dívida restante, incidindo sobre o saldo devedor multa moratória de 10% (dez por cento), juros de 1% ao mês e correção monetária pelo IPCA.',
          'As partes atribuem ao presente instrumento eficácia de TÍTULO EXECUTIVO EXTRAJUDICIAL nos termos do art. 784, inciso III, do Código de Processo Civil.',
          `Foro eleito: ${val(v, 'cidadeUf', 'domicílio do credor')}. ${val(v, 'cidadeUf', 'Brasil')}, ${todayFormattedBR()}.`,
        ],
      },
    ],
    faq: [
      { q: 'Por que as 2 testemunhas são tão importantes nesse documento?', a: 'Porque o art. 784, III, do CPC exige assinatura do devedor e de duas testemunhas (ou assinatura eletrônica com certificado válido conforme § 4º) para execução direta.' },
      { q: 'Se o devedor pagar metade e parar, o que acontece?', a: 'Pela Cláusula 3ª, ocorre o vencimento antecipado: você pode cobrar todo o saldo restante de uma só vez com multa de 10%.' },
      { q: 'Serve para dívida entre empresas (B2B)?', a: 'Sim! Basta informar os CNPJs e razões sociais.' },
      { q: 'Posso usar assinatura eletrônica do Gov.br?', a: 'Sim, assinaturas eletrônicas avançadas/qualificadas têm validade legal garantida pelo CPC.' },
    ],
    relatedCalculatorIds: ['simulador-emprestimo-pessoal', 'juros-compostos', 'correcao-monetaria', 'mora-judicial'],
  },

  // 17. NOTIFICAÇÃO EXTRAJUDICIAL DE COBRANÇA
  {
    slug: 'notificacao-extrajudicial-cobranca',
    title: 'Notificação Extrajudicial de Cobrança Amigável (Último Aviso)',
    shortTitle: 'Notificação de Cobrança',
    category: 'financeiro',
    productId: 'documento_avulso_pdf',
    price: 7.9,
    badge: 'Recuperação de Crédito',
    seoTitle: 'Modelo de Notificação Extrajudicial de Cobrança PDF e Word | Brasil Calculadoras',
    seoDescription: 'Gere Carta / Notificação Extrajudicial de Cobrança formal para cobrar clientes, inquilinos ou devedores com prazo legal antes de protesto ou Justiça.',
    subtitle: 'Tom firme, elegante e jurídico para recuperar valores em aberto sem se expor a cobrança abusiva.',
    benefits: [
      'Linguagem estritamente respeitosa conforme o CDC e Código Civil (sem risco de dano moral)',
      'Estabelece prazo objetivo (ex.: 5 dias úteis) antes de negativação/protesto/ação',
      'Apresenta Chave PIX para facilitar a quitação imediata',
      'Gera PDF formal e Word editável',
    ],
    checklist: [
      'Nunca faça cobranças públicas ou em tom ameaçador — envie esta notificação apenas em canal privado (e-mail, WhatsApp do devedor ou Carta AR).',
      'Calcule a atualização monetária e juros exatos antes usando nossa Calculadora de Mora Judicial.',
      'Ofereça opção rápida de pagamento via PIX para acelerar a resposta.',
      'Guarde o comprovante de envio para demonstrar constituição em mora.',
    ],
    educationalSummary: 'Cobrar de forma informal sem registro formal costuma ser ignorado, enquanto cobrar com ameaças ou exposição pública pode gerar processo por cobrança vexatória. Uma Notificação Extrajudicial de Cobrança bem redigida mostra seriedade e resolve a maioria das pendências amigavelmente.',
    previewClauseCount: 2,
    signatureLabels: { partyA: 'Credor(a) Notificante', partyB: 'Recebimento (se presencial)' },
    fields: [
      { id: 'credorNome', label: 'Seu Nome / Empresa (Credor)', type: 'text', placeholder: 'Ex: Studio Gráfico Recife Ltda', required: true },
      { id: 'credorDoc', label: 'Seu CPF/CNPJ', type: 'text', placeholder: '00.000.000/0001-00', required: true },
      { id: 'devedorNome', label: 'Nome do Devedor / Empresa', type: 'text', placeholder: 'Ex: João Paulo Andrade', required: true },
      { id: 'devedorDoc', label: 'CPF/CNPJ do Devedor (se souber)', type: 'text', placeholder: '000.000.000-00' },
      { id: 'detalhePendencia', label: 'Descrição do Débito em Aberto e Vencimento Original', type: 'textarea', placeholder: 'Ex: Fatura/Contrato nº 44 referente a serviços entregues em 10/11/2026', required: true },
      { id: 'valorAtualizado', label: 'Valor Atualizado em Aberto (R$)', type: 'text', placeholder: 'Ex: 1.850,00', required: true },
      { id: 'prazoDias', label: 'Prazo Final para Regularização', type: 'text', placeholder: 'Ex: 5 (cinco) dias úteis', required: true },
      { id: 'chavePix', label: 'Chave PIX para Quitação Imediata', type: 'text', placeholder: 'Ex: Chave PIX E-mail financeiro@empresa.com.br', required: true },
      { id: 'cidadeUf', label: 'Cidade / UF', type: 'text', placeholder: 'Ex: Recife/PE', required: true },
    ],
    exampleValues: {
      credorNome: 'Studio Gráfico Recife Ltda',
      credorDoc: '30.400.500/0001-60',
      devedorNome: 'João Paulo Andrade',
      devedorDoc: '888.777.666-55',
      detalhePendencia: 'Saldo da Ordem de Serviço nº 108 (impressão e entrega de materiais gráficos), vencido originalmente em 15/11/2026.',
      valorAtualizado: '1.850,00',
      prazoDias: '5 (cinco) dias úteis',
      chavePix: 'Chave PIX CNPJ 30.400.500/0001-60',
      cidadeUf: 'Recife/PE',
    },
    renderSections: (v) => [
      {
        heading: '1. NOTIFICAÇÃO EXTRAJUDICIAL DE CONSTITUIÇÃO EM MORA',
        paragraphs: [
          `NOTIFICANTE: ${val(v, 'credorNome')}, CPF/CNPJ nº ${val(v, 'credorDoc')}.`,
          `NOTIFICADO(A): ${val(v, 'devedorNome')}, CPF/CNPJ nº ${val(v, 'devedorDoc', 'Não informado')}.`,
          `Pela presente, fica Vossa Senhoria formalmente NOTIFICADO(A) acerca da pendência financeira vencida e não quitada referente a: ${val(v, 'detalhePendencia')}.`,
        ],
      },
      {
        heading: '2. VALOR E CANAL PARA SOLUÇÃO AMIGÁVEL',
        paragraphs: [
          `O saldo devedor apurado até esta data perfaz o montante de ${fmtMoney(v.valorAtualizado)}.`,
          `Concede-se o prazo de ${val(v, 'prazoDias', '5 (cinco) dias úteis')} a contar do recebimento desta notificação para a regularização integral ou contato formal visando composição amigável. Para pagamento imediato, utilize: ${val(v, 'chavePix')}.`,
        ],
      },
      {
        heading: '3. MEDIDAS SUBSEQUENTES',
        paragraphs: [
          'Caso não haja manifestação ou pagamento dentro do prazo assinalado, o débito poderá ser encaminhado para protesto em cartório, apontamento nos órgãos de proteção ao crédito e cobrança judicial (Juizado Especial Cível ou ação executiva), com acréscimo de custas, correção monetária e honorários.',
          `${val(v, 'cidadeUf', 'Brasil')}, ${todayFormattedBR()}.`,
        ],
      },
    ],
    faq: [
      { q: 'Posso enviar essa cobrança pelo WhatsApp?', a: 'Sim! Desde que enviada diretamente no privado do devedor, sem expor a terceiros ou grupos.' },
      { q: 'Se o cliente quiser parcelar depois da notificação?', a: 'Ótimo sinal — use nosso Termo de Confissão e Parcelamento de Dívida para formalizar o acordo.' },
      { q: 'Precisa de cartório para enviar?', a: 'Não, mas se o valor for alto você também pode protocolar via Cartório de Títulos e Documentos ou Carta com AR.' },
      { q: 'Como calcular juros de atraso corretamente?', a: 'Utilize nossa Calculadora de Mora Judicial ou Correção Monetária antes de preencher o valor.' },
    ],
    relatedCalculatorIds: ['mora-judicial', 'correcao-monetaria', 'juros-compostos'],
  },

  // 18. RECLAMAÇÃO FORMAL PROCON / CONSUMIDOR.GOV
  {
    slug: 'reclamacao-formal-procon-consumidor',
    title: 'Reclamação Formal do Consumidor (Procon / Estorno / Banco)',
    shortTitle: 'Reclamação Procon / CDC',
    category: 'consumidor',
    productId: 'contrato_completo_pro',
    price: 9.9,
    badge: 'Direitos CDC',
    seoTitle: 'Modelo de Reclamação Procon e Cobrança Indevida CDC (PDF e Word) | Brasil Calculadoras',
    seoDescription: 'Gere Reclamação Formal fundamentada no Código de Defesa do Consumidor (art. 35, art. 42 parágrafo único e art. 49) para Procon, bancos e lojas.',
    subtitle: 'Para cancelar compras, exigir entrega imediata, restituição em dobro de cobrança indevida ou contestação no banco.',
    benefits: [
      'Baseada nos artigos certos do Código de Defesa do Consumidor (Lei 8.078/90)',
      'Cobre atraso na entrega, produto com defeito, cobrança indevida e arrependimento 7 dias',
      'Pronta para protocolar no Procon, Consumidor.gov.br ou Juizado Especial',
      'Download imediato em PDF e Word editável',
    ],
    checklist: [
      'Reúna números de protocolo de atendimento, prints do pedido e comprovante de pagamento.',
      'No caso de cobrança indevida já paga, o art. 42, parágrafo único do CDC prevê restituição em dobro.',
      'Se a compra foi online e faz até 7 dias do recebimento, o art. 49 garante devolução total sem justificativa.',
      'Protocole este texto no SAC/Ouvidoria da empresa, Consumidor.gov.br ou Procon da sua cidade.',
    ],
    educationalSummary: 'Empresas de telefonia, bancos, companhias aéreas e lojas virtuais costumam resolver problemas muito mais rápido quando o consumidor apresenta uma reclamação escrita citando o número de protocolo, os fatos cronológicos e os artigos corretos do Código de Defesa do Consumidor (CDC).',
    previewClauseCount: 2,
    signatureLabels: { partyA: 'Consumidor(a) Reclamante', partyB: 'Protocolo de Recebimento (se presencial)' },
    fields: [
      { id: 'consumidorNome', label: 'Seu Nome Completo', type: 'text', placeholder: 'Ex: Patrícia Gomes Nogueira', required: true },
      { id: 'consumidorCpf', label: 'Seu CPF', type: 'text', placeholder: '000.000.000-00', required: true },
      { id: 'empresaNome', label: 'Empresa / Banco / Loja Reclamada', type: 'text', placeholder: 'Ex: Loja Virtual MegaShop S.A.', required: true },
      { id: 'empresaCnpj', label: 'CNPJ da Empresa (se souber)', type: 'text', placeholder: '00.000.000/0001-00' },
      {
        id: 'tipoProblema',
        label: 'Tipo de Problema (Base Legal CDC)',
        type: 'select',
        options: [
          { value: 'cobranca_indevida', label: 'Cobrança Indevida / Estorno (Art. 42 CDC)' },
          { value: 'nao_entrega', label: 'Compra Não Entregue / Atraso (Art. 35 CDC)' },
          { value: 'defeito', label: 'Produto com Defeito > 30 dias sem conserto (Art. 18 CDC)' },
          { value: 'arrependimento', label: 'Direito de Arrependimento Compra Online 7 dias (Art. 49 CDC)' },
        ],
      },
      { id: 'valorEnvolvido', label: 'Valor Pago ou Cobrado Indevidamente (R$)', type: 'text', placeholder: 'Ex: 1.299,00', required: true },
      { id: 'relato', label: 'Relato Cronológico e Protocolos Anteriores', type: 'textarea', placeholder: 'Ex: Pedido #9988 realizado em 01/12/2026 pago via PIX; entrega prometida para 10/12 não ocorreu; protocolo SAC #443322.', required: true },
      { id: 'cidadeUf', label: 'Cidade / UF', type: 'text', placeholder: 'Ex: Recife/PE', required: true },
    ],
    exampleValues: {
      consumidorNome: 'Patrícia Gomes Nogueira',
      consumidorCpf: '321.654.987-00',
      empresaNome: 'Loja Virtual MegaShop S.A.',
      empresaCnpj: '09.876.543/0001-21',
      tipoProblema: 'nao_entrega',
      valorEnvolvido: '1.299,00',
      relato: 'Compra de eletrodoméstico (Pedido nº 998811) paga via PIX em 01/12/2026, com previsão de entrega para 10/12/2026. Até hoje o produto não foi entregue nem estornado, apesar do protocolo no SAC nº 20261215-01.',
      cidadeUf: 'Recife/PE',
    },
    renderSections: (v) => {
      const cdcMap: Record<string, { fundamento: string; pedido: string }> = {
        cobranca_indevida: {
          fundamento: 'Nos termos do art. 42, parágrafo único, do Código de Defesa do Consumidor (Lei nº 8.078/90), o consumidor cobrado em quantia indevida tem direito à repetição do indébito, por valor igual ao dobro do que pagou em excesso, acrescido de correção monetária e juros legais.',
          pedido: 'cancelamento imediato da cobrança indevida e restituição dos valores pagos na forma da lei (em dobro quando cabível)',
        },
        nao_entrega: {
          fundamento: 'Nos termos do art. 30 e art. 35 do Código de Defesa do Consumidor (Lei nº 8.078/90), o descumprimento da oferta ou prazo de entrega autoriza o consumidor a exigir o cumprimento forçado, aceitar produto equivalente ou rescindir o contrato com restituição integral da quantia paga atualizada.',
          pedido: 'rescisão da compra com estorno imediato e integral do valor atualizado, ou entrega imediata comprovada em 48 horas',
        },
        defeito: {
          fundamento: 'Conforme o art. 18, § 1º, do CDC, não sendo o vício sanado no prazo máximo de 30 (trinta) dias, pode o consumidor exigir alternativamente e à sua escolha: a substituição do produto, a restituição imediata da quantia paga monetariamente atualizada ou o abatimento proporcional do preço.',
          pedido: 'substituição imediata por produto novo em perfeito estado ou restituição integral do valor pago corrigido',
        },
        arrependimento: {
          fundamento: 'O art. 49 do CDC assegura ao consumidor o direito de desistir da contratação realizada fora do estabelecimento comercial (internet, telefone ou domicílio) no prazo de 7 (sete) dias a contar do recebimento ou assinatura, com devolução imediata de todos os valores pagos a qualquer título.',
          pedido: 'efetivação imediata do cancelamento por direito de arrependimento e estorno integral sem custos de frete',
        },
      };
      const sel = cdcMap[v.tipoProblema || 'nao_entrega'] || cdcMap.nao_entrega;
      return [
        {
          heading: '1. IDENTIFICAÇÃO E ENDEREÇAMENTO (PROCON / OUVIDORIA)',
          paragraphs: [
            `RECLAMANTE (CONSUMIDOR): ${val(v, 'consumidorNome')}, CPF nº ${val(v, 'consumidorCpf')}.`,
            `RECLAMADA (FORNECEDOR): ${val(v, 'empresaNome')}, CNPJ nº ${val(v, 'empresaCnpj', 'Não informado')}.`,
          ],
        },
        {
          heading: '2. DOS FATOS E PROTOCOLOS',
          paragraphs: [
            `Relato dos fatos e referências: ${val(v, 'relato')}.`,
            `Valor financeiro envolvido na demanda: ${fmtMoney(v.valorEnvolvido)}.`,
          ],
        },
        {
          heading: '3. FUNDAMENTAÇÃO NO CÓDIGO DE DEFESA DO CONSUMIDOR',
          paragraphs: [
            sel.fundamento,
            'Adicionalmente, aplica-se a responsabilidade objetiva do fornecedor pelo defeito na prestação do serviço/produto (art. 14 e art. 20 do CDC) e a inversão do ônus da prova em favor do consumidor (art. 6º, VIII, do CDC).',
          ],
        },
        {
          heading: '4. REQUERIMENTO FINAL',
          paragraphs: [
            `Diante do exposto, requer-se que a empresa Reclamada promova, no prazo máximo de 5 (cinco) dias úteis: ${sel.pedido}, sob pena de prosseguimento junto ao PROCON, plataforma Consumidor.gov.br e Juizado Especial Cível.`,
            `${val(v, 'cidadeUf', 'Brasil')}, ${todayFormattedBR()}.`,
          ],
        },
      ];
    },
    faq: [
      { q: 'Onde protocolar esta reclamação?', a: 'Você pode enviar primeiro na Ouvidoria da própria empresa e, se não resolver, anexar no Consumidor.gov.br ou no Procon presencial/online do seu estado.' },
      { q: 'Se eu não tiver o CNPJ da empresa, posso reclamar?', a: 'Sim! O campo é opcional, embora você possa consultar o CNPJ facilmente no rodapé do site ou na nota fiscal.' },
      { q: 'Funciona para banco e cartão de crédito?', a: 'Sim, funciona perfeitamente para tarifas indevidas, compras não reconhecidas ou cancelamento de seguros não solicitados.' },
      { q: 'Preciso de advogado no Juizado Especial Cível (Pequenas Causas)?', a: 'Para causas de até 20 salários mínimos, a lei permite ingressar no Juizado Especial sem advogado.' },
    ],
    relatedCalculatorIds: ['juros-abusivos-financiamento', 'correcao-monetaria', 'porcentagem-simples'],
  },
];

export function getDocumentBySlug(slug: string | null | undefined): DocumentTemplateDef | undefined {
  if (!slug) return undefined;
  const clean = slug.replace(/^\/+|\/+$/g, '');
  return DOCUMENTS_CATALOG.find((d) => d.slug === clean);
}

const CALCULATOR_TO_DOCUMENTS_MAP: Record<string, string[]> = {
  'calculadora-de-rescisao-clt': ['carta-pedido-de-demissao', 'notificacao-verbas-rescisorias-atraso'],
  'calculadora-de-decimo-terceiro': ['notificacao-verbas-rescisorias-atraso', 'recibo-pagamento-salario-diaria'],
  'calculadora-de-ferias-clt': ['notificacao-verbas-rescisorias-atraso', 'solicitacao-acordo-trabalhista-clt'],
  'calculadora-de-horas-extras': ['recibo-pagamento-salario-diaria', 'notificacao-verbas-rescisorias-atraso'],
  'estimativa-seguro-desemprego': ['notificacao-verbas-rescisorias-atraso', 'solicitacao-acordo-trabalhista-clt'],
  'calculo-fgts-acumulado': ['solicitacao-acordo-trabalhista-clt', 'notificacao-verbas-rescisorias-atraso'],
  'clt-pj': ['contrato-prestacao-servicos-pj-mei', 'orcamento-profissional-pdf'],
  'calculadora-das-mei': ['contrato-prestacao-servicos-pj-mei', 'orcamento-profissional-pdf'],
  'diaria-freelancer': ['orcamento-profissional-pdf', 'contrato-prestacao-servicos-pj-mei'],
  'margem-lucro': ['orcamento-profissional-pdf', 'contrato-prestacao-servicos-pj-mei'],
  'registro-horas': ['recibo-pagamento-autonomo-rpa', 'contrato-prestacao-servicos-pj-mei'],
  'financiamento-veiculo': ['contrato-compra-venda-veiculo', 'recibo-sinal-compra-veiculo'],
  'move-brasil': ['contrato-compra-venda-veiculo', 'recibo-sinal-compra-veiculo'],
  'depreciacao-fipe': ['contrato-compra-venda-veiculo', 'recibo-sinal-compra-veiculo'],
  'ipva-estimado': ['contrato-compra-venda-veiculo', 'recurso-multa-transito-ctb'],
  'reajuste-aluguel': ['notificacao-reajuste-desocupacao-aluguel', 'contrato-aluguel-residencial'],
  'alugar-vs-comprar': ['contrato-aluguel-residencial', 'termo-vistoria-imovel'],
  'iptu-proporcional': ['contrato-aluguel-residencial', 'contrato-aluguel-comercial'],
  'log-calculo-frete': ['contrato-transporte-frete-autonomo', 'orcamento-profissional-pdf'],
  'log-lei-estadia': ['contrato-transporte-frete-autonomo', 'notificacao-extrajudicial-cobranca'],
  'log-custo-km-rodado': ['contrato-transporte-frete-autonomo', 'orcamento-profissional-pdf'],
  'juros-abusivos-financiamento': ['reclamacao-formal-procon-consumidor', 'termo-confissao-parcelamento-divida'],
  'mora-judicial': ['notificacao-extrajudicial-cobranca', 'termo-confissao-parcelamento-divida'],
  'correcao-monetaria': ['notificacao-extrajudicial-cobranca', 'termo-confissao-parcelamento-divida'],
  'simulador-emprestimo-pessoal': ['termo-confissao-parcelamento-divida', 'notificacao-extrajudicial-cobranca'],
};

const CATEGORY_TO_DOCUMENTS_MAP: Record<string, string[]> = {
  profissoes: ['carta-pedido-de-demissao', 'notificacao-verbas-rescisorias-atraso'],
  financas: ['termo-confissao-parcelamento-divida', 'orcamento-profissional-pdf'],
  veiculos: ['contrato-compra-venda-veiculo', 'recurso-multa-transito-ctb'],
  imobiliario: ['contrato-aluguel-residencial', 'termo-vistoria-imovel'],
  logistica: ['contrato-transporte-frete-autonomo', 'orcamento-profissional-pdf'],
  juridico: ['notificacao-extrajudicial-cobranca', 'reclamacao-formal-procon-consumidor'],
  construcao: ['orcamento-profissional-pdf', 'contrato-prestacao-servicos-pj-mei'],
  eventos: ['orcamento-profissional-pdf', 'contrato-prestacao-servicos-pj-mei'],
  aposentadoria: ['termo-confissao-parcelamento-divida', 'reclamacao-formal-procon-consumidor'],
};

export function getRecommendedDocumentsForCalculator(
  calcId: string,
  category: string
): DocumentTemplateDef[] {
  const slugs =
    CALCULATOR_TO_DOCUMENTS_MAP[calcId] ||
    CATEGORY_TO_DOCUMENTS_MAP[category] ||
    ['orcamento-profissional-pdf', 'contrato-prestacao-servicos-pj-mei'];

  const found = slugs
    .map((slug) => getDocumentBySlug(slug))
    .filter((item): item is DocumentTemplateDef => Boolean(item));

  if (found.length >= 2) return found.slice(0, 2);
  return DOCUMENTS_CATALOG.slice(0, 2);
}
