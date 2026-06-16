// Bamini Keyboard Layout to Unicode Tamil Converter
// Carefully mapped from the provided keyboard images

const baminiMap = {
  // ===== UNSHIFTED KEYS =====
  
  // Row 1 (Number row - Unshifted)
  '`': 'ஹ',
  '1': '1',
  '2': '2',
  '3': '3',
  '4': '4',
  '5': '5',
  '6': '6',
  '7': '7',
  '8': '8',
  '9': '9',
  '0': '0',
  '-': '-',
  '=': '=',
  
  // Row 2 (Q row - Unshifted)
  'q': 'ங',
  'w': 'ற',
  'e': 'ந',
  'r': 'ச',
  't': 'வ',
  'y': 'ல',
  'u': 'ர',
  'i': '', // empty in image
  'o': 'ழ',
  'p': 'ி',
  '[': 'ஜ',
  ']': 'ஸ',
  '\\': 'ஷ',
  
  // Row 3 (A row - Unshifted)
  'a': 'ய',
  's': 'ள',
  'd': 'ன',
  'f': 'க',
  'g': 'ப',
  'h': 'ா',
  'j': 'த',
  'k': 'ம',
  'l': 'ட',
  ';': '்',
  "'": 'ஷ',
  
  // Row 4 (Z row - Unshifted)
  'z': 'ண',
  'x': 'ஒ',
  'c': 'உ',
  'v': 'எ',
  'b': 'டி',
  'n': '', // empty in image
  'm': 'ஆ',
  ',': 'இ',
  '.': '.',
  '/': 'ஃ',
  
  // ===== SHIFTED KEYS =====
  
  // Row 1 (Number row - Shifted)
  '!': '!',
  '@': ';',
  '#': 'ஶ',
  '$': 'ஶ்ரீ',
  '%': 'ஜூ',
  '^': 'ரு',
  '&': 'ரூ',
  '*': '', // empty in image
  '(': '(',
  ')': ')',
  
  // Row 2 (Q row - Shifted)
  'Q': 'ஞ',
  'W': 'று',
  'E': 'நு',
  'R': 'சு',
  'T': 'வு',
  'Y': 'லு',
  'U': 'ரு',
  'I': 'ஐ',
  'O': 'ழு',
  'P': 'ீ',
  '{': 'ஷ',
  '}': 'ஸ',
  '|': 'ஷ',
  
  // Row 3 (A row - Shifted)
  'A': 'யு',
  'S': 'ளு',
  'D': 'னு',
  'F': 'கு',
  'G': 'பு',
  'H': 'ர்',
  'J': 'து',
  'K': 'மு',
  'L': 'டு',
  ':': ':',
  '"': '',
  
  // Row 4 (Z row - Shifted)
  'Z': 'ண',
  'X': 'ஒ',
  'C': 'ஊ',
  'V': 'ஏ',
  'B': 'டீ', // empty in image
  'N': '', // empty in image
  'M': 'ஆ',
  '<': 'ஈ',
  '>': '',
  '?': '?',
};

export function baminiToUnicode(text) {
  if (!text) return '';
  
  let result = '';
  
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    
    if (baminiMap[char] !== undefined) {
      result += baminiMap[char];
    } else {
      // Keep original character if no mapping found
      result += char;
    }
  }
  
  return result;
}

export default baminiToUnicode;
