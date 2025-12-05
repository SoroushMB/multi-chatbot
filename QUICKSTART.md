# Quick Start Guide

## Prerequisites

- Python 3.10 or higher
- Node.js 18+ (or Bun will be installed automatically)
- Internet connection (for installing dependencies)

## One-Click Deployment

### Linux/Mac:
```bash
cd llm-chat-app
./deploy.sh
```

### Windows:
```cmd
cd llm-chat-app
deploy.bat
```

The deployment script will:
1. ✅ Install UV (Python package manager) if needed
2. ✅ Install Bun (JavaScript runtime) if needed
3. ✅ Install all backend dependencies
4. ✅ Initialize the SQLite database
5. ✅ Start the backend server (http://localhost:8000)
6. ✅ Install all frontend dependencies
7. ✅ Start the frontend server (http://localhost:5173)

## First Steps

1. **Open your browser** and go to http://localhost:5173

2. **Register a new account**:
   - Click "Register"
   - Enter username, email, and password
   - Click "Register"

3. **Add API Keys**:
   - Go to the "API Keys" tab
   - Click "Add API Key"
   - Select a provider (e.g., Ollama, OpenAI, Claude, etc.)
   - Enter your API key
   - For Ollama, you can optionally set base URL (default: http://localhost:11434)
   - Click "Add API Key"

4. **Start Chatting**:
   - Go to the "Chat" tab
   - Select a provider and model
   - Type your question
   - Press Enter or click "Send"

5. **Export Your Chats**:
   - Click "Export CSV" button
   - Your chat history will be downloaded as a CSV file

## Stopping the Application

Press `Ctrl+C` in the terminal where the script is running.

## Troubleshooting

### Backend not starting?
- Make sure port 8000 is not in use
- Check that Python 3.10+ is installed
- Verify UV is installed: `uv --version`

### Frontend not starting?
- Make sure port 5173 is not in use
- Check that Bun is installed: `bun --version`

### Database errors?
- Delete the `llm_chat.db` file in the backend directory
- Restart the application (database will be recreated)

### API key errors?
- Make sure you've added at least one API key for the provider you're trying to use
- Verify your API key is correct
- For Ollama, make sure Ollama is running locally if using default URL

## Manual Setup (Alternative)

If the one-click deployment doesn't work, see the README.md for manual setup instructions.

