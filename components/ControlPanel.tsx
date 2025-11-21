import React from 'react';
import { Thermometer, Info, Gauge } from 'lucide-react';

interface ControlPanelProps {
  temperature: number;
  setTemperature: (t: number) => void;
  pressure: number;
  setPressure: (p: number) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ 
  temperature, 
  setTemperature, 
  pressure,
  setPressure,
  onAnalyze,
  isAnalyzing 
}) => {
  // Common isotherms for quick selection
  const presets = [
    { label: 'Standard (298K)', value: 298 },
    { label: 'Critical (304.1K)', value: 304.13 },
    { label: 'Body Temp (310K)', value: 310 },
    { label: 'Industrial (350K)', value: 350 },
  ];

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-full flex flex-col">
      <div className="flex items-center gap-2 mb-6 text-science-900">
        <Gauge className="w-6 h-6 text-science-600" />
        <h2 className="text-xl font-bold">Conditions</h2>
      </div>

      {/* Temperature Control */}
      <div className="mb-8">
        <div className="flex justify-between mb-2 items-center">
          <label htmlFor="temp-slider" className="text-sm font-medium text-slate-700 flex items-center gap-2">
            <Thermometer className="w-4 h-4 text-slate-400" /> Temperature
          </label>
          <div className="relative">
             <input
                type="number"
                value={temperature}
                onChange={(e) => setTemperature(Number(e.target.value))}
                className="w-20 text-right font-bold text-science-600 border-b border-slate-200 focus:border-science-500 outline-none bg-transparent"
             />
             <span className="text-xs text-slate-400 ml-1">K</span>
          </div>
        </div>
        <input
          id="temp-slider"
          type="range"
          min="250"
          max="500"
          step="0.5"
          value={temperature}
          onChange={(e) => setTemperature(Number(e.target.value))}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-science-600 hover:accent-science-500 transition-all"
        />
        <div className="flex justify-between mt-1 text-xs text-slate-400">
          <span>250K</span>
          <span>500K</span>
        </div>
      </div>

      {/* Pressure Control */}
      <div className="mb-8">
        <div className="flex justify-between mb-2 items-center">
          <label htmlFor="pressure-slider" className="text-sm font-medium text-slate-700 flex items-center gap-2">
            <Gauge className="w-4 h-4 text-slate-400" /> Pressure
          </label>
          <div className="relative">
             <input
                type="number"
                value={pressure}
                onChange={(e) => setPressure(Number(e.target.value))}
                className="w-20 text-right font-bold text-purple-600 border-b border-slate-200 focus:border-purple-500 outline-none bg-transparent"
             />
             <span className="text-xs text-slate-400 ml-1">bar</span>
          </div>
        </div>
        <input
          id="pressure-slider"
          type="range"
          min="1"
          max="600"
          step="1"
          value={pressure}
          onChange={(e) => setPressure(Number(e.target.value))}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600 hover:accent-purple-500 transition-all"
        />
        <div className="flex justify-between mt-1 text-xs text-slate-400">
          <span>1 bar</span>
          <span>600 bar</span>
        </div>
      </div>

      <div className="mb-8">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Temp Presets</p>
        <div className="grid grid-cols-2 gap-2">
          {presets.map((preset) => (
            <button
              key={preset.label}
              onClick={() => setTemperature(preset.value)}
              className={`px-3 py-2 text-xs rounded-lg transition-colors border ${
                Math.abs(temperature - preset.value) < 0.5
                  ? 'bg-science-50 border-science-200 text-science-700 font-semibold'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-auto">
        <button
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="w-full flex items-center justify-center gap-2 bg-science-900 hover:bg-science-800 text-white py-3 px-4 rounded-lg transition-all shadow-md hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed group"
        >
            {isAnalyzing ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
                <Info className="w-5 h-5 group-hover:scale-110 transition-transform" />
            )}
          {isAnalyzing ? 'Analyzing...' : 'Ask Gemini about this State'}
        </button>
        <p className="text-[10px] text-slate-400 text-center mt-3">
            Powered by Gemini 2.5 Flash & Peng-Robinson EOS
        </p>
      </div>
    </div>
  );
};

export default ControlPanel;