
import React, { useEffect, useState, useRef } from 'react';
import { TourStep } from '../../../Type/vendorCommissionTypes';

interface TourGuideProps {
  steps: TourStep[];
  isOpen: boolean;
  currentStepIndex: number;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
}

const TourGuide: React.FC<TourGuideProps> = ({
  steps,
  isOpen,
  currentStepIndex,
  onNext,
  onPrev,
  onClose,
}) => {
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const currentStep = steps[currentStepIndex];
  const requestRef = useRef<number | null>(null);

  // Function to find target and update position
  const updatePosition = () => {
    if (!currentStep) return;

    const element = document.getElementById(currentStep.targetId);
    if (element) {
      const rect = element.getBoundingClientRect();
      setTargetRect(rect);
    } else {
        setTargetRect(null);
    }
    requestRef.current = requestAnimationFrame(updatePosition);
  };

  useEffect(() => {
    if (isOpen) {
      requestRef.current = requestAnimationFrame(updatePosition);
    } else {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
    return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isOpen, currentStepIndex, steps]);

  const getCardPositionStyle = (): React.CSSProperties => {
    if (!targetRect || window.innerWidth <= 768) {
      return { 
        top: '50%', 
        left: '50%', 
        transform: 'translate(-50%, -50%)' 
      };
    }

    const pos = currentStep.position || 'bottom';

    switch (pos) {
      case 'center':
        return { 
            top: '50%', 
            left: '50%', 
            transform: 'translate(-50%, -50%)' 
        };
      case 'top':
        return {
          top: targetRect.top - 16,
          left: targetRect.left + (targetRect.width / 2),
          transform: 'translate(-50%, -100%)'
        };
      case 'left':
        return {
          top: targetRect.top + (targetRect.height / 2),
          left: targetRect.left - 16,
          transform: 'translate(-100%, -50%)'
        };
      case 'right':
        return {
          top: targetRect.top + (targetRect.height / 2),
          left: targetRect.right + 16,
          transform: 'translate(0, -50%)'
        };
      case 'bottom':
      default:
        return {
          top: targetRect.bottom + 16,
          left: targetRect.left + (targetRect.width / 2),
          transform: 'translate(-50%, 0)'
        };
    }
  };

  if (!isOpen || !currentStep) return null;

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden pointer-events-none">
        {/* The Spotlight Effect */}
        {targetRect && (
            <div 
                className="absolute transition-all duration-300 ease-in-out shadow-[0_0_0_9999px_rgba(0,0,0,0.75)] rounded-lg border-2 border-yellow-400"
                style={{
                    top: targetRect.top - 4,
                    left: targetRect.left - 4,
                    width: targetRect.width + 8,
                    height: targetRect.height + 8,
                }}
            />
        )}

        {/* The Explainer Card */}
        <div 
            className="absolute pointer-events-auto transition-all duration-300 ease-out flex flex-col items-center justify-center w-full h-full md:block md:w-auto md:h-auto"
             style={getCardPositionStyle()}
        >
            <div className="bg-white w-80 md:w-[500px] rounded-xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4">
                    <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-white/80 uppercase tracking-wider">
                            App Tour • Step {currentStepIndex + 1}/{steps.length}
                        </span>
                        <button onClick={onClose} className="text-white/60 hover:text-white">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                    <h3 className="text-lg font-bold text-white mt-1">{currentStep.title}</h3>
                </div>
                <div className="p-5 bg-white max-h-[60vh] overflow-y-auto">
                    <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
                        {currentStep.content}
                    </p>
                </div>
                <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center sticky bottom-0">
                    <button 
                        onClick={onPrev} 
                        disabled={currentStepIndex === 0}
                        className="text-sm font-medium text-slate-500 hover:text-slate-800 disabled:opacity-30"
                    >
                        Previous
                    </button>
                    <div className="flex gap-2">
                        {currentStep.actionRequired ? (
                            <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded border border-amber-100 flex items-center animate-pulse">
                                Perform action to continue →
                            </span>
                        ) : (
                            <button 
                                onClick={onNext}
                                className="px-4 py-2 bg-indigo-600 text-white text-sm font-bold rounded-lg shadow-md hover:bg-indigo-700 transition-colors"
                            >
                                {currentStepIndex === steps.length - 1 ? 'Finish' : 'Next'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};

export default TourGuide;
