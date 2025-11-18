import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import OpenAI from "openai";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function main() {
  // Create MCP client
  const client = new Client(
    {
      name: "jira-documentation-client",
      version: "1.0.0",
    },
    {
      capabilities: {},
    }
  );

  // Connect to the local MCP server via stdio
  const transport = new StdioClientTransport({
    command: "node",
    args: ["path/to/your/mcp-server.js"], // Update this path to your actual MCP server
  });

  await client.connect(transport);

  console.log("Connected to MCP server");

  // List available tools
  const toolsResponse = await client.listTools();
  console.log("Available tools:", toolsResponse.tools);

  // Prepare the conversation with OpenAI
  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    {
      role: "user",
      content: 'Pull JIRA information for label "Quickcheck"',
    },
  ];

  let continueLoop = true;

  while (continueLoop) {
    // Send to OpenAI
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: messages,
      tools: toolsResponse.tools.map((tool) => ({
        type: "function" as const,
        function: {
          name: tool.name,
          description: tool.description || "",
          parameters: tool.inputSchema,
        },
      })),
    });

    const message = response.choices[0]?.message;
    if (!message) {
      console.log("No message returned from OpenAI");
      break;
    }

    messages.push(message);

    // Check if OpenAI wants to call a tool
    if (message.tool_calls && message.tool_calls.length > 0) {
      // Execute each tool call
      for (const toolCall of message.tool_calls) {
        if (toolCall.type !== "function") {
          continue;
        }

        const toolName = toolCall.function.name;
        const toolArgs = JSON.parse(toolCall.function.arguments);

        console.log(`\nCalling tool: ${toolName}`);
        console.log("Arguments:", toolArgs);

        // Call the tool via MCP
        const result = await client.callTool({
          name: toolName,
          arguments: toolArgs,
        });

        console.log("Tool result:", result);

        // Add the tool result to messages
        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(result.content),
        });
      }
    } else {
      // No more tool calls, we're done
      console.log("\nFinal response:", message.content);
      continueLoop = false;
    }
  }

  // Close the connection
  await client.close();
}

main().catch((error) => {
  console.error("Error:", error);
  process.exit(1);
});
