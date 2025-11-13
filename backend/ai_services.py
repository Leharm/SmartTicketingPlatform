"""
AI Service stubs for the ticketing platform.
These can be replaced with actual AI/ML implementations.
"""
from typing import List, Dict, Optional
import random
from datetime import datetime, timedelta

class SmartEscalationService:
    """Feature 1: Smart Escalation Routing"""
    
    @staticmethod
    def predict_domain(ticket_description: str, ticket_history: List[Dict]) -> Dict:
        """
        Predicts the most probable domain (frontend, backend, infra) based on
        ticket description and historical data.
        """
        # Mock implementation - in production, this would use ML models
        keywords = {
            'frontend': ['ui', 'button', 'page', 'render', 'css', 'javascript', 'react', 'vue'],
            'backend': ['api', 'database', 'server', 'endpoint', 'query', 'sql'],
            'infra': ['deployment', 'server', 'kubernetes', 'docker', 'aws', 'monitoring', 'logs']
        }
        
        description_lower = ticket_description.lower()
        scores = {'frontend': 0, 'backend': 0, 'infra': 0}
        
        for domain, domain_keywords in keywords.items():
            for keyword in domain_keywords:
                if keyword in description_lower:
                    scores[domain] += 1
        
        # If no keywords found, use historical data
        if sum(scores.values()) == 0 and ticket_history:
            domain_counts = {}
            for ticket in ticket_history:
                domain = ticket.get('domain')
                if domain:
                    domain_counts[domain] = domain_counts.get(domain, 0) + 1
            if domain_counts:
                predicted_domain = max(domain_counts, key=domain_counts.get)
                scores[predicted_domain] = 1
        
        # Default to backend if still no match
        if sum(scores.values()) == 0:
            scores['backend'] = 1
        
        predicted_domain = max(scores, key=scores.get)
        confidence = scores[predicted_domain] / max(sum(scores.values()), 1)
        
        return {
            'domain': predicted_domain,
            'confidence': min(confidence, 0.95)  # Cap at 95%
        }
    
    @staticmethod
    def calculate_priority(customer_sla: str, customer_sentiment: str, ticket_description: str) -> str:
        """
        Calculates ticket priority based on SLA, sentiment, and description.
        """
        priority_map = {
            'platinum': 'critical',
            'gold': 'high',
            'silver': 'medium',
            'bronze': 'low'
        }
        
        base_priority = priority_map.get(customer_sla.lower(), 'medium')
        
        # Adjust based on sentiment
        if customer_sentiment == 'negative':
            if base_priority == 'low':
                base_priority = 'medium'
            elif base_priority == 'medium':
                base_priority = 'high'
        
        # Check for critical keywords
        critical_keywords = ['down', 'outage', 'critical', 'urgent', 'broken']
        if any(keyword in ticket_description.lower() for keyword in critical_keywords):
            return 'critical'
        
        return base_priority

class TroubleshootingAssistant:
    """Feature 2: Guided Troubleshooting Assistant"""
    
    @staticmethod
    def suggest_troubleshooting_steps(ticket: Dict, similar_tickets: List[Dict]) -> List[Dict]:
        """
        Suggests first-line troubleshooting steps based on ticket context
        and similar historical tickets.
        """
        steps = []
        
        # Common troubleshooting steps based on domain
        domain_steps = {
            'frontend': [
                {'step': 'Clear browser cache and cookies', 'order': 1},
                {'step': 'Check browser console for errors', 'order': 2},
                {'step': 'Verify API endpoints are responding', 'order': 3},
                {'step': 'Check network tab for failed requests', 'order': 4}
            ],
            'backend': [
                {'step': 'Check application logs for errors', 'order': 1},
                {'step': 'Verify database connectivity', 'order': 2},
                {'step': 'Check API endpoint health', 'order': 3},
                {'step': 'Review recent code deployments', 'order': 4}
            ],
            'infra': [
                {'step': 'Check server resource usage (CPU, memory)', 'order': 1},
                {'step': 'Review deployment logs', 'order': 2},
                {'step': 'Verify service health endpoints', 'order': 3},
                {'step': 'Check network connectivity', 'order': 4}
            ]
        }
        
        domain = ticket.get('domain') or ticket.get('ai_suggested_domain', 'backend')
        base_steps = domain_steps.get(domain, domain_steps['backend'])
        
        # Add steps from similar tickets if available
        if similar_tickets:
            for similar_ticket in similar_tickets[:2]:  # Top 2 similar
                rca = similar_ticket.get('rca_blueprint')
                if rca and rca.get('diagnosis_steps'):
                    for step in rca['diagnosis_steps'][:2]:  # Top 2 steps
                        if step not in [s['step'] for s in steps]:
                            steps.append({
                                'step': step,
                                'order': len(steps) + 1,
                                'source': 'similar_ticket',
                                'ticket_id': similar_ticket['id']
                            })
        
        # Add base steps
        for base_step in base_steps:
            if base_step['step'] not in [s['step'] for s in steps]:
                steps.append({
                    **base_step,
                    'source': 'domain_knowledge'
                })
        
        return sorted(steps, key=lambda x: x['order'])[:6]  # Return top 6 steps
    
    @staticmethod
    def attach_relevant_logs(ticket: Dict) -> List[Dict]:
        """Attaches relevant logs based on ticket context."""
        # Mock implementation - in production, this would query log aggregation systems
        domain = ticket.get('domain') or ticket.get('ai_suggested_domain', 'backend')
        
        log_sources = {
            'frontend': ['browser-console', 'client-errors', 'api-requests'],
            'backend': ['application-logs', 'error-logs', 'access-logs'],
            'infra': ['system-logs', 'deployment-logs', 'monitoring-logs']
        }
        
        return [
            {
                'source': source,
                'url': f'/logs/{source}/{ticket["id"]}',
                'relevance_score': random.uniform(0.7, 0.95)
            }
            for source in log_sources.get(domain, log_sources['backend'])
        ]
    
    @staticmethod
    def attach_relevant_metrics(ticket: Dict) -> List[Dict]:
        """Attaches relevant metrics based on ticket context."""
        # Mock implementation - in production, this would query observability tools
        domain = ticket.get('domain') or ticket.get('ai_suggested_domain', 'backend')
        
        metric_types = {
            'frontend': ['page-load-time', 'error-rate', 'api-response-time'],
            'backend': ['response-time', 'error-rate', 'throughput', 'cpu-usage'],
            'infra': ['cpu-usage', 'memory-usage', 'disk-io', 'network-latency']
        }
        
        return [
            {
                'metric': metric,
                'url': f'/metrics/{metric}/{ticket["id"]}',
                'relevance_score': random.uniform(0.7, 0.95)
            }
            for metric in metric_types.get(domain, metric_types['backend'])
        ]

class KnowledgeLinkageService:
    """Feature 3: Multi-Source Knowledge Linkage"""
    
    @staticmethod
    def fetch_knowledge_sources(ticket: Dict) -> Dict:
        """
        Fetches historical data from Jira, GitHub, Slack, and observability tools.
        """
        # Mock implementation - in production, this would integrate with actual APIs
        ticket_id = ticket.get('id')
        domain = ticket.get('domain') or ticket.get('ai_suggested_domain', 'backend')
        
        return {
            'jira': [
                {
                    'id': f'JIRA-{ticket_id}-1',
                    'title': f'Related issue in {domain}',
                    'url': f'https://jira.example.com/issue/{ticket_id}-1',
                    'relevance': 0.85
                }
            ],
            'github': [
                {
                    'id': f'PR-{ticket_id}',
                    'title': 'Recent code changes',
                    'url': f'https://github.com/example/repo/pull/{ticket_id}',
                    'relevance': 0.80,
                    'diff_url': f'https://github.com/example/repo/pull/{ticket_id}/diff'
                }
            ],
            'slack': [
                {
                    'id': f'SLACK-{ticket_id}',
                    'thread_url': f'https://slack.com/archives/C123/{ticket_id}',
                    'relevance': 0.75,
                    'message_count': 5
                }
            ],
            'observability': [
                {
                    'id': f'OBS-{ticket_id}',
                    'dashboard_url': f'/dashboards/{domain}/{ticket_id}',
                    'relevance': 0.90
                }
            ]
        }

class RCAService:
    """Feature 4: RCA Memory & Resolution Blueprint"""
    
    @staticmethod
    def generate_rca_blueprint(ticket: Dict, resolution_notes: str) -> Dict:
        """
        Generates a structured RCA summary and fix blueprint.
        """
        # Mock implementation - in production, this would use NLP/ML to analyze
        domain = ticket.get('domain') or ticket.get('ai_suggested_domain', 'backend')
        
        return {
            'root_cause': f'Issue in {domain} layer: {resolution_notes[:100]}...',
            'solution': resolution_notes,
            'diagnosis_steps': [
                'Identified error in logs',
                'Traced to specific component',
                'Applied fix',
                'Verified resolution'
            ],
            'similar_issues': []  # Will be populated by similarity search
        }
    
    @staticmethod
    def find_similar_issues(ticket: Dict, all_tickets: List[Dict]) -> List[Dict]:
        """
        Finds similar past issues based on ticket description and domain.
        """
        # Mock implementation - in production, this would use semantic similarity
        ticket_desc = ticket.get('description', '').lower()
        ticket_domain = ticket.get('domain') or ticket.get('ai_suggested_domain')
        
        similar = []
        for other_ticket in all_tickets:
            if other_ticket['id'] == ticket.get('id'):
                continue
            
            if other_ticket.get('domain') == ticket_domain:
                # Simple keyword matching (in production, use embeddings)
                other_desc = other_ticket.get('description', '').lower()
                common_words = set(ticket_desc.split()) & set(other_desc.split())
                if len(common_words) >= 3:
                    similar.append({
                        'ticket_id': other_ticket['id'],
                        'similarity_score': min(len(common_words) / 10, 0.95),
                        'title': other_ticket.get('title')
                    })
        
        return sorted(similar, key=lambda x: x['similarity_score'], reverse=True)[:5]

class AnalyticsService:
    """Feature 5: Ops Intelligence Dashboard"""
    
    @staticmethod
    def calculate_mttr(tickets: List[Dict]) -> float:
        """Calculate Mean Time To Resolution."""
        resolved_tickets = [
            t for t in tickets
            if t.get('status') == 'resolved' and t.get('resolved_at') and t.get('created_at')
        ]
        
        if not resolved_tickets:
            return 0.0
        
        total_time = 0
        for ticket in resolved_tickets:
            created = datetime.fromisoformat(ticket['created_at'].replace('Z', '+00:00'))
            resolved = datetime.fromisoformat(ticket['resolved_at'].replace('Z', '+00:00'))
            total_time += (resolved - created).total_seconds() / 3600  # Convert to hours
        
        return total_time / len(resolved_tickets)
    
    @staticmethod
    def cluster_recurring_incidents(tickets: List[Dict]) -> List[Dict]:
        """Clusters similar recurring incidents."""
        # Mock implementation - in production, use clustering algorithms
        clusters = {}
        
        for ticket in tickets:
            domain = ticket.get('domain') or ticket.get('ai_suggested_domain', 'unknown')
            key = f"{domain}_{ticket.get('title', '')[:20]}"
            
            if key not in clusters:
                clusters[key] = {
                    'cluster_id': len(clusters) + 1,
                    'domain': domain,
                    'pattern': ticket.get('title', '')[:50],
                    'count': 0,
                    'ticket_ids': []
                }
            
            clusters[key]['count'] += 1
            clusters[key]['ticket_ids'].append(ticket['id'])
        
        return [
            cluster for cluster in clusters.values()
            if cluster['count'] > 1  # Only return recurring incidents
        ]
    
    @staticmethod
    def calculate_time_saved(automated_actions: int) -> float:
        """Calculates time saved by AI-driven automation."""
        # Assume each automated action saves 15 minutes on average
        return automated_actions * 0.25  # hours




