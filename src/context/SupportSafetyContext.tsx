import React, { createContext, useContext, useMemo, useState } from 'react';

export type HelpCategory =
  | 'Coins & payments'
  | 'Voice & video calls'
  | 'Chat & messaging'
  | 'Account & profile'
  | 'Privacy & safety'
  | 'Technical issues';

export type TicketStatus = 'open' | 'in_progress' | 'resolved';

export type ReportCategory =
  | 'Inappropriate behaviour'
  | 'Harassment or abusive language'
  | 'Nudity or sexual content'
  | 'Fake profile or impersonation'
  | 'Suspected underage account'
  | 'Fraud or scam'
  | 'Requesting payments outside Vibelo'
  | 'Spam'
  | 'Other';

export const REPORT_CATEGORIES: ReportCategory[] = [
  'Inappropriate behaviour',
  'Harassment or abusive language',
  'Nudity or sexual content',
  'Fake profile or impersonation',
  'Suspected underage account',
  'Fraud or scam',
  'Requesting payments outside Vibelo',
  'Spam',
  'Other',
];

export const HELP_CATEGORIES: HelpCategory[] = [
  'Account & profile',
  'Coins & payments',
  'Chat & messaging',
  'Voice & video calls',
  'Privacy & safety',
  'Technical issues',
];

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
  category: HelpCategory;
  articleId?: string;
};

export type HelpArticle = {
  id: string;
  category: HelpCategory;
  title: string;
  intro: string;
  steps: Array<{ title: string; body: string }>;
  relatedFaqIds: string[];
};

export type TicketMessage = {
  id: string;
  sender: 'user' | 'support';
  body: string;
  timestamp: string;
  attachmentLabel?: string;
};

export type SupportTicket = {
  id: string;
  reference: string;
  subject: string;
  category: HelpCategory;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  unreadResponse: boolean;
  relatedRef?: string;
  messages: TicketMessage[];
};

export type SafetyReport = {
  id: string;
  reference: string;
  creatorId?: string;
  creatorName: string;
  category: ReportCategory;
  details: string;
  relatedSession?: string;
  attachmentLabel?: string;
  blockedCreator: boolean;
  createdAt: string;
};

export type RestrictionInfo = {
  reference: string;
  statusLabel: string;
  reason: string;
  affectedFeatures: string;
  duration: string;
  appealSubmitted: boolean;
  appealSubmittedAt?: string;
};

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-coins-work',
    question: 'How do Vibelo coins work?',
    answer:
      'Coins are Vibelo’s in-app wallet balance used for sending private messages, sharing photos, and making voice or video calls. Exact rates are always shown before you confirm.',
    category: 'Coins & payments',
    articleId: 'how-coins-work',
  },
  {
    id: 'faq-call-deduction',
    question: 'When are coins deducted during calls?',
    answer:
      'Coins are deducted only after the creator answers and the call connects. Ringing, busy, or unanswered calls never cost coins.',
    category: 'Voice & video calls',
    articleId: 'call-billing-guide',
  },
  {
    id: 'faq-call-disconnect',
    question: 'What happens if a call disconnects?',
    answer:
      'Billing stops immediately while a call is disconnected or reconnecting. Eligible interrupted call charges are refunded automatically to your coin wallet.',
    category: 'Voice & video calls',
    articleId: 'call-billing-guide',
  },
  {
    id: 'faq-coins-pending',
    question: "Why haven't I received my purchased coins?",
    answer:
      'Most UPI and card payments credit instantly. If your payment shows as pending, please allow a few minutes or share the transaction ID via Contact Support.',
    category: 'Coins & payments',
    articleId: 'payment-verification',
  },
  {
    id: 'faq-report-creator',
    question: 'How can I report a creator?',
    answer:
      'Tap the menu icon on any creator’s profile, chat, or active call screen and choose Report. Reporting is always free and confidential.',
    category: 'Privacy & safety',
    articleId: 'reporting-safety',
  },
  {
    id: 'faq-delete-account',
    question: 'How can I delete my account?',
    answer:
      'Go to Profile → Account settings → Delete account. Your profile is hidden immediately and processed according to the deletion timeline shown on screen.',
    category: 'Account & profile',
  },
  {
    id: 'faq-personal-info',
    question: 'Is my personal information safe?',
    answer:
      'Yes. Your email, exact GPS coordinates, and payment details are never shared with creators. You control your online status and read receipts in Privacy & safety.',
    category: 'Privacy & safety',
  },
  {
    id: 'faq-chat-retry',
    question: 'Will a failed message charge me twice?',
    answer:
      'No. Failed messages never trigger duplicate coin deductions. Tapping retry attempts delivery using your verified wallet state.',
    category: 'Chat & messaging',
  },
  {
    id: 'faq-audio-video-issues',
    question: 'How do I fix poor voice or video quality?',
    answer:
      'Switch between Wi-Fi and mobile data, check camera and microphone permissions in device settings, or switch audio output during the call.',
    category: 'Technical issues',
  },
];

export const HELP_ARTICLES: Record<string, HelpArticle> = {
  'how-coins-work': {
    id: 'how-coins-work',
    category: 'Coins & payments',
    title: 'How Vibelo coins work',
    intro:
      'Vibelo uses an in-app coin wallet so you can chat, share photos, and start voice or video calls with transparent pricing shown upfront.',
    steps: [
      {
        title: 'Add coins to your wallet',
        body: 'Open My Wallet and choose any coin package using UPI, cards, or net banking.',
      },
      {
        title: 'Check rates before connecting',
        body: 'Every creator profile and confirmation sheet shows exact per-message or per-minute rates.',
      },
      {
        title: 'Track every transaction',
        body: 'View receipts, call durations, and any automatic refunds anytime in Transaction History.',
      },
    ],
    relatedFaqIds: ['faq-call-deduction', 'faq-call-disconnect'],
  },
  'call-billing-guide': {
    id: 'call-billing-guide',
    category: 'Voice & video calls',
    title: 'Call billing & connection protection',
    intro:
      'You are only charged while actively connected in a voice or video conversation with a creator.',
    steps: [
      {
        title: 'Preview rate & talk time first',
        body: 'Before ringing begins, the confirmation sheet shows the per-minute rate and your estimated talk time.',
      },
      {
        title: 'Zero charge if unanswered',
        body: 'Declined, busy, or unanswered calls cost zero coins.',
      },
      {
        title: 'Billing pauses on unstable network',
        body: 'If your internet drops mid-call, billing pauses automatically until the connection stabilizes.',
      },
    ],
    relatedFaqIds: ['faq-call-deduction', 'faq-call-disconnect'],
  },
  'payment-verification': {
    id: 'payment-verification',
    category: 'Coins & payments',
    title: 'Pending or delayed coin top-ups',
    intro:
      'Digital wallet and UPI settlements usually complete within seconds, though bank confirmations can occasionally take a few minutes.',
    steps: [
      {
        title: 'Check Transaction History',
        body: 'Open Profile → Transaction history and tap the pending purchase to check its live status.',
      },
      {
        title: 'Keep your transaction reference',
        body: 'Copy the VBL-PAY reference from the receipt screen rather than sharing full bank or card numbers.',
      },
      {
        title: 'Contact support if unsettled',
        body: 'Select the transaction in Contact Support so our team can verify settlement right away.',
      },
    ],
    relatedFaqIds: ['faq-coins-pending', 'faq-coins-work'],
  },
  'reporting-safety': {
    id: 'reporting-safety',
    category: 'Privacy & safety',
    title: 'Reporting concerns & staying safe',
    intro:
      'Every member can report concerning behaviour or block any account at any time without spending coins.',
    steps: [
      {
        title: 'Open safety options anywhere',
        body: 'Tap the menu icon on a creator profile, inside a chat thread, or the shield icon during an active call.',
      },
      {
        title: 'Choose what happened',
        body: 'Select a category and optionally block the account immediately so they cannot message or call you.',
      },
      {
        title: 'Private moderation review',
        body: 'Reports are kept confidential and reviewed by the Vibelo safety team.',
      },
    ],
    relatedFaqIds: ['faq-report-creator', 'faq-personal-info'],
  },
};

const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: 'tkt-51209',
    reference: 'VBL-SUP-51209',
    subject: 'UPI coin recharge pending',
    category: 'Coins & payments',
    status: 'in_progress',
    createdAt: 'Created Today',
    updatedAt: 'Updated 15m ago',
    unreadResponse: true,
    relatedRef: 'Coin purchase · +600 coins (VBL-PAY-88241)',
    messages: [
      {
        id: 'm-1',
        sender: 'user',
        body: 'Hi, I completed a ₹399 UPI recharge (VBL-PAY-88241) about 20 minutes ago, and the 600 coins haven’t shown up in my wallet yet.',
        timestamp: 'Today · 6:30 PM',
      },
      {
        id: 'm-2',
        sender: 'support',
        body: 'Thanks for sharing the reference. We’re checking the settlement status for VBL-PAY-88241 with our payment partner now and will update you right here.',
        timestamp: 'Today · 6:45 PM',
      },
    ],
  },
  {
    id: 'tkt-50984',
    reference: 'VBL-SUP-50984',
    subject: 'Date of birth update request',
    category: 'Account & profile',
    status: 'open',
    createdAt: 'Created Yesterday',
    updatedAt: 'Updated Yesterday',
    unreadResponse: false,
    messages: [
      {
        id: 'm-3',
        sender: 'user',
        body: 'Could you please help update the birth year on my profile? I selected the wrong year during onboarding.',
        timestamp: 'Yesterday · 3:15 PM',
      },
    ],
  },
  {
    id: 'tkt-49812',
    reference: 'VBL-SUP-49812',
    subject: 'Dropped voice call refund',
    category: 'Voice & video calls',
    status: 'resolved',
    createdAt: 'Created 14 Nov',
    updatedAt: 'Updated 15 Nov',
    unreadResponse: false,
    relatedRef: 'Voice call with Ananya · 90 coins (VBL-TXN-90412)',
    messages: [
      {
        id: 'm-4',
        sender: 'user',
        body: 'My call dropped within the first 20 seconds because of a network glitch.',
        timestamp: '14 Nov · 8:10 PM',
      },
      {
        id: 'm-5',
        sender: 'support',
        body: 'We verified the interrupted call and credited 30 coins back to your wallet. You can view the refund in Transaction History.',
        timestamp: '15 Nov · 10:05 AM',
      },
    ],
  },
];

type CreateTicketInput = {
  category: HelpCategory;
  subject: string;
  description: string;
  relatedRef?: string;
  attachmentLabel?: string;
};

type SubmitReportInput = {
  creatorId?: string;
  creatorName: string;
  category: ReportCategory;
  details: string;
  relatedSession?: string;
  attachmentLabel?: string;
  blockedCreator: boolean;
};

type SupportSafetyContextValue = {
  tickets: SupportTicket[];
  reports: SafetyReport[];
  articleVotes: Record<string, 'yes' | 'no'>;
  restriction: RestrictionInfo;
  createTicket: (input: CreateTicketInput) => SupportTicket;
  replyToTicket: (
    ticketId: string,
    body: string,
    attachmentLabel?: string,
  ) => void;
  markTicketResolved: (ticketId: string) => void;
  markTicketRead: (ticketId: string) => void;
  voteHelpArticle: (articleId: string, vote: 'yes' | 'no') => void;
  submitReport: (input: SubmitReportInput) => SafetyReport;
  submitAccountReview: (explanation: string, attachmentLabel?: string) => void;
  submitAppFeedback: (payload: {
    rating: number;
    categories: string[];
    notes: string;
  }) => void;
  lastFeedbackSubmitted: boolean;
};

const SupportSafetyContext = createContext<SupportSafetyContextValue | null>(
  null,
);

export function SupportSafetyProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
  const [reports, setReports] = useState<SafetyReport[]>([]);
  const [articleVotes, setArticleVotes] = useState<Record<string, 'yes' | 'no'>>(
    {},
  );
  const [lastFeedbackSubmitted, setLastFeedbackSubmitted] = useState(false);
  const [restriction, setRestriction] = useState<RestrictionInfo>({
    reference: 'VBL-RES-1042',
    statusLabel: 'Temporarily restricted',
    reason: 'Multiple reports regarding respectful communication guidelines.',
    affectedFeatures:
      'Starting new chats and calls is paused. Your wallet balance remains safe.',
    duration: '7 days',
    appealSubmitted: false,
  });

  const value = useMemo<SupportSafetyContextValue>(() => {
    const createTicket = (input: CreateTicketInput): SupportTicket => {
      const code = Math.floor(51300 + Math.random() * 8600);
      const newTicket: SupportTicket = {
        id: `tkt-${Date.now()}`,
        reference: `VBL-SUP-${code}`,
        subject: input.subject.trim() || `${input.category} enquiry`,
        category: input.category,
        status: 'open',
        createdAt: 'Created Just now',
        updatedAt: 'Updated Just now',
        unreadResponse: false,
        relatedRef:
          input.relatedRef && input.relatedRef !== 'None'
            ? input.relatedRef
            : undefined,
        messages: [
          {
            id: `msg-${Date.now()}`,
            sender: 'user',
            body: input.description.trim(),
            timestamp: 'Just now',
            attachmentLabel: input.attachmentLabel,
          },
        ],
      };
      setTickets(prev => [newTicket, ...prev]);
      return newTicket;
    };

    const replyToTicket = (
      ticketId: string,
      body: string,
      attachmentLabel?: string,
    ) => {
      const trimmed = body.trim();
      if (!trimmed && !attachmentLabel) {
        return;
      }
      setTickets(prev =>
        prev.map(tkt =>
          tkt.id === ticketId
            ? {
                ...tkt,
                updatedAt: 'Updated Just now',
                unreadResponse: false,
                messages: [
                  ...tkt.messages,
                  {
                    id: `msg-${Date.now()}`,
                    sender: 'user',
                    body: trimmed || 'Shared an attachment.',
                    timestamp: 'Just now',
                    attachmentLabel,
                  },
                ],
              }
            : tkt,
        ),
      );
    };

    const markTicketResolved = (ticketId: string) => {
      setTickets(prev =>
        prev.map(tkt =>
          tkt.id === ticketId
            ? {
                ...tkt,
                status: 'resolved',
                updatedAt: 'Resolved Just now',
                unreadResponse: false,
              }
            : tkt,
        ),
      );
    };

    const markTicketRead = (ticketId: string) => {
      setTickets(prev =>
        prev.map(tkt =>
          tkt.id === ticketId ? { ...tkt, unreadResponse: false } : tkt,
        ),
      );
    };

    const voteHelpArticle = (articleId: string, vote: 'yes' | 'no') => {
      setArticleVotes(prev => ({ ...prev, [articleId]: vote }));
    };

    const submitReport = (input: SubmitReportInput): SafetyReport => {
      const code = Math.floor(30900 + Math.random() * 68000);
      const report: SafetyReport = {
        id: `rep-${Date.now()}`,
        reference: `VBL-REP-${code}`,
        creatorId: input.creatorId,
        creatorName: input.creatorName,
        category: input.category,
        details: input.details.trim(),
        relatedSession: input.relatedSession,
        attachmentLabel: input.attachmentLabel,
        blockedCreator: input.blockedCreator,
        createdAt: 'Just now',
      };
      setReports(prev => [report, ...prev]);
      return report;
    };

    const submitAccountReview = (
      _explanation: string,
      _attachmentLabel?: string,
    ) => {
      setRestriction(prev => ({
        ...prev,
        appealSubmitted: true,
        appealSubmittedAt: 'Just now',
      }));
    };

    const submitAppFeedback = () => {
      setLastFeedbackSubmitted(true);
    };

    return {
      tickets,
      reports,
      articleVotes,
      restriction,
      createTicket,
      replyToTicket,
      markTicketResolved,
      markTicketRead,
      voteHelpArticle,
      submitReport,
      submitAccountReview,
      submitAppFeedback,
      lastFeedbackSubmitted,
    };
  }, [tickets, reports, articleVotes, restriction, lastFeedbackSubmitted]);

  return (
    <SupportSafetyContext.Provider value={value}>
      {children}
    </SupportSafetyContext.Provider>
  );
}

export function useSupportSafety() {
  const ctx = useContext(SupportSafetyContext);
  if (!ctx) {
    throw new Error(
      'useSupportSafety must be used within SupportSafetyProvider',
    );
  }
  return ctx;
}
