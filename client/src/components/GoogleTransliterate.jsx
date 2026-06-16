import { forwardRef, useRef, useState, useEffect } from 'react';
import { ReactTransliterate } from 'react-transliterate';
import 'react-transliterate/dist/index.css';

const GoogleTransliterate = forwardRef(({ 
  value, 
  onChange, 
  onFocus, 
  onBlur,
  onKeyDown,
  className, 
  placeholder,
  disabled = false,
  name,
  uppercaseEnglish = false,
  ...props 
}, ref) => {
  const internalRef = useRef(null);
  const inputRef = ref || internalRef;

  const handleChange = (text) => {
    if (uppercaseEnglish) {
      // Convert English letters to uppercase, keep Tamil as is
      const uppercaseText = text.replace(/[a-z]/g, (char) => char.toUpperCase());
      onChange(uppercaseText);
    } else {
      onChange(text);
    }
  };

  const handleKeyDown = (e) => {
    // Handle Enter key for field navigation
    if (e.key === 'Enter') {
      e.preventDefault();
      
      // Close any open transliteration suggestions
      const suggestionBox = document.querySelector('.rtl-container');
      if (suggestionBox) {
        suggestionBox.style.display = 'none';
      }
      
      // Call parent's onKeyDown for field navigation
      if (onKeyDown) {
        onKeyDown(e);
      }
    } else if (onKeyDown) {
      // Pass other keys to parent
      onKeyDown(e);
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <ReactTransliterate
        value={value}
        onChangeText={handleChange}
        lang="ta"
        placeholder={placeholder}
        className={className}
        enabled={!disabled}
        onKeyDown={handleKeyDown}
        onFocus={onFocus}
        onBlur={onBlur}
        containerClassName="transliterate-wrapper"
        activeItemStyles={{
          backgroundColor: '#667eea',
          color: 'white'
        }}
        hideSuggestionBoxOnMobileDevices={false}
        hideSuggestionBoxBreakpoint={0}
        showCurrentWordAsLastSuggestion={true}
        offsetY={-10}
        maxOptions={5}
      />
    </div>
  );
});

GoogleTransliterate.displayName = 'GoogleTransliterate';

export default GoogleTransliterate;
