import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import TicketList from './components/TicketList';
import TicketDetail from './components/TicketDetail';
import Dashboard from './components/Dashboard';
import CreateTicket from './components/CreateTicket';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="nav-container">
            <h1 className="nav-title">AI Ticket Intelligence Platform</h1>
            <div className="nav-links">
              <Link to="/">Dashboard</Link>
              <Link to="/tickets">Tickets</Link>
              <Link to="/tickets/new">New Ticket</Link>
            </div>
          </div>
        </nav>
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tickets" element={<TicketList />} />
            <Route path="/tickets/new" element={<CreateTicket />} />
            <Route path="/tickets/:id" element={<TicketDetail />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;




