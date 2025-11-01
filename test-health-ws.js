const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');

const WS_URL = process.argv[2] || 'ws://localhost:8080/';
const RETRY_INTERVAL = 5000; // Retry interval in milliseconds
const MAX_RETRIES = 5; // Maximum number of retries

let retries = 0;

function connect() {
  const ws = new WebSocket(WS_URL);

  ws.on('open', () => {
    console.log('WebSocket connection established');
    const messageId = uuidv4();
    const message = JSON.stringify({ id: messageId, type: 'performance', payload: {} });
    ws.send(message);
    console.log(`Sent message: ${message}`);
  });

  ws.on('message', (data) => {
    console.log(`Received message: ${data}`);
    ws.close();
  });

  ws.on('error', (error) => {
    console.error(`WebSocket error: ${error.message}`);
    if (retries < MAX_RETRIES) {
      retries++;
      console.log(`Retrying connection in ${RETRY_INTERVAL / 1000} seconds...`);
      setTimeout(connect, RETRY_INTERVAL);
    } else {
      console.error('Max retries reached. Exiting.');
      process.exit(1);
    }
  });

  ws.on('close', () => {
    console.log('WebSocket connection closed');
  });
}

connect();
// Add health check function if needed
async function checkHealth() {
  try {
    const response = await fetch('http://localhost:8080/health');
    const data = await response.json();
    console.log('Health check:', data);
  } catch (error) {
    console.error('Health check failed:', error);
  }
}

// Run health check loop
for (let i = 0; i < 5; i++) {
  checkHealth();
  await new Promise(resolve => setTimeout(resolve, 1000));
}
