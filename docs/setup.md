# Setup Guide

## Prerequisites

- Docker and Docker Compose installed.
- A Jira account with API access.
- (Optional) AI provider API key (e.g., OpenAI).

## Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd jira-ai-automation
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   # Edit .env with your favorite editor
   ```

3. **Start n8n**:
   ```bash
   docker-compose up -d
   ```

4. **Import Workflow**:
   - Access n8n at `http://localhost:5678`.
   - Go to Workflows -> Import from File.
   - Select `workflow.json`.

## Testing

Use the files in `examples/` to test your setup.
