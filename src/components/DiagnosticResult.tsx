import React from 'react';
import { DiagnosticResult, DiagnosticStep } from '../types';
import { 
  CheckCircle2, 
  HelpCircle, 
  ShieldAlert, 
  Printer, 
  Wifi, 
  Key, 
  Mail, 
  Activity,
  AlertOctagon,
  ChevronRight,
  Sparkles,
  LifeBuoy
} from 'lucide-react';
import { motion } from 'motion/react';

interface DiagnosticResultProps {
  result: DiagnosticResult;
  completedSteps: number[];
  onToggleStep: (id: number) => void;
  onRaiseTicket: () => void;
}

export default function DiagnosticResultComponent({
  result,
  completedSteps,
  onToggleStep,
  onRaiseTicket,
}: DiagnosticResultProps) {
  const { category, supportType, confidence, summary, steps, tips, severity } = result;

  // Derive Icons based on supportType
  const getSupportIcon = () => {
    switch (supportType) {
      case 'Hardware & Devices':
        return <Printer className="w-5 h-5 text-indigo-500" />;
      case 'Network & Security':
        return <Wifi className="w-5 h-5 text-blue-500" />;
      case 'Identity & Access Management':
        return <Key className="w-5 h-5 text-amber-500" />;
      case 'Software & Email Services':
        return <Mail className="w-5 h-5 text-teal-500" />;
      case 'Infrastructure & Web':
        return <Activity className="w-5 h-5 text-rose-500" />;
      default:
        return <LifeBuoy className="w-5 h-5 text-slate-500" />;
    }
  };

  // Severity labels & colors
  const severityColors = {
    Low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Medium: 'bg-orange-50 text-orange-700 border-orange-200',
    High: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  const confidencePercentage = Math.round(confidence * 100);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
      id="diagnostic-result-container"
    >
      {/* Upper Status Panel */}
      <div className="bg-slate-50 border-b border-gray-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white border border-gray-200 text-slate-800 shadow-2xs">
              {getSupportIcon()}
              {supportType}
            </span>
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${severityColors[severity] || severityColors.Low}`}>
              {severity} Priority
            </span>
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-200">
              <Sparkles size={12} className="text-violet-500 inline" />
              {confidencePercentage}% Diagnosis Confidence
            </span>
          </div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight leading-tight">
            {category} Diagnostic Summary
          </h2>
        </div>
      </div>

      <div className="p-6 md:p-8 space-y-8">
        {/* Helpdesk Analyst Statement */}
        <div className="flex gap-4 p-5 rounded-xl bg-slate-50/60 border border-slate-100 italic text-slate-700 text-sm leading-relaxed">
          <span className="text-2xl select-none text-slate-300">“</span>
          <p>{summary}</p>
          <span className="text-2xl select-none align-bottom text-slate-300 self-end">”</span>
        </div>

        {/* Step-by-Step interactive guide */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-gray-100">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-slate-900 animate-pulse"></span>
               Troubleshooting Checklist
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              {completedSteps.length} of {steps.length} completed
            </span>
          </div>

          <div className="divide-y divide-gray-100 bg-white rounded-xl border border-gray-150">
            {steps.map((step, idx) => {
              const isChecked = completedSteps.includes(step.id);
              return (
                <div 
                  key={step.id} 
                  className={`p-4 md:p-5 flex items-start gap-4 transition-all duration-150 ${isChecked ? 'bg-emerald-50/20' : 'bg-transparent'}`}
                  id={`diagnostic-step-row-${step.id}`}
                >
                  {/* Action Checkbox */}
                  <button
                    onClick={() => onToggleStep(step.id)}
                    className={`mt-1 flex-shrink-0 h-6 w-6 rounded-md border flex items-center justify-center cursor-pointer transition-all ${
                      isChecked 
                        ? 'bg-emerald-600 border-emerald-600 text-white' 
                        : 'border-gray-300 bg-white hover:border-slate-500'
                    }`}
                    id={`toggle-step-btn-${step.id}`}
                  >
                    {isChecked ? (
                      <CheckCircle2 size={16} strokeWidth={2.5} />
                    ) : (
                      <span className="text-xxs font-bold text-gray-400">{step.id}</span>
                    )}
                  </button>

                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className={`text-sm font-semibold leading-tight ${isChecked ? 'text-emerald-800 line-through' : 'text-slate-900'}`}>
                        {step.title}
                      </h4>
                      {step.isTerminalAction && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-3xs font-semibold bg-rose-100 text-rose-800">
                          <AlertOctagon size={8} className="mr-0.5 inline" />
                          Admin Privileges Req.
                        </span>
                      )}
                    </div>
                    <p className={`text-xs leading-relaxed ${isChecked ? 'text-emerald-700/75' : 'text-slate-500'}`}>
                      {step.explanation}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Support best practices / Tips */}
        {tips && tips.length > 0 && (
          <div className="p-5 rounded-xl bg-slate-50 border border-gray-200/80 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
              <ShieldAlert size={14} className="text-amber-500" />
              IT Analyst's Best Practices
            </h4>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-600">
              {tips.map((tip, index) => (
                <li key={index} className="flex gap-2 items-start">
                  <span className="text-slate-400 mt-0.5 select-none">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Failure/Resolution Helpdesk Box */}
        <div className="p-6 md:p-8 rounded-2xl bg-slate-900 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-base font-bold tracking-tight">Need further help or manual technician review?</h3>
            <p className="text-xs text-slate-300 max-w-xl">
              If these interactive steps do not solve your problem, you can elevate this diagnosis to an official IT Helpdesk Ticket. We will forward the logs of everything you attempted.
            </p>
          </div>
          <button
            onClick={onRaiseTicket}
            className="flex-shrink-0 cursor-pointer bg-white text-slate-950 px-5 py-3 rounded-xl font-semibold text-xs hover:bg-slate-100 active:bg-slate-200 transition-all flex items-center gap-2 shadow-lg"
            id="elevate-ticket-btn"
          >
            Elevate to Ticket
            <ChevronRight size={14} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
