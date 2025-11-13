// Using localStorage instead of backend API
import { localStorageService, Ticket as LocalTicket, RCABlueprint, ActivityLogEntry } from './localStorage';

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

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

export interface DashboardStats {
  mttr_hours: number;
  workload_distribution: Record<string, number>;
  recurring_incidents: Array<any>;
  status_distribution: Record<string, number>;
  priority_distribution: Record<string, number>;
  time_saved_hours: number;
  total_tickets: number;
  open_tickets: number;
  resolved_tickets: number;
  recent_activities: ActivityLogEntry[]; // last 24h
}

export const ticketService = {
  getAll: async (filters?: {status?: string; domain?: string; priority?: string}): Promise<Ticket[]> => {
    await delay(300);
    let tickets = localStorageService.getTickets();
    
    if (filters) {
      if (filters.status) tickets = tickets.filter(t => t.status === filters.status);
      if (filters.domain) tickets = tickets.filter(t => t.domain === filters.domain);
      if (filters.priority) tickets = tickets.filter(t => t.priority === filters.priority);
    }
    
    return tickets;
  },

  getById: async (id: number): Promise<Ticket> => {
    await delay(200);
    const tickets = localStorageService.getTickets();
    const ticket = tickets.find(t => t.id === id);
    if (!ticket) throw new Error('Ticket not found');
    return ticket;
  },

  create: async (ticketData: Partial<Ticket>): Promise<Ticket> => {
    await delay(400);
    const tickets = localStorageService.getTickets();
    const newId = Math.max(...tickets.map(t => t.id), 0) + 1;
    const now = new Date().toISOString();
    
    const newTicket: Ticket = {
      id: newId,
      title: ticketData.title || 'Untitled Ticket',
      description: ticketData.description || '',
      status: ticketData.status || 'open',
      priority: ticketData.priority || 'medium',
      domain: ticketData.domain,
      assigned_to: ticketData.assigned_to,
      customer_sla: ticketData.customer_sla || 'silver',
      customer_sentiment: ticketData.customer_sentiment || 'neutral',
      created_at: now,
      updated_at: now,
      ai_suggested_domain: ticketData.domain,
      ai_confidence: 0.85,
      troubleshooting_steps: [],
      attached_logs: [],
      attached_metrics: [],
      knowledge_sources: {}
    };
    
    tickets.push(newTicket);
    localStorageService.saveTickets(tickets);
    // Log activity
    localStorageService.addActivity({
      ticket_id: newTicket.id,
      type: 'created',
      description: `Ticket created with status '${newTicket.status}'`
    });
    return newTicket;
  },

  update: async (id: number, updates: Partial<Ticket>): Promise<Ticket> => {
    await delay(300);
    const tickets = localStorageService.getTickets();
    const index = tickets.findIndex(t => t.id === id);
    if (index === -1) throw new Error('Ticket not found');
    
    const prev = tickets[index];
    const updated = {
      ...prev,
      ...updates,
      id,
      updated_at: new Date().toISOString()
    };
    
    if (updates.status === 'resolved' && !updated.resolved_at) {
      updated.resolved_at = new Date().toISOString();
    }
    
    tickets[index] = updated;
    localStorageService.saveTickets(tickets);

    // Log activity details
    if (updates.status && updates.status !== prev.status) {
      localStorageService.addActivity({
        ticket_id: id,
        type: updates.status === 'resolved' ? 'resolved' : 'status_changed',
        description: `Status changed from '${prev.status}' to '${updates.status}'`
      });
    } else {
      localStorageService.addActivity({
        ticket_id: id,
        type: 'updated',
        description: 'Ticket updated'
      });
    }

    return updated;
  },

  delete: async (id: number): Promise<void> => {
    await delay(200);
    const tickets = localStorageService.getTickets();
    const filtered = tickets.filter(t => t.id !== id);
    localStorageService.saveTickets(filtered);
    localStorageService.addActivity({ ticket_id: id, type: 'deleted', description: 'Ticket deleted' });
  },
};

export const aiService = {
  escalate: async (ticketId: number, reason?: string) => {
    await delay(400);
    const ticket = await ticketService.getById(ticketId);
    const updated = await ticketService.update(ticketId, {
      status: 'escalated',
      escalation_reason: reason || 'AI-suggested escalation'
    });
    localStorageService.addActivity({ ticket_id: ticketId, type: 'escalated', description: reason || 'Escalated by AI' });
    return { ticket: updated, prediction: { domain: ticket.domain, confidence: ticket.ai_confidence || 0.85 } };
  },

  getTroubleshooting: async (ticketId: number) => {
    await delay(300);
    const ticket = await ticketService.getById(ticketId);
    return {
      troubleshooting_steps: ticket.troubleshooting_steps || [],
      attached_logs: ticket.attached_logs || [],
      attached_metrics: ticket.attached_metrics || []
    };
  },

  getKnowledgeSources: async (ticketId: number) => {
    await delay(300);
    const ticket = await ticketService.getById(ticketId);
    return ticket.knowledge_sources || {};
  },

  getSimilarIssues: async (ticketId: number) => {
    await delay(400);
    const tickets = localStorageService.getTickets();
    const currentTicket = tickets.find(t => t.id === ticketId);
    if (!currentTicket) return [];
    
    const similar = tickets
      .filter(t => t.id !== ticketId && t.domain === currentTicket.domain)
      .slice(0, 5)
      .map(t => ({ ...t, similarity_score: 0.75 }));
    
    return similar;
  },
};

export const dashboardService = {
  getStats: async (): Promise<DashboardStats> => {
    await delay(300);
    const tickets = localStorageService.getTickets();
    
    const resolved = tickets.filter(t => t.status === 'resolved' && t.resolved_at && t.created_at);
    let mttr = 0;
    if (resolved.length > 0) {
      const totalHours = resolved.reduce((sum, t) => {
        const created = new Date(t.created_at).getTime();
        const resolved = new Date(t.resolved_at!).getTime();
        return sum + (resolved - created) / (1000 * 60 * 60);
      }, 0);
      mttr = totalHours / resolved.length;
    }
    
    const workload: Record<string, number> = {};
    tickets.forEach(t => {
      const domain = t.domain || 'unassigned';
      workload[domain] = (workload[domain] || 0) + 1;
    });
    
    const statusDist: Record<string, number> = {};
    tickets.forEach(t => {
      statusDist[t.status] = (statusDist[t.status] || 0) + 1;
    });
    
    const priorityDist: Record<string, number> = {};
    tickets.forEach(t => {
      priorityDist[t.priority] = (priorityDist[t.priority] || 0) + 1;
    });
    
    const clusters: any[] = [];
    const domainGroups: Record<string, any[]> = {};
    tickets.forEach(t => {
      const domain = t.domain || 'unknown';
      if (!domainGroups[domain]) domainGroups[domain] = [];
      domainGroups[domain].push(t);
    });
    
    Object.entries(domainGroups).forEach(([domain, groupTickets]) => {
      if (groupTickets.length > 1) {
        clusters.push({
          cluster_id: clusters.length + 1,
          domain,
          pattern: groupTickets[0].title.substring(0, 50),
          count: groupTickets.length,
          ticket_ids: groupTickets.map(t => t.id)
        });
      }
    });
    
    const aiActions = tickets.filter(t => t.troubleshooting_steps && t.troubleshooting_steps.length > 0).length;
    const timeSaved = aiActions * 0.25;

    const recent_activities = localStorageService.getRecentActivities(24);
    
    return {
      mttr_hours: mttr,
      workload_distribution: workload,
      recurring_incidents: clusters,
      status_distribution: statusDist,
      priority_distribution: priorityDist,
      time_saved_hours: timeSaved,
      total_tickets: tickets.length,
      open_tickets: tickets.filter(t => t.status === 'open').length,
      resolved_tickets: tickets.filter(t => t.status === 'resolved').length,
      recent_activities
    };
  },

  getTrends: async (days: number = 30) => {
    await delay(300);
    const tickets = localStorageService.getTickets();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    const dailyStats: Record<string, { created: number; resolved: number }> = {};
    
    tickets.forEach(ticket => {
      const created = new Date(ticket.created_at);
      if (created >= cutoffDate) {
        const dateKey = created.toISOString().split('T')[0];
        if (!dailyStats[dateKey]) dailyStats[dateKey] = { created: 0, resolved: 0 };
        dailyStats[dateKey].created++;
      }
      
      if (ticket.status === 'resolved' && ticket.resolved_at) {
        const resolved = new Date(ticket.resolved_at);
        if (resolved >= cutoffDate) {
          const dateKey = resolved.toISOString().split('T')[0];
          if (!dailyStats[dateKey]) dailyStats[dateKey] = { created: 0, resolved: 0 };
          dailyStats[dateKey].resolved++;
        }
      }
    });
    
    return { daily_stats: dailyStats, period_days: days };
  },
};

export const knowledgeService = {
  getTicketKnowledge: async (ticketId: number) => {
    await delay(200);
    const ticket = await ticketService.getById(ticketId);
    const sources = ticket.knowledge_sources || {};
    const entries: any[] = [];
    
    Object.entries(sources).forEach(([type, items]) => {
      (items as any[]).forEach((item: any) => {
        entries.push({
          id: item.id,
          ticket_id: ticketId,
          source_type: type,
          source_id: item.id,
          content: JSON.stringify(item),
          metadata: item,
          created_at: new Date().toISOString()
        });
      });
    });
    
    return entries;
  },

  getRCA: async (ticketId: number) => {
    await delay(200);
    const rca = localStorageService.getRCA(ticketId);
    if (!rca) {
      // Create a default RCA if ticket is resolved
      const ticket = await ticketService.getById(ticketId);
      if (ticket.status === 'resolved' && ticket.resolved_at) {
        const newRCA: RCABlueprint = {
          id: 1,
          ticket_id: ticketId,
          root_cause: 'Issue resolved through standard troubleshooting process',
          solution: 'Applied fix based on troubleshooting steps',
          diagnosis_steps: ticket.troubleshooting_steps?.map(s => s.step) || [],
          similar_issues: [],
          created_at: ticket.resolved_at,
          updated_at: ticket.resolved_at
        };
        localStorageService.saveRCA(newRCA);
        return newRCA;
      }
      throw new Error('RCA blueprint not found');
    }
    return rca;
  },
};

export const commentService = {
  list: async (ticketId: number) => {
    await delay(150);
    return localStorageService.getComments(ticketId);
  },
  add: async (ticketId: number, message: string, author = 'You') => {
    await delay(150);
    return localStorageService.addComment(ticketId, message, author);
  }
};

