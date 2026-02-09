# 🤖 AI-Powered Jira Task Automation Pipeline

> An intelligent automation bridge that transforms technical documentation into structured Jira tasks using AI-powered parsing and n8n workflow automation.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Docker](https://img.shields.io/badge/docker-ready-brightgreen.svg)
![n8n](https://img.shields.io/badge/n8n-workflow-orange.svg)
![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)

## 📸 Screenshots

| Dashboard | Live Pipeline |
| :---: | :---: |
| ![Start](docs/screenshots/start.png) | ![Processing](docs/screenshots/processing.png) |
| **Success State** | **n8n Workflow** |
| ![Success](docs/screenshots/success.png) | ![Workflow](docs/screenshots/workflow.png) |

## ✨ Features

- 📁 **File Upload via Webhook** - Accept files through HTTP POST requests
- 🤖 **AI-Powered Parsing** - Intelligent content extraction using Perplexity API
- ✅ **JSON Validation** - Robust data sanitization and error handling
- 🎯 **Automatic Jira Integration** - Seamless task creation in Jira projects
- 🔒 **Secure Authentication** - OAuth 2.0 and API token security
- 🐳 **Docker Containerized** - Easy deployment and portability

## 🛠️ Tech Stack

- **n8n** - Workflow automation platform
- **Perplexity API** - AI-powered content parsing
- **Jira REST API** - Task management integration
- **Docker** - Containerization and deployment
- **JavaScript** - Custom data processing logic
- **React + Vite** - Frontend interface
- **Tailwind CSS** - UI styling

## 📋 Prerequisites

Before you begin, ensure you have:

- Docker and Docker Compose installed
- Perplexity API key ([get one here](https://www.perplexity.ai))
- OpenRouter API key
- Jira Cloud account with admin access
- Jira API token ([create here](https://id.atlassian.com/manage-profile/security/api-tokens))
- Git installed

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/jira-ai-automation.git
cd jira-ai-automation
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your API keys
```
### 3. Start n8n

```bash
docker-compose up -d
```

### 4. Access n8n

Open your browser and navigate to: http://localhost:5678

- Login with credentials from `.env`
- The workflow is auto-imported

### 5. Configure Credentials in n8n

1. Open n8n in your browser: `http://localhost:5678`.
2. Click on **Credentials** in the left sidebar.
3. Click **Add Credential** and set up the following:
   - **Perplexity API**: Enter your Perplexity API key.
   - **Jira Software Cloud API**: Enter your Jira email and API token.
   - **OpenRouter API**: Enter your OpenRouter API key.
4. Go to **Workflows**, open "My workflow", and verify that the nodes (AI Agent, Perplexity, Jira) are linked to these new credentials.

### 6. Test the Workflow

- Activate the workflow
- Send a POST request to the webhook URL
- Check your Jira project for new tasks

### 7. Run the Frontend (Optional)

The project includes a React-based frontend for easier file uploads.

1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser at `http://localhost:5173`.
   - Ensure n8n is running on `http://localhost:5678`.
   - The frontend is configured to proxy requests to n8n to avoid CORS issues.

## 💡 Usage Example

```bash
curl -X POST http://localhost:5678/webhook/doc \
  -H "Content-Type: multipart/form-data" \
  -F "file=@examples/sample-input.txt"
```

## 🔄 How It Works
1. Webhook receives file → File uploaded via HTTP POST

2. AI parsing → Perplexity API extracts structured data

3. JSON validation → Code node sanitizes and validates output

4. Jira creation → Tasks automatically created in your project

## 🧠 Why This Project?

This project demonstrates the integration of modern AI (LLMs) with enterprise automation tools (n8n, Jira). It showcases:
- **Full-stack Development**: React/Vite frontend with tailwind styling.
- **API Orchestration**: Complex multi-step workflows with error handling.
- **AI Integration**: Prompt engineering for structured data extraction from unstructured documents.
- **Real-time UX**: Implementation of HTTP Streaming/ReadableStreams for live feedback.

