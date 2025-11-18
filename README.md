# R-D-Documentation-MCP-Client

MCP client for querying JIRA documentation via a local MCP server.

## Overview

This client connects to a local MCP (Model Context Protocol) server and uses OpenAI to query JIRA information for the label "Quickcheck".

## Prerequisites

- Node.js (v18 or higher recommended)
- An OpenAI API key
- A local MCP server running with JIRA tools

## Installation

1. Clone the repository:
```bash
git clone https://github.com/SeanCrawf/R-D-Documentation-MCP-Client.git
cd R-D-Documentation-MCP-Client
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Edit `.env` and add your OpenAI API key:
```
OPENAI_API_KEY=sk-your-actual-api-key-here
```

## Configuration

Before running the client, update the MCP server connection details in `src/index.ts`:

```typescript
const transport = new StdioClientTransport({
  command: "node",
  args: ["path/to/your/mcp-server.js"], // Update this path to your actual MCP server
});
```

## Usage

1. Build the project:
```bash
npm run build
```

2. Run the client:
```bash
npm start
```

Alternatively, build and run in one command:
```bash
npm run dev
```

## How It Works

1. The client connects to a local MCP server via stdio transport
2. It retrieves the list of available tools from the server
3. It sends a request to OpenAI to pull JIRA information for label "Quickcheck"
4. OpenAI determines which tools to call based on the available MCP tools
5. The client executes the tool calls via the MCP server
6. Results are sent back to OpenAI for processing
7. The final response is displayed

## Dependencies

- `@modelcontextprotocol/sdk` - MCP SDK for client implementation
- `dotenv` - Environment variable management
- `openai` - OpenAI API client
- `typescript` - TypeScript compiler
- `@types/node` - Node.js type definitions
