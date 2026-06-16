import { useState } from 'react';
import TransliterateButton from '../components/TransliterateButton';

function TestTransliterate() {
  const [text, setText] = useState('');

  return (
    <div style={{ padding: '40px', maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '20px' }}>Test Transliteration</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
          English to Tamil:
        </label>
        <TransliterateButton 
          value={text} 
          onChange={setText}
          placeholder="Type in English (e.g., vanakkam)"
        />
      </div>

      <div style={{ 
        padding: '16px', 
        backgroundColor: '#f7fafc', 
        borderRadius: '8px',
        marginTop: '20px'
      }}>
        <h3 style={{ marginBottom: '12px', fontSize: '14px', color: '#666' }}>
          Result:
        </h3>
        <div style={{ 
          fontSize: '24px', 
          fontWeight: '500',
          minHeight: '40px',
          color: text ? '#000' : '#ccc'
        }}>
          {text || 'Tamil text will appear here...'}
        </div>
      </div>

      <div style={{ 
        marginTop: '30px', 
        padding: '16px', 
        backgroundColor: '#edf2f7',
        borderRadius: '8px'
      }}>
        <h3 style={{ marginBottom: '12px', fontSize: '14px', fontWeight: '600' }}>
          Try these examples:
        </h3>
        <ul style={{ margin: 0, paddingLeft: '20px' }}>
          <li>vanakkam → வணக்கம்</li>
          <li>nandri → நன்றி</li>
          <li>amma → அம்மா</li>
          <li>appa → அப்பா</li>
          <li>tamil → தமிழ்</li>
        </ul>
      </div>
    </div>
  );
}

export default TestTransliterate;
