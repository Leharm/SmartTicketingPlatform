# AI-First Ticket Intelligence Platform

An intelligent ticketing platform designed to reduce repetitive Ops workload, accelerate ticket resolution, and strengthen organizational learning through AI-powered features.

## Features

### 1. Smart Escalation Routing
- AI identifies the most probable domain (frontend, backend, infra) based on ticket histories
- Automatic triage based on customer SLA agreement and customer sentiment
- Intelligent priority calculation

### 2. Guided Troubleshooting Assistant
- AI analyzes issues and attaches relevant logs and metrics to tickets
- Suggests first-line troubleshooting steps using prior ticket history and SOPs
- Context-aware recommendations based on domain and similar issues

### 3. Multi-Source Knowledge Linkage
- Integrates across Jira, GitHub, Slack, and observability tools
- Fetches historical Slack threads, code diffs, and RCA notes in one view
- For internal tickets: checks latest commits/history to understand probable causes

### 4. RCA Memory & Resolution Blueprint
- Automatically creates structured RCA summary ("Fix Blueprint") when tickets are resolved
- Updates SOPs with best diagnosis steps
- When similar issues arise, AI retrieves relevant past fixes and suggests proven solutions

### 5. Ops Intelligence Dashboard
- Live visibility into Ops workload distribution, ticket recurrence, MTTR trends, and team capacity usage
- AI clusters similar recurring incidents
- Highlights systems with unresolved or frequent failures
- Quantifies time saved by AI-driven automation

## Tech Stack

### Backend
- Python 3.8+
- Flask (REST API)
- SQLAlchemy (ORM)
- SQLite (Database - can be upgraded to PostgreSQL)

### Frontend
- React 18
- TypeScript
- Recharts (Data visualization)
- React Router

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create a `.env` file (optional, defaults are provided):
```bash
cp .env.example .env
```

5. Run the Flask application:
```bash
python app.py
```

The backend will be available at `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (optional):
```bash
echo "REACT_APP_API_URL=http://localhost:5000" > .env
```

4. Start the development server:
```bash
npm start
```

The frontend will be available at `http://localhost:3000`

## Usage

1. **Create a Ticket**: Navigate to "New Ticket" and fill in the details. Check "Requires Escalation" to enable AI Smart Routing.

2. **View Tickets**: Browse all tickets with filtering options by status, domain, and priority.

3. **Ticket Details**: Click on any ticket to see:
   - AI-suggested troubleshooting steps
   - Attached logs and metrics
   - Knowledge sources from Jira, GitHub, Slack, etc.
   - Similar issues
   - RCA blueprint (if resolved)

4. **Dashboard**: View operational intelligence including:
   - MTTR trends
   - Workload distribution
   - Recurring incidents
   - Time saved by AI automation

## API Endpoints

### Tickets
- `GET /api/tickets` - Get all tickets (with optional filters)
- `GET /api/tickets/:id` - Get a specific ticket
- `POST /api/tickets` - Create a new ticket
- `PUT /api/tickets/:id` - Update a ticket
- `DELETE /api/tickets/:id` - Delete a ticket

### AI Services
- `POST /api/ai/escalate/:id` - Trigger smart escalation
- `GET /api/ai/troubleshooting/:id` - Get troubleshooting assistance
- `GET /api/ai/knowledge/:id` - Get knowledge sources
- `GET /api/ai/similar-issues/:id` - Get similar issues

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/trends` - Get trend data

### Knowledge
- `GET /api/knowledge/ticket/:id` - Get knowledge entries for a ticket
- `GET /api/knowledge/rca/:id` - Get RCA blueprint

## AI Services

The platform includes mock AI services that can be replaced with actual ML models:

- `SmartEscalationService` - Domain prediction and priority calculation
- `TroubleshootingAssistant` - Troubleshooting step suggestions
- `KnowledgeLinkageService` - Multi-source knowledge integration
- `RCAService` - RCA generation and similarity matching
- `AnalyticsService` - Dashboard metrics and clustering

## Database Schema

- **Tickets**: Core ticket information with AI suggestions
- **KnowledgeBase**: Links to external knowledge sources
- **RCABlueprint**: Structured RCA summaries
- **Analytics**: Historical metrics and trends

## Future Enhancements

- Integration with actual Jira, GitHub, Slack APIs
- Real ML models for domain prediction and similarity matching
- Advanced clustering algorithms for incident analysis
- Real-time notifications
- Team capacity planning
- Advanced reporting and analytics

## License

MIT




