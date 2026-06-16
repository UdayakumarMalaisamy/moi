import { useState } from 'react';
import { transliterateAPI } from '../services/api';

const TransliterateButton = ({ value, onChange, placeholder = "Type in English (e.g., vanakkam)" }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTransliterate = async () => {
    // Validate input
    if (!value || value.trim() === '') {
      setError('Please enter some text');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await transliterateAPI.convert(value);
      
      if (response.data.success) {
        // Update the input with Tamil text
        onChange(response.data.tamilText);
      } else {
        setError('Failed to transliterate');
      }
    } catch (err) {
      console.error('Transliteration error:', err);
      setError(err.response?.data?.error || 'Failed to transliterate');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={{
            flex: 1,
            padding: '8px 12px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '14px'
          }}
        />
        <button
          onClick={handleTransliterate}
          disabled={loading || !value}
          style={{
            padding: '8px 16px',
            backgroundColor: loading ? '#ccc' : '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading || !value ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            whiteSpace: 'nowrap'
          }}
        >
          {loading ? 'Converting...' : 'Transliterate'}
        </button>
      </div>
      {error && (
        <div style={{ color: '#e53e3e', fontSize: '12px' }}>
          {error}
        </div>
      )}
    </div>
  );
};

export default TransliterateButton;
