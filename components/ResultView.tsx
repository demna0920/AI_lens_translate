
import React from 'react';
import { Copy, RefreshCw, Check, ArrowRight } from './Icons';
import { TranslationType } from '../translations';

interface ResultViewProps {
  translatedResult: string; // This is now a data URL for the image
  onReset: () => void;
  t: TranslationType;
}

const ResultView: React.FC<ResultViewProps> = ({ translatedResult, onReset, t }) => {
  const [downloaded, setDownloaded] = React.useState(false);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = translatedResult;
    link.download = `translated-image-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden flex flex-col h-[600px]">
      <div className="h-14 border-b border-stone-100 px-6 flex items-center justify-between bg-stone-50/50">
        <h3 className="font-bold text-stone-800 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-stone-900"></div>
          {t.translatedImage}
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-stone-100 text-stone-600 transition-colors"
          >
            {downloaded ? <Check className="w-3.5 h-3.5 text-stone-900" /> : <ArrowRight className="w-3.5 h-3.5 rotate-90" />}
            {downloaded ? t.saved : t.saveImage}
          </button>
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-stone-100 text-stone-600 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {t.reset}
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-hidden bg-stone-100 flex items-center justify-center relative group border-b border-stone-50">
        {translatedResult ? (
            <img 
              src={translatedResult} 
              alt="Translated result" 
              className="w-full h-full object-contain"
            />
        ) : (
            <div className="text-stone-400 text-sm">{t.imageLoadError}</div>
        )}
      </div>
    </div>
  );
};

export default ResultView;
