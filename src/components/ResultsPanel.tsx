import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Info,
  ShieldCheck,
  Building2,
  User,
} from 'lucide-react';
import {
  SimulationInput,
  SimulationOutput,
  formatBRL,
  formatBRLCompact,
} from '../utils/taxEngine';

interface ResultsPanelProps {
  input: SimulationInput;
  output: SimulationOutput;
}

type MobileTab = 'both' | 'cpf' | 'mei';

export const ResultsPanel: React.FC<ResultsPanelProps> = ({ input, output }) => {
  const [mobileTab, setMobileTab] = useState<MobileTab>('both');
  const { cpf, mei, verdict } = output;

  const isDriver = input.activity === 'driver';

  const getMeiStatusMeta = () => {
    if (mei.status === 'within_ceiling') {
      return {
        label: `Dentro do teto MEI (${formatBRLCompact(mei.meiCeiling)}/ano)`,
        tone: 'text-emerald-700 bg-emerald-50 border-emerald-200',
        Icon: CheckCircle2,
      };
    }
    if (mei.status === 'tolerance_zone') {
      return {
        label: `Faixa de tolerância (+6% sobre excedente até ${formatBRLCompact(mei.meiToleranceCeiling)})`,
        tone: 'text-amber-800 bg-amber-50 border-amber-200',
        Icon: AlertTriangle,
      };
    }
    return {
      label: `Desenquadrado para ME (ultrapassa ${formatBRLCompact(mei.meiToleranceCeiling)}/ano)`,
      tone: 'text-red-700 bg-red-50 border-red-200',
      Icon: AlertOctagon,
    };
  };

  const meiStatus = getMeiStatusMeta();

  return (
    <div id="comparativo" className="space-y-5 scroll-mt-20">
      {/* AVISO DE INCOMPATIBILIDADE MEI ATIVO */}
      {verdict.showMeiIncompatibilityAlert && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-bold text-amber-950">
              Regra de incompatibilidade para quem já tem CNPJ MEI ativo
            </h3>
            <p className="text-sm text-amber-900 mt-1 leading-relaxed">
              Quem possui CNPJ MEI ativo <strong>não pode</strong> utilizar a regra do Nanoempreendedor no CPF ao mesmo tempo. Para evitar bitributação ou problemas com a Receita, você deve receber os repasses dos aplicativos ou clientes diretamente na <strong>Conta PJ do seu MEI</strong>.
            </p>
          </div>
        </div>
      )}

      {/* CARD DE VEREDITO ("A MELHOR OPÇÃO PARA VOCÊ") */}
      <div
        className={`rounded-2xl border p-5 sm:p-6 ${
          verdict.bestOption === 'me_required'
            ? 'border-amber-200 bg-amber-50/70'
            : 'border-emerald-200 bg-emerald-50/80'
        }`}
      >
        <div className="flex items-start gap-3.5">
          {verdict.bestOption === 'me_required' ? (
            <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <ShieldCheck className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <div className="min-w-0 flex-1">
            <p
              className={`text-xs font-semibold ${
                verdict.bestOption === 'me_required' ? 'text-amber-800' : 'text-emerald-800'
              }`}
            >
              A Melhor Opção Para Você ({input.year})
            </p>
            <h3
              className={`font-display text-lg sm:text-xl font-bold mt-1 leading-snug ${
                verdict.bestOption === 'me_required' ? 'text-amber-950' : 'text-emerald-950'
              }`}
            >
              {verdict.headline}
            </h3>
            <p
              className={`text-sm mt-2 leading-relaxed ${
                verdict.bestOption === 'me_required' ? 'text-amber-900' : 'text-emerald-900'
              }`}
            >
              {verdict.subheadline}
            </p>

            {verdict.annualSavings > 1 && verdict.bestOption !== 'me_required' && (
              <div className="mt-4 pt-3 border-t border-emerald-200/70 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm font-medium text-emerald-900 tabular-nums">
                <span>Economia anual estimada: {formatBRL(verdict.annualSavings)}</span>
                <span aria-hidden="true">·</span>
                <span>Equivale a {formatBRL(verdict.monthlySavings)}/mês no bolso</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ABAS MOBILE PARA COMPARAR COM FACILIDADE NO CELULAR */}
      <div className="md:hidden">
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/70 rounded-xl">
          <button
            type="button"
            onClick={() => setMobileTab('both')}
            className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              mobileTab === 'both'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Ver Ambos
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('cpf')}
            className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              mobileTab === 'cpf'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            CPF / Nano
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('mei')}
            className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              mobileTab === 'mei'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            CNPJ MEI
          </button>
        </div>
      </div>

      {/* CARDS COMPARATIVOS LADO A LADO */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* CARD 1: CPF / NANOEMPREENDEDOR */}
        {(mobileTab === 'both' || mobileTab === 'cpf') && (
          <div
            className={`bg-white rounded-2xl border p-5 flex flex-col justify-between ${
              verdict.bestOption === 'cpf'
                ? 'border-emerald-500 ring-1 ring-emerald-500/30'
                : 'border-slate-200'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <User className="w-5 h-5 text-slate-700 shrink-0" aria-hidden="true" />
                  <div>
                    <h4 className="font-display text-base font-bold text-slate-900">
                      CPF / Nanoempreendedor
                    </h4>
                    <p className="text-xs text-slate-500">
                      Autônomo sem CNPJ ({input.year})
                    </p>
                  </div>
                </div>
                {verdict.bestOption === 'cpf' && (
                  <span className="text-xs font-bold text-emerald-700 whitespace-nowrap shrink-0">
                    Mais econômico
                  </span>
                )}
              </div>

              {/* Total que sai do bolso */}
              <div className="py-4 border-b border-slate-100">
                <span className="block text-xs font-medium text-slate-500">
                  Total de IRPF no ano (sai do bolso)
                </span>
                <div className="mt-1 flex items-baseline gap-2">
                  <span
                    className={`font-display text-2xl sm:text-3xl font-extrabold tabular-nums ${
                      cpf.irpfAnnual === 0 ? 'text-emerald-600' : 'text-slate-900'
                    }`}
                  >
                    {formatBRL(cpf.irpfAnnual)}
                  </span>
                  {cpf.irpfAnnual === 0 && (
                    <span className="text-xs font-bold text-emerald-700">100% ISENTO</span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1 tabular-nums">
                  Equivalente a {formatBRL(cpf.irpfMonthly)}/mês · Alíquota efetiva de{' '}
                  {cpf.effectiveRatePercent.toFixed(1).replace('.', ',')}%
                </p>
              </div>

              {/* Detalhamento */}
              <dl className="py-4 space-y-3 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-600">Faturamento bruto anual</dt>
                  <dd className="font-semibold text-slate-900 tabular-nums text-right">
                    {formatBRL(cpf.annualRevenue)}
                  </dd>
                </div>

                <div className="flex justify-between gap-2">
                  <dt className="text-slate-600">
                    Parcela tributável no IRPF ({cpf.taxableSharePercent}%)
                  </dt>
                  <dd className="font-semibold text-slate-900 tabular-nums text-right">
                    {formatBRL(cpf.parcelaTributavel)}
                  </dd>
                </div>

                {input.otherTaxableIncome > 0 && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-600">Outras rendas tributáveis</dt>
                    <dd className="font-semibold text-slate-900 tabular-nums text-right">
                      {formatBRL(input.otherTaxableIncome)}
                    </dd>
                  </div>
                )}

                {cpf.livroCaixaAppliedReduction > 0 && (
                  <div className="flex justify-between gap-2 text-emerald-700">
                    <dt>Abatimento extra Livro-Caixa</dt>
                    <dd className="font-semibold tabular-nums text-right">
                      -{formatBRL(cpf.livroCaixaAppliedReduction)}
                    </dd>
                  </div>
                )}

                <div className="flex justify-between gap-2">
                  <dt className="text-slate-600">Rendimento tributável total</dt>
                  <dd className="font-semibold text-slate-900 tabular-nums text-right">
                    {formatBRL(cpf.rendimentoTributavelTotal)}
                  </dd>
                </div>

                <div className="flex justify-between gap-2 text-xs text-slate-500">
                  <dt>Desconto Simplificado IRPF</dt>
                  <dd className="tabular-nums text-right">-R$ 17.640,00</dd>
                </div>
              </dl>

              {/* Status IBS / CBS */}
              <div
                className={`rounded-xl border p-3.5 text-xs leading-relaxed ${
                  cpf.exceedsNanoLimit
                    ? 'border-red-200 bg-red-50 text-red-900'
                    : 'border-emerald-200 bg-emerald-50/60 text-emerald-900'
                }`}
              >
                <div className="flex items-start gap-2">
                  {cpf.exceedsNanoLimit ? (
                    <AlertOctagon className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <span className="font-bold block">
                      {cpf.exceedsNanoLimit
                        ? 'Estoura o teto do Nanoempreendedor e exige abertura de Microempresa (ME)'
                        : `Isento de IBS e CBS (dentro do teto de ${formatBRLCompact(cpf.nanoLimitGross)}/ano)`}
                    </span>
                    <span className="block mt-1 opacity-90 tabular-nums">
                      Base Nano ({isDriver ? '25% do bruto' : '100% do bruto'}):{' '}
                      {formatBRL(cpf.nanoBaseRevenue)} de {formatBRLCompact(cpf.nanoLimitBase)} permitidos.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {isDriver && (
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-600">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Atenção:</strong> A regra de 25% vale <strong>apenas para IBS/CBS</strong>. No Imposto de Renda (IRPF), entra <strong>60%</strong> do bruto como tributável (40% isento).
                </span>
              </div>
            )}
          </div>
        )}

        {/* CARD 2: CNPJ MEI */}
        {(mobileTab === 'both' || mobileTab === 'mei') && (
          <div
            className={`bg-white rounded-2xl border p-5 flex flex-col justify-between ${
              verdict.bestOption === 'mei'
                ? 'border-emerald-500 ring-1 ring-emerald-500/30'
                : 'border-slate-200'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-5 h-5 text-slate-700 shrink-0" aria-hidden="true" />
                  <div>
                    <h4 className="font-display text-base font-bold text-slate-900">
                      CNPJ MEI (Conta PJ)
                    </h4>
                    <p className="text-xs text-slate-500">
                      Microempreendedor Individual ({input.year})
                    </p>
                  </div>
                </div>
                {verdict.bestOption === 'mei' && (
                  <span className="text-xs font-bold text-emerald-700 whitespace-nowrap shrink-0">
                    Mais econômico
                  </span>
                )}
              </div>

              {/* Total que sai do bolso */}
              <div className="py-4 border-b border-slate-100">
                <span className="block text-xs font-medium text-slate-500">
                  {mei.status === 'disqualified'
                    ? 'Estimativa migrando para ME (Simples ~6% + IRPF)'
                    : 'Custo total anual (DAS + Excedente + IRPF)'}
                </span>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
                    {formatBRL(mei.totalAnnualCost)}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 tabular-nums">
                  Equivale a {formatBRL(mei.totalMonthlyCost)}/mês · Alíquota efetiva de{' '}
                  {mei.effectiveRatePercent.toFixed(1).replace('.', ',')}%
                </p>
              </div>

              {/* Detalhamento */}
              <dl className="py-4 space-y-3 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-600">Teto permitido em {input.year}</dt>
                  <dd className="font-semibold text-slate-900 tabular-nums text-right">
                    {formatBRL(mei.meiCeiling)}
                  </dd>
                </div>

                {mei.status !== 'disqualified' ? (
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-600">
                      DAS anual (12x {formatBRL(mei.dasMonthly)})
                    </dt>
                    <dd className="font-semibold text-slate-900 tabular-nums text-right">
                      {formatBRL(mei.dasAnnual)}
                    </dd>
                  </div>
                ) : (
                  <div className="flex justify-between gap-2 text-red-700">
                    <dt>Simples Nacional ME (~6%)</dt>
                    <dd className="font-semibold tabular-nums text-right">
                      {formatBRL(mei.estimatedMeAnnualTax)}
                    </dd>
                  </div>
                )}

                {mei.status === 'tolerance_zone' && (
                  <div className="flex justify-between gap-2 text-amber-800">
                    <dt>Imposto sobre excesso (6%)</dt>
                    <dd className="font-semibold tabular-nums text-right">
                      {formatBRL(mei.excessTax)}
                    </dd>
                  </div>
                )}

                <div className="flex justify-between gap-2">
                  <dt className="text-slate-600">
                    Parcela tributável IRPF ({mei.taxableProfitPercent}%)
                  </dt>
                  <dd className="font-semibold text-slate-900 tabular-nums text-right">
                    {formatBRL(mei.parcelaTributavel)}
                  </dd>
                </div>

                <div className="flex justify-between gap-2">
                  <dt className="text-slate-600">IRPF devido na Pessoa Física</dt>
                  <dd
                    className={`font-semibold tabular-nums text-right ${
                      mei.irpfAnnual === 0 ? 'text-emerald-600' : 'text-slate-900'
                    }`}
                  >
                    {mei.irpfAnnual === 0 ? 'R$ 0,00 (Isento)' : formatBRL(mei.irpfAnnual)}
                  </dd>
                </div>
              </dl>

              {/* Status do limite MEI */}
              <div className={`rounded-xl border p-3.5 text-xs leading-relaxed ${meiStatus.tone}`}>
                <div className="flex items-start gap-2">
                  <meiStatus.Icon className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-bold block">{meiStatus.label}</span>
                    <span className="block mt-1 opacity-90">
                      {mei.status === 'disqualified'
                        ? 'Acima da margem de 20%, o CNPJ é desenquadrado do MEI e passa para Microempresa (ME), exigindo contador e guia DAS do Simples Nacional.'
                        : 'O DAS mensal já inclui contribuição ao INSS (aposentadoria e benefícios) e isenção total de IBS/CBS.'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-600">
              <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {isDriver
                  ? 'No MEI para transporte de passageiros, 60% do bruto é lucro isento e apenas 40% vai para o cálculo do IRPF (o inverso do CPF).'
                  : 'No MEI para serviços em geral sem contabilidade formal, 32% é lucro isento e 68% entra na base do IRPF.'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
