from flask import Blueprint, request, jsonify
from models import Ticket, KnowledgeBase, RCABlueprint, Analytics, db
from ai_services import (
    SmartEscalationService, TroubleshootingAssistant,
    KnowledgeLinkageService, RCAService, AnalyticsService
)
from datetime import datetime, timedelta

# Ticket routes
ticket_routes = Blueprint('tickets', __name__)

@ticket_routes.route('/api/tickets', methods=['GET'])
def get_tickets():
    """Get all tickets with optional filters."""
    status = request.args.get('status')
    domain = request.args.get('domain')
    priority = request.args.get('priority')
    
    query = Ticket.query
    
    if status:
        query = query.filter_by(status=status)
    if domain:
        query = query.filter_by(domain=domain)
    if priority:
        query = query.filter_by(priority=priority)
    
    tickets = query.order_by(Ticket.created_at.desc()).all()
    return jsonify([ticket.to_dict() for ticket in tickets])

@ticket_routes.route('/api/tickets/<int:ticket_id>', methods=['GET'])
def get_ticket(ticket_id):
    """Get a specific ticket."""
    ticket = Ticket.query.get_or_404(ticket_id)
    return jsonify(ticket.to_dict())

@ticket_routes.route('/api/tickets', methods=['POST'])
def create_ticket():
    """Create a new ticket."""
    data = request.json
    
    ticket = Ticket(
        title=data.get('title'),
        description=data.get('description'),
        customer_sla=data.get('customer_sla', 'silver'),
        customer_sentiment=data.get('customer_sentiment', 'neutral'),
        priority=data.get('priority', 'medium')
    )
    
    # Feature 1: Smart Escalation Routing
    if data.get('requires_escalation'):
        # Get historical tickets for domain prediction
        historical_tickets = [t.to_dict() for t in Ticket.query.filter_by(status='resolved').limit(50).all()]
        
        prediction = SmartEscalationService.predict_domain(
            ticket.description,
            historical_tickets
        )
        
        ticket.ai_suggested_domain = prediction['domain']
        ticket.ai_confidence = prediction['confidence']
        ticket.domain = prediction['domain']
        
        # Calculate priority based on SLA and sentiment
        ticket.priority = SmartEscalationService.calculate_priority(
            ticket.customer_sla,
            ticket.customer_sentiment,
            ticket.description
        )
    
    # Feature 2: Guided Troubleshooting Assistant
    ticket_dict = ticket.to_dict()
    similar_tickets = [t.to_dict() for t in Ticket.query.filter_by(domain=ticket.domain).limit(10).all()]
    
    ticket.troubleshooting_steps = TroubleshootingAssistant.suggest_troubleshooting_steps(
        ticket_dict,
        similar_tickets
    )
    ticket.attached_logs = TroubleshootingAssistant.attach_relevant_logs(ticket_dict)
    ticket.attached_metrics = TroubleshootingAssistant.attach_relevant_metrics(ticket_dict)
    
    # Feature 3: Multi-Source Knowledge Linkage
    knowledge_sources = KnowledgeLinkageService.fetch_knowledge_sources(ticket_dict)
    ticket.knowledge_sources = knowledge_sources
    
    db.session.add(ticket)
    db.session.commit()
    
    return jsonify(ticket.to_dict()), 201

@ticket_routes.route('/api/tickets/<int:ticket_id>', methods=['PUT'])
def update_ticket(ticket_id):
    """Update a ticket."""
    ticket = Ticket.query.get_or_404(ticket_id)
    data = request.json
    
    if 'status' in data:
        ticket.status = data['status']
        if data['status'] == 'resolved':
            ticket.resolved_at = datetime.utcnow()
            
            # Feature 4: Generate RCA Blueprint when resolved
            resolution_notes = data.get('resolution_notes', '')
            rca_data = RCAService.generate_rca_blueprint(ticket.to_dict(), resolution_notes)
            
            # Find similar issues
            all_tickets = [t.to_dict() for t in Ticket.query.all()]
            similar_issues = RCAService.find_similar_issues(ticket.to_dict(), all_tickets)
            rca_data['similar_issues'] = [s['ticket_id'] for s in similar_issues]
            
            # Create or update RCA blueprint
            rca = RCABlueprint.query.filter_by(ticket_id=ticket_id).first()
            if rca:
                rca.root_cause = rca_data['root_cause']
                rca.solution = rca_data['solution']
                rca.diagnosis_steps = rca_data['diagnosis_steps']
                rca.similar_issues = rca_data['similar_issues']
            else:
                rca = RCABlueprint(
                    ticket_id=ticket_id,
                    **rca_data
                )
                db.session.add(rca)
    
    if 'assigned_to' in data:
        ticket.assigned_to = data['assigned_to']
    if 'priority' in data:
        ticket.priority = data['priority']
    if 'domain' in data:
        ticket.domain = data['domain']
    
    ticket.updated_at = datetime.utcnow()
    db.session.commit()
    
    return jsonify(ticket.to_dict())

@ticket_routes.route('/api/tickets/<int:ticket_id>', methods=['DELETE'])
def delete_ticket(ticket_id):
    """Delete a ticket."""
    ticket = Ticket.query.get_or_404(ticket_id)
    db.session.delete(ticket)
    db.session.commit()
    return jsonify({'message': 'Ticket deleted'}), 200

# AI routes
ai_routes = Blueprint('ai', __name__)

@ai_routes.route('/api/ai/escalate/<int:ticket_id>', methods=['POST'])
def escalate_ticket(ticket_id):
    """Trigger smart escalation for a ticket."""
    ticket = Ticket.query.get_or_404(ticket_id)
    historical_tickets = [t.to_dict() for t in Ticket.query.filter_by(status='resolved').limit(50).all()]
    
    prediction = SmartEscalationService.predict_domain(
        ticket.description,
        historical_tickets
    )
    
    ticket.ai_suggested_domain = prediction['domain']
    ticket.ai_confidence = prediction['confidence']
    ticket.domain = prediction['domain']
    ticket.status = 'escalated'
    ticket.escalation_reason = request.json.get('reason', 'AI-suggested escalation')
    
    db.session.commit()
    
    return jsonify({
        'ticket': ticket.to_dict(),
        'prediction': prediction
    })

@ai_routes.route('/api/ai/troubleshooting/<int:ticket_id>', methods=['GET'])
def get_troubleshooting_assistance(ticket_id):
    """Get troubleshooting assistance for a ticket."""
    ticket = Ticket.query.get_or_404(ticket_id)
    similar_tickets = [t.to_dict() for t in Ticket.query.filter_by(domain=ticket.domain).limit(10).all()]
    
    steps = TroubleshootingAssistant.suggest_troubleshooting_steps(
        ticket.to_dict(),
        similar_tickets
    )
    
    logs = TroubleshootingAssistant.attach_relevant_logs(ticket.to_dict())
    metrics = TroubleshootingAssistant.attach_relevant_metrics(ticket.to_dict())
    
    # Update ticket with new suggestions
    ticket.troubleshooting_steps = steps
    ticket.attached_logs = logs
    ticket.attached_metrics = metrics
    db.session.commit()
    
    return jsonify({
        'troubleshooting_steps': steps,
        'attached_logs': logs,
        'attached_metrics': metrics
    })

@ai_routes.route('/api/ai/knowledge/<int:ticket_id>', methods=['GET'])
def get_knowledge_sources(ticket_id):
    """Get knowledge sources for a ticket."""
    ticket = Ticket.query.get_or_404(ticket_id)
    knowledge = KnowledgeLinkageService.fetch_knowledge_sources(ticket.to_dict())
    
    # Store in knowledge base
    for source_type, sources in knowledge.items():
        for source in sources:
            kb_entry = KnowledgeBase(
                ticket_id=ticket_id,
                source_type=source_type,
                source_id=source.get('id'),
                content=str(source),
                meta_data=source
            )
            db.session.add(kb_entry)
    
    db.session.commit()
    
    return jsonify(knowledge)

@ai_routes.route('/api/ai/similar-issues/<int:ticket_id>', methods=['GET'])
def get_similar_issues(ticket_id):
    """Get similar issues for a ticket."""
    ticket = Ticket.query.get_or_404(ticket_id)
    all_tickets = [t.to_dict() for t in Ticket.query.all()]
    
    similar = RCAService.find_similar_issues(ticket.to_dict(), all_tickets)
    
    # Get full ticket details for similar issues
    similar_tickets = []
    for item in similar:
        similar_ticket = Ticket.query.get(item['ticket_id'])
        if similar_ticket:
            ticket_dict = similar_ticket.to_dict()
            ticket_dict['similarity_score'] = item['similarity_score']
            similar_tickets.append(ticket_dict)
    
    return jsonify(similar_tickets)

# Dashboard routes
dashboard_routes = Blueprint('dashboard', __name__)

@dashboard_routes.route('/api/dashboard/stats', methods=['GET'])
def get_dashboard_stats():
    """Get dashboard statistics."""
    all_tickets = [t.to_dict() for t in Ticket.query.all()]
    
    # Calculate MTTR
    mttr = AnalyticsService.calculate_mttr(all_tickets)
    
    # Workload distribution
    workload = {}
    for ticket in all_tickets:
        domain = ticket.get('domain') or 'unassigned'
        workload[domain] = workload.get(domain, 0) + 1
    
    # Ticket recurrence
    clusters = AnalyticsService.cluster_recurring_incidents(all_tickets)
    
    # Status distribution
    status_dist = {}
    for ticket in all_tickets:
        status = ticket.get('status', 'unknown')
        status_dist[status] = status_dist.get(status, 0) + 1
    
    # Priority distribution
    priority_dist = {}
    for ticket in all_tickets:
        priority = ticket.get('priority', 'unknown')
        priority_dist[priority] = priority_dist.get(priority, 0) + 1
    
    # Time saved (mock - count AI suggestions)
    ai_actions = sum(1 for t in all_tickets if t.get('troubleshooting_steps'))
    time_saved = AnalyticsService.calculate_time_saved(ai_actions)
    
    return jsonify({
        'mttr_hours': mttr,
        'workload_distribution': workload,
        'recurring_incidents': clusters,
        'status_distribution': status_dist,
        'priority_distribution': priority_dist,
        'time_saved_hours': time_saved,
        'total_tickets': len(all_tickets),
        'open_tickets': len([t for t in all_tickets if t.get('status') == 'open']),
        'resolved_tickets': len([t for t in all_tickets if t.get('status') == 'resolved'])
    })

@dashboard_routes.route('/api/dashboard/trends', methods=['GET'])
def get_trends():
    """Get trend data for dashboard."""
    days = int(request.args.get('days', 30))
    
    # Get tickets from last N days
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    recent_tickets = Ticket.query.filter(Ticket.created_at >= cutoff_date).all()
    
    # Group by date
    daily_stats = {}
    for ticket in recent_tickets:
        date_key = ticket.created_at.date().isoformat()
        if date_key not in daily_stats:
            daily_stats[date_key] = {'created': 0, 'resolved': 0}
        daily_stats[date_key]['created'] += 1
        if ticket.status == 'resolved' and ticket.resolved_at:
            resolved_date = ticket.resolved_at.date().isoformat()
            if resolved_date not in daily_stats:
                daily_stats[resolved_date] = {'created': 0, 'resolved': 0}
            daily_stats[resolved_date]['resolved'] += 1
    
    return jsonify({
        'daily_stats': daily_stats,
        'period_days': days
    })

# Knowledge routes
knowledge_routes = Blueprint('knowledge', __name__)

@knowledge_routes.route('/api/knowledge/ticket/<int:ticket_id>', methods=['GET'])
def get_ticket_knowledge(ticket_id):
    """Get all knowledge entries for a ticket."""
    entries = KnowledgeBase.query.filter_by(ticket_id=ticket_id).all()
    return jsonify([entry.to_dict() for entry in entries])

@knowledge_routes.route('/api/knowledge/rca/<int:ticket_id>', methods=['GET'])
def get_rca_blueprint(ticket_id):
    """Get RCA blueprint for a ticket."""
    rca = RCABlueprint.query.filter_by(ticket_id=ticket_id).first()
    if not rca:
        return jsonify({'message': 'RCA blueprint not found'}), 404
    return jsonify(rca.to_dict())

