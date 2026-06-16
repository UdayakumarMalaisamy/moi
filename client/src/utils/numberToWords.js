// Convert number to words in English
export function numberToWordsEnglish(num) {
  if (num === 0) return 'Zero';
  
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  
  function convertLessThanThousand(n) {
    if (n === 0) return '';
    
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    if (n < 100) {
      const ten = Math.floor(n / 10);
      const one = n % 10;
      return tens[ten] + (one ? ' ' + ones[one] : '');
    }
    
    const hundred = Math.floor(n / 100);
    const rest = n % 100;
    return ones[hundred] + ' Hundred' + (rest ? ' ' + convertLessThanThousand(rest) : '');
  }
  
  if (num < 1000) return convertLessThanThousand(num);
  
  // Indian numbering system: Crore, Lakh, Thousand
  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const remainder = num % 1000;
  
  let result = '';
  
  if (crore > 0) {
    result += convertLessThanThousand(crore) + ' Crore ';
  }
  if (lakh > 0) {
    result += convertLessThanThousand(lakh) + ' Lakh ';
  }
  if (thousand > 0) {
    result += convertLessThanThousand(thousand) + ' Thousand ';
  }
  if (remainder > 0) {
    result += convertLessThanThousand(remainder);
  }
  
  return result.trim();
}

// Convert number to words in Tamil
export function numberToWordsTamil(num) {
  if (num === 0) return 'பூஜ்யம்';
  
  const ones = ['', 'ஒரு', 'இரண்டு', 'மூன்று', 'நான்கு', 'ஐந்து', 'ஆறு', 'ஏழு', 'எட்டு', 'ஒன்பது'];
  const tens = ['', 'பத்து', 'இருபது', 'முப்பது', 'நாற்பது', 'ஐம்பது', 'அறுபது', 'எழுபது', 'எண்பது', 'தொண்ணூறு'];
  const teens = ['பத்து', 'பதினொன்று', 'பன்னிரண்டு', 'பதின்மூன்று', 'பதினான்கு', 'பதினைந்து', 'பதினாறு', 'பதினேழு', 'பதினெட்டு', 'பத்தொன்பது'];
  
  function convertLessThanHundred(n) {
    if (n === 0) return '';
    if (n < 10) return ones[n];
    if (n >= 10 && n < 20) return teens[n - 10];
    
    const ten = Math.floor(n / 10);
    const one = n % 10;
    return tens[ten] + (one ? ' ' + ones[one] : '');
  }
  
  function convertLessThanThousand(n) {
    if (n === 0) return '';
    if (n < 100) return convertLessThanHundred(n);
    
    const hundred = Math.floor(n / 100);
    const rest = n % 100;
    return ones[hundred] + ' நூறு' + (rest ? ' ' + convertLessThanHundred(rest) : '');
  }
  
  if (num < 1000) return convertLessThanThousand(num);
  
  // Indian numbering system
  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const remainder = num % 1000;
  
  let result = '';
  
  if (crore > 0) {
    result += convertLessThanThousand(crore) + ' கோடி ';
  }
  if (lakh > 0) {
    result += convertLessThanThousand(lakh) + ' லட்சம் ';
  }
  if (thousand > 0) {
    result += convertLessThanThousand(thousand) + ' ஆயிரம் ';
  }
  if (remainder > 0) {
    result += convertLessThanThousand(remainder);
  }
  
  return result.trim();
}

// Format amount with decimal handling
export function amountToWords(amount) {
  const rupees = Math.floor(amount);
  const paise = Math.round((amount - rupees) * 100);
  
  let tamilWords = numberToWordsTamil(rupees) + ' ரூபாய்';
  let englishWords = numberToWordsEnglish(rupees) + ' Rupees';
  
  if (paise > 0) {
    tamilWords += ' ' + numberToWordsTamil(paise) + ' பைசா';
    englishWords += ' and ' + numberToWordsEnglish(paise) + ' Paise';
  }
  
  return { tamil: tamilWords, english: englishWords };
}
