const { spawn } = require('child_process');

const mcp = spawn('npx.cmd', [
  '-y', '@insforge/mcp', 
  '--api_key', 'ik_79b6e3e80f7e4eb4424bb994d0e6c842', 
  '--api_base_url', 'https://fs6fks87.ap-southeast.insforge.app'
], {
  stdio: ['pipe', 'pipe', 'inherit'],
  shell: true
});

mcp.stdout.on('data', (data) => {
  const lines = data.toString().split('\n');
  for (const line of lines) {
    if (!line.trim()) continue;
    try {
      const msg = JSON.parse(line);
      console.log('Received:', JSON.stringify(msg, null, 2));
      if (msg.id === 1) {
        // Init response received, now call the tool
        mcp.stdin.write(JSON.stringify({
          jsonrpc: "2.0",
          id: 2,
          method: "tools/call",
          params: {
            name: "fetch-docs",
            arguments: {
              docType: "auth-sdk"
            }
          }
        }) + '\n');
      } else if (msg.id === 2) {
        console.log("Docs fetched successfully!");
        process.exit(0);
      }
    } catch (e) {
      // not json, ignore
    }
  }
});

// Send init
mcp.stdin.write(JSON.stringify({
  jsonrpc: "2.0",
  id: 1,
  method: "initialize",
  params: {
    protocolVersion: "2024-11-05",
    capabilities: {},
    clientInfo: { name: "test", version: "1.0.0" }
  }
}) + '\n');
