import React from 'react';
import { CheckCircle2, AlertOctagon, ArrowUpRight } from 'lucide-react';
import {
  REFERENCE_TABLE_2027_DRIVER,
  formatBRL,
  formatBRLCompact,
} from '../utils/taxEngine';

interface ReferenceTableSectionProps {
  onSelectMonthlyRevenue: (monthly: number) => void;
}

export const ReferenceTableSection: React.FC<ReferenceTableSectionProps> = ({
  onSelectMonthlyRevenue,
}) => {
  const handleSelectRow = (monthlyGross: number) => {
    onSelectMonthlyRevenue(Math.round(monthlyGross));
    const el = document.getElementById('simulador');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="tabela-2027" className="py-12 sm:py-16 border-t border-slate-200 bg-white scroll-mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold text-emerald-700 tracking-wide">
            Referência Rápida · Motorista de Aplicativo no CPF (2027)
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1 text-balance">
            Quanto sai do bolso por faixa de faturamento no CPF - 2027
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Simulação pronta para motorista de app no CPF (sem Livro-Caixa e sem outras rendas), considerando 40% de isenção legal e a tabela progressiva com isenção até R$ 60 mil tributáveis/ano. Toque em qualquer faixa para testar no simulador.
          </p>
        </div>

        {/* Visualização em tabela para tablet/desktop */}
        <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-4">Faturamento Anual Bruto</th>
                <th className="py-3.5 px-4">Média Mensal</th>
                <th className="py-3.5 px-4">Base Tributável (60%)</th>
                <th className="py-3.5 px-4">IRPF Estimado no Ano</th>
                <th className="py-3.5 px-4">Status Teto Nano (IBS/CBS)</th>
                <th className="py-3.5 px-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {REFERENCE_TABLE_2027_DRIVER.map((row) => (
                <tr
                  key={row.annualGross}
                  className={`transition-colors ${
                    row.highlight
                      ? 'bg-emerald-50/50 hover:bg-emerald-50/80'
                      : row.isAlert
                      ? 'bg-red-50/40 hover:bg-red-50/70'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <td className="py-3.5 px-4 font-bold text-slate-900 tabular-nums">
                    {formatBRLCompact(row.annualGross)}/ano
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 tabular-nums">
                    {formatBRLCompact(row.monthlyGross)}/mês
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 tabular-nums">
                    {formatBRLCompact(row.taxable60Percent)}/ano
                  </td>
                  <td
                    className={`py-3.5 px-4 font-bold tabular-nums ${
                      row.estimatedIrpfAnnual === 0
                        ? 'text-emerald-700'
                        : row.isAlert
                        ? 'text-red-700'
                        : 'text-slate-900'
                    }`}
                  >
                    {row.estimatedIrpfAnnual === 0
                      ? 'R$ 0,00 (Isento)'
                      : `~${formatBRL(row.estimatedIrpfAnnual)}/ano`}
                  </td>
                  <td className="py-3.5 px-4">
                    {row.isAlert ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
                        <AlertOctagon className="w-4 h-4 shrink-0" aria-hidden="true" />
                        {row.nanoStatus}
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                          row.highlight ? 'text-emerald-700' : 'text-slate-700'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            row.highlight ? 'text-emerald-600' : 'text-slate-400'
                          }`}
                          aria-hidden="true"
                        />
                        {row.nanoStatus}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleSelectRow(row.monthlyGross)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline cursor-pointer whitespace-nowrap"
                    >
                      <span>Simular</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Visualização em lista mobile-first */}
        <div className="md:hidden space-y-3">
          {REFERENCE_TABLE_2027_DRIVER.map((row) => (
            <button
              key={row.annualGross}
              type="button"
              onClick={() => handleSelectRow(row.monthlyGross)}
              className={`w-full text-left rounded-2xl border p-4 transition-colors cursor-pointer ${
                row.highlight
                  ? 'border-emerald-200 bg-emerald-50/60'
                  : row.isAlert
                  ? 'border-red-200 bg-red-50/50'
                  : 'border-slate-200 bg-white active:bg-slate-50'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="block font-display text-base font-bold text-slate-900 tabular-nums">
                    {formatBRLCompact(row.annualGross)}/ano
                  </span>
                  <span className="block text-xs text-slate-500 tabular-nums">
                    {formatBRLCompact(row.monthlyGross)}/mês · Base 60%: {formatBRLCompact(row.taxable60Percent)}
                  </span>
                </div>
                <div className="text-right">
                  <span
                    className={`block font-display text-base font-bold tabular-nums ${
                      row.estimatedIrpfAnnual === 0
                        ? 'text-emerald-700'
                        : row.isAlert
                        ? 'text-red-700'
                        : 'text-slate-900'
                    }`}
                  >
                    {row.estimatedIrpfAnnual === 0
                      ? 'R$ 0,00'
                      : `~${formatBRLCompact(row.estimatedIrpfAnnual)}/ano`}
                  </span>
                  <span className="block text-[11px] font-medium text-slate-500">
                    {row.estimatedIrpfAnnual === 0 ? 'Limite de isenção' : 'IRPF estimado'}
                  </span>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center justify-between text-xs">
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    row.isAlert
                      ? 'text-red-700'
                      : row.highlight
                      ? 'text-emerald-700'
                      : 'text-slate-600'
                  }`}
                >
                  {row.isAlert ? (
                    <AlertOctagon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  {row.nanoStatus}
                </span>
                <span className="font-semibold text-emerald-700 inline-flex items-center gap-1">
                  Simular <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
