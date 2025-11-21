import React from 'react';
import { Sparkles, XCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface AnalysisPanelProps {
  analysis: string | null;
  error: string | null;
  onClose: () => void;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ analysis, error, onClose }) => {
  if (!analysis && !error) return null;

  return (
    <div className="mt-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className={`rounded-xl p-6 border shadow-sm relative ${error ? 'bg-red-50 border-red-100' : 'bg-gradient-to-br from-white to-science-50 border-science-100'}`}>
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <XCircle className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className={`p-2 rounded-lg ${error ? 'bg-red-100 text-red-600' : 'bg-science-100 text-science-700'}`}>
            <Sparkles className="w-5 h-5" />
          </div>
          <h3 className={`font-semibold ${error ? 'text-red-800' : 'text-slate-800'}`}>
            {error ? 'Analysis Failed' : 'Thermodynamic Insight'}
          </h3>
        </div>

        {error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : (
          <div className="prose prose-sm max-w-none text-slate-600 prose-headings:text-slate-800 prose-strong:text-science-700">
             {/* We render the markdown from Gemini here. 
                 Note: Since we aren't installing react-markdown in this restricted env, 
                 we will do a simple render or assume the user has it. 
                 Wait, I can't assume new packages. I will do a simple display with whitespace-pre-wrap 
                 if I can't use a library, but standard React practices usually allow common libs.
                 Let's stick to simple text formatting if I can't rely on react-markdown being available 
                 in the runtime environment specified. 
                 Actually, I will just use a whitespace-pre-wrap div for safety. */}
            <div className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
              {analysis}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisPanel;