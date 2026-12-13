export type ActivityType = 'driver' | 'services';
export type CurrentRegimeType = 'cpf' | 'mei' | 'compare';
export type ReferenceYear = 2027 | 2026;

export interface SimulationInput {
  activity: ActivityType;
  currentRegime: CurrentRegimeType;
  year: ReferenceYear;
  monthlyRevenue: number;
  otherTaxableIncome: number;
  useLivroCaixa: boolean;
  livroCaixaExpenses: number;
}

export interface CpfResult {
  annualRevenue: number;
  exemptSharePercent: number;
  taxableSharePercent: number;
  parcelaIsenta: number;
  parcelaTributavel: number;
  rendimentoTributavelTotal: number;
  baseCalculo: number;
  irpfAnnual: number;
  irpfMonthly: number;
  isIrpfExempt: boolean;
  isInGradualReducer: boolean;
  nanoBaseRevenue: number;
  nanoLimitBase: number;
  nanoLimitGross: number;
  exceedsNanoLimit: boolean;
  effectiveRatePercent: number;
  livroCaixaAppliedReduction: number;
}

export interface MeiResult {
  annualRevenue: number;
  meiCeiling: number;
  meiToleranceCeiling: number;
  dasMonthly: number;
  dasAnnual: number;
  status: 'within_ceiling' | 'tolerance_zone' | 'disqualified';
  excessAmount: number;
  excessTax: number;
  estimatedMeAnnualTax: number;
  exemptProfitPercent: number;
  taxableProfitPercent: number;
  parcelaIsenta: number;
  parcelaTributavel: number;
  rendimentoTributavelTotal: number;
  irpfAnnual: number;
  totalAnnualCost: number;
  totalMonthlyCost: number;
  effectiveRatePercent: number;
}

export interface VerdictResult {
  bestOption: 'cpf' | 'mei' | 'tie' | 'me_required';
  headline: string;
  subheadline: string;
  annualSavings: number;
  monthlySavings: number;
  showMeiIncompatibilityAlert: boolean;
}

export interface SimulationOutput {
  cpf: CpfResult;
  mei: MeiResult;
  verdict: VerdictResult;
}

export const DESCONTO_SIMPLIFICADO_ANUAL = 17640;
export const DAS_MENSAL_MEI = 86.05;

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatBRLCompact(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Tabela progressiva anual do IRPF (com valores exatos fornecidos para 2026/2027)
 */
export function calculateProgressiveIrpfTable(baseCalculo: number): number {
  if (baseCalculo <= 28467.2) {
    return 0;
  }
  if (baseCalculo <= 33919.8) {
    return Math.max(0, baseCalculo * 0.075 - 2135.04);
  }
  if (baseCalculo <= 45012.6) {
    return Math.max(0, baseCalculo * 0.15 - 4679.03);
  }
  if (baseCalculo <= 55976.16) {
    return Math.max(0, baseCalculo * 0.225 - 8054.97);
  }
  return Math.max(0, baseCalculo * 0.275 - 10853.78);
}

/**
 * Regra da Lei nº 15.270/2025:
 * - Até R$ 60.000,00 de Rendimento Tributável Total no ano -> IRPF = R$ 0,00 (100% isento)
 * - Entre R$ 60.000,01 e R$ 88.200,00 -> Redutor gradual suave até atingir o valor integral da tabela em R$ 88.200,00
 * - Acima de R$ 88.200,00 -> Tabela progressiva cheia (Desconto Simplificado de R$ 17.640,00)
 */
export function calculateIrpfLei15270(rendimentoTributavelTotal: number): {
  irpfAnnual: number;
  baseCalculo: number;
  isIrpfExempt: boolean;
  isInGradualReducer: boolean;
} {
  if (rendimentoTributavelTotal <= 60000) {
    return {
      irpfAnnual: 0,
      baseCalculo: Math.max(0, rendimentoTributavelTotal - DESCONTO_SIMPLIFICADO_ANUAL),
      isIrpfExempt: true,
      isInGradualReducer: false,
    };
  }

  const baseCalculo = Math.max(0, rendimentoTributavelTotal - DESCONTO_SIMPLIFICADO_ANUAL);
  const fullTableTax = calculateProgressiveIrpfTable(baseCalculo);

  if (rendimentoTributavelTotal <= 88200) {
    const taxAt60k = calculateProgressiveIrpfTable(60000 - DESCONTO_SIMPLIFICADO_ANUAL);
    const progress = (rendimentoTributavelTotal - 60000) / (88200 - 60000);
    const redutor = taxAt60k * (1 - progress);
    const reducedTax = Math.max(0, fullTableTax - redutor);

    return {
      irpfAnnual: reducedTax,
      baseCalculo,
      isIrpfExempt: false,
      isInGradualReducer: true,
    };
  }

  return {
    irpfAnnual: fullTableTax,
    baseCalculo,
    isIrpfExempt: false,
    isInGradualReducer: false,
  };
}

export function runTaxSimulation(input: SimulationInput): SimulationOutput {
  const annualRevenue = Math.max(0, input.monthlyRevenue * 12);
  const otherTaxable = Math.max(0, input.otherTaxableIncome);

  // --- 1. CENÁRIO CPF / NANOEMPREENDEDOR ---
  const isDriver = input.activity === 'driver';
  const defaultExemptPercent = isDriver ? 40 : 0;
  const defaultTaxablePercent = isDriver ? 60 : 100;

  const standardParcelaTributavel = annualRevenue * (defaultTaxablePercent / 100);
  let parcelaTributavel = standardParcelaTributavel;
  let livroCaixaAppliedReduction = 0;

  if (input.useLivroCaixa && input.livroCaixaExpenses > 0) {
    const expenses = Math.min(annualRevenue, Math.max(0, input.livroCaixaExpenses));
    if (isDriver) {
      // Para motorista, a lei já presume 40% isento. Livro-caixa reduz ainda mais se despesas comprovadas superarem 40%.
      const netAfterExpenses = Math.max(0, annualRevenue - expenses);
      if (netAfterExpenses < standardParcelaTributavel) {
        livroCaixaAppliedReduction = standardParcelaTributavel - netAfterExpenses;
        parcelaTributavel = netAfterExpenses;
      }
    } else {
      // Para serviços em geral, despesas comprovadas abatem diretamente da receita bruta.
      const netAfterExpenses = Math.max(0, annualRevenue - expenses);
      livroCaixaAppliedReduction = standardParcelaTributavel - netAfterExpenses;
      parcelaTributavel = netAfterExpenses;
    }
  }

  const parcelaIsenta = Math.max(0, annualRevenue - parcelaTributavel);
  const rendimentoTributavelTotal = parcelaTributavel + otherTaxable;

  const cpfIrpfData = calculateIrpfLei15270(rendimentoTributavelTotal);

  // Regra Nanoempreendedor (IBS e CBS - Reforma Tributária)
  // Teto Nano = 50% do teto MEI
  const meiCeiling = input.year === 2027 ? 110000 : 81000;
  const nanoLimitBase = meiCeiling * 0.5; // R$ 55.000 em 2027 | R$ 40.500 em 2026
  const nanoFactor = isDriver ? 0.25 : 1.0;
  const nanoBaseRevenue = annualRevenue * nanoFactor;
  const nanoLimitGross = nanoLimitBase / nanoFactor; // R$ 220.000 em 2027 | R$ 162.000 em 2026 (driver)
  const exceedsNanoLimit = nanoBaseRevenue > nanoLimitBase;

  const cpf: CpfResult = {
    annualRevenue,
    exemptSharePercent: annualRevenue > 0 ? Math.round((parcelaIsenta / annualRevenue) * 100) : defaultExemptPercent,
    taxableSharePercent: annualRevenue > 0 ? Math.round((parcelaTributavel / annualRevenue) * 100) : defaultTaxablePercent,
    parcelaIsenta,
    parcelaTributavel,
    rendimentoTributavelTotal,
    baseCalculo: cpfIrpfData.baseCalculo,
    irpfAnnual: cpfIrpfData.irpfAnnual,
    irpfMonthly: cpfIrpfData.irpfAnnual / 12,
    isIrpfExempt: cpfIrpfData.isIrpfExempt,
    isInGradualReducer: cpfIrpfData.isInGradualReducer,
    nanoBaseRevenue,
    nanoLimitBase,
    nanoLimitGross,
    exceedsNanoLimit,
    effectiveRatePercent: annualRevenue > 0 ? (cpfIrpfData.irpfAnnual / annualRevenue) * 100 : 0,
    livroCaixaAppliedReduction,
  };

  // --- 2. CENÁRIO CNPJ MEI ---
  const meiToleranceCeiling = meiCeiling * 1.2; // R$ 132.000 em 2027 | R$ 97.200 em 2026
  const dasAnnual = DAS_MENSAL_MEI * 12;

  let status: MeiResult['status'] = 'within_ceiling';
  let excessAmount = 0;
  let excessTax = 0;
  let estimatedMeAnnualTax = 0;

  if (annualRevenue > meiToleranceCeiling) {
    status = 'disqualified';
    excessAmount = annualRevenue - meiCeiling;
    // Estimativa conservadora de Simples Nacional (Anexo III inicial 6% sobre o total) ao migrar para ME
    estimatedMeAnnualTax = annualRevenue * 0.06;
  } else if (annualRevenue > meiCeiling) {
    status = 'tolerance_zone';
    excessAmount = annualRevenue - meiCeiling;
    excessTax = excessAmount * 0.06;
  }

  const meiExemptPercent = isDriver ? 60 : 32;
  const meiTaxablePercent = isDriver ? 40 : 68;
  const meiParcelaIsenta = annualRevenue * (meiExemptPercent / 100);
  const meiParcelaTributavel = annualRevenue * (meiTaxablePercent / 100);
  const meiRendimentoTotal = meiParcelaTributavel + otherTaxable;
  const meiIrpfData = calculateIrpfLei15270(meiRendimentoTotal);

  const totalMeiCost =
    status === 'disqualified'
      ? estimatedMeAnnualTax + meiIrpfData.irpfAnnual
      : dasAnnual + excessTax + meiIrpfData.irpfAnnual;

  const mei: MeiResult = {
    annualRevenue,
    meiCeiling,
    meiToleranceCeiling,
    dasMonthly: DAS_MENSAL_MEI,
    dasAnnual,
    status,
    excessAmount,
    excessTax,
    estimatedMeAnnualTax,
    exemptProfitPercent: meiExemptPercent,
    taxableProfitPercent: meiTaxablePercent,
    parcelaIsenta: meiParcelaIsenta,
    parcelaTributavel: meiParcelaTributavel,
    rendimentoTributavelTotal: meiRendimentoTotal,
    irpfAnnual: meiIrpfData.irpfAnnual,
    totalAnnualCost: totalMeiCost,
    totalMonthlyCost: totalMeiCost / 12,
    effectiveRatePercent: annualRevenue > 0 ? (totalMeiCost / annualRevenue) * 100 : 0,
  };

  // --- 3. VEREDITO COMPARATIVO ---
  const showMeiIncompatibilityAlert = input.currentRegime === 'mei';
  let verdict: VerdictResult;

  if (cpf.exceedsNanoLimit && mei.status === 'disqualified') {
    verdict = {
      bestOption: 'me_required',
      headline: 'Atenção: seu faturamento exige Microempresa (ME)',
      subheadline: `Acima de ${formatBRLCompact(cpf.nanoLimitGross)}/ano no CPF e ${formatBRLCompact(mei.meiToleranceCeiling)}/ano no MEI, ambos os regimes simplificados são ultrapassados. O caminho legal é abrir uma ME no Simples Nacional.`,
      annualSavings: 0,
      monthlySavings: 0,
      showMeiIncompatibilityAlert,
    };
  } else if (mei.status === 'disqualified' && !cpf.exceedsNanoLimit) {
    // Caso clássico do motorista entre R$ 132 mil e R$ 220 mil em 2027: estoura MEI mas ainda cabe no Nano CPF!
    const diff = mei.totalAnnualCost - cpf.irpfAnnual;
    if (cpf.irpfAnnual <= mei.totalAnnualCost) {
      verdict = {
        bestOption: 'cpf',
        headline: `Melhor opção: CPF / Nanoempreendedor — você economiza ${formatBRL(Math.abs(diff))}/ano`,
        subheadline: `Seu faturamento ultrapassa o teto de tolerância do MEI (${formatBRLCompact(mei.meiToleranceCeiling)}/ano), mas ainda está dentro do teto do Nanoempreendedor (${formatBRLCompact(cpf.nanoLimitGross)}/ano), evitando a abertura de ME.`,
        annualSavings: Math.abs(diff),
        monthlySavings: Math.abs(diff) / 12,
        showMeiIncompatibilityAlert,
      };
    } else {
      verdict = {
        bestOption: 'me_required',
        headline: `Atenção: ME no Simples Nacional pode sair mais barato que o CPF`,
        subheadline: `Embora ainda caiba no teto do Nanoempreendedor (${formatBRLCompact(cpf.nanoLimitGross)}/ano), o IRPF no CPF (${formatBRL(cpf.irpfAnnual)}/ano) supera a alíquota inicial de uma ME (~${formatBRL(mei.estimatedMeAnnualTax)}/ano). Avalie Livro-Caixa ou abertura de ME.`,
        annualSavings: Math.abs(diff),
        monthlySavings: Math.abs(diff) / 12,
        showMeiIncompatibilityAlert,
      };
    }
  } else if (cpf.exceedsNanoLimit && mei.status !== 'disqualified') {
    const savings = Math.max(0, cpf.irpfAnnual - mei.totalAnnualCost);
    verdict = {
      bestOption: 'mei',
      headline: `Melhor opção: CNPJ MEI — você economiza ${formatBRL(savings)}/ano`,
      subheadline: `No CPF você estoura o teto do Nanoempreendedor (${formatBRLCompact(cpf.nanoLimitGross)}/ano) e teria que abrir ME. No MEI você permanece regular pagando apenas o DAS fixo.`,
      annualSavings: savings,
      monthlySavings: savings / 12,
      showMeiIncompatibilityAlert,
    };
  } else {
    // Ambos estão dentro dos limites legais
    const diff = cpf.irpfAnnual - mei.totalAnnualCost;
    if (Math.abs(diff) < 1) {
      verdict = {
        bestOption: 'tie',
        headline: 'Empate técnico entre CPF e CNPJ MEI',
        subheadline: 'Os custos anuais são praticamente equivalentes. O MEI oferece cobertura previdenciária do INSS inclusa no DAS.',
        annualSavings: 0,
        monthlySavings: 0,
        showMeiIncompatibilityAlert,
      };
    } else if (diff > 0) {
      verdict = {
        bestOption: 'mei',
        headline: `Melhor opção: CNPJ MEI — você economiza ${formatBRL(diff)}/ano`,
        subheadline:
          mei.irpfAnnual === 0
            ? `No MEI você paga apenas o DAS${mei.status === 'tolerance_zone' ? ' + 6% sobre o excedente' : ''} (${formatBRL(mei.totalAnnualCost)}/ano) e zera o Imposto de Renda, além de contribuir para o INSS.`
            : `No MEI a parcela tributável no IRPF é menor (${mei.taxableProfitPercent}% contra ${cpf.taxableSharePercent}% no CPF), reduzindo o total que sai do seu bolso.`,
        annualSavings: diff,
        monthlySavings: diff / 12,
        showMeiIncompatibilityAlert,
      };
    } else {
      const savings = Math.abs(diff);
      verdict = {
        bestOption: 'cpf',
        headline: `Melhor opção: CPF / Nanoempreendedor — você economiza ${formatBRL(savings)}/ano`,
        subheadline:
          cpf.irpfAnnual === 0
            ? `Você está 100% isento de Imposto de Renda e de IBS/CBS no CPF, economizando o valor do DAS anual do MEI. Lembre-se de avaliar a contribuição ao INSS por conta própria se desejar aposentadoria.`
            : `Para este faturamento, o imposto no CPF (${formatBRL(cpf.irpfAnnual)}/ano) fica abaixo do custo total no MEI (${formatBRL(mei.totalAnnualCost)}/ano).`,
        annualSavings: savings,
        monthlySavings: savings / 12,
        showMeiIncompatibilityAlert,
      };
    }
  }

  return {
    cpf,
    mei,
    verdict,
  };
}

export interface ReferenceRow {
  annualGross: number;
  monthlyGross: number;
  taxable60Percent: number;
  estimatedIrpfAnnual: number;
  estimatedIrpfMonthly: number;
  nanoStatus: 'Dentro do teto' | 'Limite de isenção' | 'Estoura teto Nano (220k)';
  highlight?: boolean;
  isAlert?: boolean;
}

export const REFERENCE_TABLE_2027_DRIVER: ReferenceRow[] = [
  {
    annualGross: 100000,
    monthlyGross: 8333.33,
    taxable60Percent: 60000,
    estimatedIrpfAnnual: 0,
    estimatedIrpfMonthly: 0,
    nanoStatus: 'Limite de isenção',
    highlight: true,
  },
  {
    annualGross: 120000,
    monthlyGross: 10000,
    taxable60Percent: 72000,
    estimatedIrpfAnnual: 3968,
    estimatedIrpfMonthly: 330.67,
    nanoStatus: 'Dentro do teto',
  },
  {
    annualGross: 144000,
    monthlyGross: 12000,
    taxable60Percent: 86400,
    estimatedIrpfAnnual: 7928,
    estimatedIrpfMonthly: 660.67,
    nanoStatus: 'Dentro do teto',
  },
  {
    annualGross: 156000,
    monthlyGross: 13000,
    taxable60Percent: 93600,
    estimatedIrpfAnnual: 9984,
    estimatedIrpfMonthly: 832,
    nanoStatus: 'Dentro do teto',
  },
  {
    annualGross: 168000,
    monthlyGross: 14000,
    taxable60Percent: 100800,
    estimatedIrpfAnnual: 11964,
    estimatedIrpfMonthly: 997,
    nanoStatus: 'Dentro do teto',
  },
  {
    annualGross: 180000,
    monthlyGross: 15000,
    taxable60Percent: 108000,
    estimatedIrpfAnnual: 13944,
    estimatedIrpfMonthly: 1162,
    nanoStatus: 'Dentro do teto',
  },
  {
    annualGross: 204000,
    monthlyGross: 17000,
    taxable60Percent: 122400,
    estimatedIrpfAnnual: 17904,
    estimatedIrpfMonthly: 1492,
    nanoStatus: 'Dentro do teto',
  },
  {
    annualGross: 240000,
    monthlyGross: 20000,
    taxable60Percent: 144000,
    estimatedIrpfAnnual: 23844,
    estimatedIrpfMonthly: 1987,
    nanoStatus: 'Estoura teto Nano (220k)',
    isAlert: true,
  },
];
