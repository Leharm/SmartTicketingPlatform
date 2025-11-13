from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

# This will be initialized in app.py
db = SQLAlchemy()

class Ticket(db.Model):
    __tablename__ = 'tickets'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(50), default='open')  # open, in_progress, resolved, escalated
    priority = db.Column(db.String(50), default='medium')  # low, medium, high, critical
    domain = db.Column(db.String(50))  # frontend, backend, infra
    assigned_to = db.Column(db.String(100))
    customer_sla = db.Column(db.String(50))
    customer_sentiment = db.Column(db.String(50))  # positive, neutral, negative
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    resolved_at = db.Column(db.DateTime)
    escalation_reason = db.Column(db.Text)
    ai_suggested_domain = db.Column(db.String(50))
    ai_confidence = db.Column(db.Float)
    troubleshooting_steps = db.Column(db.JSON)  # AI-suggested steps
    attached_logs = db.Column(db.JSON)  # List of log references
    attached_metrics = db.Column(db.JSON)  # List of metric references
    knowledge_sources = db.Column(db.JSON)  # Links to Jira, GitHub, Slack, etc.
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'status': self.status,
            'priority': self.priority,
            'domain': self.domain,
            'assigned_to': self.assigned_to,
            'customer_sla': self.customer_sla,
            'customer_sentiment': self.customer_sentiment,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'resolved_at': self.resolved_at.isoformat() if self.resolved_at else None,
            'escalation_reason': self.escalation_reason,
            'ai_suggested_domain': self.ai_suggested_domain,
            'ai_confidence': self.ai_confidence,
            'troubleshooting_steps': self.troubleshooting_steps or [],
            'attached_logs': self.attached_logs or [],
            'attached_metrics': self.attached_metrics or [],
            'knowledge_sources': self.knowledge_sources or []
        }

class KnowledgeBase(db.Model):
    __tablename__ = 'knowledge_base'
    
    id = db.Column(db.Integer, primary_key=True)
    ticket_id = db.Column(db.Integer, db.ForeignKey('tickets.id'))
    source_type = db.Column(db.String(50))  # jira, github, slack, observability
    source_id = db.Column(db.String(200))
    content = db.Column(db.Text)
    meta_data = db.Column(db.JSON)  # Renamed from 'metadata' as it's reserved in SQLAlchemy
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    ticket = db.relationship('Ticket', backref='knowledge_entries')
    
    def to_dict(self):
        return {
            'id': self.id,
            'ticket_id': self.ticket_id,
            'source_type': self.source_type,
            'source_id': self.source_id,
            'content': self.content,
            'metadata': self.meta_data,  # Keep 'metadata' in API response
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class RCABlueprint(db.Model):
    __tablename__ = 'rca_blueprints'
    
    id = db.Column(db.Integer, primary_key=True)
    ticket_id = db.Column(db.Integer, db.ForeignKey('tickets.id'), unique=True)
    root_cause = db.Column(db.Text)
    solution = db.Column(db.Text)
    diagnosis_steps = db.Column(db.JSON)
    similar_issues = db.Column(db.JSON)  # List of similar ticket IDs
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    ticket = db.relationship('Ticket', backref=db.backref('rca_blueprint', uselist=False))
    
    def to_dict(self):
        return {
            'id': self.id,
            'ticket_id': self.ticket_id,
            'root_cause': self.root_cause,
            'solution': self.solution,
            'diagnosis_steps': self.diagnosis_steps or [],
            'similar_issues': self.similar_issues or [],
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class Analytics(db.Model):
    __tablename__ = 'analytics'
    
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.Date, default=datetime.utcnow().date)
    metric_type = db.Column(db.String(50))  # mttr, workload, recurrence, time_saved
    metric_value = db.Column(db.Float)
    meta_data = db.Column(db.JSON)  # Renamed from 'metadata' as it's reserved in SQLAlchemy
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'date': self.date.isoformat() if self.date else None,
            'metric_type': self.metric_type,
            'metric_value': self.metric_value,
            'metadata': self.meta_data,  # Keep 'metadata' in API response
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

