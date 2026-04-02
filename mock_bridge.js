#!/usr/bin/env node
// Mock Revit HTTP Bridge for testing MCP server
import http from 'node:http';

const PORT = 5578;

const server = http.createServer((req, res) => {
  const url = req.url;

  // Handle CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  if (url === '/tools' && req.method === 'GET') {
    // Return list of available tools
    const tools = [
      {
        name: "get_elements",
        description: "Get elements from Revit model",
        inputSchema: {
          type: "object",
          properties: {
            category: { type: "string", description: "Element category (e.g., 'Walls', 'Doors')" }
          }
        }
      },
      {
        name: "get_families",
        description: "Get families used in the Revit model",
        inputSchema: {
          type: "object",
          properties: {}
        }
      },
      {
        name: "export_to_csv",
        description: "Export elements to CSV format",
        inputSchema: {
          type: "object",
          properties: {
            category: { type: "string" }
          }
        }
      }
    ];
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(tools));
  } else if (url === '/call' && req.method === 'POST') {
    // Handle tool calls
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const { name, arguments: args } = JSON.parse(body);
        let result;

        switch (name) {
          case 'get_elements':
            result = JSON.stringify({
              count: 42,
              elements: [
                { id: '1', name: 'Wall 1', type: 'Basic Wall' },
                { id: '2', name: 'Wall 2', type: 'Basic Wall' }
              ]
            });
            break;
          case 'get_families':
            result = JSON.stringify({
              families: [
                { name: 'Basic Wall', count: 150 },
                { name: 'Door', count: 24 }
              ]
            });
            break;
          case 'export_to_csv':
            result = "id,name,type\n1,Wall 1,Basic Wall\n2,Wall 2,Basic Wall";
            break;
          default:
            result = `Unknown tool: ${name}`;
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(result);
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: e.message }));
      }
    });
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.error(`Mock Revit Bridge listening on http://127.0.0.1:${PORT}`);
});