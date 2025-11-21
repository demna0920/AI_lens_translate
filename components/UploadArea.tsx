
import React, { useCallback, useState, useRef } from 'react';
import { UploadCloud, ImageIcon, Loader2 } from './Icons';
import { ACCEPTED_IMAGE_TYPES, MAX_FILE_SIZE_MB } from '../constants';
import { TranslationType } from '../translations';

interface UploadAreaProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
  t: TranslationType;
}

const UploadArea: React.FC<UploadAreaProps> = ({ onFileSelect, isProcessing, t }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): boolean => {
    setError(null);
    const isValidType = ACCEPTED_IMAGE_TYPES.includes(file.type);
    if (!isValidType) {
      setError(t.unsupportedType);
      return false;
    }
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(t.fileSizeExceeded(MAX_FILE_SIZE_MB));
      return false;
    }
    return true;
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!isProcessing) setIsDragging(true);
  }, [isProcessing]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (isProcessing) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        onFileSelect(file);
      }
    }
  }, [onFileSelect, isProcessing, t]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        onFileSelect(file);
      }
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerFileInput = () => {
    if (!isProcessing && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="w-full">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerFileInput}
        className={`
          relative group cursor-pointer rounded-3xl border-2 border-dashed transition-all duration-300 w-full h-64 flex flex-col items-center justify-center text-center p-6
          ${isDragging 
            ? 'border-stone-900 bg-stone-50 scale-[1.01] shadow-xl shadow-stone-200' 
            : 'border-stone-200 bg-white hover:border-stone-400 hover:bg-stone-50 hover:shadow-sm'
          }
          ${isProcessing ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept={ACCEPTED_IMAGE_TYPES.join(',')}
          onChange={handleFileChange}
          disabled={isProcessing}
        />

        {isProcessing ? (
          <div className="flex flex-col items-center animate-pulse">
            <Loader2 className="w-12 h-12 text-stone-900 animate-spin mb-4" />
            <p className="text-stone-500 font-medium">...{t.generating}</p>
          </div>
        ) : (
          <>
            <div className={`
              w-16 h-16 rounded-2xl mb-4 flex items-center justify-center transition-colors duration-300
              ${isDragging ? 'bg-stone-200 text-stone-900' : 'bg-stone-100 text-stone-400 group-hover:bg-stone-100 group-hover:text-stone-900'}
            `}>
              <UploadCloud className="w-8 h-8" />
            </div>
            
            <h3 className="text-lg font-bold text-stone-800 mb-2">
              {t.uploadTitle}
            </h3>
            <p className="text-sm text-stone-500 max-w-xs mx-auto mb-4">
              {t.uploadDesc}
            </p>
            
            <div className="flex gap-3 text-xs text-stone-400">
              <div className="flex items-center gap-1 bg-stone-100 px-2 py-1 rounded-md">
                <ImageIcon className="w-3 h-3" /> {t.imageTypeHint}
              </div>
            </div>
          </>
        )}
      </div>

      {error && (
        <div className="mt-4 p-3 bg-stone-100 border border-stone-200 rounded-xl text-stone-600 text-sm flex items-center animate-fade-in-up">
          <span className="mr-2 font-bold">!</span> {error}
        </div>
      )}
    </div>
  );
};

export default UploadArea;
