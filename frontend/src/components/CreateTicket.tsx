import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ticketService } from '../services/api';

const CreateTicket: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    customer_sla: 'silver',
    customer_sentiment: 'neutral',
    requires_escalation: false
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Generate AI suggestions if escalation is required
      const ticketData: any = {
        title: formData.title,
        description: formData.description,
        customer_sla: formData.customer_sla,
        customer_sentiment: formData.customer_sentiment,
        priority: formData.customer_sla === 'platinum' ? 'critical' : 
                 formData.customer_sla === 'gold' ? 'high' : 
                 formData.customer_sentiment === 'negative' ? 'high' : 'medium'
      };
      
      if (formData.requires_escalation) {
        // Simple domain detection based on keywords
        const desc = formData.description.toLowerCase();
        if (desc.includes('ui') || desc.includes('button') || desc.includes('page') || desc.includes('css') || desc.includes('javascript')) {
          ticketData.domain = 'frontend';
        } else if (desc.includes('api') || desc.includes('database') || desc.includes('server') || desc.includes('endpoint')) {
          ticketData.domain = 'backend';
        } else if (desc.includes('deployment') || desc.includes('kubernetes') || desc.includes('docker') || desc.includes('aws') || desc.includes('infrastructure')) {
          ticketData.domain = 'infra';
        } else {
          ticketData.domain = 'backend'; // default
        }
      }
      
      const ticket = await ticketService.create(ticketData);
      navigate(`/tickets/${ticket.id}`);
    } catch (error) {
      console.error('Failed to create ticket:', error);
      alert('Failed to create ticket');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="card-title" style={{ marginBottom: '2rem' }}>Create New Ticket</h1>
      
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input
              type="text"
              className="form-input"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              className="form-textarea"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Customer SLA</label>
              <select
                className="form-select"
                value={formData.customer_sla}
                onChange={(e) => setFormData({ ...formData, customer_sla: e.target.value })}
              >
                <option value="platinum">Platinum</option>
                <option value="gold">Gold</option>
                <option value="silver">Silver</option>
                <option value="bronze">Bronze</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Customer Sentiment</label>
              <select
                className="form-select"
                value={formData.customer_sentiment}
                onChange={(e) => setFormData({ ...formData, customer_sentiment: e.target.value })}
              >
                <option value="positive">Positive</option>
                <option value="neutral">Neutral</option>
                <option value="negative">Negative</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="checkbox"
                checked={formData.requires_escalation}
                onChange={(e) => setFormData({ ...formData, requires_escalation: e.target.checked })}
              />
              Requires Escalation (Enable AI Smart Routing)
            </label>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Ticket'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/tickets')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTicket;

