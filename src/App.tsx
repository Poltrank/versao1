import { useMemo, useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { SimulatorControls } from './components/SimulatorControls';
import { ResultsPanel } from './components/ResultsPanel';
import { ReferenceTableSection } from './components/ReferenceTableSection';
import { MythsFaqSection } from './components/MythsFaqSection';
import { Footer } from './components/Footer';
import { SimulationInput, runTaxSimulation } from './utils/taxEngine';

const DEFAULT_INPUT: SimulationInput = {
  activity: 'driver',
  currentRegime: 'compare',
  year: 2027,
  monthlyRevenue: 10000,
  otherTaxableIncome: 0,
  useLivroCaixa: false,
  livroCaixaExpenses: 0,
};

export default function App() {
  const [input, setInput] = useState<SimulationInput>(DEFAULT_INPUT);

  const output = useMemo(() => runTaxSimulation(input), [input]);

  const handleSelectMonthlyFromTable = (monthly: number) => {
    setInput((prev) => ({
      ...prev,
      activity: 'driver',
      year: 2027,
      monthlyRevenue: monthly,
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header />

      <main className="flex-1">
        <HeroSection />

        <section id="simulador" className="py-8 sm:py-12 scroll-mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              <div className="lg:col-span-5">
                <SimulatorControls input={input} onChange={setInput} />
              </div>

              <div className="lg:col-span-7 lg:sticky lg:top-20">
                <ResultsPanel input={input} output={output} />
              </div>
            </div>
          </div>
        </section>

        <ReferenceTableSection onSelectMonthlyRevenue={handleSelectMonthlyFromTable} />

        <MythsFaqSection />
      </main>

      <Footer />
    </div>
  );
}
