'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';

interface Step {
  title: string;
  description: string;
  icon: string;
}

interface OnboardingTourProps {
  tourKey: string; // unique key per role, stored in localStorage
  steps: Step[];
  onFinish?: () => void;
}

export default function OnboardingTour({ tourKey, steps, onFinish }: OnboardingTourProps) {
  const [visible, setVisible] = useState(false);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const seen = localStorage.getItem(tourKey);
    if (!seen) setVisible(true);
  }, [tourKey]);

  const handleFinish = () => {
    localStorage.setItem(tourKey, 'done');
    setVisible(false);
    onFinish?.();
  };

  const handleSkip = () => {
    localStorage.setItem(tourKey, 'done');
    setVisible(false);
  };

  const step = steps[current];
  const isLast = current === steps.length - 1;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', damping: 20 }}
            className="bg-white rounded-[2.5rem] shadow-2xl max-w-md w-full overflow-hidden"
          >
            {/* Progress bar */}
            <div className="h-1.5 bg-gray-100">
              <motion.div
                className="h-full bg-primary"
                animate={{ width: `${((current + 1) / steps.length) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            <div className="p-10">
              {/* Close */}
              <div className="flex justify-between items-center mb-8">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                  {current + 1} / {steps.length}
                </span>
                <button onClick={handleSkip} className="p-2 text-gray-300 hover:text-gray-500 transition-colors rounded-full hover:bg-gray-100">
                  <X size={18} />
                </button>
              </div>

              {/* Icon */}
              <motion.div
                key={current}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-center"
              >
                <div className="text-6xl mb-6">{step.icon}</div>
                <h2 className="text-2xl font-medium text-secondary mb-4 uppercase tracking-tight">{step.title}</h2>
                <p className="text-gray-500 leading-relaxed text-sm">{step.description}</p>
              </motion.div>

              {/* Step dots */}
              <div className="flex justify-center gap-2 mt-8 mb-8">
                {steps.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrent(i)}
                    className={`rounded-full transition-all ${i === current ? 'w-6 h-2 bg-primary' : 'w-2 h-2 bg-gray-200 hover:bg-gray-300'}`}
                  />
                ))}
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                {current > 0 && (
                  <button
                    onClick={() => setCurrent(c => c - 1)}
                    className="flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm text-gray-400 hover:bg-gray-100 transition-colors"
                  >
                    <ArrowLeft size={16} /> Kembali
                  </button>
                )}
                <button
                  onClick={isLast ? handleFinish : () => setCurrent(c => c + 1)}
                  className="flex-1 flex items-center justify-center gap-2 py-4 bg-primary text-white rounded-2xl font-bold text-sm hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
                >
                  {isLast ? (
                    <><CheckCircle2 size={18} /> MULAI SEKARANG</>
                  ) : (
                    <>SELANJUTNYA <ArrowRight size={16} /></>
                  )}
                </button>
              </div>

              {!isLast && (
                <button onClick={handleSkip} className="w-full mt-3 text-xs text-gray-400 hover:text-gray-600 transition-colors font-medium">
                  Lewati tutorial
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
