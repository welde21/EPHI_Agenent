import React, { useState, useEffect } from 'react';
import { 
  Terminal, 
  HelpCircle, 
  Search, 
  RotateCcw, 
  Clock, 
  Trash2, 
  ExternalLink,
  ChevronRight,
  Shield,
  LifeBuoy,
  Printer,
  Wifi,
  Key,
  Mail,
  Activity,
  User,
  Ticket
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DiagnosticResult, SupportSession, ITTicket } from './types';
import PresetQuestions from './components/PresetQuestions';
import DiagnosticResultComponent from './components/DiagnosticResult';
import TicketSubmission from './components/TicketSubmission';

export default function App() {
  const [problemQuery, setProblemQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  
  const [isEscalating, setIsEscalating] = useState(false);
  const [sessions, setSessions] = useState<SupportSession[]>([]);
  const [tickets, setTickets] = useState<ITTicket[]>([]);

  // Hydrate local storage history on page load
  useEffect(() => {
    const savedSessions = localStorage.getItem('it_diagnostic_sessions');
    const savedTickets = localStorage.getItem('it_diagnostic_tickets');
    if (savedSessions) {
      try {
        setSessions(JSON.parse(savedSessions));
      } catch (err) {
        console.error('Error parsing historical sessions', err);
      }
    }
    if (savedTickets) {
      try {
        setTickets(JSON.parse(savedTickets));
      } catch (err) {
        console.error('Error parsing tickets', err);
      }
    }
  }, []);

  const handleDiagnose = async (queryText: string) => {
    if (!queryText || queryText.trim().length === 0) return;
    
    setIsLoading(true);
    setError(null);
    setIsEscalating(false);
    setProblemQuery(queryText); // Sync with query state

    try {
      const res = await fetch('/api/diagnose', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ problem: queryText }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Server responded with an error status.');
      }

      setResult(data);
      setCompletedSteps([]);

      // Create and store new session
      const newSession: SupportSession = {
        id: `SES-${Date.now()}`,
        timestamp: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        userInput: queryText,
        result: data,
        completedSteps: [],
      };

      setActiveSessionId(newSession.id);
      const updated = [newSession, ...sessions].slice(0, 15);
      setSessions(updated);
      localStorage.setItem('it_diagnostic_sessions', JSON.stringify(updated));
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Helpdesk server failed to diagnose the technical description.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStep = (stepId: number) => {
    if (!result) return;
    
    const nextSteps = completedSteps.includes(stepId)
      ? completedSteps.filter(id => id !== stepId)
      : [...completedSteps, stepId];

    setCompletedSteps(nextSteps);

    // Save step completions inside session storage
    if (activeSessionId) {
      const updatedSessions = sessions.map((ses) => {
        if (ses.id === activeSessionId) {
          return { ...ses, completedSteps: nextSteps };
        }
        return ses;
      });
      setSessions(updatedSessions);
      localStorage.setItem('it_diagnostic_sessions', JSON.stringify(updatedSessions));
    }
  };

  const handleLoadSession = (ses: SupportSession) => {
    setResult(ses.result);
    setCompletedSteps(ses.completedSteps || []);
    setActiveSessionId(ses.id);
    setIsEscalating(false);
    setProblemQuery(ses.userInput);
    setError(null);
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = sessions.filter(s => s.id !== id);
    setSessions(updated);
    localStorage.setItem('it_diagnostic_sessions', JSON.stringify(updated));
    
    if (activeSessionId === id) {
      setResult(null);
      setCompletedSteps([]);
      setActiveSessionId(null);
      setProblemQuery('');
    }
  };

  const handleClearAllHistory = () => {
    if (window.confirm('Are you sure you want to wipe all session history?')) {
      setSessions([]);
      setResult(null);
      setCompletedSteps([]);
      setActiveSessionId(null);
      setProblemQuery('');
      localStorage.removeItem('it_diagnostic_sessions');
    }
  };

  const handleTicketSuccess = (newTicket: ITTicket) => {
    const updated = [newTicket, ...tickets];
    setTickets(updated);
    localStorage.setItem('it_diagnostic_tickets', JSON.stringify(updated));
    
    // Mark session as containing a ticket
    if (activeSessionId) {
      const updatedSessions = sessions.map(s => {
        if (s.id === activeSessionId) {
          return { ...s, ticketGenerated: true };
        }
        return s;
      });
      setSessions(updatedSessions);
      localStorage.setItem('it_diagnostic_sessions', JSON.stringify(updatedSessions));
    }
  };

  const handleResetSession = () => {
    setResult(null);
    setCompletedSteps([]);
    setActiveSessionId(null);
    setProblemQuery('');
    setIsEscalating(false);
    setError(null);
  };

  // Derive title for steps completed
  const getCompletedStepTitles = () => {
    if (!result) return [];
    return result.steps
      .filter((step) => completedSteps.includes(step.id))
      .map((step) => step.title);
  };

  // Get Session Icon matching supportType
  const getSessionCategoryIcon = (supportType: string) => {
    switch (supportType) {
      case 'Hardware & Devices':
        return <Printer size={13} className="text-indigo-500" />;
      case 'Network & Security':
        return <Wifi size={13} className="text-blue-500" />;
      case 'Identity & Access Management':
        return <Key size={13} className="text-amber-500" />;
      case 'Software & Email Services':
        return <Mail size={13} className="text-teal-500" />;
      case 'Infrastructure & Web':
        return <Activity size={13} className="text-rose-500" />;
      default:
        return <LifeBuoy size={13} className="text-slate-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 antialiased flex flex-col selection:bg-slate-900 selection:text-white">
      
      {/* Top Professional Header Bar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-slate-900 text-white rounded-xl shadow-xs">
              <Terminal size={18} strokeWidth={2.5} />
            </span>
            <div>
              <h1 className="font-extrabold text-base tracking-tight text-slate-900 leading-none">
                IT Support Agent
              </h1>
              <p className="text-3xs text-gray-400 font-semibold tracking-widest uppercase mt-1">
                Helpdesk Diagnostic Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 mr-3 px-3 py-1.5 rounded-lg bg-gray-100 text-slate-700 text-3xs font-semibold tracking-wider font-mono">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              HQ CORPSERVICE ACTIVE
            </div>
            {result && (
              <button
                onClick={handleResetSession}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-gray-200 hover:border-gray-300 text-slate-600 transition-all cursor-pointer"
              >
                <RotateCcw size={12} />
                New Case
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Grid Workspace */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          
          {/* Main Display Console Column */}
          <div className="lg:col-span-3 space-y-6">
            
            <AnimatePresence mode="wait">
              {/* If escalating a specific result to a ticket */}
              {isEscalating && result ? (
                <motion.div
                  key="escalation-form"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <TicketSubmission
                    result={result}
                    completedStepTitles={getCompletedStepTitles()}
                    onBack={() => setIsEscalating(false)}
                    onSubmitSuccess={handleTicketSuccess}
                  />
                </motion.div>
              ) : result ? (
                /* Diagnostic screen */
                <motion.div
                  key="diagnostic-result"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <DiagnosticResultComponent
                    result={result}
                    completedSteps={completedSteps}
                    onToggleStep={handleToggleStep}
                    onRaiseTicket={() => setIsEscalating(true)}
                  />
                </motion.div>
              ) : (
                /* Primary landing screen requesting custom text search */
                <motion.div
                  key="landing-panel"
                  initial={{ opacity: 0, scale: 0.99 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 md:p-8 space-y-6"
                >
                  <div className="space-y-2">
                    <span className="inline-block px-2.5 py-1 rounded-md text-3xs font-extrabold uppercase tracking-widest text-indigo-700 bg-indigo-50 border border-indigo-100 font-mono">
                      First-Line Support Diagnostic Client
                    </span>
                    <h2 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">
                      Report your IT incident
                    </h2>
                    <p className="text-xs text-slate-500 leading-normal max-w-2xl">
                      Describe your problem in natural language. The AI diagnostics processor will identify the problem category, assign the target helpdesk queue, and compile an interactive, logical step-by-step resolution checklist.
                    </p>
                  </div>

                  {/* Large custom input desk */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleDiagnose(problemQuery);
                    }}
                    className="space-y-3"
                  >
                    <div className="relative rounded-xl shadow-xs">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                        <Search className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        required
                        value={problemQuery}
                        onChange={(e) => setProblemQuery(e.target.value)}
                        placeholder="e.g. My computer can't reach the wireless network or Printer says toner low..."
                        className="block w-full rounded-xl border border-gray-300 bg-white py-3.5 pl-11 pr-4 text-sm placeholder-gray-400 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 outline-none"
                      />
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-3xs text-gray-400 uppercase tracking-wider font-semibold font-mono">
                        Powered by Google Gemini 3.5 AI
                      </span>
                      <button
                        type="submit"
                        disabled={isLoading || !problemQuery.trim()}
                        className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed justify-center items-center flex gap-2 cursor-pointer transition-all shadow-xs"
                      >
                        {isLoading ? (
                          <>
                            <span className="h-3 w-3 border-2 border-slate-300 border-t-white rounded-full animate-spin"></span>
                            Diagnosing Incident...
                          </>
                        ) : (
                          'Analyze and Resolve'
                        )}
                      </button>
                    </div>
                  </form>

                  {/* Preset Quick Actions */}
                  <PresetQuestions 
                    onSelect={handleDiagnose} 
                    disabled={isLoading} 
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error notifications */}
            {error && (
              <div 
                className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-start gap-2"
                id="error-block"
              >
                <HelpCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Diagnostics Failed</p>
                  <p>{error}</p>
                </div>
              </div>
            )}
            
          </div>

          {/* Activity Logs Sidebar Panel */}
          <div className="space-y-6">
            
            {/* Session History Container */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                  <Clock size={13} className="text-slate-500" />
                  Trouble Folder logs
                </h3>
                {sessions.length > 0 && (
                  <button 
                    onClick={handleClearAllHistory}
                    className="text-gray-400 hover:text-rose-600 transition-colors p-1 rounded hover:bg-rose-50 cursor-pointer"
                    title="Clear histories"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>

              {sessions.length === 0 ? (
                <div className="text-center py-6 text-slate-400">
                  <Clock size={20} className="mx-auto text-slate-200 mb-1.5" />
                  <p className="text-3xs font-mono font-medium uppercase tracking-wider">No active cases</p>
                  <p className="text-[10px] my-1 max-w-xxs mx-auto">Analyze an IT problem to create a local diagnostics case file.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {sessions.map((ses) => {
                    const isActive = activeSessionId === ses.id;
                    return (
                      <div
                        key={ses.id}
                        onClick={() => handleLoadSession(ses)}
                        className={`text-left p-3 rounded-xl border transition-all text-xs cursor-pointer flex justify-between items-start gap-2 ${
                          isActive 
                            ? 'border-slate-900 bg-slate-950 text-white' 
                            : 'border-gray-200 bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                        id={`session-log-card-${ses.id}`}
                      >
                        <div className="space-y-1 overflow-hidden">
                          <span className="flex items-center gap-1.5 text-3xs font-semibold truncate">
                            {getSessionCategoryIcon(ses.result.supportType)}
                            <span className={isActive ? 'text-slate-300' : 'text-slate-500'}>
                              {ses.result.supportType}
                            </span>
                          </span>
                          <p className={`font-semibold line-clamp-1 py-0.5 ${isActive ? 'text-white' : 'text-slate-900'}`}>
                            {ses.userInput}
                          </p>
                          <div className={`flex items-center gap-1.5 text-[10px] ${isActive ? 'text-slate-400' : 'text-slate-500'}`}>
                            <span>{ses.timestamp}</span>
                            <span>•</span>
                            <span className={ses.completedSteps?.length === ses.result.steps?.length ? 'text-emerald-500 font-bold' : ''}>
                              {ses.completedSteps?.length || 0}/{ses.result.steps?.length || 0} checks
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <button
                            onClick={(e) => handleDeleteSession(ses.id, e)}
                            className={`p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-rose-100 hover:text-rose-600 transition-all ${
                              isActive ? 'text-slate-400 hover:text-rose-400 hover:bg-slate-900' : 'text-gray-300 hover:opacity-100'
                            }`}
                          >
                            <Trash2 size={11} />
                          </button>
                          {ses.ticketGenerated && (
                            <span className="text-[9px] px-1 bg-indigo-100 text-indigo-700 font-bold rounded">
                              TICKET
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Generated Tickets Section */}
            {tickets.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-1.5 border-b border-gray-100 pb-2">
                  <Ticket size={13} className="text-indigo-500" />
                  Your Active Tickets ({tickets.length})
                </h3>
                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {tickets.map((tic) => (
                    <div 
                      key={tic.ticketId}
                      className="p-3 bg-indigo-50/40 border border-indigo-100 hover:bg-indigo-50 rounded-xl transition-all text-2xs space-y-1.5"
                    >
                      <div className="flex justify-between items-center font-mono">
                        <span className="font-extrabold text-indigo-950 font-sans tracking-tight">
                          {tic.ticketId}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-4xs font-sans font-bold uppercase">
                          {tic.status}
                        </span>
                      </div>
                      <p className="text-slate-600 text-[10px] leading-relaxed line-clamp-2">
                        {tic.diagnoseSummary}
                      </p>
                      <div className="flex items-center justify-between text-slate-400 text-3xs font-mono pt-1">
                        <span>{tic.createdAt.split(' at ')[0]}</span>
                        <span className="font-sans px-1 rounded bg-slate-200 text-slate-700 font-semibold uppercase">{tic.severity} Priority</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
          </div>

        </div>
      </main>

      {/* Corporate humble helpdesk footer */}
      <footer className="bg-white border-t border-gray-150 mt-auto">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between text-3xs text-slate-400 tracking-wider uppercase font-mono gap-4">
          <p>© Organization Helpdesk Diagnostic Agent Systems.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
              All systems operational
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
