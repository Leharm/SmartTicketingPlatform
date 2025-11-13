/**
 * Local storage service for tickets and data
 * Replaces backend API calls with localStorage
 */

export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: string;
  priority: string;
  domain?: string;
  assigned_to?: string;
  customer_sla?: string;
  customer_sentiment?: string;
  created_at: string;
  updated_at: string;
  resolved_at?: string;
  escalation_reason?: string;
  ai_suggested_domain?: string;
  ai_confidence?: number;
  troubleshooting_steps?: Array<{step: string; order: number; source?: string}>;
  attached_logs?: Array<{source: string; url: string; relevance_score: number}>;
  attached_metrics?: Array<{metric: string; url: string; relevance_score: number}>;
  knowledge_sources?: {
    jira?: Array<any>;
    github?: Array<any>;
    slack?: Array<any>;
    observability?: Array<any>;
  };
}

export interface RCABlueprint {
  id: number;
  ticket_id: number;
  root_cause: string;
  solution: string;
  diagnosis_steps: string[];
  similar_issues: number[];
  created_at: string;
  updated_at: string;
}

export interface ActivityLogEntry {
  id: number;
  ticket_id: number;
  type: 'created' | 'updated' | 'status_changed' | 'escalated' | 'deleted' | 'comment' | 'resolved';
  description: string;
  at: string; // ISO timestamp
}

export interface CommentEntry {
  id: number;
  ticket_id: number;
  author: string;
  message: string;
  created_at: string; // ISO timestamp
}

const STORAGE_KEY = 'ticketing_platform_data';
const RCA_STORAGE_KEY = 'ticketing_platform_rca';
const ACTIVITY_STORAGE_KEY = 'ticketing_platform_activity';
const COMMENTS_STORAGE_KEY = 'ticketing_platform_comments';

// Initialize with sample data if storage is empty
const getInitialTickets = (): Ticket[] => {
  const now = new Date().toISOString();
  return [
    {
      id: 1,
      title: 'API endpoint returning 500 error',
      description: 'The /api/users endpoint is returning 500 Internal Server Error. This started happening after the latest deployment. Multiple customers are reporting this issue.',
      status: 'open',
      priority: 'high',
      domain: 'backend',
      customer_sla: 'gold',
      customer_sentiment: 'negative',
      created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: now,
      ai_suggested_domain: 'backend',
      ai_confidence: 0.92,
      troubleshooting_steps: [
        { step: 'Check application logs for errors', order: 1, source: 'domain_knowledge' },
        { step: 'Verify database connectivity', order: 2, source: 'domain_knowledge' },
        { step: 'Check API endpoint health', order: 3, source: 'domain_knowledge' }
      ],
      attached_logs: [
        { source: 'application-logs', url: '/logs/backend/1', relevance_score: 0.85 }
      ],
      attached_metrics: [
        { metric: 'response-time', url: '/metrics/backend/1', relevance_score: 0.80 }
      ],
      knowledge_sources: {
        jira: [{ id: 'JIRA-1', title: 'Related issue in backend', url: 'https://jira.example.com/issue/1', relevance: 0.85 }],
        github: [{ id: 'PR-1', title: 'Recent code changes', url: 'https://github.com/example/repo/pull/1', relevance: 0.80, diff_url: 'https://github.com/example/repo/pull/1/diff' }],
        slack: [{ id: 'SLACK-1', thread_url: 'https://slack.com/archives/C123/1', relevance: 0.75, message_count: 5 }],
        observability: [{ id: 'OBS-1', dashboard_url: '/dashboards/backend/1', relevance: 0.90 }]
      }
    },
    {
      id: 2,
      title: 'Login page not loading on Safari',
      description: 'Users on Safari browser are unable to load the login page. The page shows a blank white screen. Works fine on Chrome and Firefox.',
      status: 'in_progress',
      priority: 'medium',
      domain: 'frontend',
      customer_sla: 'silver',
      customer_sentiment: 'neutral',
      assigned_to: 'John Doe',
      created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: now,
      ai_suggested_domain: 'frontend',
      ai_confidence: 0.88,
      troubleshooting_steps: [
        { step: 'Clear browser cache and cookies', order: 1, source: 'domain_knowledge' },
        { step: 'Check browser console for errors', order: 2, source: 'domain_knowledge' },
        { step: 'Verify API endpoints are responding', order: 3, source: 'domain_knowledge' }
      ],
      attached_logs: [
        { source: 'browser-console', url: '/logs/frontend/2', relevance_score: 0.90 }
      ],
      attached_metrics: [
        { metric: 'page-load-time', url: '/metrics/frontend/2', relevance_score: 0.85 }
      ],
      knowledge_sources: {
        jira: [{ id: 'JIRA-2', title: 'Related issue in frontend', url: 'https://jira.example.com/issue/2', relevance: 0.85 }],
        github: [{ id: 'PR-2', title: 'Recent code changes', url: 'https://github.com/example/repo/pull/2', relevance: 0.80 }],
        slack: [{ id: 'SLACK-2', thread_url: 'https://slack.com/archives/C123/2', relevance: 0.75, message_count: 3 }],
        observability: [{ id: 'OBS-2', dashboard_url: '/dashboards/frontend/2', relevance: 0.90 }]
      }
    },
    {
      id: 3,
      title: 'Database connection timeout',
      description: 'Intermittent database connection timeouts occurring during peak hours. Affecting multiple services.',
      status: 'escalated',
      priority: 'critical',
      domain: 'infra',
      customer_sla: 'platinum',
      customer_sentiment: 'negative',
      assigned_to: 'Jane Smith',
      escalation_reason: 'Critical infrastructure issue affecting multiple services',
      created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: now,
      ai_suggested_domain: 'infra',
      ai_confidence: 0.95,
      troubleshooting_steps: [
        { step: 'Check server resource usage (CPU, memory)', order: 1, source: 'domain_knowledge' },
        { step: 'Review deployment logs', order: 2, source: 'domain_knowledge' },
        { step: 'Verify service health endpoints', order: 3, source: 'domain_knowledge' }
      ],
      attached_logs: [
        { source: 'system-logs', url: '/logs/infra/3', relevance_score: 0.92 }
      ],
      attached_metrics: [
        { metric: 'cpu-usage', url: '/metrics/infra/3', relevance_score: 0.88 }
      ],
      knowledge_sources: {
        jira: [{ id: 'JIRA-3', title: 'Related issue in infra', url: 'https://jira.example.com/issue/3', relevance: 0.85 }],
        github: [{ id: 'PR-3', title: 'Recent code changes', url: 'https://github.com/example/repo/pull/3', relevance: 0.80 }],
        slack: [{ id: 'SLACK-3', thread_url: 'https://slack.com/archives/C123/3', relevance: 0.75, message_count: 8 }],
        observability: [{ id: 'OBS-3', dashboard_url: '/dashboards/infra/3', relevance: 0.95 }]
      }
    },
    {
      id: 4,
      title: 'Button styling broken on mobile',
      description: 'Submit button on the contact form has incorrect styling on mobile devices. Text is cut off and button appears too small.',
      status: 'open',
      priority: 'low',
      domain: 'frontend',
      customer_sla: 'bronze',
      customer_sentiment: 'neutral',
      created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: now,
      ai_suggested_domain: 'frontend',
      ai_confidence: 0.85,
      troubleshooting_steps: [
        { step: 'Clear browser cache and cookies', order: 1, source: 'domain_knowledge' },
        { step: 'Check browser console for errors', order: 2, source: 'domain_knowledge' }
      ],
      attached_logs: [
        { source: 'client-errors', url: '/logs/frontend/4', relevance_score: 0.75 }
      ],
      attached_metrics: [
        { metric: 'error-rate', url: '/metrics/frontend/4', relevance_score: 0.70 }
      ],
      knowledge_sources: {
        jira: [{ id: 'JIRA-4', title: 'Related issue in frontend', url: 'https://jira.example.com/issue/4', relevance: 0.85 }],
        github: [{ id: 'PR-4', title: 'Recent code changes', url: 'https://github.com/example/repo/pull/4', relevance: 0.80 }]
      }
    },
    {
      id: 5,
      title: 'Slow response times on dashboard',
      description: 'Dashboard page is taking 10+ seconds to load. Performance degradation noticed after recent update.',
      status: 'in_progress',
      priority: 'high',
      domain: 'backend',
      customer_sla: 'gold',
      customer_sentiment: 'negative',
      assigned_to: 'Mike Johnson',
      created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: now,
      ai_suggested_domain: 'backend',
      ai_confidence: 0.90,
      troubleshooting_steps: [
        { step: 'Check application logs for errors', order: 1, source: 'domain_knowledge' },
        { step: 'Verify database connectivity', order: 2, source: 'domain_knowledge' },
        { step: 'Review recent code deployments', order: 3, source: 'domain_knowledge' }
      ],
      attached_logs: [
        { source: 'application-logs', url: '/logs/backend/5', relevance_score: 0.88 }
      ],
      attached_metrics: [
        { metric: 'response-time', url: '/metrics/backend/5', relevance_score: 0.85 }
      ],
      knowledge_sources: {
        jira: [{ id: 'JIRA-5', title: 'Related issue in backend', url: 'https://jira.example.com/issue/5', relevance: 0.85 }],
        github: [{ id: 'PR-5', title: 'Recent code changes', url: 'https://github.com/example/repo/pull/5', relevance: 0.80 }],
        observability: [{ id: 'OBS-5', dashboard_url: '/dashboards/backend/5', relevance: 0.90 }]
      }
    },
    {
      id: 6,
      title: 'Kubernetes pod crashes',
      description: 'Application pods in production cluster are crashing randomly. Memory usage spikes before crashes.',
      status: 'open',
      priority: 'critical',
      domain: 'infra',
      customer_sla: 'platinum',
      customer_sentiment: 'negative',
      created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: now,
      ai_suggested_domain: 'infra',
      ai_confidence: 0.93,
      troubleshooting_steps: [
        { step: 'Check server resource usage (CPU, memory)', order: 1, source: 'domain_knowledge' },
        { step: 'Review deployment logs', order: 2, source: 'domain_knowledge' },
        { step: 'Check network connectivity', order: 3, source: 'domain_knowledge' }
      ],
      attached_logs: [
        { source: 'deployment-logs', url: '/logs/infra/6', relevance_score: 0.90 }
      ],
      attached_metrics: [
        { metric: 'memory-usage', url: '/metrics/infra/6', relevance_score: 0.92 }
      ],
      knowledge_sources: {
        jira: [{ id: 'JIRA-6', title: 'Related issue in infra', url: 'https://jira.example.com/issue/6', relevance: 0.85 }],
        github: [{ id: 'PR-6', title: 'Recent code changes', url: 'https://github.com/example/repo/pull/6', relevance: 0.80 }],
        observability: [{ id: 'OBS-6', dashboard_url: '/dashboards/infra/6', relevance: 0.95 }]
      }
    },
    {
      id: 7,
      title: 'User profile image not uploading',
      description: 'Users cannot upload profile images. Error message says "File too large" even for small images under 1MB.',
      status: 'resolved',
      priority: 'medium',
      domain: 'backend',
      customer_sla: 'silver',
      customer_sentiment: 'positive',
      assigned_to: 'Sarah Williams',
      created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: now,
      resolved_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      ai_suggested_domain: 'backend',
      ai_confidence: 0.87,
      troubleshooting_steps: [
        { step: 'Check application logs for errors', order: 1, source: 'domain_knowledge' },
        { step: 'Verify file upload configuration', order: 2, source: 'domain_knowledge' }
      ],
      attached_logs: [
        { source: 'error-logs', url: '/logs/backend/7', relevance_score: 0.85 }
      ],
      attached_metrics: [
        { metric: 'error-rate', url: '/metrics/backend/7', relevance_score: 0.80 }
      ],
      knowledge_sources: {
        jira: [{ id: 'JIRA-7', title: 'Related issue in backend', url: 'https://jira.example.com/issue/7', relevance: 0.85 }],
        github: [{ id: 'PR-7', title: 'Recent code changes', url: 'https://github.com/example/repo/pull/7', relevance: 0.80 }]
      }
    },
    {
      id: 8,
      title: 'CSS animation causing performance issues',
      description: 'The loading animation on the homepage is causing high CPU usage and browser lag on older devices.',
      status: 'open',
      priority: 'low',
      domain: 'frontend',
      customer_sla: 'bronze',
      customer_sentiment: 'neutral',
      created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: now,
      ai_suggested_domain: 'frontend',
      ai_confidence: 0.82,
      troubleshooting_steps: [
        { step: 'Check browser console for errors', order: 1, source: 'domain_knowledge' },
        { step: 'Review animation performance', order: 2, source: 'domain_knowledge' }
      ],
      attached_logs: [
        { source: 'browser-console', url: '/logs/frontend/8', relevance_score: 0.75 }
      ],
      attached_metrics: [
        { metric: 'cpu-usage', url: '/metrics/frontend/8', relevance_score: 0.70 }
      ],
      knowledge_sources: {
        jira: [{ id: 'JIRA-8', title: 'Related issue in frontend', url: 'https://jira.example.com/issue/8', relevance: 0.85 }]
      }
    },
    {
      id: 9,
      title: 'API rate limiting too aggressive',
      description: 'API rate limits are blocking legitimate users. Need to review and adjust rate limiting rules.',
      status: 'in_progress',
      priority: 'medium',
      domain: 'backend',
      customer_sla: 'gold',
      customer_sentiment: 'negative',
      assigned_to: 'Tom Brown',
      created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: now,
      ai_suggested_domain: 'backend',
      ai_confidence: 0.89,
      troubleshooting_steps: [
        { step: 'Check application logs for errors', order: 1, source: 'domain_knowledge' },
        { step: 'Review rate limiting configuration', order: 2, source: 'domain_knowledge' }
      ],
      attached_logs: [
        { source: 'access-logs', url: '/logs/backend/9', relevance_score: 0.85 }
      ],
      attached_metrics: [
        { metric: 'throughput', url: '/metrics/backend/9', relevance_score: 0.80 }
      ],
      knowledge_sources: {
        jira: [{ id: 'JIRA-9', title: 'Related issue in backend', url: 'https://jira.example.com/issue/9', relevance: 0.85 }],
        github: [{ id: 'PR-9', title: 'Recent code changes', url: 'https://github.com/example/repo/pull/9', relevance: 0.80 }]
      }
    },
    {
      id: 10,
      title: 'SSL certificate expiring soon',
      description: 'SSL certificate for api.example.com is expiring in 7 days. Need to renew before expiration.',
      status: 'open',
      priority: 'high',
      domain: 'infra',
      customer_sla: 'platinum',
      customer_sentiment: 'neutral',
      created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: now,
      ai_suggested_domain: 'infra',
      ai_confidence: 0.91,
      troubleshooting_steps: [
        { step: 'Check certificate expiration date', order: 1, source: 'domain_knowledge' },
        { step: 'Review certificate renewal process', order: 2, source: 'domain_knowledge' }
      ],
      attached_logs: [
        { source: 'system-logs', url: '/logs/infra/10', relevance_score: 0.88 }
      ],
      attached_metrics: [
        { metric: 'ssl-status', url: '/metrics/infra/10', relevance_score: 0.85 }
      ],
      knowledge_sources: {
        jira: [{ id: 'JIRA-10', title: 'Related issue in infra', url: 'https://jira.example.com/issue/10', relevance: 0.85 }],
        observability: [{ id: 'OBS-10', dashboard_url: '/dashboards/infra/10', relevance: 0.90 }]
      }
    }
  ];
};

export const localStorageService = {
  getTickets: (): Ticket[] => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      const initial = getInitialTickets();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(stored);
  },

  saveTickets: (tickets: Ticket[]): void => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
  },

  getRCA: (ticketId: number): RCABlueprint | null => {
    const stored = localStorage.getItem(RCA_STORAGE_KEY);
    if (!stored) return null;
    const rcas: RCABlueprint[] = JSON.parse(stored);
    return rcas.find(r => r.ticket_id === ticketId) || null;
  },

  saveRCA: (rca: RCABlueprint): void => {
    const stored = localStorage.getItem(RCA_STORAGE_KEY);
    const rcas: RCABlueprint[] = stored ? JSON.parse(stored) : [];
    const index = rcas.findIndex(r => r.ticket_id === rca.ticket_id);
    if (index >= 0) {
      rcas[index] = rca;
    } else {
      rcas.push(rca);
    }
    localStorage.setItem(RCA_STORAGE_KEY, JSON.stringify(rcas));
  },

  // Activity helpers
  getActivities: (): ActivityLogEntry[] => {
    const stored = localStorage.getItem(ACTIVITY_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  addActivity: (entry: Omit<ActivityLogEntry, 'id' | 'at'> & { at?: string }): ActivityLogEntry => {
    const activities = localStorageService.getActivities();
    const newEntry: ActivityLogEntry = {
      id: (activities[activities.length - 1]?.id || 0) + 1,
      at: entry.at || new Date().toISOString(),
      ticket_id: entry.ticket_id,
      type: entry.type,
      description: entry.description
    };
    activities.push(newEntry);
    localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(activities));
    return newEntry;
  },

  getRecentActivities: (hours: number = 24): ActivityLogEntry[] => {
    const activities = localStorageService.getActivities();
    const cutoff = Date.now() - hours * 60 * 60 * 1000;
    return activities
      .filter(a => new Date(a.at).getTime() >= cutoff)
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  },

  // Comments helpers
  getComments: (ticketId: number): CommentEntry[] => {
    const stored = localStorage.getItem(COMMENTS_STORAGE_KEY);
    const all: CommentEntry[] = stored ? JSON.parse(stored) : [];
    return all
      .filter(c => c.ticket_id === ticketId)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  },

  addComment: (ticketId: number, message: string, author: string = 'You'): CommentEntry => {
    const stored = localStorage.getItem(COMMENTS_STORAGE_KEY);
    const all: CommentEntry[] = stored ? JSON.parse(stored) : [];
    const newComment: CommentEntry = {
      id: (all[all.length - 1]?.id || 0) + 1,
      ticket_id: ticketId,
      author,
      message,
      created_at: new Date().toISOString()
    };
    all.push(newComment);
    localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(all));
    // Log comment activity
    localStorageService.addActivity({ ticket_id: ticketId, type: 'comment', description: `Comment added by ${author}` });
    return newComment;
  }
};

