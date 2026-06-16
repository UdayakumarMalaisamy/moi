import { useState, useEffect } from 'react';
import { Calculator, TrendingUp, Wallet } from 'lucide-react';
import DenominationCalculator from '../components/DenominationCalculator';
import { functionAPI } from '../services/api';

function DenominationPage() {
  const [targetAmount, setTargetAmount] = useState(() => {
    const saved = localStorage.getItem('targetAmount');
    return saved ? parseFloat(saved) : 0;
  });
  
  const [functionData, setFunctionData] = useState(null);

  useEffect(() => {
    loadCurrentFunction();
  }, []);

  const loadCurrentFunction = async () => {
    try {
      const selectedFunction = localStorage.getItem('selectedFunction');
      if (selectedFunction) {
        const res = await functionAPI.getById(selectedFunction);
        setFunctionData(res.data);
      }
    } catch (err) {
      console.error('Error loading function:', err);
    }
  };

  const handleTargetAmountChange = (value) => {
    setTargetAmount(value);
    localStorage.setItem('targetAmount', value.toString());
  };

  return (
    <div style={{
      height: 'calc(100vh - 5rem)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)'
    }}>
      {/* Compact Header */}
      <div style={{
        marginBottom: '1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
        padding: '0 0.5rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
            padding: '10px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
          }}>
            <Calculator size={24} color="white" />
          </div>
          <div>
            <h1 style={{
              fontSize: '1.5rem',
              fontWeight: '800',
              color: '#1e293b',
              margin: 0,
              lineHeight: 1.2
            }}>
              Denomination Calculator
            </h1>
            <p style={{ color: '#475569', fontSize: '13px', margin: 0 }}>
              Calculate cash breakdown
            </p>
          </div>
        </div>
        
        {functionData && (
          <div style={{
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '10px',
            fontWeight: '600',
            fontSize: '13px',
            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <Wallet size={16} />
            {functionData.name}
          </div>
        )}
      </div>

      {/* Single Column Layout */}
      <div style={{
        flex: 1,
        minHeight: 0,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem'
      }}>
        {/* Target Amount - Compact */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '1rem',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
          flexShrink: 0,
          display: 'grid',
          gridTemplateColumns: '1fr auto auto',
          gap: '1rem',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <TrendingUp size={20} color="#3b82f6" />
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '12px', color: '#475569', fontWeight: '600', display: 'block', marginBottom: '4px' }}>
                TARGET AMOUNT
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={targetAmount || ''}
                onChange={(e) => handleTargetAmountChange(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
                style={{
                  fontSize: '1.75rem',
                  fontWeight: '800',
                  border: 'none',
                  outline: 'none',
                  width: '100%',
                  color: '#1e293b',
                  background: 'transparent'
                }}
              />
            </div>
          </div>
          
          <div style={{
            background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
            color: 'white',
            padding: '12px 20px',
            borderRadius: '12px',
            textAlign: 'center',
            minWidth: '180px'
          }}>
            <div style={{ fontSize: '11px', opacity: 0.9, marginBottom: '4px', fontWeight: '600' }}>CURRENT TARGET</div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', letterSpacing: '-0.5px' }}>
              ₹{targetAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <button
            onClick={() => handleTargetAmountChange(0)}
            style={{
              padding: '12px 20px',
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              color: 'white',
              fontWeight: '600',
              fontSize: '13px',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
              whiteSpace: 'nowrap'
            }}
            onMouseOver={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 16px rgba(239, 68, 68, 0.4)';
            }}
            onMouseOut={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)';
            }}
          >
            Reset
          </button>
        </div>

        {/* Denomination Calculator - Full Width */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '1.25rem',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <DenominationCalculator totalAmount={targetAmount} functionData={functionData} />
        </div>
      </div>
    </div>
  );
}

export default DenominationPage;
