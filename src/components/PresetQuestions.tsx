import React from 'react';
import { IssueCategory } from '../types';
import { Shield, Printer, Key, Wifi, Mail } from 'lucide-react';

interface PresetIssue {
  id: string;
  category: IssueCategory;
  label: string;
  desc: string;
  query: string;
  icon: any;
}

const PRESET_ISSUES: PresetIssue[] = [
  {
    id: 'vpn',
    category: 'VPN is not connecting',
    label: 'VPN Timeout Error',
    desc: 'VPN client stuck on authenticating since reset.',
    query: "My GlobalProtect VPN is stuck on 'Connecting' and keeps throwing an authentication timeout error after I updated my credentials this morning.',",
    icon: Shield,
  },
  {
    id: 'printer',
    category: 'Printer is not working',
    label: 'Office Printer Offline',
    desc: 'Heavy load HP LaserJet shows offline status.',
    query: "The HP LaserJet MFP M528 printer on the 3rd floor hallway displays an 'Offline' status, and there is a blinking red warning LED next to the display panel.",
    icon: Printer,
  },
  {
    id: 'password',
    category: 'Password reset',
    label: 'Active Directory Lockout',
    desc: 'Locked out of self-service single sign-on portals.',
    query: "I cannot access my corporate laptop and single-sign-on (SSO). I updated my AD password yesterday but got locked out due to multiple old credentials stored on my mobile client.",
    icon: Key,
  },
  {
    id: 'internet',
    category: 'Internet connectivity issue',
    label: 'Connected with No Internet',
    desc: 'Laptop has local connection but DNS is failing.',
    query: "My MacBook connects to the office 'CorpSecure' SSID from the boardroom, but stays on 'Connected, No Internet' and Slack/Web browsers are failing to resolve any addresses.",
    icon: Wifi,
  },
  {
    id: 'email',
    category: 'Email configuration problems',
    label: 'Outlook Sync Failure',
    desc: 'IMAP sync errors or Exchange authentication loop.',
    query: "My Microsoft Outlook app on iOS is stuck in an endless authentication prompt. It is failing to sync my corporate email and inbox folders, showing 'Exchange Error 0x800c000d'.",
    icon: Mail,
  },
];

interface PresetQuestionsProps {
  onSelect: (query: string) => void;
  disabled: boolean;
}

export default function PresetQuestions({ onSelect, disabled }: PresetQuestionsProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-gray-100 pb-2">
        <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
          Common Helpdesk Inquiries
        </h3>
        <span className="text-xs text-gray-400">Select any to auto-fill</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
        {PRESET_ISSUES.map((issue) => {
          const Icon = issue.icon;
          return (
            <button
              key={issue.id}
              onClick={() => onSelect(issue.query)}
              disabled={disabled}
              className={`flex flex-col text-left p-3.5 rounded-xl border border-gray-200/80 bg-white hover:border-gray-400 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-500 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group h-full`}
              id={`preset-btn-${issue.id}`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="p-1.5 rounded-md bg-gray-50 text-gray-500 group-hover:bg-slate-100 group-hover:text-slate-800 transition-colors">
                  <Icon size={16} />
                </span>
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest leading-none">
                  {issue.category.split(' ')[0]}
                </span>
              </div>
              <p className="text-sm font-semibold text-gray-900 group-hover:text-slate-900 mb-1">
                {issue.label}
              </p>
              <p className="text-xs text-gray-500 leading-normal line-clamp-2">
                {issue.desc}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
