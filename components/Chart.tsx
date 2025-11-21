import React, { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Label,
  ReferenceDot
} from 'recharts';
import { DataPoint } from '../types';
import { Activity, Box } from 'lucide-react';

interface ChartProps {
  data: DataPoint[];
  temperature: number;
  selectedPressure: number;
  currentDensity: number;
  currentVolume: number;
}

const CustomTooltip = ({ active, payload, label, metric }: any) => {
  if (active && payload && payload.length) {
    const isDensity = metric === 'density';
    const value = payload[0].value;
    const unit = isDensity ? 'kg/m³' : 'm³/kg';
    
    return (
      <div className="bg-white/95 backdrop-blur-md p-4 border border-slate-200 shadow-xl rounded-lg text-sm z-50">
        <p className="font-semibold text-slate-700 mb-2">Pressure: {label} bar</p>
        <p className={`${isDensity ? 'text-science-600' : 'text-purple-600'} font-bold text-lg`}>
          {isDensity ? 'Density' : 'Specific Volume'}: {value} <span className="text-xs font-normal text-slate-500">{unit}</span>
        </p>
        <p className="text-slate-500 text-xs mt-1 capitalize border-t pt-2 border-slate-100">
          Phase: <span className="font-medium text-slate-700">{payload[0].payload.phase}</span>
        </p>
      </div>
    );
  }
  return null;
};

const Chart: React.FC<ChartProps> = ({ 
  data, 
  temperature, 
  selectedPressure,
  currentDensity,
  currentVolume
}) => {
  const [metric, setMetric] = useState<'density' | 'volume'>('density');
  const isSupercritical = temperature > 304.13;

  const isDensity = metric === 'density';
  const color = isDensity ? '#0ea5e9' : '#9333ea'; // Blue for density, Purple for volume
  const currentValue = isDensity ? currentDensity : currentVolume;

  return (
    <div className="w-full h-[500px] bg-white rounded-xl shadow-sm border border-slate-100 p-4 flex flex-col">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h3 className="text-lg font-bold text-slate-800">Isotherm Visualization</h3>
            <div className="flex items-center gap-2 mt-1">
                 <span className={`text-xs px-2 py-1 rounded-full font-medium ${isSupercritical ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                    {isSupercritical ? 'Supercritical Fluid Region' : 'Subcritical Phase Transition'}
                </span>
                <span className="text-xs px-2 py-1 rounded-full font-medium bg-slate-100 text-slate-600 border border-slate-200">
                    T = {temperature} K
                </span>
            </div>
        </div>
        
        <div className="flex bg-slate-100 p-1 rounded-lg">
            <button
                onClick={() => setMetric('density')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                    metric === 'density' 
                    ? 'bg-white text-science-700 shadow-sm ring-1 ring-black/5' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
            >
                <Box className="w-4 h-4" />
                Density
            </button>
            <button
                onClick={() => setMetric('volume')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                    metric === 'volume' 
                    ? 'bg-white text-purple-700 shadow-sm ring-1 ring-black/5' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
            >
                <Activity className="w-4 h-4" />
                Volume
            </button>
        </div>
      </div>
      
      <div className="flex-grow min-h-0">
        <ResponsiveContainer width="100%" height="100%">
            <LineChart
            data={data}
            margin={{ top: 10, right: 30, left: 20, bottom: 30 }}
            >
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis 
                dataKey="pressure" 
                type="number" 
                domain={[0, 600]}
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: '#e2e8f0' }}
            >
                <Label value="Pressure (bar)" offset={-20} position="insideBottom" style={{ fill: '#475569', fontSize: 12, fontWeight: 500 }} />
            </XAxis>
            <YAxis 
                tick={{ fill: '#64748b', fontSize: 12 }}
                domain={[0, 'auto']}
                tickLine={false}
                axisLine={{ stroke: '#e2e8f0' }}
            >
                <Label 
                    value={isDensity ? "Density (kg/m³)" : "Specific Volume (m³/kg)"} 
                    angle={-90} 
                    position="insideLeft" 
                    style={{ fill: '#475569', fontSize: 12, fontWeight: 500 }} 
                />
            </YAxis>
            <Tooltip content={<CustomTooltip metric={metric} />} />
            
            {/* Critical Pressure Reference */}
            <ReferenceLine x={73.8} stroke="#ef4444" strokeDasharray="3 3" label={{ value: "Pc", position: 'insideTopRight', fill: '#ef4444', fontSize: 10 }} />
            
            {/* User Selected Pressure */}
            <ReferenceLine x={selectedPressure} stroke="#64748b" strokeDasharray="5 5" />
            <ReferenceDot x={selectedPressure} y={currentValue} r={5} fill="#ffffff" stroke={color} strokeWidth={2} />

            <Line
                type="monotone"
                dataKey={metric}
                stroke={color}
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 6, strokeWidth: 0, fill: color }}
                animationDuration={500}
            />
            </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Chart;