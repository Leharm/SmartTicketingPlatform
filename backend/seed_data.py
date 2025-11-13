"""
Script to seed the database with sample tickets
"""
from app import app, db
from models import Ticket, RCABlueprint
from datetime import datetime, timedelta
import random

def seed_tickets():
    """Create sample tickets for testing"""
    
    sample_tickets = [
        {
            'title': 'API endpoint returning 500 error',
            'description': 'The /api/users endpoint is returning 500 Internal Server Error. This started happening after the latest deployment. Multiple customers are reporting this issue.',
            'status': 'open',
            'priority': 'high',
            'domain': 'backend',
            'customer_sla': 'gold',
            'customer_sentiment': 'negative',
            'requires_escalation': True
        },
        {
            'title': 'Login page not loading on Safari',
            'description': 'Users on Safari browser are unable to load the login page. The page shows a blank white screen. Works fine on Chrome and Firefox.',
            'status': 'in_progress',
            'priority': 'medium',
            'domain': 'frontend',
            'customer_sla': 'silver',
            'customer_sentiment': 'neutral',
            'assigned_to': 'John Doe'
        },
        {
            'title': 'Database connection timeout',
            'description': 'Intermittent database connection timeouts occurring during peak hours. Affecting multiple services.',
            'status': 'escalated',
            'priority': 'critical',
            'domain': 'infra',
            'customer_sla': 'platinum',
            'customer_sentiment': 'negative',
            'assigned_to': 'Jane Smith',
            'escalation_reason': 'Critical infrastructure issue affecting multiple services'
        },
        {
            'title': 'Button styling broken on mobile',
            'description': 'Submit button on the contact form has incorrect styling on mobile devices. Text is cut off and button appears too small.',
            'status': 'open',
            'priority': 'low',
            'domain': 'frontend',
            'customer_sla': 'bronze',
            'customer_sentiment': 'neutral'
        },
        {
            'title': 'Slow response times on dashboard',
            'description': 'Dashboard page is taking 10+ seconds to load. Performance degradation noticed after recent update.',
            'status': 'in_progress',
            'priority': 'high',
            'domain': 'backend',
            'customer_sla': 'gold',
            'customer_sentiment': 'negative',
            'assigned_to': 'Mike Johnson'
        },
        {
            'title': 'Kubernetes pod crashes',
            'description': 'Application pods in production cluster are crashing randomly. Memory usage spikes before crashes.',
            'status': 'open',
            'priority': 'critical',
            'domain': 'infra',
            'customer_sla': 'platinum',
            'customer_sentiment': 'negative'
        },
        {
            'title': 'User profile image not uploading',
            'description': 'Users cannot upload profile images. Error message says "File too large" even for small images under 1MB.',
            'status': 'resolved',
            'priority': 'medium',
            'domain': 'backend',
            'customer_sla': 'silver',
            'customer_sentiment': 'positive',
            'assigned_to': 'Sarah Williams',
            'resolved_at': datetime.utcnow() - timedelta(days=2)
        },
        {
            'title': 'CSS animation causing performance issues',
            'description': 'The loading animation on the homepage is causing high CPU usage and browser lag on older devices.',
            'status': 'open',
            'priority': 'low',
            'domain': 'frontend',
            'customer_sla': 'bronze',
            'customer_sentiment': 'neutral'
        },
        {
            'title': 'API rate limiting too aggressive',
            'description': 'API rate limits are blocking legitimate users. Need to review and adjust rate limiting rules.',
            'status': 'in_progress',
            'priority': 'medium',
            'domain': 'backend',
            'customer_sla': 'gold',
            'customer_sentiment': 'negative',
            'assigned_to': 'Tom Brown'
        },
        {
            'title': 'SSL certificate expiring soon',
            'description': 'SSL certificate for api.example.com is expiring in 7 days. Need to renew before expiration.',
            'status': 'open',
            'priority': 'high',
            'domain': 'infra',
            'customer_sla': 'platinum',
            'customer_sentiment': 'neutral'
        }
    ]
    
    with app.app_context():
        # Create all tables if they don't exist
        db.create_all()
        
        # Clear existing tickets (optional - comment out if you want to keep existing data)
        # Ticket.query.delete()
        # db.session.commit()
        
        # Create tickets
        created_tickets = []
        for ticket_data in sample_tickets:
            # Check if ticket already exists
            existing = Ticket.query.filter_by(title=ticket_data['title']).first()
            if existing:
                print(f"Ticket '{ticket_data['title']}' already exists, skipping...")
                continue
            
            ticket = Ticket(
                title=ticket_data['title'],
                description=ticket_data['description'],
                status=ticket_data['status'],
                priority=ticket_data['priority'],
                domain=ticket_data['domain'],
                customer_sla=ticket_data['customer_sla'],
                customer_sentiment=ticket_data['customer_sentiment'],
                assigned_to=ticket_data.get('assigned_to'),
                escalation_reason=ticket_data.get('escalation_reason'),
                created_at=datetime.utcnow() - timedelta(days=random.randint(0, 30)),
                resolved_at=ticket_data.get('resolved_at')
            )
            
            # Set AI suggested domain and confidence
            ticket.ai_suggested_domain = ticket_data['domain']
            ticket.ai_confidence = random.uniform(0.75, 0.95)
            
            # Add troubleshooting steps
            domain_steps = {
                'frontend': [
                    {'step': 'Clear browser cache and cookies', 'order': 1, 'source': 'domain_knowledge'},
                    {'step': 'Check browser console for errors', 'order': 2, 'source': 'domain_knowledge'},
                    {'step': 'Verify API endpoints are responding', 'order': 3, 'source': 'domain_knowledge'}
                ],
                'backend': [
                    {'step': 'Check application logs for errors', 'order': 1, 'source': 'domain_knowledge'},
                    {'step': 'Verify database connectivity', 'order': 2, 'source': 'domain_knowledge'},
                    {'step': 'Check API endpoint health', 'order': 3, 'source': 'domain_knowledge'}
                ],
                'infra': [
                    {'step': 'Check server resource usage (CPU, memory)', 'order': 1, 'source': 'domain_knowledge'},
                    {'step': 'Review deployment logs', 'order': 2, 'source': 'domain_knowledge'},
                    {'step': 'Verify service health endpoints', 'order': 3, 'source': 'domain_knowledge'}
                ]
            }
            ticket.troubleshooting_steps = domain_steps.get(ticket_data['domain'], [])
            
            # Add attached logs and metrics
            ticket.attached_logs = [
                {'source': f'{ticket_data["domain"]}-logs', 'url': f'/logs/{ticket_data["domain"]}/{ticket.id}', 'relevance_score': 0.85}
            ]
            ticket.attached_metrics = [
                {'metric': f'{ticket_data["domain"]}-metrics', 'url': f'/metrics/{ticket_data["domain"]}/{ticket.id}', 'relevance_score': 0.80}
            ]
            
            # Add knowledge sources
            ticket.knowledge_sources = {
                'jira': [{'id': f'JIRA-{ticket.id}', 'title': f'Related issue in {ticket_data["domain"]}', 'url': f'https://jira.example.com/issue/{ticket.id}', 'relevance': 0.85}],
                'github': [{'id': f'PR-{ticket.id}', 'title': 'Recent code changes', 'url': f'https://github.com/example/repo/pull/{ticket.id}', 'relevance': 0.80, 'diff_url': f'https://github.com/example/repo/pull/{ticket.id}/diff'}],
                'slack': [{'id': f'SLACK-{ticket.id}', 'thread_url': f'https://slack.com/archives/C123/{ticket.id}', 'relevance': 0.75, 'message_count': 5}],
                'observability': [{'id': f'OBS-{ticket.id}', 'dashboard_url': f'/dashboards/{ticket_data["domain"]}/{ticket.id}', 'relevance': 0.90}]
            }
            
            db.session.add(ticket)
            created_tickets.append(ticket)
        
        # Create a sample RCA for the resolved ticket
        resolved_ticket = Ticket.query.filter_by(status='resolved').first()
        if resolved_ticket and not RCABlueprint.query.filter_by(ticket_id=resolved_ticket.id).first():
            rca = RCABlueprint(
                ticket_id=resolved_ticket.id,
                root_cause='File upload size limit was incorrectly configured in the backend. The limit was set to 100KB instead of 10MB.',
                solution='Updated the file upload size limit configuration to 10MB. Added validation to provide clearer error messages to users.',
                diagnosis_steps=[
                    'Checked application logs for upload errors',
                    'Reviewed file upload configuration',
                    'Tested with different file sizes',
                    'Updated configuration and verified fix'
                ],
                similar_issues=[]
            )
            db.session.add(rca)
        
        db.session.commit()
        
        print(f"✅ Successfully created {len(created_tickets)} sample tickets!")
        print(f"📊 Total tickets in database: {Ticket.query.count()}")
        return created_tickets

if __name__ == '__main__':
    seed_tickets()

