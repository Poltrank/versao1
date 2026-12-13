import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 bg-white py-8 sm:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="max-w-xl">
          <p className="font-display text-sm font-bold text-slate-900">
            Simulador Tributário · CPF Nanoempreendedor vs. CNPJ MEI
          </p>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            Ferramenta educativa de simulação baseada na Lei nº 15.270/2025 (tabela progressiva e isenção do IRPF), nas regras da Reforma Tributária para o Nanoempreendedor e nos tetos projetados do MEI para 2026 e 2027. Consulte um contador para casos específicos ou abertura de ME.
          </p>
        </div>

        <nav
          aria-label="Links do rodapé"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600 shrink-0"
        >
          <a href="#topo" className="hover:text-slate-900 hover:underline">
            Início
          </a>
          <a href="#simulador" className="hover:text-slate-900 hover:underline">
            Simulador
          </a>
          <a href="#tabela-2027" className="hover:text-slate-900 hover:underline">
            Tabela 2027
          </a>
          <a href="#mitos-verdades" className="hover:text-slate-900 hover:underline">
            Mitos e Verdades
          </a>
        </nav>
      </div>
    </footer>
  );
};
