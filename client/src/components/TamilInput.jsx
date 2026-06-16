import { useState, useEffect, useRef, forwardRef } from 'react';
import { transliterateToTamil } from '../utils/tamilTransliterate';
import { baminiToUnicode } from '../utils/baminiTransliterate';


const TamilInput = forwardRef(({ 
  value, 
  onChange, 
  onFocus, 
  onBlur,
  onKeyDown,
  className, 
  placeholder,
  disabled = false,
  name,
  mode = 'english', // 'english', 'bamini', or 'transliterate'
  uppercaseEnglish = false, // Convert English letters to uppercase
  ...props 
}, ref) => {
  const [englishBuffer, setEnglishBuffer] = useState('');
  const [bufferStartPos, setBufferStartPos] = useState(0);
  const internalRef = useRef(null);
  const inputRef = ref || internalRef;
  const typingTimeoutRef = useRef(null);
  const lastValueRef = useRef(value);
  const preventSyncRef = useRef(false);

  // Sync value only when changed externally (not from our own updates)
  useEffect(() => {
    if (!preventSyncRef.current && inputRef.current && lastValueRef.current !== value) {
      inputRef.current.value = value;
      lastValueRef.current = value;
    }
    preventSyncRef.current = false;
  }, [value]);

  useEffect(() => {
    // Auto-convert after delay (800ms)
    if (englishBuffer) {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      const delay = 800;
      
      typingTimeoutRef.current = setTimeout(() => {
        convertBuffer();
      }, delay);
    }
    
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [englishBuffer, mode]);

  const convertBuffer = async () => {
    if (!englishBuffer || !inputRef.current) return;
    
    // If mode is 'plain', don't convert - just keep English
    if (mode === 'plain') {
      setEnglishBuffer('');
      setBufferStartPos(0);
      return;
    }
    
    const input = inputRef.current;
    const currentValue = input.value;
    
    let tamilText;
    
    // Convert the buffer to Tamil based on mode
    if (mode === 'bamini') {
      tamilText = baminiToUnicode(englishBuffer);
    } else {
      tamilText = transliterateToTamil(englishBuffer);
    }
    
    // Build new value with Tamil text at the correct position
    const before = currentValue.substring(0, bufferStartPos);
    const after = currentValue.substring(bufferStartPos + englishBuffer.length);
    const newValue = before + tamilText + after;
    
    // Calculate new cursor position
    const newCursorPos = bufferStartPos + tamilText.length;
    
    // Update DOM directly
    input.value = newValue;
    input.setSelectionRange(newCursorPos, newCursorPos);
    
    // Update parent
    preventSyncRef.current = true;
    lastValueRef.current = newValue;
    onChange(newValue);
    
    // Clear buffer
    setEnglishBuffer('');
    setBufferStartPos(0);
  };

  const handleInput = (e) => {
    const input = e.target;
    const newValue = input.value;
    const cursorPos = input.selectionStart;
    const oldValue = lastValueRef.current;
    
    // Plain mode: No conversion, no buffer - just pass through
    if (mode === 'plain') {
      preventSyncRef.current = true;
      lastValueRef.current = newValue;
      onChange(newValue);
      return;
    }
    
    // Bamini mode: Convert instantly, no buffer
    if (mode === 'bamini') {
      if (newValue.length > oldValue.length) {
        const diff = newValue.length - oldValue.length;
        const insertPos = cursorPos - diff;
        const newChars = newValue.substring(insertPos, cursorPos);
        
        // Convert immediately to Tamil (check if it's a typeable character)
        const tamilChar = baminiToUnicode(newChars);
        
        // Only convert if the result is different (means it was mapped)
        if (tamilChar !== newChars) {
          const before = newValue.substring(0, insertPos);
          const after = newValue.substring(cursorPos);
          const convertedValue = before + tamilChar + after;
          const newCursorPos = insertPos + tamilChar.length;
          
          input.value = convertedValue;
          input.setSelectionRange(newCursorPos, newCursorPos);
          
          preventSyncRef.current = true;
          lastValueRef.current = convertedValue;
          onChange(convertedValue);
          return;
        }
      }
      
      // For non-English or deletion, just update normally
      preventSyncRef.current = true;
      lastValueRef.current = newValue;
      onChange(newValue);
      return;
    }
    
    // English and Google mode: Use buffer system
    // Detect what changed
    if (newValue.length > oldValue.length) {
      // User added text
      const diff = newValue.length - oldValue.length;
      const insertPos = cursorPos - diff;
      const newChars = newValue.substring(insertPos, cursorPos);
      const isEnglish = /^[a-zA-Z\s]+$/.test(newChars);
      
      if (isEnglish) {
        // Start or continue English buffer
        if (!englishBuffer) {
          // Starting new buffer at insert position
          setBufferStartPos(insertPos);
          setEnglishBuffer(newChars);
        } else {
          // Check if typing continues from where buffer is
          const expectedPos = bufferStartPos + englishBuffer.length;
          if (insertPos === expectedPos) {
            // Continuing the buffer
            setEnglishBuffer(prev => prev + newChars);
          } else {
            // Typing somewhere else, convert old buffer first
            convertBuffer();
            // Start new buffer
            setTimeout(() => {
              setBufferStartPos(insertPos);
              setEnglishBuffer(newChars);
            }, 10);
          }
        }
      } else {
        // Non-English character, convert buffer if exists
        if (englishBuffer) {
          convertBuffer();
          return; // Don't update parent yet, convertBuffer will do it
        }
      }
    } else if (newValue.length < oldValue.length) {
      // User deleted text
      if (englishBuffer) {
        // Check if deletion is within buffer range
        const bufferEnd = bufferStartPos + englishBuffer.length;
        if (cursorPos >= bufferStartPos && cursorPos <= bufferEnd) {
          // Deleting within buffer
          const newBufferLength = cursorPos - bufferStartPos;
          setEnglishBuffer(englishBuffer.substring(0, newBufferLength));
        } else {
          // Deleting outside buffer, clear it
          setEnglishBuffer('');
          setBufferStartPos(0);
        }
      }
    }
    
    // Update parent
    preventSyncRef.current = true;
    lastValueRef.current = newValue;
    onChange(newValue);
  };

  const handleKeyDown = async (e) => {
    // Handle Ctrl+A (Select All)
    if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
      return;
    }
    
    // Pass arrow keys to parent for suggestion navigation
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (onKeyDown) {
        onKeyDown(e);
      }
      return;
    }
    
    if (e.key === 'Enter') {
      e.preventDefault();
      
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      if (englishBuffer) {
        await convertBuffer();
      }
      
      if (onKeyDown) {
        setTimeout(() => onKeyDown(e), 10);
      }
    } else if (e.key === ' ') {
      e.preventDefault();
      
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      const input = inputRef.current;
      const cursorPos = input.selectionStart;
      
      if (englishBuffer) {
        const currentValue = input.value;
        
        let tamilText;
        if (mode === 'bamini') {
          tamilText = baminiToUnicode(englishBuffer);
        } else {
          tamilText = transliterateToTamil(englishBuffer);
        }
        
        const before = currentValue.substring(0, bufferStartPos);
        const after = currentValue.substring(bufferStartPos + englishBuffer.length);
        const newValue = before + tamilText + ' ' + after;
        const newCursorPos = bufferStartPos + tamilText.length + 1;
        
        input.value = newValue;
        input.setSelectionRange(newCursorPos, newCursorPos);
        
        preventSyncRef.current = true;
        lastValueRef.current = newValue;
        onChange(newValue);
        setEnglishBuffer('');
        setBufferStartPos(0);
      } else {
        const currentValue = input.value;
        const before = currentValue.substring(0, cursorPos);
        const after = currentValue.substring(cursorPos);
        const newValue = before + ' ' + after;
        
        input.value = newValue;
        input.setSelectionRange(cursorPos + 1, cursorPos + 1);
        
        preventSyncRef.current = true;
        lastValueRef.current = newValue;
        onChange(newValue);
      }
    }
  };

  const handleBlur = async () => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    if (englishBuffer) {
      await convertBuffer();
    }
    
    setTimeout(() => {
      if (onBlur) onBlur();
    }, 200);
  };

  // Transliterate mode removed - only english, bamini, and plain modes supported
  
  // If mode is 'plain', use regular input with no conversion
  if (mode === 'plain') {
    return (
      <input
        ref={inputRef}
        type="text"
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        onBlur={onBlur}
        className={className}
        placeholder={placeholder}
        disabled={disabled}
        style={{
          caretColor: '#1e3a8a',
          cursor: 'text',
          pointerEvents: 'auto',
          position: 'relative',
          zIndex: 10,
          ...props.style
        }}
        {...props}
      />
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%', pointerEvents: 'auto' }}>
      {/* Transliteration preview - shows ABOVE the input */}
      {englishBuffer && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: 0,
            right: 0,
            backgroundColor: '#f0fdf4',
            border: '1px solid #86efac',
            borderRadius: '0.5rem',
            padding: '0.75rem',
            marginBottom: '0.5rem',
            zIndex: 1000,
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            pointerEvents: 'none'
          }}
        >
          <div>
            <div style={{ 
              fontSize: '1.25rem', 
              fontWeight: '600',
              color: '#059669',
              marginBottom: '0.25rem'
            }}>
              {transliterateToTamil(englishBuffer)}
            </div>
            <div style={{ 
              fontSize: '0.75rem', 
              color: '#6b7280'
            }}>
              ({mode === 'bamini' ? 'Bamini' : 'English→Tamil'}) • Space/Enter to insert • ({englishBuffer})
            </div>
          </div>
        </div>
      )}
      
      {/* DEBUG FIX: Added explicit pointer-events and z-index to ensure input is clickable */}
      <input
        ref={inputRef}
        type="text"
        name={name}
        defaultValue={value}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onFocus={onFocus}
        onBlur={handleBlur}
        className={className}
        placeholder={placeholder}
        disabled={disabled}
        style={{
          caretColor: '#1e3a8a',
          cursor: 'text',
          pointerEvents: 'auto',
          position: 'relative',
          zIndex: 10,
          ...props.style
        }}
        {...props}
      />
      
      {/* Auto-suggestions will appear BELOW the input (handled by parent component) */}
    </div>
  );
});

TamilInput.displayName = 'TamilInput';

export default TamilInput;
