const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const winston = require('winston');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3002;

// Configure logging
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console()
  ]
});

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Chrome VM Hosting Server',
    timestamp: new Date().toISOString()
  });
});

// VM Management endpoints
app.post('/vms', async (req, res) => {
  try {
    const { name, server_id } = req.body;
    const vmId = uuidv4();
    
    logger.info(`Creating VM: ${name} (${vmId})`);
    
    // For now, return a mock VM response
    // In a real implementation, this would create a Docker container
    const vm = {
      id: vmId,
      name: name,
      server_id: server_id,
      status: 'ready',
      novnc_url: `https://chrome-vm-hosting-production.up.railway.app/vnc/${vmId}`,
      agent_url: `https://chrome-vm-hosting-production.up.railway.app/agent/${vmId}`,
      public_ip: 'chrome-vm-hosting-production.up.railway.app',
      created_at: new Date().toISOString(),
      chrome_version: '120.0.6099.109',
      node_version: '18.17.0'
    };
    
    res.status(201).json(vm);
  } catch (error) {
    logger.error('Error creating VM:', error);
    res.status(500).json({ error: 'Failed to create VM' });
  }
});

app.get('/vms/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Mock VM data
    const vm = {
      id: id,
      name: `VM-${id.substring(0, 8)}`,
      status: 'ready',
      novnc_url: `https://chrome-vm-hosting-production.up.railway.app/vnc/${id}`,
      agent_url: `https://chrome-vm-hosting-production.up.railway.app/agent/${id}`,
      public_ip: 'chrome-vm-hosting-production.up.railway.app',
      created_at: new Date().toISOString(),
      chrome_version: '120.0.6099.109',
      node_version: '18.17.0'
    };
    
    res.json(vm);
  } catch (error) {
    logger.error('Error fetching VM:', error);
    res.status(500).json({ error: 'Failed to fetch VM' });
  }
});

app.delete('/vms/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    logger.info(`Deleting VM: ${id}`);
    
    // In a real implementation, this would stop and remove the Docker container
    res.json({ message: 'VM deleted successfully' });
  } catch (error) {
    logger.error('Error deleting VM:', error);
    res.status(500).json({ error: 'Failed to delete VM' });
  }
});

app.get('/vms', async (req, res) => {
  try {
    // Return empty array for now
    // In a real implementation, this would list all running VMs
    res.json([]);
  } catch (error) {
    logger.error('Error listing VMs:', error);
    res.status(500).json({ error: 'Failed to list VMs' });
  }
});

// Script execution endpoint
app.post('/vms/:id/run-script', async (req, res) => {
  try {
    const { id } = req.params;
    const { script, screenshot, selector, wait_time } = req.body;
    
    logger.info(`Running script on VM ${id}: ${script.substring(0, 50)}...`);
    
    // Mock script execution response
    const response = {
      job_id: uuidv4(),
      status: 'completed',
      result: {
        success: true,
        output: 'Script executed successfully',
        screenshot: screenshot ? `https://chrome-vm-hosting-production.up.railway.app/screenshots/${uuidv4()}.png` : null,
        selected_text: selector ? 'Selected text from page' : null
      },
      timestamp: new Date().toISOString()
    };
    
    res.json(response);
  } catch (error) {
    logger.error('Error running script:', error);
    res.status(500).json({ error: 'Failed to run script' });
  }
});

// NoVNC proxy endpoint
app.get('/vnc/:vmId', (req, res) => {
  const { vmId } = req.params;
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Chrome VM ${vmId}</title>
      <style>
        body { margin: 0; padding: 0; background: #000; }
        #noVNC_canvas { width: 100vw; height: 100vh; }
      </style>
    </head>
    <body>
      <div id="noVNC_canvas">
        <h1 style="color: white; text-align: center; margin-top: 50vh; transform: translateY(-50%);">
          Chrome VM ${vmId} - NoVNC Viewer
        </h1>
        <p style="color: #ccc; text-align: center;">
          VM is ready for connection. In a real implementation, this would show the actual NoVNC interface.
        </p>
      </div>
    </body>
    </html>
  `);
});

// Agent proxy endpoint
app.get('/agent/:vmId', (req, res) => {
  const { vmId } = req.params;
  res.json({
    vm_id: vmId,
    status: 'ready',
    message: 'Chrome VM Agent is running',
    timestamp: new Date().toISOString()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Chrome VM Hosting Server',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/health',
      vms: '/vms',
      vnc: '/vnc/:vmId',
      agent: '/agent/:vmId'
    }
  });
});

app.listen(PORT, () => {
  logger.info(`Chrome VM Hosting Server listening on port ${PORT}`);
});
