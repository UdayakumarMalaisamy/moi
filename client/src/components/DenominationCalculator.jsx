import { useState, useEffect } from 'react';
import { Banknote, FileText, Printer, RotateCcw, Eye, X } from 'lucide-react';
import { printDenominationReport } from '../utils/thermalPrinter';

function DenominationCalculator({ totalAmount = 0, functionData = null }) {
  // Order: 500, 200, 100, 50, 20, 10, Coins, GPay
  const denominationOrder = ['500', '200', '100', '50', '20', '10', 'coins', 'gpay'];
  
  const [showPreview, setShowPreview] = useState(false);
  
  // Handle Enter key to move to next field
  const handleKeyDown = (e, currentKey) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const currentIndex = denominationOrder.indexOf(currentKey);
      const nextKey = denominationOrder[currentIndex + 1];
      
      if (nextKey) {
        // Focus next input
        const nextInput = document.querySelector(`input[name="denom-${nextKey}"]`);
        if (nextInput) {
          nextInput.focus();
          nextInput.select();
        }
      }
    }
  };
  
  // Load from localStorage or use default
  const [denominations, setDenominations] = useState(() => {
    const saved = localStorage.getItem('denominations');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return {
          '500': 0,
          '200': 0,
          '100': 0,
          '50': 0,
          '20': 0,
          '10': 0,
          'coins': 0,
          'gpay': 0
        };
      }
    }
    return {
      '500': 0,
      '200': 0,
      '100': 0,
      '50': 0,
      '20': 0,
      '10': 0,
      'coins': 0,
      'gpay': 0
    };
  });

  // Save to localStorage whenever denominations change
  useEffect(() => {
    localStorage.setItem('denominations', JSON.stringify(denominations));
  }, [denominations]);

  // Calculate total from denominations
  const calculatedTotal = Object.entries(denominations).reduce((sum, [key, count]) => {
    const value = key === 'coins' || key === 'gpay' ? 1 : parseInt(key);
    return sum + (value * parseFloat(count || 0));
  }, 0);

  const difference = calculatedTotal - totalAmount;

  const handleDenominationChange = (value, count) => {
    setDenominations(prev => ({
      ...prev,
      [value]: count
    }));
  };

  const resetDenominations = () => {
    const resetValues = {
      '500': 0,
      '200': 0,
      '100': 0,
      '50': 0,
      '20': 0,
      '10': 0,
      'coins': 0,
      'gpay': 0
    };
    setDenominations(resetValues);
    localStorage.setItem('denominations', JSON.stringify(resetValues));
  };

  const exportToPDF = async () => {
    try {
      const { default: jsPDF } = await import('jspdf');
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      // Header Background
      pdf.setFillColor(30, 58, 138);
      pdf.rect(0, 0, pageWidth, 45, 'F');
      
      // Title
      pdf.setFontSize(24);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(255, 255, 255);
      pdf.text('DENOMINATION REPORT', pageWidth / 2, 20, { align: 'center' });
      
      // Function Name (if available)
      if (functionData && functionData.name) {
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'normal');
        pdf.text(String(functionData.name), pageWidth / 2, 30, { align: 'center' });
      }
      
      // Date and Time
      pdf.setFontSize(10);
      const now = new Date();
      const dateStr = now.getDate() + '-' + (now.getMonth() + 1) + '-' + now.getFullYear() + 
                      ' ' + now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0');
      pdf.text(dateStr, pageWidth / 2, 38, { align: 'center' });
      
      // Target Amount Box
      let yPos = 60;
      pdf.setFillColor(241, 245, 249);
      pdf.rect(20, yPos, pageWidth - 40, 18, 'F');
      pdf.setTextColor(30, 58, 138);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Target Amount:', 25, yPos + 12);
      pdf.setTextColor(16, 185, 129);
      pdf.text('Rs. ' + Number(totalAmount).toFixed(2), pageWidth - 25, yPos + 12, { align: 'right' });
      
      // Table Header
      yPos = 90;
      pdf.setFillColor(30, 58, 138);
      pdf.rect(20, yPos, pageWidth - 40, 12, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Denomination', 30, yPos + 8);
      pdf.text('Count', pageWidth / 2 - 10, yPos + 8, { align: 'center' });
      pdf.text('Amount (Rs.)', pageWidth - 30, yPos + 8, { align: 'right' });
      
      // Table Rows
      yPos += 18;
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);
      
      denominationOrder.forEach((key, index) => {
        const count = Number(denominations[key] || 0);
        const isSpecial = key === 'coins' || key === 'gpay';
        const label = key === 'coins' ? 'Coins' : key === 'gpay' ? 'GPay' : 'Rs. ' + key;
        const value = isSpecial ? count : parseInt(key) * count;
        
        // Alternate row colors
        if (index % 2 === 0) {
          pdf.setFillColor(248, 250, 252);
          pdf.rect(20, yPos - 6, pageWidth - 40, 10, 'F');
        }
        
        // Row border
        pdf.setDrawColor(226, 232, 240);
        pdf.setLineWidth(0.1);
        pdf.line(20, yPos + 4, pageWidth - 20, yPos + 4);
        
        // Text
        pdf.setTextColor(51, 65, 85);
        pdf.setFont('helvetica', 'bold');
        pdf.text(String(label), 30, yPos);
        pdf.setFont('helvetica', 'normal');
        pdf.text(String(count), pageWidth / 2 - 10, yPos, { align: 'center' });
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(16, 185, 129);
        pdf.text(String(value.toFixed(2)), pageWidth - 30, yPos, { align: 'right' });
        
        yPos += 10;
      });
      
      // Summary Section
      yPos += 10;
      
      // Calculated Total Box
      pdf.setFillColor(16, 185, 129);
      pdf.rect(20, yPos, pageWidth - 40, 16, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(13);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Calculated Total:', 30, yPos + 10);
      pdf.setFontSize(15);
      pdf.text('Rs. ' + Number(calculatedTotal).toFixed(2), pageWidth - 30, yPos + 10, { align: 'right' });
      
      // Difference Box (if target amount is set)
      if (totalAmount > 0) {
        yPos += 22;
        const diffColor = difference === 0 ? [16, 185, 129] : difference > 0 ? [245, 158, 11] : [239, 68, 68];
        pdf.setFillColor(...diffColor);
        pdf.rect(20, yPos, pageWidth - 40, 16, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(13);
        pdf.setFont('helvetica', 'bold');
        const diffLabel = difference === 0 ? 'Matched' : difference > 0 ? 'Excess' : 'Short';
        pdf.text(String(diffLabel), 30, yPos + 10);
        pdf.setFontSize(15);
        pdf.text('Rs. ' + Math.abs(Number(difference)).toFixed(2), pageWidth - 30, yPos + 10, { align: 'right' });
      }
      
      // Footer
      pdf.setFontSize(8);
      pdf.setTextColor(148, 163, 184);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Generated by MOI Tech - Gift Entry Management System', pageWidth / 2, pageHeight - 15, { align: 'center' });
      pdf.text('Developed by Praveen & Udaya', pageWidth / 2, pageHeight - 10, { align: 'center' });
      
      // Save PDF
      const timestamp = new Date().getTime();
      const fileName = 'Denomination_' + new Date().toISOString().split('T')[0] + '_' + timestamp + '.pdf';
      pdf.save(fileName);
      
      console.log('PDF generated successfully:', fileName);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Error: ' + error.message);
    }
  };

  const printDenomination = async () => {
    try {
      await printDenominationReport(denominations, totalAmount, calculatedTotal, functionData);
    } catch (error) {
      console.error('Print error:', error);
      alert('Failed to print. Please check printer connection.');
    }
  };

  return (
    <>
      <div style={{ 
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        {/* Header with Actions */}
        <div style={{ 
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem',
          flexShrink: 0
        }}>
          <h3 style={{ 
            margin: 0, 
            fontSize: '1.1rem', 
            fontWeight: '700',
            color: '#1e293b',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <Banknote size={20} />
            Cash Breakdown
          </h3>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              onClick={() => setShowPreview(true)}
              style={{
                padding: '7px 14px',
                background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-1px)';
                e.target.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 2px 8px rgba(59, 130, 246, 0.3)';
              }}
            >
              <Eye size={14} />
              Preview
            </button>
            <button
              onClick={exportToPDF}
              style={{
                padding: '7px 14px',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-1px)';
                e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 2px 8px rgba(16, 185, 129, 0.3)';
              }}
            >
              <FileText size={14} />
              PDF
            </button>
            <button
              onClick={printDenomination}
              style={{
                padding: '7px 14px',
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                boxShadow: '0 2px 8px rgba(245, 158, 11, 0.3)',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-1px)';
                e.target.style.boxShadow = '0 4px 12px rgba(245, 158, 11, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 2px 8px rgba(245, 158, 11, 0.3)';
              }}
            >
              <Printer size={14} />
              Print
            </button>
          </div>
        </div>
      
      {/* Grid Layout - 4 Columns */}
      <div style={{ 
        flex: 1,
        overflowY: 'hidden',
        overflowX: 'hidden',
        marginBottom: '1rem'
      }}>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '10px',
          marginBottom: '1rem'
        }}>
          {denominationOrder.map((key) => {
            const count = denominations[key];
            const isSpecial = key === 'coins' || key === 'gpay';
            const label = key === 'coins' ? 'Coins' : key === 'gpay' ? 'GPay' : '₹' + key;
            const value = isSpecial ? parseFloat(count || 0) : parseInt(key) * parseInt(count || 0);
            
            const getGradient = () => {
              if (key === 'gpay') return 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
              if (key === 'coins') return 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)';
              if (key === '500') return 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)';
              if (key === '200') return 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)';
              if (key === '100') return 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)';
              if (key === '50') return 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)';
              if (key === '20') return 'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)';
              return 'linear-gradient(135deg, #84cc16 0%, #65a30d 100%)';
            };
            
            return (
              <div key={key} style={{ 
                background: 'white',
                borderRadius: '12px',
                padding: '12px',
                border: '2px solid #e2e8f0',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#3b82f6';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
              >
                {/* Label */}
                <div style={{ 
                  background: getGradient(),
                  color: 'white',
                  padding: '6px 10px',
                  borderRadius: '8px',
                  fontWeight: '700',
                  fontSize: '0.95rem',
                  textAlign: 'center',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px'
                }}>
                  {key === 'gpay' && '💳'}
                  {key === 'coins' && '🪙'}
                  {label}
                </div>
                
                {/* Input */}
                <input
                  type="number"
                  min="0"
                  step={isSpecial ? "0.01" : "1"}
                  value={count || ''}
                  placeholder="0"
                  name={`denom-${key}`}
                  onChange={(e) => handleDenominationChange(key, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e, key)}
                  style={{
                    padding: '8px',
                    fontSize: '1.1rem',
                    fontWeight: '700',
                    textAlign: 'center',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    outline: 'none',
                    transition: 'all 0.2s ease'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#3b82f6';
                    e.target.style.background = '#f8fafc';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e2e8f0';
                    e.target.style.background = 'white';
                  }}
                />
                
                {/* Value */}
                <div style={{ 
                  textAlign: 'center',
                  fontWeight: '700',
                  color: '#10b981',
                  fontSize: '0.95rem',
                  padding: '4px',
                  background: '#f0fdf4',
                  borderRadius: '6px'
                }}>
                  ₹{value.toLocaleString('en-IN')}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Summary Section - Horizontal Layout */}
      <div style={{ 
        flexShrink: 0,
        display: 'grid',
        gridTemplateColumns: '1fr auto',
        gap: '10px',
        alignItems: 'center'
      }}>
        {/* Calculated Total */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 16px',
          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          borderRadius: '12px',
          color: 'white',
          boxShadow: '0 4px 16px rgba(16, 185, 129, 0.3)'
        }}>
          <span style={{ fontWeight: '600', fontSize: '14px' }}>Calculated Total:</span>
          <span style={{ fontWeight: '800', fontSize: '1.5rem', letterSpacing: '-0.5px' }}>
            ₹{calculatedTotal.toLocaleString('en-IN')}
          </span>
        </div>
        
        {/* Reset Button */}
        <button
          onClick={resetDenominations}
          style={{
            padding: '12px 24px',
            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
            transition: 'all 0.2s ease',
            whiteSpace: 'nowrap'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 6px 16px rgba(239, 68, 68, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)';
          }}
        >
          <RotateCcw size={16} />
          Reset All
        </button>
      </div>
    </div>

    {/* Thermal Printer Preview Modal */}
    {showPreview && (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px'
      }}
      onClick={() => setShowPreview(false)}
      >
        <div style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '24px',
          maxWidth: '500px',
          maxHeight: '90vh',
          overflow: 'auto',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
          position: 'relative'
        }}
        onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => setShowPreview(false)}
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
            }}
          >
            <X size={18} />
          </button>

          <h2 style={{
            fontSize: '1.5rem',
            fontWeight: '700',
            marginBottom: '20px',
            color: '#1e293b',
            textAlign: 'center'
          }}>
            Print Preview
          </h2>

          <div style={{
            width: '300px',
            margin: '0 auto',
            padding: '20px',
            backgroundColor: '#ffffff',
            border: '2px dashed #cbd5e1',
            borderRadius: '8px',
            fontFamily: 'Courier New, monospace',
            fontSize: '14px',
            lineHeight: '1.6'
          }}>
            <div style={{ textAlign: 'center', marginBottom: '16px', borderBottom: '2px solid #000', paddingBottom: '12px' }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '4px' }}>கோபி மொய்நெட்</div>
              {functionData && (
                <div style={{ fontSize: '14px', marginBottom: '4px' }}>{functionData.name}</div>
              )}
              <div style={{ fontSize: '12px' }}>DENOMINATION REPORT</div>
              <div style={{ fontSize: '11px', marginTop: '4px' }}>
                {new Date().toLocaleString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </div>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontWeight: 'bold', marginBottom: '8px', borderBottom: '1px solid #000', paddingBottom: '4px' }}>
                DENOMINATIONS
              </div>
              {denominationOrder.map((key) => {
                const count = Number(denominations[key] || 0);
                if (count === 0) return null;
                
                const isSpecial = key === 'coins' || key === 'gpay';
                const label = key === 'coins' ? 'Coins' : key === 'gpay' ? 'GPay' : 'Rs.' + key;
                const value = isSpecial ? count : parseInt(key) * count;
                
                return (
                  <div key={key} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span>{label} x {count}</span>
                    <span>Rs.{value.toFixed(2)}</span>
                  </div>
                );
              })}
            </div>

            <div style={{ borderTop: '2px solid #000', paddingTop: '8px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 'bold' }}>
                <span>TOTAL:</span>
                <span>Rs.{calculatedTotal.toFixed(2)}</span>
              </div>
            </div>

            <div style={{ 
              textAlign: 'center', 
              fontSize: '11px', 
              marginTop: '16px',
              paddingTop: '12px',
              borderTop: '2px solid #000'
            }}>
              <div>Thank You!</div>
            </div>
          </div>

          <div style={{
            display: 'flex',
            gap: '12px',
            marginTop: '24px',
            justifyContent: 'center'
          }}>
            <button
              onClick={printDenomination}
              style={{
                padding: '12px 24px',
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
              }}
            >
              <Printer size={18} />
              Print Now
            </button>
            <button
              onClick={() => setShowPreview(false)}
              style={{
                padding: '12px 24px',
                background: '#f1f5f9',
                color: '#334155',
                border: '2px solid #e2e8f0',
                borderRadius: '10px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '14px'
              }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    )}
  </>
  );
}

export default DenominationCalculator;
