/**
 * Thermal Printer Utility
 * Handles printing receipts to thermal printers
 * Supports both Electron (silent printing) and Web (browser print dialog)
 */

/**
 * Check if running in Electron
 */
const isElectron = () => {
  return window.electronAPI && window.electronAPI.isElectron;
};

/**
 * Get saved printer name from localStorage
 */
const getSavedPrinter = () => {
  return localStorage.getItem('thermalPrinterName') || null;
};

/**
 * Save printer name to localStorage
 */
export const savePrinterName = (printerName) => {
  localStorage.setItem('thermalPrinterName', printerName);
};

/**
 * Get list of available printers (Electron only)
 */
export const getAvailablePrinters = async () => {
  if (!isElectron()) {
    return { success: false, error: 'Not running in Electron' };
  }
  
  try {
    const result = await window.electronAPI.getPrinters();
    return result;
  } catch (error) {
    console.error('Error getting printers:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Print using Electron's silent printing
 */
const printWithElectron = async (html) => {
  try {
    console.log('🖨️ Starting Electron print...');
    console.log('window.electronAPI available:', !!window.electronAPI);
    
    if (!window.electronAPI || !window.electronAPI.silentPrint) {
      console.error('❌ electronAPI.silentPrint not available');
      alert('Print API not available. Please restart the application.');
      return { success: false, error: 'Print API not available' };
    }
    
    const printerName = getSavedPrinter();
    console.log('📝 Saved printer:', printerName);
    
    const result = await window.electronAPI.silentPrint(html, printerName);
    console.log('📄 Print result:', result);
    
    if (result.success) {
      console.log('✓ Print successful:', result.printer);
    } else {
      console.error('✗ Print failed:', result.error);
      alert(`Print failed: ${result.error}`);
    }
    
    return result;
  } catch (error) {
    console.error('Electron print error:', error);
    alert(`Print error: ${error.message}`);
    return { success: false, error: error.message };
  }
};

/**
 * Fallback: Print using browser's print dialog
 */
const printWithBrowser = (html) => {
  return new Promise((resolve) => {
    const printFrame = document.createElement('iframe');
    printFrame.style.position = 'absolute';
    printFrame.style.width = '0';
    printFrame.style.height = '0';
    printFrame.style.border = 'none';
    printFrame.style.opacity = '0';
    document.body.appendChild(printFrame);

    const printDocument = printFrame.contentWindow.document;
    
    printDocument.open();
    printDocument.write(html);
    printDocument.close();

    printFrame.contentWindow.onload = () => {
      setTimeout(() => {
        try {
          printFrame.contentWindow.focus();
          printFrame.contentWindow.print();
          
          setTimeout(() => {
            if (document.body.contains(printFrame)) {
              document.body.removeChild(printFrame);
            }
            resolve({ success: true });
          }, 2000);
        } catch (error) {
          console.error('Browser print error:', error);
          setTimeout(() => {
            if (document.body.contains(printFrame)) {
              document.body.removeChild(printFrame);
            }
            resolve({ success: false, error: error.message });
          }, 500);
        }
      }, 50);
    };
  });
};


/**
 * Build receipt HTML
 */
const buildReceiptHTML = (entry, functionData) => {
  const samyName = localStorage.getItem('receiptSamyName') || '';
  const receiptHeader = localStorage.getItem('receiptHeader') || 'மொய் ரசீது';
  const receiptVillageName = localStorage.getItem('receiptVillageName') || '';
  const receiptFooter = localStorage.getItem('receiptFooter') || 'நன்றி! Thank You!';
  const receiptPhoneNumber = localStorage.getItem('receiptPhoneNumber') || '';
  const receiptCustomText = localStorage.getItem('receiptCustomText') || '';
  
  const now = new Date();
  const date = now.toLocaleDateString('en-IN');
  const time = now.toLocaleTimeString('en-IN');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Receipt</title>
      <style>
        @page {
          size: 80mm auto;
          margin: 0;
        }
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          width: 80mm;
          font-family: 'Courier New', monospace;
          font-size: 12pt;
          padding: 5mm;
          background: white;
        }
        
        .receipt {
          width: 100%;
        }
        
        .samy-name {
          text-align: center;
          font-size: 9pt;
          margin-bottom: 2mm;
          font-weight: normal;
        }
        
        .header {
          text-align: center;
          margin-bottom: 5mm;
          border-bottom: 2px dashed #000;
          padding-bottom: 3mm;
        }
        
        .header h1 {
          font-size: 18pt;
          font-weight: bold;
          margin-bottom: 2mm;
        }
        
        .section {
          margin-bottom: 3mm;
        }
        
        .amount-section {
          margin-top: 3mm;
          padding-top: 3mm;
          border-top: 2px solid #000;
          border-bottom: 2px solid #000;
          padding-bottom: 3mm;
        }
        
        .amount-row {
          display: flex;
          justify-content: space-between;
          font-size: 16pt;
          font-weight: bold;
          margin-bottom: 2mm;
        }
        
        .footer {
          text-align: center;
          margin-top: 5mm;
          padding-top: 3mm;
          border-top: 2px dashed #000;
          font-size: 10pt;
        }
        
        .thank-you {
          font-size: 14pt;
          font-weight: bold;
          margin-bottom: 2mm;
        }
        
        @media print {
          body {
            width: 80mm;
          }
        }
      </style>
    </head>
    <body>
      <div class="receipt">
        ${samyName ? `<div class="samy-name">${samyName}</div>` : ''}
        <div class="header">
          <h1>${receiptHeader}</h1>
          ${receiptVillageName ? `<div style="font-size: 11pt; margin-top: 2mm; font-weight: bold;">${receiptVillageName}</div>` : ''}
          ${receiptPhoneNumber ? `<div style="font-size: 11pt; margin-top: 2mm; font-weight: bold;">📞 ${receiptPhoneNumber}</div>` : ''}
          <div style="border-bottom: 2px dashed #000; margin-bottom: 3mm; padding-bottom: 3mm;"></div>
          <div style="font-size: 10pt; margin-bottom: 2mm; font-weight: bold;">
            Date: ${date} &nbsp;&nbsp; ${time}
          </div>
          <div style="font-size: 10pt; margin-bottom: 3mm; font-weight: bold;">
            Bill No: ${entry.id || '-'}
          </div>
          <div style="border-top: 2px dashed #000; padding-top: 3mm; margin-bottom: 3mm;">
            ${functionData.thalaivan_name ? `
            <div style="font-size: 16pt; margin-bottom: 2mm; font-weight: 900; letter-spacing: 0.5px;">
              ${functionData.thalaivan_initial ? functionData.thalaivan_initial + '. ' : ''}${functionData.thalaivan_name}${functionData.thalaivan_business ? ' - ' + functionData.thalaivan_business : ''}
            </div>
            ` : ''}
            ${functionData.thalaivi_name ? `
            <div style="font-size: 16pt; margin-bottom: 2mm; font-weight: 900; letter-spacing: 0.5px;">
              ${functionData.thalaivi_initial ? functionData.thalaivi_initial + '. ' : ''}${functionData.thalaivi_name}${functionData.thalaivi_business ? ' - ' + functionData.thalaivi_business : ''}
            </div>
            ` : ''}
          </div>
          <div style="font-size: 14pt; font-weight: bold; margin-bottom: 1mm;">${functionData.function_name || 'Function'}</div>
          ${functionData.hall_name ? `<div style="font-size: 10pt; margin-top: 1mm;">${functionData.hall_name}</div>` : ''}
          ${functionData.village_name ? `<div style="font-size: 10pt; margin-top: 1mm;">${functionData.village_name}</div>` : ''}
        </div>
        
        <div class="section" style="text-align: center; font-weight: bold;">
          ${entry.phone ? `<div style="margin-bottom: 1mm;">${entry.phone}</div>` : ''}
          
          <div style="margin-bottom: 1mm;">
            ${(() => {
              const nameParts = entry.name ? entry.name.split(/\s*[&/]\s*/) : [''];
              let displayText = '';
              
              if (nameParts.length > 1) {
                displayText = (entry.initial ? entry.initial + '. ' : '') + nameParts[0].trim();
                if (entry.husband_business) displayText += ' (' + entry.husband_business.trim() + ')';
                displayText += ' & ';
                displayText += nameParts[1].trim();
                if (entry.wife_business) displayText += ' (' + entry.wife_business.trim() + ')';
              } else {
                displayText = (entry.initial ? entry.initial + '. ' : '') + entry.name;
                if (entry.husband_business) {
                  displayText += ' (' + entry.husband_business + ')';
                } else if (entry.wife_business) {
                  displayText += ' (' + entry.wife_business + ')';
                }
              }
              
              return displayText;
            })()}
          </div>
          
          ${entry.village ? `<div style="margin-bottom: 1mm;">${entry.village}</div>` : ''}
          ${entry.relation ? `<div style="margin-bottom: 1mm;">${entry.relation}</div>` : ''}
        </div>
        
        <div class="amount-section">
          <div class="amount-row" style="justify-content: center;">
            <span>Rs ${parseFloat(entry.amount).toFixed(2)} (${entry.payment_type || 'Cash'})</span>
          </div>
        </div>
        
        <div class="footer">
          <div class="thank-you">${receiptFooter}</div>
          ${receiptCustomText ? `<div style="font-size: 9pt; margin-top: 2mm; font-weight: bold; color: #333;">${receiptCustomText}</div>` : ''}
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Print a receipt for a moi entry
 * @param {Object} entry - The entry data to print
 * @param {Object} functionData - The function/event details
 */
export const printReceipt = async (entry, functionData) => {
  console.log('🎫 printReceipt called');
  console.log('Entry:', entry);
  console.log('Function Data:', functionData);
  console.log('Is Electron?', isElectron());
  
  const html = buildReceiptHTML(entry, functionData);
  console.log('HTML generated, length:', html.length);
  
  if (isElectron()) {
    console.log('📱 Using Electron print');
    // Use Electron's silent printing
    return await printWithElectron(html);
  } else {
    console.log('🌐 Using browser print');
    // Fallback to browser print dialog
    return await printWithBrowser(html);
  }
};


/**
 * Print a summary report
 * @param {Object} reportData - Report data with entries and stats
 * @param {Object} functionData - Function details
 */
export const printSummaryReport = async (reportData, functionData) => {
  const now = new Date();
  const date = now.toLocaleDateString('en-IN');
  const time = now.toLocaleTimeString('en-IN');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Summary Report</title>
      <style>
        @page {
          size: 80mm auto;
          margin: 0;
        }
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          width: 80mm;
          font-family: 'Courier New', monospace;
          font-size: 11pt;
          padding: 5mm;
          background: white;
        }
        
        .header {
          text-align: center;
          margin-bottom: 5mm;
          border-bottom: 2px dashed #000;
          padding-bottom: 3mm;
        }
        
        .header h1 {
          font-size: 16pt;
          font-weight: bold;
          margin-bottom: 2mm;
        }
        
        .stats {
          margin-bottom: 3mm;
        }
        
        .stat-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 2mm;
          padding: 2mm;
          background: #f5f5f5;
        }
        
        .stat-row.total {
          background: #000;
          color: #fff;
          font-weight: bold;
          font-size: 13pt;
        }
        
        .footer {
          text-align: center;
          margin-top: 5mm;
          padding-top: 3mm;
          border-top: 2px dashed #000;
          font-size: 9pt;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Summary Report</h1>
        <div>${functionData.function_name || 'Function'}</div>
        <div>${functionData.function_date || ''}</div>
      </div>
      
      <div class="stats">
        <div class="stat-row">
          <span>Total Entries:</span>
          <span>${reportData.stats.totalEntries}</span>
        </div>
        
        <div class="stat-row">
          <span>Cash Collection:</span>
          <span>₹${reportData.stats.cashCollection.toFixed(2)}</span>
        </div>
        
        <div class="stat-row">
          <span>UPI Collection:</span>
          <span>₹${reportData.stats.upiCollection.toFixed(2)}</span>
        </div>
        
        <div class="stat-row total">
          <span>TOTAL:</span>
          <span>₹${reportData.stats.totalCollection.toFixed(2)}</span>
        </div>
      </div>
      
      <div class="footer">
        <div>${date} ${time}</div>
      </div>
    </body>
    </html>
  `;

  if (isElectron()) {
    return await printWithElectron(html);
  } else {
    return await printWithBrowser(html);
  }
};

/**
 * Test thermal printer connection
 */
export const testPrint = async () => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Test Print</title>
      <style>
        @page {
          size: 80mm auto;
          margin: 0;
        }
        
        body {
          width: 80mm;
          font-family: 'Courier New', monospace;
          font-size: 12pt;
          padding: 5mm;
          text-align: center;
        }
        
        h1 {
          font-size: 18pt;
          margin-bottom: 5mm;
        }
        
        .line {
          border-top: 2px dashed #000;
          margin: 5mm 0;
        }
      </style>
    </head>
    <body>
      <h1>Test Print</h1>
      <div class="line"></div>
      <p>Thermal Printer Connected</p>
      <p>✓ Print Test Successful</p>
      <div class="line"></div>
      <p>${new Date().toLocaleString('en-IN')}</p>
    </body>
    </html>
  `;

  if (isElectron()) {
    return await printWithElectron(html);
  } else {
    return await printWithBrowser(html);
  }
};

/**
 * Print denomination report for thermal printer
 * @param {Object} denominations - Denomination counts
 * @param {Number} targetAmount - Target amount
 * @param {Number} calculatedTotal - Calculated total from denominations
 * @param {Object} functionData - Function details (optional)
 */
export const printDenominationReport = async (denominations, targetAmount, calculatedTotal, functionData = null) => {
  const receiptHeader = localStorage.getItem('receiptHeader') || 'கோபி மொய்நெட்';
  const receiptFooter = localStorage.getItem('receiptFooter') || 'Thank You!';
  
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  
  const denominationOrder = ['500', '200', '100', '50', '20', '10', 'coins', 'gpay'];

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Denomination Report</title>
      <style>
        @page {
          size: 80mm auto;
          margin: 0;
        }
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          width: 80mm;
          font-family: 'Courier New', monospace;
          font-size: 14px;
          padding: 20px;
          background: white;
          line-height: 1.6;
        }
        
        .header {
          text-align: center;
          margin-bottom: 16px;
          border-bottom: 2px solid #000;
          padding-bottom: 12px;
        }
        
        .header-title {
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 4px;
        }
        
        .function-name {
          font-size: 14px;
          margin-bottom: 4px;
        }
        
        .report-type {
          font-size: 12px;
        }
        
        .datetime {
          font-size: 11px;
          margin-top: 4px;
        }
        
        .section-title {
          font-weight: bold;
          margin-bottom: 8px;
          border-bottom: 1px solid #000;
          padding-bottom: 4px;
        }
        
        .denom-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 4px;
        }
        
        .total-section {
          border-top: 2px solid #000;
          padding-top: 8px;
          margin-top: 12px;
          margin-bottom: 12px;
        }
        
        .total-row {
          display: flex;
          justify-content: space-between;
          font-size: 16px;
          font-weight: bold;
        }
        
        .footer {
          text-align: center;
          font-size: 11px;
          margin-top: 16px;
          padding-top: 12px;
          border-top: 2px solid #000;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="header-title">${receiptHeader}</div>
        ${functionData && functionData.function_name ? `<div class="function-name">${functionData.function_name}</div>` : ''}
        <div class="report-type">DENOMINATION REPORT</div>
        <div class="datetime">${dateStr}</div>
      </div>
      
      <div style="margin-bottom: 12px;">
        <div class="section-title">DENOMINATIONS</div>
        ${denominationOrder.map(key => {
          const count = Number(denominations[key] || 0);
          if (count === 0) return '';
          
          const isSpecial = key === 'coins' || key === 'gpay';
          const label = key === 'coins' ? 'Coins' : key === 'gpay' ? 'GPay' : 'Rs.' + key;
          const value = isSpecial ? count : parseInt(key) * count;
          
          return `
            <div class="denom-row">
              <span>${label} x ${count}</span>
              <span>Rs.${value.toFixed(2)}</span>
            </div>
          `;
        }).join('')}
      </div>
      
      <div class="total-section">
        <div class="total-row">
          <span>TOTAL:</span>
          <span>Rs.${calculatedTotal.toFixed(2)}</span>
        </div>
      </div>
      
      <div class="footer">
        <div>${receiptFooter}</div>
      </div>
    </body>
    </html>
  `;

  if (isElectron()) {
    return await printWithElectron(html);
  } else {
    return await printWithBrowser(html);
  }
};
