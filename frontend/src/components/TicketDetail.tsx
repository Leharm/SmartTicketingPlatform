import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ticketService, aiService, knowledgeService, Ticket, commentService } from '../services/api';
import ChatAgent from './ChatAgent';

const TicketDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [rca, setRCA] = useState<any>(null);
  const [similarIssues, setSimilarIssues] = useState<Ticket[]>([]);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (id) {
      loadTicket();
      loadRCA();
      loadSimilarIssues();
      loadComments();
    }
  }, [id]);

  const loadTicket = async () => {
    try {
      const data = await ticketService.getById(Number(id));
      setTicket(data);
    } catch (error) {
      console.error('Failed to load ticket:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRCA = async () => {
    try {
      const data = await knowledgeService.getRCA(Number(id));
      setRCA(data);
    } catch (error) {
      // RCA might not exist yet
    }
  };

  const loadSimilarIssues = async () => {
    try {
      const data = await aiService.getSimilarIssues(Number(id));
      setSimilarIssues(data);
    } catch (error) {
      console.error('Failed to load similar issues:', error);
    }
  };

  const loadComments = async () => {
    try {
      const data = await commentService.list(Number(id));
      setComments(data);
    } catch (error) {
      console.error('Failed to load comments:', error);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      await commentService.add(Number(id), newComment.trim());
      setNewComment('');
      await loadComments();
    } catch (error) {
      console.error('Failed to add comment:', error);
    }
  };

  const handleEscalate = async () => {
    try {
      await aiService.escalate(Number(id), 'Manual escalation');
      await loadTicket();
    } catch (error) {
      console.error('Failed to escalate:', error);
      alert('Failed to escalate ticket');
    }
  };

  const handleRefreshTroubleshooting = async () => {
    try {
      const data = await aiService.getTroubleshooting(Number(id));
      await loadTicket();
    } catch (error) {
      console.error('Failed to refresh troubleshooting:', error);
    }
  };

  const handleRefreshKnowledge = async () => {
    try {
      await aiService.getKnowledgeSources(Number(id));
      await loadTicket();
    } catch (error) {
      console.error('Failed to refresh knowledge sources:', error);
    }
  };

  const handleResolve = async () => {
    if (!resolutionNotes.trim()) {
      alert('Please provide resolution notes');
      return;
    }

    try {
      await ticketService.update(Number(id), {
        status: 'resolved',
        resolution_notes: resolutionNotes
      } as any);
      
      // Create RCA blueprint
      if (ticket) {
        const rca = {
          id: Date.now(),
          ticket_id: ticket.id,
          root_cause: `Issue resolved: ${resolutionNotes.substring(0, 100)}`,
          solution: resolutionNotes,
          diagnosis_steps: ticket.troubleshooting_steps?.map(s => s.step) || [],
          similar_issues: [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        // Save RCA to localStorage
        const { localStorageService } = await import('../services/localStorage');
        localStorageService.saveRCA(rca);
      }
      
      await loadTicket();
      await loadRCA();
      setResolutionNotes('');
    } catch (error) {
      console.error('Failed to resolve ticket:', error);
      alert('Failed to resolve ticket');
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    try {
      await ticketService.update(Number(id), { status: newStatus } as any);
      await loadTicket();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  if (loading) {
    return <div className="card">Loading ticket...</div>;
  }

  if (!ticket) {
    return <div className="card">Ticket not found</div>;
  }

  const getStatusBadgeClass = (status: string) => {
    return `badge badge-${status.replace('_', '-')}`;
  };

  const getPriorityBadgeClass = (priority: string) => {
    return `badge badge-${priority}`;
  };

  const getDomainBadgeClass = (domain?: string) => {
    if (!domain) return 'badge';
    return `badge badge-${domain}`;
  };

  return (
    <div>
      {showChat && ticket && (
        <ChatAgent
          ticketId={ticket.id}
          ticketTitle={ticket.title}
          onClose={() => setShowChat(false)}
        />
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 className="card-title">Ticket #{ticket.id}: {ticket.title}</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            className="btn btn-primary" 
            onClick={() => setShowChat(true)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#685FFF', borderColor: '#685FFF' }}
          >
            <span>💬</span> Talk to AI Agent
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/tickets')}>
            Back to Tickets
          </button>
        </div>
      </div>

      {/* Ticket Basic Info */}
      <div className="card">
        <h3 className="card-title">Ticket Information</h3>
        <div className="grid grid-2">
          <div>
            <p><strong>Status:</strong> <span className={getStatusBadgeClass(ticket.status)}>{ticket.status}</span></p>
            <p><strong>Priority:</strong> <span className={getPriorityBadgeClass(ticket.priority)}>{ticket.priority}</span></p>
            <p><strong>Domain:</strong> {ticket.domain && <span className={getDomainBadgeClass(ticket.domain)}>{ticket.domain}</span>}</p>
            {ticket.ai_suggested_domain && (
              <p><strong>AI Suggested Domain:</strong> {ticket.ai_suggested_domain} (Confidence: {(ticket.ai_confidence || 0) * 100}%)</p>
            )}
          </div>
          <div>
            <p><strong>Assigned To:</strong> {ticket.assigned_to || 'Unassigned'}</p>
            <p><strong>Customer SLA:</strong> {ticket.customer_sla}</p>
            <p><strong>Customer Sentiment:</strong> {ticket.customer_sentiment}</p>
            <p><strong>Created:</strong> {new Date(ticket.created_at).toLocaleString()}</p>
            {ticket.resolved_at && <p><strong>Resolved:</strong> {new Date(ticket.resolved_at).toLocaleString()}</p>}
          </div>
        </div>
        <div style={{ marginTop: '1rem' }}>
          <p><strong>Description:</strong></p>
          <p style={{ whiteSpace: 'pre-wrap', padding: '1rem', background: '#f8f9fa', borderRadius: '4px' }}>
            {ticket.description}
          </p>
        </div>

        <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button 
            className="btn btn-primary" 
            onClick={() => setShowChat(true)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <span>💬</span> Open AI Assistant Chat
          </button>
          {ticket.status !== 'resolved' && (
            <>
              <button className="btn btn-primary" onClick={() => handleStatusChange('in_progress')}>
                Mark In Progress
              </button>
              <button className="btn btn-success" onClick={handleEscalate}>
                Escalate (AI Routing)
              </button>
            </>
          )}
        </div>
      </div>

      {/* Feature 2: Guided Troubleshooting Assistant */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 className="card-title">Guided Troubleshooting Assistant</h3>
          <button className="btn btn-secondary" onClick={handleRefreshTroubleshooting}>
            Refresh Suggestions
          </button>
        </div>

        {ticket.troubleshooting_steps && ticket.troubleshooting_steps.length > 0 && (
          <div style={{ marginBottom: '1.5rem' }}>
            <h4>Suggested Troubleshooting Steps:</h4>
            <ol style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
              {ticket.troubleshooting_steps.map((step, idx) => (
                <li key={idx} style={{ marginBottom: '0.5rem' }}>
                  {step.step}
                  {step.source && <span style={{ color: '#6c757d', fontSize: '0.85rem' }}> ({step.source})</span>}
                </li>
              ))}
            </ol>
          </div>
        )}

        {ticket.attached_logs && ticket.attached_logs.length > 0 && (
          <div style={{ marginBottom: '1.5rem' }}>
            <h4>Attached Logs:</h4>
            <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
              {ticket.attached_logs.map((log, idx) => (
                <li key={idx} style={{ marginBottom: '0.5rem' }}>
                  <a href={log.url} target="_blank" rel="noopener noreferrer" style={{ color: '#667eea' }}>
                    {log.source}
                  </a>
                  <span style={{ color: '#6c757d', fontSize: '0.85rem' }}> (Relevance: {(log.relevance_score * 100).toFixed(0)}%)</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {ticket.attached_metrics && ticket.attached_metrics.length > 0 && (
          <div>
            <h4>Attached Metrics:</h4>
            <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
              {ticket.attached_metrics.map((metric, idx) => (
                <li key={idx} style={{ marginBottom: '0.5rem' }}>
                  <a href={metric.url} target="_blank" rel="noopener noreferrer" style={{ color: '#667eea' }}>
                    {metric.metric}
                  </a>
                  <span style={{ color: '#6c757d', fontSize: '0.85rem' }}> (Relevance: {(metric.relevance_score * 100).toFixed(0)}%)</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Feature 3: Multi-Source Knowledge Linkage */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 className="card-title">Multi-Source Knowledge Linkage</h3>
          <button className="btn btn-secondary" onClick={handleRefreshKnowledge}>
            Refresh Sources
          </button>
        </div>

        {ticket.knowledge_sources && (
          <div className="grid grid-2">
            {ticket.knowledge_sources.jira && ticket.knowledge_sources.jira.length > 0 && (
              <div>
                <h4>Jira Issues:</h4>
                <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
                  {ticket.knowledge_sources.jira.map((item: any, idx: number) => (
                    <li key={idx} style={{ marginBottom: '0.5rem' }}>
                      <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ color: '#667eea' }}>
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {ticket.knowledge_sources.github && ticket.knowledge_sources.github.length > 0 && (
              <div>
                <h4>GitHub:</h4>
                <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
                  {ticket.knowledge_sources.github.map((item: any, idx: number) => (
                    <li key={idx} style={{ marginBottom: '0.5rem' }}>
                      <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ color: '#667eea' }}>
                        {item.title}
                      </a>
                      {item.diff_url && (
                        <span> | <a href={item.diff_url} target="_blank" rel="noopener noreferrer" style={{ color: '#667eea' }}>View Diff</a></span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {ticket.knowledge_sources.slack && ticket.knowledge_sources.slack.length > 0 && (
              <div>
                <h4>Slack Threads:</h4>
                <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
                  {ticket.knowledge_sources.slack.map((item: any, idx: number) => (
                    <li key={idx} style={{ marginBottom: '0.5rem' }}>
                      <a href={item.thread_url} target="_blank" rel="noopener noreferrer" style={{ color: '#667eea' }}>
                        Thread ({item.message_count} messages)
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {ticket.knowledge_sources.observability && ticket.knowledge_sources.observability.length > 0 && (
              <div>
                <h4>Observability:</h4>
                <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
                  {ticket.knowledge_sources.observability.map((item: any, idx: number) => (
                    <li key={idx} style={{ marginBottom: '0.5rem' }}>
                      <a href={item.dashboard_url} target="_blank" rel="noopener noreferrer" style={{ color: '#667eea' }}>
                        Dashboard
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Feature 4: RCA Memory & Resolution Blueprint */}
      {ticket.status === 'resolved' && rca && (
        <div className="card">
          <h3 className="card-title">RCA Memory & Resolution Blueprint</h3>
          <div style={{ marginBottom: '1rem' }}>
            <h4>Root Cause:</h4>
            <p style={{ whiteSpace: 'pre-wrap', padding: '1rem', background: '#f8f9fa', borderRadius: '4px' }}>
              {rca.root_cause}
            </p>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <h4>Solution:</h4>
            <p style={{ whiteSpace: 'pre-wrap', padding: '1rem', background: '#f8f9fa', borderRadius: '4px' }}>
              {rca.solution}
            </p>
          </div>
          {rca.diagnosis_steps && rca.diagnosis_steps.length > 0 && (
            <div style={{ marginBottom: '1rem' }}>
              <h4>Diagnosis Steps:</h4>
              <ol style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
                {rca.diagnosis_steps.map((step: string, idx: number) => (
                  <li key={idx} style={{ marginBottom: '0.5rem' }}>{step}</li>
                ))}
              </ol>
            </div>
          )}
          {rca.similar_issues && rca.similar_issues.length > 0 && (
            <div>
              <h4>Similar Issues:</h4>
              <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
                {rca.similar_issues.map((ticketId: number) => (
                  <li key={ticketId} style={{ marginBottom: '0.5rem' }}>
                    <a href={`/tickets/${ticketId}`} style={{ color: '#667eea' }}>
                      Ticket #{ticketId}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Similar Issues */}
      {similarIssues.length > 0 && (
        <div className="card">
          <h3 className="card-title">Similar Issues</h3>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Status</th>
                <th>Similarity</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {similarIssues.map((similar) => (
                <tr key={similar.id}>
                  <td>#{similar.id}</td>
                  <td>{similar.title}</td>
                  <td><span className={getStatusBadgeClass(similar.status)}>{similar.status}</span></td>
                  <td>{((similar as any).similarity_score * 100).toFixed(0)}%</td>
                  <td>
                    <a href={`/tickets/${similar.id}`} className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '0.25rem 0.5rem' }}>
                      View
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Comments */}
      <div className="card">
        <h3 className="card-title">Comments</h3>
        {comments.length > 0 ? (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {comments.map((c) => (
              <li key={c.id} style={{ padding: '0.75rem 0', borderBottom: '1px solid #e9ecef' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{c.author}</strong>
                  <span style={{ color: '#6c757d', fontSize: '0.85rem' }}>{new Date(c.created_at).toLocaleString()}</span>
                </div>
                <p style={{ marginTop: '0.25rem', whiteSpace: 'pre-wrap' }}>{c.message}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p>No comments yet.</p>
        )}
        <div className="form-group" style={{ marginTop: '1rem' }}>
          <label className="form-label">Add a comment</label>
          <textarea
            className="form-textarea"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Type your comment..."
          />
        </div>
        <button className="btn btn-primary" onClick={handleAddComment} disabled={!newComment.trim()}>
          Post Comment
        </button>
      </div>

      {/* Resolution Form */}
      {ticket.status !== 'resolved' && (
        <div className="card">
          <h3 className="card-title">Resolve Ticket</h3>
          <div className="form-group">
            <label className="form-label">Resolution Notes *</label>
            <textarea
              className="form-textarea"
              value={resolutionNotes}
              onChange={(e) => setResolutionNotes(e.target.value)}
              placeholder="Describe how the issue was resolved..."
            />
          </div>
          <button className="btn btn-success" onClick={handleResolve}>
            Mark as Resolved
          </button>
        </div>
      )}
    </div>
  );
};

export default TicketDetail;

