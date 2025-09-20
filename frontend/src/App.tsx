import { useState, useEffect } from 'react';
import './App.css';

// Define chat message type
interface ChatMessage {
  question: string;
  answer: string;
  timestamp: number;
}

function App() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState('');
  const [syncLoading, setSyncLoading] = useState(false);
  const [jiraProject, setJiraProject] = useState('');
  const [notionPageId, setNotionPageId] = useState('');
  const [mcpData, setMcpData] = useState<{jira?: string, notion?: string}>({});
  const [jiraLoading, setJiraLoading] = useState(false);
  const [notionLoading, setNotionLoading] = useState(false);
  const [error, setError] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question) return;
    
    setLoading(true);
    setError('');
    const currentQuestion = question;
    setQuestion(''); // Clear input field immediately
    
    try {
      const response = await fetch('http://127.0.0.1:8000/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: currentQuestion }),
      });
      
      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }
      
      const data = await response.json();
      setAnswer(data.text);
      
      // Add to chat history
      const newMessage: ChatMessage = {
        question: currentQuestion,
        answer: data.text,
        timestamp: Date.now()
      };
      
      const updatedHistory = [...chatHistory, newMessage];
      setChatHistory(updatedHistory);
      
      // Save to localStorage
      localStorage.setItem('chatHistory', JSON.stringify(updatedHistory));
      
    } catch (error) {
      console.error('Error:', error);
      setAnswer('');
      setError('Error connecting to the server. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    setSyncStatus('Syncing...');
    setSyncLoading(true);
    setError('');
    try {
      const response = await fetch('http://127.0.0.1:8000/sync', {
        method: 'POST',
      });
      
      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }
      
      const data = await response.json();
      setSyncStatus(`Sync complete! Added ${data.chunks_added} chunks.`);
    } catch (error) {
      console.error('Error:', error);
      setSyncStatus('Error during sync.');
      setError('Failed to sync knowledge base. Please try again later.');
    } finally {
      setSyncLoading(false);
    }
  };

  const fetchJiraData = async () => {
    if (!jiraProject) return;
    
    setJiraLoading(true);
    try {
      const response = await fetch(`http://127.0.0.1:8000/jira/${jiraProject}`);
      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }
      const data = await response.json();
      setMcpData(prev => ({ ...prev, jira: data.content }));
    } catch (error) {
      console.error('Error fetching Jira data:', error);
      setMcpData(prev => ({ ...prev, jira: 'Error fetching Jira data' }));
      setError('Failed to fetch Jira data. Please check your project key and try again.');
    } finally {
      setJiraLoading(false);
    }
  };

  const fetchNotionData = async () => {
    if (!notionPageId) return;
    
    setNotionLoading(true);
    try {
      const response = await fetch(`http://127.0.0.1:8000/notion/${notionPageId}`);
      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }
      const data = await response.json();
      setMcpData(prev => ({ ...prev, notion: data.content }));
    } catch (error) {
      console.error('Error fetching Notion data:', error);
      setMcpData(prev => ({ ...prev, notion: 'Error fetching Notion data' }));
      setError('Failed to fetch Notion data. Please check your page ID and try again.');
    } finally {
      setNotionLoading(false);
    }
  };

  useEffect(() => {
    // Check if server is running
    fetch('http://127.0.0.1:8000/')
      .then(response => response.json())
      .then(data => console.log('Server status:', data))
      .catch(error => console.error('Server error:', error));
    
    // Load chat history from localStorage
    const savedHistory = localStorage.getItem('chatHistory');
    if (savedHistory) {
      try {
        const parsedHistory = JSON.parse(savedHistory);
        setChatHistory(parsedHistory);
      } catch (e) {
        console.error('Error parsing chat history:', e);
      }
    }
  }, []);

  return (
    <div className="app-container">
      <header>
        <h1>CogniSync AI</h1>
        <p>A centralized AI brain for enterprises that connects to live data sources</p>
      </header>

      <div className="sync-container">
        <button 
          onClick={handleSync} 
          className="sync-button"
          disabled={syncLoading}
        >
          {syncLoading ? 'Syncing...' : 'Sync Knowledge Base'}
        </button>
        {syncStatus && <p className="sync-status">{syncStatus}</p>}
      </div>

      <div className="mcp-container">
        <h2>MCP Connectors</h2>
        
        <div className="connector-section">
          <h3>Jira Connector</h3>
          <div className="connector-input">
            <input
              type="text"
              value={jiraProject}
              onChange={(e) => setJiraProject(e.target.value)}
              placeholder="Enter Jira Project Key"
              className="mcp-input"
            />
            <button 
              onClick={fetchJiraData} 
              className="mcp-button"
              disabled={jiraLoading}
            >
              {jiraLoading ? 'Loading...' : 'Fetch Jira Data'}
            </button>
          </div>
          {mcpData.jira && (
            <div className="mcp-data">
              <pre>{mcpData.jira}</pre>
            </div>
          )}
        </div>

        <div className="connector-section">
          <h3>Notion Connector</h3>
          <div className="connector-input">
            <input
              type="text"
              value={notionPageId}
              onChange={(e) => setNotionPageId(e.target.value)}
              placeholder="Enter Notion Page ID"
              className="mcp-input"
            />
            <button 
              onClick={fetchNotionData} 
              className="mcp-button"
              disabled={notionLoading}
            >
              {notionLoading ? 'Loading...' : 'Fetch Notion Data'}
            </button>
          </div>
          {mcpData.notion && (
            <div className="mcp-data">
              <pre>{mcpData.notion}</pre>
            </div>
          )}
        </div>
      </div>

      <div className="chat-container">
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about your Jira tickets or Notion pages..."
            className="question-input"
          />
          <button type="submit" disabled={loading} className="submit-button">
            {loading ? 'Thinking...' : 'Ask'}
          </button>
        </form>

        {error && <div className="error-message">{error}</div>}
        
        {answer && (
          <div className="answer-container">
            <h3>Answer:</h3>
            <p>{answer}</p>
          </div>
        )}
        
        {chatHistory.length > 0 && (
          <div className="chat-history">
            <h3>Chat History</h3>
            {chatHistory.map((chat, index) => (
              <div key={index} className="history-item">
                <div className="history-question">
                  <strong>Q:</strong> {chat.question}
                </div>
                <div className="history-answer">
                  <strong>A:</strong> {chat.answer}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;