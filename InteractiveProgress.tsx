import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle, Circle, ArrowRight } from "lucide-react";

interface ProgressStepProps {
  step: {
    id: string;
    title: string;
    description: string;
    completed: boolean;
    current: boolean;
  };
  index: number;
  isLast: boolean;
}

function ProgressStep({ step, index, isLast }: ProgressStepProps) {
  return (
    <div className="relative flex items-start">
      {/* Step indicator */}
      <div className="flex-shrink-0 relative">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: index * 0.1 }}
          className={`
            w-10 h-10 rounded-full border-2 flex items-center justify-center
            ${step.completed 
              ? 'bg-sage-500 border-sage-500 text-white' 
              : step.current 
                ? 'bg-white border-sage-500 text-sage-500 shadow-md'
                : 'bg-gray-100 border-gray-300 text-gray-400'
            }
          `}
        >
          {step.completed ? (
            <CheckCircle className="w-5 h-5" />
          ) : (
            <Circle className="w-5 h-5" />
          )}
        </motion.div>
        
        {/* Connecting line */}
        {!isLast && (
          <div className="absolute top-10 left-5 transform -translate-x-1/2">
            <div 
              className={`w-0.5 h-12 ${
                step.completed ? 'bg-sage-500' : 'bg-gray-200'
              }`}
            />
          </div>
        )}
      </div>

      {/* Step content */}
      <motion.div
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: index * 0.1 + 0.1 }}
        className="ml-4 flex-1 min-w-0"
      >
        <h4 className={`text-sm font-medium ${
          step.completed || step.current ? 'text-gray-900' : 'text-gray-500'
        }`}>
          {step.title}
        </h4>
        <p className={`text-xs mt-1 ${
          step.completed || step.current ? 'text-gray-600' : 'text-gray-400'
        }`}>
          {step.description}
        </p>
      </motion.div>
    </div>
  );
}

interface InteractiveProgressProps {
  title: string;
  steps: Array<{
    id: string;
    title: string;
    description: string;
    completed: boolean;
    current: boolean;
  }>;
  onStepClick?: (stepId: string) => void;
}

export function InteractiveProgress({ title, steps, onStepClick }: InteractiveProgressProps) {
  const [hoveredStep, setHoveredStep] = useState<string | null>(null);
  const completedCount = steps.filter(step => step.completed).length;
  const progressPercentage = (completedCount / steps.length) * 100;

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 interactive-card">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        
        {/* Progress bar */}
        <div className="relative">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              className="bg-gradient-to-r from-sage-500 to-sage-600 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 1, ease: "easeInOut" }}
            />
          </div>
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-gray-500">
              {completedCount} of {steps.length} completed
            </span>
            <span className="text-xs font-medium text-sage-600">
              {Math.round(progressPercentage)}%
            </span>
          </div>
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-4">
        {steps.map((step, index) => (
          <div
            key={step.id}
            className={`cursor-pointer transition-all duration-200 rounded-lg p-3 -m-3 ${
              hoveredStep === step.id ? 'bg-gray-50' : ''
            }`}
            onMouseEnter={() => setHoveredStep(step.id)}
            onMouseLeave={() => setHoveredStep(null)}
            onClick={() => onStepClick?.(step.id)}
          >
            <ProgressStep 
              step={step} 
              index={index} 
              isLast={index === steps.length - 1} 
            />
          </div>
        ))}
      </div>

      
    </div>
  );
}