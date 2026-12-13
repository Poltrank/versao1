import React, { useState, useEffect } from 'react';
import { Car, Briefcase, UserCheck, Building2, Scale, Calendar, BookOpen } from 'lucide-react';
import {
  ActivityType,
  CurrentRegimeType,
  ReferenceYear,
  SimulationInput,
  formatBRL,
  formatBRLCompact,
} from '../utils/taxEngine';

interface SimulatorControlsProps {
  input: SimulationInput;
  onChange: (next: SimulationInput) => void;
}

const PRESET_MONTHLY_VALUES = [5000, 8333, 10000, 14000, 18000];

export const SimulatorControls: React.FC<SimulatorControlsProps> = ({ input, onChange }) => {
  const [monthlyText, setMonthlyText] = useState<string>(
    input.monthlyRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
  );
  const [otherIncomeText, setOtherIncomeText] = useState<string>(
    input.otherTaxableIncome > 0
      ? input.otherTaxableIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : ''
  );
  const [livroCaixaText, setLivroCaixaText] = useState<string>(
    input.livroCaixaExpenses > 0
      ? input.livroCaixaExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : ''
  );

  useEffect(() => {
    setMonthlyText(
      input.monthlyRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
    );
  }, [input.monthlyRevenue]);

  const parseCurrencyInput = (raw: string): number => {
    const cleaned = raw.replace(/[^\d,]/g, '').replace(',', '.');
    const parsed = parseFloat(cleaned);
    return Number.isNaN(parsed) ? 0 : Math.max(0, parsed);
  };

  const handleMonthlyInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setMonthlyText(raw);
    const digitsOnly = raw.replace(/\D/g, '');
    const numeric = digitsOnly ? parseInt(digitsOnly, 10) : 0;
    onChange({ ...input, monthlyRevenue: Math.min(100000, Math.max(0, numeric)) });
  };

  const handleMonthlyBlur = () => {
    setMonthlyText(
      input.monthlyRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
    );
  };

  const handleOtherIncomeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setOtherIncomeText(raw);
    onChange({ ...input, otherTaxableIncome: parseCurrencyInput(raw) });
  };

  const handleOtherIncomeBlur = () => {
    if (input.otherTaxableIncome <= 0) {
      setOtherIncomeText('');
    } else {
      setOtherIncomeText(
        input.otherTaxableIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      );
    }
  };

  const handleLivroCaixaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setLivroCaixaText(raw);
    onChange({ ...input, livroCaixaExpenses: parseCurrencyInput(raw) });
  };

  const handleLivroCaixaBlur = () => {
    if (input.livroCaixaExpenses <= 0) {
      setLivroCaixaText('');
    } else {
      setLivroCaixaText(
        input.livroCaixaExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      );
    }
  };

  const sliderMin = 2000;
  const sliderMax = 25000;
  const clampedForSlider = Math.min(sliderMax, Math.max(sliderMin, input.monthlyRevenue));
  const sliderPercent = ((clampedForSlider - sliderMin) / (sliderMax - sliderMin)) * 100;
  const annualGross = input.monthlyRevenue * 12;

  const setActivity = (activity: ActivityType) => onChange({ ...input, activity });
  const setRegime = (currentRegime: CurrentRegimeType) => onChange({ ...input, currentRegime });
  const setYear = (year: ReferenceYear) => onChange({ ...input, year });

  return (
    <div className="space-y-6">
      {/* PASSO 1: PERFIL DO USUÁRIO */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
        <div className="mb-5">
          <p className="text-xs font-semibold text-emerald-700 tracking-wide">Passo 1 de 2</p>
          <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
            Qual é o seu perfil de trabalho?
          </h2>
        </div>

        {/* Pergunta 1: Atividade principal */}
        <div className="space-y-2.5">
          <label className="block text-sm font-semibold text-slate-800">
            1. Qual sua atividade principal?
          </label>
          <div className="grid grid-cols-1 gap-2.5">
            <button
              type="button"
              onClick={() => setActivity('driver')}
              aria-pressed={input.activity === 'driver'}
              className={`min-h-[54px] w-full text-left px-4 py-3 rounded-xl border transition-all flex items-start gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                input.activity === 'driver'
                  ? 'border-emerald-600 bg-emerald-50/70 text-slate-900 ring-1 ring-emerald-600'
                  : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
              }`}
            >
              <Car
                className={`w-5 h-5 mt-0.5 shrink-0 ${
                  input.activity === 'driver' ? 'text-emerald-600' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <div>
                <span className="block text-sm font-semibold">
                  Motorista de Aplicativo / Transporte de Passageiros
                </span>
                <span className="block text-xs text-slate-500 mt-0.5">
                  Uber, 99, inDrive — regra especial de presunção (40% isento no IRPF e 25% no Nano)
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActivity('services')}
              aria-pressed={input.activity === 'services'}
              className={`min-h-[54px] w-full text-left px-4 py-3 rounded-xl border transition-all flex items-start gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                input.activity === 'services'
                  ? 'border-emerald-600 bg-emerald-50/70 text-slate-900 ring-1 ring-emerald-600'
                  : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
              }`}
            >
              <Briefcase
                className={`w-5 h-5 mt-0.5 shrink-0 ${
                  input.activity === 'services' ? 'text-emerald-600' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <div>
                <span className="block text-sm font-semibold">
                  Prestador de Serviços em Geral / Outros Autônomos
                </span>
                <span className="block text-xs text-slate-500 mt-0.5">
                  Consultoria, entregas, manutenção, beleza, design, freelas em geral
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Pergunta 2: Como atua hoje */}
        <div className="mt-6 space-y-2.5">
          <label className="block text-sm font-semibold text-slate-800">
            2. Como você atua hoje?
          </label>
          <div className="grid grid-cols-1 gap-2.5">
            <button
              type="button"
              onClick={() => setRegime('cpf')}
              aria-pressed={input.currentRegime === 'cpf'}
              className={`min-h-[48px] w-full text-left px-4 py-3 rounded-xl border transition-all flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                input.currentRegime === 'cpf'
                  ? 'border-emerald-600 bg-emerald-50/70 text-slate-900 ring-1 ring-emerald-600'
                  : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
              }`}
            >
              <UserCheck
                className={`w-5 h-5 shrink-0 ${
                  input.currentRegime === 'cpf' ? 'text-emerald-600' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <span className="text-sm font-medium">
                Uso apenas meu CPF (Autônomo / Nanoempreendedor)
              </span>
            </button>

            <button
              type="button"
              onClick={() => setRegime('mei')}
              aria-pressed={input.currentRegime === 'mei'}
              className={`min-h-[48px] w-full text-left px-4 py-3 rounded-xl border transition-all flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                input.currentRegime === 'mei'
                  ? 'border-emerald-600 bg-emerald-50/70 text-slate-900 ring-1 ring-emerald-600'
                  : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
              }`}
            >
              <Building2
                className={`w-5 h-5 shrink-0 ${
                  input.currentRegime === 'mei' ? 'text-emerald-600' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <span className="text-sm font-medium">Já tenho CNPJ MEI aberto</span>
            </button>

            <button
              type="button"
              onClick={() => setRegime('compare')}
              aria-pressed={input.currentRegime === 'compare'}
              className={`min-h-[48px] w-full text-left px-4 py-3 rounded-xl border transition-all flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                input.currentRegime === 'compare'
                  ? 'border-emerald-600 bg-emerald-50/70 text-slate-900 ring-1 ring-emerald-600'
                  : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
              }`}
            >
              <Scale
                className={`w-5 h-5 shrink-0 ${
                  input.currentRegime === 'compare' ? 'text-emerald-600' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <span className="text-sm font-medium">
                Ainda não comecei / Quero comparar as duas opções
              </span>
            </button>
          </div>
        </div>

        {/* Pergunta 3: Ano de referência */}
        <div className="mt-6 space-y-2.5">
          <label className="block text-sm font-semibold text-slate-800">
            3. Ano de referência
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setYear(2027)}
              aria-pressed={input.year === 2027}
              className={`min-h-[52px] text-left px-4 py-3 rounded-xl border transition-all flex items-start gap-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                input.year === 2027
                  ? 'border-emerald-600 bg-emerald-50/70 text-slate-900 ring-1 ring-emerald-600'
                  : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
              }`}
            >
              <Calendar
                className={`w-4 h-4 mt-0.5 shrink-0 ${
                  input.year === 2027 ? 'text-emerald-600' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <div>
                <span className="block text-sm font-bold">2027</span>
                <span className="block text-xs text-slate-500">
                  Novas regras da Reforma e novo teto MEI
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setYear(2026)}
              aria-pressed={input.year === 2026}
              className={`min-h-[52px] text-left px-4 py-3 rounded-xl border transition-all flex items-start gap-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                input.year === 2026
                  ? 'border-emerald-600 bg-emerald-50/70 text-slate-900 ring-1 ring-emerald-600'
                  : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
              }`}
            >
              <Calendar
                className={`w-4 h-4 mt-0.5 shrink-0 ${
                  input.year === 2026 ? 'text-emerald-600' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <div>
                <span className="block text-sm font-bold">2026</span>
                <span className="block text-xs text-slate-500">
                  Regras atuais de transição (teto R$ 81 mil)
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* PASSO 2: SIMULADOR DE FATURAMENTO */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
        <div className="mb-5">
          <p className="text-xs font-semibold text-emerald-700 tracking-wide">Passo 2 de 2</p>
          <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
            Quanto você fatura por mês?
          </h2>
        </div>

        {/* Input numérico + Faturamento anual equivalente */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex-1">
              <label
                htmlFor="monthly-revenue-input"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Faturamento bruto mensal
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-semibold text-slate-500 pointer-events-none">
                  R$
                </span>
                <input
                  id="monthly-revenue-input"
                  type="text"
                  inputMode="numeric"
                  value={monthlyText}
                  onChange={handleMonthlyInputChange}
                  onBlur={handleMonthlyBlur}
                  className="w-full min-h-[52px] pl-11 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xl font-bold text-slate-900 tabular-nums focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none transition-all"
                  placeholder="10.000"
                />
              </div>
            </div>

            <div className="sm:text-right bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-3">
              <span className="block text-xs font-medium text-slate-500">
                Faturamento Bruto Anual (12x)
              </span>
              <span className="block font-display text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
                {formatBRL(annualGross)}
              </span>
            </div>
          </div>

          {/* Range Slider */}
          <div className="pt-2">
            <input
              type="range"
              aria-label="Faturamento mensal bruto"
              min={sliderMin}
              max={sliderMax}
              step={250}
              value={clampedForSlider}
              onChange={(e) =>
                onChange({ ...input, monthlyRevenue: Number(e.target.value) })
              }
              className="tax-slider"
              style={{
                background: `linear-gradient(to right, #059669 0%, #059669 ${sliderPercent}%, #E2E8F0 ${sliderPercent}%, #E2E8F0 100%)`,
              }}
            />
            <div className="flex justify-between text-xs text-slate-500 mt-2 tabular-nums">
              <span>R$ 2.000/mês</span>
              <span>R$ 13.500/mês</span>
              <span>R$ 25.000/mês</span>
            </div>
          </div>

          {/* Botões de atalho para toque rápido no celular */}
          <div>
            <span className="block text-xs font-medium text-slate-500 mb-2">
              Atalhos rápidos mensais:
            </span>
            <div className="flex flex-wrap gap-2">
              {PRESET_MONTHLY_VALUES.map((val) => {
                const isActive = input.monthlyRevenue === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => onChange({ ...input, monthlyRevenue: val })}
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {formatBRLCompact(val)}/mês
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Opções adicionais */}
        <div className="mt-6 pt-5 border-t border-slate-100 space-y-5">
          <div>
            <label
              htmlFor="other-income-input"
              className="block text-sm font-semibold text-slate-800"
            >
              Outras rendas tributáveis no CPF no ano (opcional)
            </label>
            <p className="text-xs text-slate-500 mt-0.5 mb-2">
              Ex: salário CLT, pró-labore ou aluguéis recebidos no mesmo ano. Padrão: R$ 0,00.
            </p>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500 pointer-events-none">
                R$
              </span>
              <input
                id="other-income-input"
                type="text"
                inputMode="decimal"
                value={otherIncomeText}
                onChange={handleOtherIncomeChange}
                onBlur={handleOtherIncomeBlur}
                placeholder="0,00"
                className="w-full min-h-[48px] pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-base font-medium text-slate-900 tabular-nums focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none transition-all"
              />
            </div>
          </div>

          {/* Toggle Livro-Caixa */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-2.5">
                <BookOpen className="w-5 h-5 text-slate-600 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <label
                    htmlFor="livro-caixa-toggle"
                    className="block text-sm font-semibold text-slate-900 cursor-pointer"
                  >
                    Uso Livro-Caixa com despesas comprovadas no CPF?
                  </label>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {input.useLivroCaixa
                      ? input.activity === 'driver'
                        ? 'Para motoristas, a lei já isenta 40%. O Livro-Caixa abate ainda mais se suas despesas comprovadas superarem 40% do bruto.'
                        : 'Suas despesas comprovadas (aluguel, internet, insumos) abatem diretamente o rendimento tributável no CPF.'
                      : 'Padrão: Não — utiliza a presunção legal e o desconto simplificado padrão de R$ 17.640,00.'}
                  </p>
                </div>
              </div>

              <button
                id="livro-caixa-toggle"
                type="button"
                role="switch"
                aria-checked={input.useLivroCaixa}
                onClick={() =>
                  onChange({
                    ...input,
                    useLivroCaixa: !input.useLivroCaixa,
                  })
                }
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                  input.useLivroCaixa ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span className="sr-only">Ativar Livro-Caixa</span>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out ${
                    input.useLivroCaixa ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {input.useLivroCaixa && (
              <div className="mt-4 pt-3 border-t border-slate-200/80">
                <label
                  htmlFor="livro-caixa-expenses"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Total de despesas dedutíveis comprovadas no ano (opcional)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500 pointer-events-none">
                    R$
                  </span>
                  <input
                    id="livro-caixa-expenses"
                    type="text"
                    inputMode="decimal"
                    value={livroCaixaText}
                    onChange={handleLivroCaixaChange}
                    onBlur={handleLivroCaixaBlur}
                    placeholder="Ex: 55.000,00"
                    className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-900 tabular-nums focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
