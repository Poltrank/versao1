import React from 'react';
import { ArrowDown } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const handleStart = () => {
    const el = document.getElementById('simulador');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="topo" className="pt-8 pb-8 sm:pt-12 sm:pb-10 border-b border-slate-200/80 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-medium text-slate-500 mb-4">
            <span>Motoristas de App (Uber, 99, inDrive) e Autônomos</span>
            <span aria-hidden="true">·</span>
            <span>Regras 2026 e 2027</span>
            <span aria-hidden="true">·</span>
            <span>Sem cadastro</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-slate-900 leading-[1.12] text-balance">
            Descubra quanto você pode faturar sem pagar Imposto de Renda e qual a melhor opção para você
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
            Compare na hora quanto sai do seu bolso atuando no{' '}
            <strong className="font-semibold text-slate-900">CPF (Autônomo / Nanoempreendedor)</strong> ou no{' '}
            <strong className="font-semibold text-slate-900">CNPJ MEI</strong>, já considerando a isenção de IRPF até R$ 5 mil/mês tributáveis e as novas regras da Reforma Tributária para 2027.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={handleStart}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-white font-semibold text-base inline-flex items-center justify-center gap-2 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              <span>Calcular meu imposto agora</span>
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </button>
            <span className="text-sm text-slate-500">
              Resultado imediato em menos de 30 segundos
            </span>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8">
          <div>
            <p className="text-xs font-medium text-slate-500">Isenção máxima de IRPF (App no CPF)</p>
            <p className="mt-1 font-display text-xl sm:text-2xl font-bold text-emerald-600 tabular-nums">
              Até R$ 100.000/ano
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Equivalente a R$ 8.333/mês brutos</p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Teto Nanoempreendedor 2027 (App)</p>
            <p className="mt-1 font-display text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
              Até R$ 220.000/ano
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Isento de IBS/CBS (regra dos 25%)</p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Teto projetado do MEI 2027</p>
            <p className="mt-1 font-display text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
              Até R$ 110.000/ano
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Ou até R$ 132.000 com tolerância de 20%</p>
          </div>
        </div>
      </div>
    </section>
  );
};
