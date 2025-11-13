from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_migrate import Migrate
from datetime import datetime
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///ticketing.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Import db from models and initialize
from models import db
db.init_app(app)
migrate = Migrate(app, db)
CORS(app)

# Import models and routes after db is initialized
from models import Ticket, KnowledgeBase, RCABlueprint, Analytics
from routes import ticket_routes, ai_routes, dashboard_routes, knowledge_routes

# Register blueprints
app.register_blueprint(ticket_routes)
app.register_blueprint(ai_routes)
app.register_blueprint(dashboard_routes)
app.register_blueprint(knowledge_routes)

@app.route('/')
def health():
    return jsonify({'status': 'healthy', 'message': 'AI-First Ticket Intelligence Platform'})

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5000)

