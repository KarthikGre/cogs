# CogniSync AI

A centralized AI brain for enterprises that connects to live data sources like Jira and Notion, providing a unified interface for querying and retrieving information.

## Features

- **Knowledge Base Synchronization**: Automatically syncs data from multiple sources into a vector database
- **MCP Connectors**: Connect to Jira and Notion to fetch real-time data
- **AI-Powered Chat**: Ask questions about your data and get contextual answers
- **React Frontend**: Modern UI for interacting with the system

## Getting Started

### Prerequisites

- Python 3.9+
- Node.js 16+
- Jira and Notion API credentials

### Installation

1. Clone the repository
2. Install backend dependencies:
   ```
   pip install -r requirements.txt
   ```
3. Install frontend dependencies:
   ```
   cd frontend
   npm install
   ```

4. Create a `.env` file in the root directory with the following variables:
   ```
   GOOGLE_API_KEY=your_google_api_key
   JIRA_SERVER_URL=your_jira_url
   JIRA_USERNAME=your_jira_username
   JIRA_API_TOKEN=your_jira_api_token
   NOTION_API_KEY=your_notion_api_key
   ```

### Running the Application

1. Start the backend server:
   ```
   uvicorn main:app --reload
   ```

2. Start the frontend development server:
   ```
   cd frontend
   npm run dev
   ```

3. Access the application at http://localhost:3000

## Usage

1. **Sync Knowledge Base**: Click the "Sync Knowledge Base" button to fetch and index data
2. **Jira Connector**: Enter a Jira project key to fetch recent tickets
3. **Notion Connector**: Enter a Notion page ID to retrieve page content
4. **Chat**: Ask questions about your data in the chat interface

## Architecture

- **Backend**: FastAPI with LangChain for AI integration
- **Frontend**: React with TypeScript
- **Vector Database**: ChromaDB for storing and retrieving embeddings
- **LLM**: Google Gemini for generating responses

## License

MIT