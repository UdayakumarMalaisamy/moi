const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3002;

app.use(cors());
app.use(express.json());

// Print endpoint
app.post('/print', (req, res) => {
  try {
    const { html, printerName } = req.body;
    
    // In a real implementation, this would send to a thermal printer
    // For now, just acknowledge the request
    console.log('Print request received');
    console.log('Printer:', printerName || 'Default');
    console.log('Content length:', html?.length || 0);
    
    res.json({ 
      success: true, 
      message: 'Print job sent successfully' 
    });
  } catch (error) {
    console.error('Print error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'print-server' });
});

app.listen(PORT, () => {
  console.log(`Print server running on port ${PORT}`);
});
