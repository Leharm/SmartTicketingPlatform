import React, { useState } from 'react';
import './ChatAgent.css';

interface ChatAgentProps {
  ticketId: number;
  ticketTitle: string;
  onClose: () => void;
}

const ChatAgent: React.FC<ChatAgentProps> = ({ ticketId, ticketTitle, onClose }) => {
  const [isMinimized, setIsMinimized] = useState(false);

  // Relevance AI embed URL
  const embedUrl = `https://app.relevanceai.com/agents/d7b62b/1a4817b9-19b0-4216-b234-216893b5e217/ed6422de-64eb-40b7-a487-b616d95941f1/embed-chat?hide_tool_steps=false&hide_file_uploads=false&hide_conversation_list=false&bubble_style=agent&primary_color=%23685FFF&bubble_icon=pd%2Fchat&input_placeholder_text=Type+your+message...&hide_logo=false&hide_description=false`;

  return (
    <div className={`chat-agent-container ${isMinimized ? 'minimized' : ''}`}>
      <div className="chat-agent-header">
        <div className="chat-agent-header-content">
          <h3>AI Assistant - Ticket #{ticketId}</h3>
          <p className="chat-agent-subtitle">{ticketTitle}</p>
        </div>
        <div className="chat-agent-controls">
          <button
            className="chat-agent-btn"
            onClick={() => setIsMinimized(!isMinimized)}
            title={isMinimized ? 'Expand' : 'Minimize'}
          >
            {isMinimized ? '□' : '−'}
          </button>
          <button
            className="chat-agent-btn chat-agent-close"
            onClick={onClose}
            title="Close"
          >
            ×
          </button>
        </div>
      </div>
      {!isMinimized && (
        <div className="chat-agent-iframe-container">
          <iframe
            src={embedUrl}
            className="chat-agent-iframe"
            title="AI Assistant Chat"
            allow="microphone; camera"
            scrolling="yes"
            style={{
              border: 'none',
              margin: 0,
              padding: 0
            }}
          />
        </div>
      )}
    </div>
  );
};

export default ChatAgent;

