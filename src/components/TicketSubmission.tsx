import React, { useState } from 'react';
import { DiagnosticResult, ITTicket } from '../types';
import { 
  FileText, 
  Send, 
  ArrowLeft, 
  CheckCircle, 
  User, 
  Mail, 
  Building,
  ClipboardList,
  Printer as PrintIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TicketSubmissionProps {
  result: DiagnosticResult;
  completedStepTitles: string[];
  onBack: () => void;
  onSubmitSuccess: (ticket: ITTicket) => void;
}

export default function TicketSubmission({
  result,
  completedStepTitles,
  onBack,
  onSubmitSuccess,
}: TicketSubmissionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Technology & Engineering');
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<ITTicket | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    setSubmitting(true);

    // Simulate network submission
    setTimeout(() => {
      const ticketId = `TIC-${Math.floor(1000 + Math.random() * 9000)}-${result.category.split(' ')[0].toUpperCase()}`;
      const newTicket: ITTicket = {
        ticketId,
        userName: name,
        userEmail: email,
        department,
        issueDescription: result.summary,
        category: result.category,
        supportType: result.supportType,
        severity: result.severity,
        diagnoseSummary: result.summary,
        attemptsMade: completedStepTitles.length > 0 ? completedStepTitles : ['Checked general diagnostics'],
        status: 'Open',
        createdAt: new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setSubmittedTicket(newTicket);
      onSubmitSuccess(newTicket);
      setSubmitting(false);
    }, 1200);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm max-w-3xl mx-auto overflow-hidden">
      <AnimatePresence mode="wait">
        {!submittedTicket ? (
          <motion.div
            key="ticket-form"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="p-6 md:p-8 space-y-6"
          >
            {/* Header */}
            <div className="flex items-center gap-3">
              <button
                onClick={onBack}
                className="p-2 cursor-pointer hover:bg-gray-100 rounded-lg text-gray-500 hover:text-slate-800 transition-colors"
                title="Go Back"
              >
                <ArrowLeft size={16} />
              </button>
              <div>
                <span className="text-3xs font-bold text-indigo-600 uppercase tracking-widest block font-mono">
                  Diagnostics Escalation
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  Submit IT Helpdesk Ticket
                </h3>
              </div>
            </div>

            <fieldset className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 space-y-2">
              <legend className="px-2 font-mono text-3xs uppercase font-extrabold text-slate-400 bg-slate-200 rounded">
                Automatic Support Payload
              </legend>
              <p>
                <strong>Classified Category:</strong> {result.category}
              </p>
              <p>
                <strong>Assigned Queue:</strong> {result.supportType} ({result.severity} Urgency)
              </p>
              <p>
                <strong>Completed Self-Checks:</strong>{' '}
                {completedStepTitles.length > 0 
                  ? completedStepTitles.join(' ➔ ') 
                  : 'No specific steps verified.'}
              </p>
            </fieldset>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Employee Name */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                    <User size={13} className="text-gray-400" />
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sarah Connor"
                    className="w-full text-sm px-3.5 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-slate-500 bg-white"
                  />
                </div>

                {/* Employee Email */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                    <Mail size={13} className="text-gray-400" />
                    Corporate Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. s.connor@organization.org"
                    className="w-full text-sm px-3.5 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-slate-500 bg-white"
                  />
                </div>
              </div>

              {/* Department */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                  <Building size={13} className="text-gray-400" />
                  Division / Department
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full text-sm px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-slate-500 bg-white"
                >
                  <option value="Technology & Engineering">Technology & Engineering</option>
                  <option value="Finance & Accounting">Finance & Accounting</option>
                  <option value="Human Resources">Human Resources & Recruitment</option>
                  <option value="Marketing & Creative Ops">Marketing & Creative Ops</option>
                  <option value="Operations & Legal">Operations & Legal</option>
                  <option value="Executive Management">Executive Management</option>
                </select>
              </div>

              <div className="pt-4 flex justify-between items-center border-t border-gray-100">
                <button
                  type="button"
                  onClick={onBack}
                  className="text-xs font-semibold text-gray-600 hover:text-slate-800"
                >
                  Cancel and Resume Checklist
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-sm transition-all"
                >
                  {submitting ? (
                    'Creating Ticket...'
                  ) : (
                    <>
                      <Send size={12} />
                      Transmit Helpdesk Ticket
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="ticket-receipt"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-6 md:p-8 space-y-6 text-center"
          >
            <div className="mx-auto w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-2">
              <CheckCircle size={28} />
            </div>
            
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900">
                IT Ticket Logged Successfully
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Your ticket has been dispatched to the tier-1 support queue. An IT representative will be in touch shortly.
              </p>
            </div>

            {/* Simulated Receipt Card */}
            <div className="text-left text-xs bg-slate-50 border border-dashed border-slate-300 rounded-xl p-5 font-mono text-slate-700 max-w-md mx-auto space-y-3.5 shadow-xs">
              <div className="flex justify-between items-center border-b border-dashed border-slate-200 pb-2">
                <span className="font-extrabold text-slate-950 font-sans tracking-wide">ORGANIZATION HELPDESK</span>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-3xs font-sans tracking-tight">
                  STATUS: {submittedTicket.status}
                </span>
              </div>
              <div className="space-y-1">
                <p><strong>TICKET ID:</strong> {submittedTicket.ticketId}</p>
                <p><strong>REPORTER:</strong> {submittedTicket.userName} ({submittedTicket.department})</p>
                <p><strong>CONTACT:</strong> {submittedTicket.userEmail}</p>
                <p><strong>CREATED:</strong> {submittedTicket.createdAt}</p>
                <p><strong>CATEGORY:</strong> {submittedTicket.category}</p>
                <p><strong>TARGET QUEUE:</strong> {submittedTicket.supportType}</p>
                <p><strong>SEVERITY:</strong> {submittedTicket.severity}</p>
              </div>
              <div className="border-t border-dashed border-slate-200 pt-2 space-y-1.5">
                <p className="font-semibold text-slate-950 flex items-center gap-1 font-sans">
                  <ClipboardList size={11} />
                  Employee Attempts Registered:
                </p>
                <ul className="list-disc pl-3 text-2xs space-y-0.5 text-slate-600 leading-normal">
                  {submittedTicket.attemptsMade.map((att, i) => (
                    <li key={i}>{att}</li>
                  ))}
                </ul>
              </div>
              <div className="text-center text-3xs text-slate-400 font-sans mt-2 pt-2 border-t border-dashed border-slate-200 leading-none">
                Please quote your Ticket ID for telephone queries.
              </div>
            </div>

            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handlePrint}
                className="px-4.5 py-1.5 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg font-semibold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <PrintIcon size={12} />
                Print Receipt
              </button>
              <button
                type="button"
                onClick={onBack}
                className="px-4.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-semibold text-xs transition-all cursor-pointer"
              >
                Done
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
