import React, { useState, useEffect, useMemo } from 'react';
import Chart from './components/Chart';
import ControlPanel from './components/ControlPanel';
import AnalysisPanel from './components/AnalysisPanel';
import { generateIsotherm, calculateCO2Density, getPhaseDescription } from './utils/physics';
import { analyzeThermodynamics } from './services/gemini';
import { Beaker, Gauge, Box, Activity, Droplets } from 'lucide-react';

const App: React.FC = () => {
  const [temperature, setTemperature] = useState<number>(300); // Default 300K
  const [pressure, setPressure] = useState<number>(73.8); // Default near Critical Pressure
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Memoize chart data generation
  const data = useMemo(() => {
    return generateIsotherm(temperature);
  }, [temperature]);

  // Calculate specific point data
  const currentDensity = useMemo(() => calculateCO2Density(temperature, pressure), [temperature, pressure]);
  const currentVolume = currentDensity > 0 ? 1 / currentDensity : 0;
  const currentPhase = useMemo(() => getPhaseDescription(temperature, pressure), [temperature, pressure]);

  // Clear analysis when temperature changes significantly
  useEffect(() => {
    if (analysis) {
      setAnalysis(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [temperature]);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeThermodynamics(temperature);
      setAnalysis(result);
    } catch (err) {
      setError("Could not generate analysis. Please check your API key configuration.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-science-500 p-2 rounded-lg text-white shadow-sm">
              <Beaker className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">
                CO<span className="text-sm align-sub">2</span> Density Visualizer
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">Peng-Robinson Equation of State Solver</p>
            </div>
          </div>
          <div className="text-right hidden sm:block">
             <span className="text-xs font-medium text-slate-400 bg-slate-100 px-2 py-1 rounded">React 18 • Gemini 2.5 • Tailwind</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Controls */}
          <div className="lg:col-span-3 order-2 lg:order-1">
             <ControlPanel 
                temperature={temperature} 
                setTemperature={setTemperature} 
                pressure={pressure}
                setPressure={setPressure}
                onAnalyze={handleAnalyze}
                isAnalyzing={isAnalyzing}
             />
          </div>

          {/* Right Column: Chart & Analysis */}
          <div className="lg:col-span-9 order-1 lg:order-2">
            <Chart 
                data={data} 
                temperature={temperature} 
                selectedPressure={pressure}
                currentDensity={currentDensity}
                currentVolume={currentVolume}
            />
            
            {/* Dynamic Stats Bar */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                
                {/* Card 1: State */}
                <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4 relative overflow-hidden group">
                    <div className="absolute right-0 top-0 opacity-5 -rotate-12 transform translate-x-4 -translate-y-4">
                        <Gauge className="w-24 h-24" />
                    </div>
                    <div className="bg-slate-100 p-3 rounded-lg text-slate-600 group-hover:bg-slate-200 transition-colors">
                        <Gauge className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Selected State</p>
                        <div className="flex items-baseline gap-2">
                             <span className="text-lg font-bold text-slate-700">{temperature} K</span>
                             <span className="text-sm text-slate-400">/</span>
                             <span className="text-lg font-bold text-slate-700">{pressure} bar</span>
                        </div>
                    </div>
                </div>

                {/* Card 2: Density / Volume */}
                <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4 relative overflow-hidden group">
                    <div className="absolute right-0 top-0 opacity-5 transform translate-x-2">
                        <Box className="w-24 h-24" />
                    </div>
                    <div className="bg-science-50 p-3 rounded-lg text-science-600 group-hover:bg-science-100 transition-colors">
                        <Box className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Density</p>
                        <p className="text-lg font-mono font-bold text-science-700">
                            {currentDensity.toFixed(1)} <span className="text-xs font-normal text-slate-500">kg/m³</span>
                        </p>
                         <p className="text-[10px] text-slate-400">
                            Vol: {currentVolume.toFixed(4)} m³/kg
                        </p>
                    </div>
                </div>

                 {/* Card 3: Phase */}
                 <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4 relative overflow-hidden group">
                    <div className="absolute right-0 top-0 opacity-5 transform translate-x-2">
                        <Droplets className="w-24 h-24" />
                    </div>
                    <div className={`p-3 rounded-lg transition-colors ${currentPhase.includes('Liquid') ? 'bg-blue-50 text-blue-600' : currentPhase.includes('Supercritical') ? 'bg-purple-50 text-purple-600' : 'bg-orange-50 text-orange-600'}`}>
                        {currentPhase.includes('Liquid') ? <Droplets className="w-6 h-6" /> : <Activity className="w-6 h-6" />}
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Phase</p>
                        <p className={`text-lg font-bold leading-tight ${currentPhase.includes('Liquid') ? 'text-blue-700' : currentPhase.includes('Supercritical') ? 'text-purple-700' : 'text-orange-700'}`}>
                            {currentPhase}
                        </p>
                    </div>
                </div>
            </div>

            <AnalysisPanel 
              analysis={analysis} 
              error={error} 
              onClose={() => setAnalysis(null)} 
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;