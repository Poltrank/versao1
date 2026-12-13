import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FaqItem {
  id: string;
  question: string;
  answer: string[];
}

const MYTHS_AND_TRUTHS: FaqItem[] = [
  {
    id: 'nano-220k',
    question: 'Nanoempreendedor que fatura até R$ 220 mil não paga nada?',
    answer: [
      'Mito parcial. É muito importante separar dois impostos diferentes: os impostos sobre consumo da Reforma Tributária (IBS e CBS) e o Imposto de Renda Pessoa Física (IRPF).',
      'Para motoristas de aplicativo em 2027, a lei considera apenas 25% do faturamento bruto na conta do Nanoempreendedor, garantindo isenção total de IBS e CBS até R$ 220 mil brutos/ano. Porém, a regra dos 25% NÃO vale para o Imposto de Renda: no IRPF, 60% do seu faturamento bruto entra como rendimento tributável. Quem fatura acima de R$ 100 mil brutos/ano (R$ 60 mil tributáveis) passa a pagar IRPF no CPF.',
    ],
  },
  {
    id: 'receita-fiscalizacao',
    question: 'A Receita Federal fiscaliza por sorteio ou pega todo mundo?',
    answer: [
      'Mito de que é por sorteio. Hoje a fiscalização é 100% eletrônica e automatizada, cruzando dados o ano inteiro.',
      'Os aplicativos de transporte e entrega (Uber, 99, inDrive, iFood) informam à Receita Federal exatamente quanto repassaram para o seu CPF ou CNPJ via DIRF/eSocial/EFD-Reinf, enquanto bancos e operadoras de Pix/cartão enviam a e-Financeira quando há movimentação relevante. Se você receber na conta pessoal e não declarar corretamente ou ultrapassar os limites sem recolher o imposto devido, a malha fina identifica a divergência automaticamente.',
    ],
  },
  {
    id: 'pagar-menos-legalmente',
    question: 'Como pagar menos imposto legalmente?',
    answer: [
      'Existem duas estratégias principais e 100% dentro da lei, dependendo da sua faixa de faturamento:',
      '1) No CPF com Livro-Caixa: se você atua no CPF e tem despesas comprovadas com nota fiscal ligadas ao trabalho (ex: aluguel do carro para app, combustível, manutenção, seguro ou espaço de trabalho para prestadores de serviço) que superam a isenção padrão, registrar essas despesas no Carnê-Leão/Livro-Caixa reduz legalmente a base do Imposto de Renda.',
      '2) Atuando com CNPJ MEI e Conta PJ: para motoristas dentro do teto do MEI (até R$ 110 mil projetados em 2027, ou R$ 81 mil em 2026), 60% do faturamento é lucro isento e apenas 40% é tributável no IRPF. Recebendo os repasses dos aplicativos na Conta PJ do MEI e pagando apenas o DAS mensal fixo, você zera o Imposto de Renda e ainda garante cobertura do INSS.',
    ],
  },
];

export const MythsFaqSection: React.FC = () => {
  const [openId, setOpenId] = useState<string>('nano-220k');

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? '' : id));
  };

  return (
    <section id="mitos-verdades" className="py-12 sm:py-16 border-t border-slate-200 bg-[#F8FAFC] scroll-mt-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <p className="text-xs font-semibold text-emerald-700 tracking-wide">
            Tira-Dúvidas Direto ao Ponto
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1 text-balance">
            Mitos e Verdades Rápidos
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Entenda os pontos que mais geram confusão entre motoristas de app e autônomos antes de escolher entre CPF e MEI.
          </p>
        </div>

        <div className="space-y-3">
          {MYTHS_AND_TRUTHS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  className="w-full min-h-[60px] px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                >
                  <span className="font-display text-base sm:text-lg font-bold text-slate-900">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-emerald-600' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 border-t border-slate-100 space-y-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                    {item.answer.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
