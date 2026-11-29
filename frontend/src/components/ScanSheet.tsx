import React, { useId, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Upload, X, CheckCircle2, FileText, AlertCircle } from 'lucide-react';
import type { Language, Medicine } from '../types';
import type { TranslationStrings } from '../data/translations';
import { useDialogA11y } from '../hooks/useDialogA11y';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

interface ScanSheetProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  translations: TranslationStrings;
  medicines: Medicine[];
  onScannedMedicine: (medicine: Medicine) => void;
  onPrescriptionExtracted: (extracted: Medicine[], spokenSummary: string) => void;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

const ScanSheet: React.FC<ScanSheetProps> = ({
  isOpen,
  onClose,
  language,
  translations,
  medicines,
  onScannedMedicine,
  onPrescriptionExtracted,
}) => {
  const titleId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [scanning, setScanning] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleClose = () => {
    if (scanning) return;
    setPreviewUrl(null);
    setFileName(null);
    setErrorMsg(null);
    onClose();
  };

  useDialogA11y(isOpen, handleClose);

  const triggerSimulatedScan = (med: Medicine) => {
    setErrorMsg(null);
    setFileName(med.name);
    setScanning(true);
    window.setTimeout(() => {
      setScanning(false);
      setFileName(null);
      onScannedMedicine(med);
      onClose();
    }, 550);
  };

  const analyzeUploadedFile = async (file: File) => {
    setErrorMsg(null);
    setFileName(file.name);
    setScanning(true);

    const isImage = file.type.startsWith('image/');
    const isText =
      file.type.startsWith('text/') ||
      file.name.toLowerCase().endsWith('.txt') ||
      file.name.toLowerCase().endsWith('.csv');

    try {
      let base64Data: string | undefined;
      let textContent: string | undefined;

      if (isText) {
        textContent = await file.text();
        setPreviewUrl(null);
      } else {
        const dataUrl = await readFileAsDataUrl(file);
        base64Data = dataUrl;
        setPreviewUrl(isImage ? dataUrl : null);
      }

      const res = await fetch(`${API_BASE}/api/prescription/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type || (isText ? 'text/plain' : 'application/octet-stream'),
          base64Data,
          textContent,
          language,
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      const extracted = Array.isArray(data.medicines) ? (data.medicines as Medicine[]) : [];
      if (!extracted.length) {
        throw new Error('No medicines detected');
      }

      setScanning(false);
      setPreviewUrl(null);
      setFileName(null);
      onPrescriptionExtracted(extracted, data.spokenSummary || '');
      onClose();
    } catch {
      setScanning(false);
      setErrorMsg(translations.uploadError);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void analyzeUploadedFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void analyzeUploadedFile(file);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="scan-sheet-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center"
        >
          <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={handleClose} />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[430px] rounded-t-3xl sm:rounded-3xl sm:mb-5 bg-[#FDFCF9] p-6 pb-8 shadow-2xl"
          >
            <div className="w-12 h-1.5 bg-[#DDD6CA] rounded-full mx-auto mb-4" />
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 id={titleId} className="text-2xl font-bold text-[#111827]">
                  {translations.scanTitle}
                </h2>
                <p className="text-base text-[#4B5563] mt-0.5">{translations.scanSubtitle}</p>
              </div>
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={handleClose}
                aria-label={translations.closeLabel}
                className="w-12 h-12 rounded-full bg-[#F3EFE6] border border-[#DDD6CA] flex items-center justify-center text-[#111827] flex-shrink-0"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Interactive Drop / Viewfinder Zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => !scanning && fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !scanning) {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`relative h-48 rounded-2xl bg-[#1A241E] overflow-hidden flex flex-col items-center justify-center text-[#FDFCF9] border-2 cursor-pointer transition-colors ${
                isDragging ? 'border-emerald-300' : 'border-[#2B5B3E]'
              }`}
            >
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="Uploaded prescription preview"
                  className="absolute inset-0 w-full h-full object-cover opacity-35"
                />
              )}

              <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                viewBox="0 0 360 192"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M16 36 V16 H36" stroke="#A7F3D0" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M324 16 H344 V36" stroke="#A7F3D0" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M16 156 V176 H36" stroke="#A7F3D0" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M324 176 H344 V156" stroke="#A7F3D0" strokeWidth="3.5" strokeLinecap="round" />
              </svg>

              <motion.div
                className="absolute top-0 left-4 right-4 h-0.5 bg-gradient-to-r from-transparent via-emerald-300 to-transparent shadow-[0_0_12px_#A7F3D0]"
                animate={{ y: [24, 164, 24] }}
                transition={{ duration: scanning ? 1.0 : 2.2, repeat: Infinity, ease: 'easeInOut' }}
              />

              {scanning ? (
                <div className="relative z-10 flex flex-col items-center gap-2 px-5 text-center">
                  <CheckCircle2 className="w-10 h-10 text-emerald-300 animate-pulse" />
                  <span className="text-base font-bold text-emerald-100">
                    {translations.readingPrescription}
                  </span>
                  {fileName && (
                    <span className="text-sm text-white/80 truncate max-w-[280px]">{fileName}</span>
                  )}
                </div>
              ) : (
                <div className="relative z-10 flex flex-col items-center gap-2 px-6 text-center">
                  <div className="flex items-center gap-2">
                    <Camera className="w-8 h-8 text-emerald-200" />
                    <FileText className="w-8 h-8 text-emerald-200" />
                  </div>
                  <span className="text-base font-medium text-[#FDFCF9]/95">
                    {translations.uploadDropHint}
                  </span>
                </div>
              )}
            </div>

            {errorMsg && (
              <div className="mt-3 rounded-2xl bg-[#FEF2F2] border border-[#B91C1C]/40 px-4 py-3 flex items-center gap-2 text-[#B91C1C] text-base font-semibold">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Accepts photos, PDFs, and text receipts */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf,.txt,application/pdf,text/plain"
              onChange={handleFileChange}
              className="hidden"
            />
            <motion.button
              whileTap={{ scale: 0.96 }}
              disabled={scanning}
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 w-full min-h-[56px] rounded-2xl bg-[#2B5B3E] hover:bg-[#1E422C] disabled:opacity-60 text-[#FDFCF9] font-bold text-lg flex items-center justify-center gap-2 shadow-md transition-colors"
            >
              <Upload className="w-5 h-5" />
              <span>{translations.uploadStripPhoto}</span>
            </motion.button>

            <div className="mt-4">
              <p className="text-sm font-bold text-[#374151] mb-2">
                {translations.instantDemoScan}
              </p>
              <div className="flex flex-wrap gap-2">
                {medicines.slice(0, 4).map((med) => (
                  <motion.button
                    key={med.id}
                    whileTap={{ scale: 0.96 }}
                    disabled={scanning}
                    onClick={() => triggerSimulatedScan(med)}
                    className="px-4 min-h-[48px] rounded-xl bg-[#F3EFE6] border border-[#DDD6CA] text-base font-semibold text-[#111827] hover:border-[#2B5B3E]"
                  >
                    {med.localizedInfo[language].name.split('(')[0].trim()}
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ScanSheet;
