// Offline Tamil Transliteration - Phonetic mapping
const tamilMap = {
  // Vowels
  'a': 'அ', 'aa': 'ஆ', 'A': 'ஆ',
  'i': 'இ', 'ii': 'ஈ', 'I': 'ஈ', 'ee': 'ஈ',
  'u': 'உ', 'uu': 'ஊ', 'U': 'ஊ', 'oo': 'ஊ',
  'e': 'எ', 'E': 'ஏ',
  'ai': 'ஐ',
  'o': 'ஒ', 'O': 'ஓ',
  'au': 'ஔ',
  
  // Consonants with vowels
  'ka': 'க', 'kaa': 'கா', 'ki': 'கி', 'kii': 'கீ', 'ku': 'கு', 'kuu': 'கூ',
  'ke': 'கெ', 'kE': 'கே','kae': 'கே', 'kai': 'கை', 'ko': 'கொ', 'kO': 'கோ','koo': 'கோ', 'kow': 'கௌ','gow': 'கௌ',
  
  'nga': 'ங', 'ngaa': 'ஙா', 'ngi': 'ஙி', 'ngii': 'ஙீ', 'ngu': 'ஙு', 'nguu': 'ஙூ',
  'nge': 'ஙெ', 'ngE': 'ஙே', 'ngai': 'ஙை', 'ngo': 'ஙொ', 'ngO': 'ஙோ', 'ngau': 'ஙௌ',
  
  'cha': 'ச', 'chaa': 'சா', 'chi': 'சி', 'chii': 'சீ', 'chu': 'சு', 'chuu': 'சூ',
  'che': 'செ', 'chE': 'சே','chae': 'சே', 'chai': 'சை', 'cho': 'சொ', 'chO': 'சோ','choo': 'சோ', 'chau': 'சௌ',
  
  'ja': 'ஜ', 'jaa': 'ஜா', 'ji': 'ஜி', 'jii': 'ஜீ', 'ju': 'ஜு', 'juu': 'ஜூ',
  'je': 'ஜெ', 'jE': 'ஜே','jee': 'ஜே', 'jai': 'ஜை', 'jo': 'ஜொ', 'jO': 'ஜோ','joo': 'ஜோ', 'jau': 'ஜௌ',
  
  'nya': 'ஞ', 'nyaa': 'ஞா', 'nyi': 'ஞி', 'nyii': 'ஞீ', 'nyu': 'ஞு', 'nyuu': 'ஞூ',
  'nye': 'ஞெ', 'nyE': 'ஞே', 'nyai': 'ஞை', 'nyo': 'ஞொ', 'nyO': 'ஞோ', 'nyau': 'ஞௌ',
  
  // ட alternatives: ta, Ta, da
  'taa': 'டா', 'tA': 'டா', 'tii': 'டீ', 'tI': 'டீ', 'tuu': 'டூ', 'tU': 'டூ',
  'tae': 'டே', 'tE': 'டே', 'tai': 'டை', 'tau': 'டௌ', 'tO': 'டோ',
  'ta': 'ட', 'ti': 'டி', 'tu': 'டு', 'te': 'டெ', 'to': 'டொ',
  'Taa': 'டா', 'TA': 'டா', 'Tii': 'டீ', 'TI': 'டீ', 'Tuu': 'டூ', 'TU': 'டூ',
  'Tae': 'டே', 'TE': 'டே', 'Tai': 'டை', 'Tau': 'டௌ', 'TO': 'டோ',
  'Ta': 'ட', 'Ti': 'டி', 'Tu': 'டு', 'Te': 'டெ', 'To': 'டொ',
  'daa': 'டா', 'dA': 'டா', 'dii': 'டீ', 'dI': 'டீ', 'duu': 'டூ', 'dU': 'டூ',
  'dae': 'டே', 'dE': 'டே', 'dai': 'டை', 'dau': 'டௌ', 'dO': 'டோ',
  'da': 'ட', 'di': 'டி', 'du': 'டு', 'de': 'டெ', 'do': 'டொ',
  
  'Na': 'ண', 'Naa': 'ணா', 'Ni': 'ணி', 'Nii': 'ணீ', 'Nu': 'ணு', 'Nuu': 'ணூ',
  'Ne': 'ணெ', 'NE': 'ணே', 'Nai': 'ணை', 'No': 'ணொ', 'NO': 'ணோ', 'Nau': 'ணௌ',
  
  'nha': 'ந', 'nhaa': 'நா', 'nhi': 'நி', 'nhii': 'நீ', 'nhu': 'நு', 'nhuu': 'நூ',
  'nhe': 'நெ', 'nhE': 'நே', 'nhai': 'நை', 'nho': 'நொ', 'nhO': 'நோ', 'nhau': 'நௌ',
  
  // த alternatives: tha, dha
  'thaa': 'தா', 'thA': 'தா', 'thii': 'தீ', 'thI': 'தீ', 'thuu': 'தூ', 'thU': 'தூ',
  'thae': 'தே', 'thE': 'தே', 'thai': 'தை', 'thau': 'தௌ', 'thO': 'தோ',
  'tha': 'த', 'thi': 'தி', 'thu': 'து', 'the': 'தெ', 'tho': 'தொ',
  'dhaa': 'தா', 'dhii': 'தீ', 'dhuu': 'தூ', 'dhE': 'தே', 'dhai': 'தை', 'dhO': 'தோ',
  'dha': 'த', 'dhi': 'தி', 'dhu': 'து', 'dhe': 'தெ', 'dho': 'தொ',
  
  'na': 'ன', 'naa': 'னா', 'ni': 'னி', 'nii': 'னீ', 'nu': 'னு', 'nuu': 'னூ',
  'ne': 'னெ', 'nE': 'னே','nae': 'னே', 'nai': 'னை', 'no': 'னொ', 'nO': 'னோ','noo': 'னோ', 'nau': 'னௌ',
  
  'pa': 'ப', 'paa': 'பா', 'pi': 'பி', 'pii': 'பீ', 'pu': 'பு', 'puu': 'பூ',
  'pe': 'பெ', 'pE': 'பே','pae': 'பே', 'pai': 'பை', 'po': 'பொ', 'pO': 'போ','poo': 'போ', 'pau': 'பௌ',
  
  'ma': 'ம', 'maa': 'மா', 'mi': 'மி', 'mii': 'மீ', 'mu': 'மு', 'muu': 'மூ','mU': 'மூ',
  'me': 'மெ', 'mE': 'மே','mae': 'மே', 'mai': 'மை', 'mo': 'மொ', 'mO': 'மோ','moo': 'மோ', 'mau': 'மௌ',
  
  'ya': 'ய', 'yaa': 'யா', 'yi': 'யி', 'yii': 'யீ', 'yu': 'யு', 'yuu': 'யூ',
  'ye': 'யெ', 'yE': 'யே','yae': 'யே', 'yai': 'யை', 'yo': 'யொ', 'yO': 'யோ','yoo': 'யோ', 'yau': 'யௌ',
  
  'ra': 'ர', 'raa': 'ரா', 'ri': 'ரி', 'rii': 'ரீ', 'ru': 'ரு', 'ruu': 'ரூ',
  're': 'ரெ', 'rE': 'ரே', 'rai': 'ரை', 'ro': 'ரொ', 'rO': 'ரோ','roo': 'ரோ', 'rau': 'ரௌ',
  
  'la': 'ல', 'laa': 'லா', 'li': 'லி', 'lii': 'லீ', 'lu': 'லு', 'luu': 'லூ',
  'le': 'லெ', 'lE': 'லே','lae': 'லே', 'lai': 'லை', 'lo': 'லொ', 'lO': 'லோ','loo': 'லோ', 'lau': 'லௌ',
  
  'va': 'வ', 'vaa': 'வா', 'vi': 'வி', 'vii': 'வீ', 'vu': 'வு', 'vuu': 'வூ',
  've': 'வெ', 'vE': 'வே','vae': 'வே', 'vai': 'வை', 'vo': 'வொ', 'vO': 'வோ','voo': 'வோ', 'vau': 'வௌ',
  
  'wa': 'வ', 'waa': 'வா', 'wi': 'வி', 'wii': 'வீ', 'wu': 'வு', 'wuu': 'வூ',
  'we': 'வெ', 'wE': 'வே','wae': 'வே', 'wai': 'வை', 'wo': 'வொ', 'wO': 'வோ','woo': 'வோ', 'wau': 'வௌ',
  
  'zha': 'ழ', 'zhaa': 'ழா','za': 'ழ', 'zaa': 'ழா', 'zhi': 'ழி', 'zhii': 'ழீ', 'zhu': 'ழு', 'zhuu': 'ழூ',
  'zhe': 'ழெ', 'zhE': 'ழே','zhae': 'ழே', 'zhai': 'ழை', 'zho': 'ழொ', 'zhO': 'ழோ','zhoo': 'ழோ', 'zhau': 'ழௌ',
  
  'La': 'ள', 'Laa': 'ளா', 'Li': 'ளி', 'Lii': 'ளீ', 'Lu': 'ளு', 'Luu': 'ளூ',
  'Le': 'ளெ', 'LE': 'ளே','Lae': 'ளே', 'Lai': 'ளை', 'Lo': 'ளொ', 'LO': 'ளோ','Loo': 'ளோ', 'Lau': 'ளௌ',
  
  'Ra': 'ற', 'Raa': 'றா', 'Ri': 'றி', 'Rii': 'றீ', 'Ru': 'று', 'Ruu': 'றூ',
  'Re': 'றெ', 'RE': 'றே','Rae': 'றே', 'Rai': 'றை', 'Ro': 'றொ', 'RO': 'றோ','Roo': 'றோ', 'Rau': 'றௌ',
  
  'sa': 'ச', 'saa': 'சா', 'si': 'சி', 'sii': 'சீ' ,'sI': 'சீ', 'su': 'சு', 'suu': 'சூ',
  'se': 'செ', 'sE': 'சே','sae': 'சே', 'sai': 'சை', 'so': 'சொ', 'sO': 'சோ', 'sau': 'சௌ', 'sow': 'சௌ',

  'Sa': 'ஸ', 'Saa': 'ஸா', 'Si': 'ஸி', 'Sii': 'ஸீ', 'Su': 'ஸு', 'Suu': 'ஸூ',
  'Se': 'ஸெ', 'SE': 'ஸே', 'Sai': 'ஸை', 'So': 'ஸொ', 'SO': 'ஸோ','Soo': 'ஸோ', 'Sau': 'ஸௌ',
  
  'sha': 'ஷ', 'shaa': 'ஷா', 'shi': 'ஷி', 'shii': 'ஷீ', 'shu': 'ஷு', 'shuu': 'ஷூ',
  'she': 'ஷெ', 'shE': 'ஷே', 'shai': 'ஷை', 'sho': 'ஷொ', 'shO': 'ஷோ', 'shau': 'ஷௌ',
  
  // Sri/Shri
  'sri': 'ஸ்ரீ', 'shri': 'ஸ்ரீ', 'sree': 'ஸ்ரீ', 'shree': 'ஸ்ரீ',
  
  'ha': 'ஹ', 'haa': 'ஹா', 'hi': 'ஹி', 'hii': 'ஹீ', 'hu': 'ஹு', 'huu': 'ஹூ',
  'he': 'ஹெ', 'hE': 'ஹே', 'hai': 'ஹை', 'ho': 'ஹொ', 'hO': 'ஹோ', 'hau': 'ஹௌ',
  
  // Special characters
  'k': 'க்', 'ng': 'ங்', 'ch': 'ச்', 'j': 'ஜ்', 'ny': 'ஞ்', 'gn': 'ஞ்',
  't': 'ட்', 'd': 'ட்', 'N': 'ண்', 'nh': 'ந்', 'th': 'த்', 'dh': 'த்', 'n': 'ன்', 'p': 'ப்',
  'm': 'ம்', 'y': 'ய்', 'r': 'ர்', 'l': 'ல்', 'v': 'வ்',
  'w': 'வ்', 'z': 'ழ்', 'zh': 'ழ்', 'L': 'ள்', 'R': 'ற்', 's': 'ச்','S': 'ஸ்', 'sh': 'ஷ்', 'h': 'ஹ்',
  
  // Numbers
  '0': '0', '1': '1', '2': '2', '3': '3', '4': '4',
  '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
  
  // Common combinations
  'nna': 'ன்ன', 'nnaa': 'ன்னா', 'nni': 'ன்னி', 'nnii': 'ன்னீ',
  'nnu': 'ன்னு', 'nnuu': 'ன்னூ', 'nne': 'ன்னெ', 'nnE': 'ன்னே',
  'nnai': 'ன்னை', 'nno': 'ன்னொ', 'nnO': 'ன்னோ', 'nnau': 'ன்னௌ',
  
  'lla': 'ல்ல', 'llaa': 'ல்லா', 'lli': 'ல்லி', 'llii': 'ல்லீ',
  'llu': 'ல்லு', 'lluu': 'ல்லூ', 'lle': 'ல்லெ', 'llE': 'ல்லே',
  'llai': 'ல்லை', 'llo': 'ல்லொ', 'llO': 'ல்லோ', 'llau': 'ல்லௌ',
  
  'tta': 'ட்ட', 'ttaa': 'ட்டா', 'tti': 'ட்டி', 'di': 'டி', 'ttii': 'ட்டீ',
  'ttu': 'ட்டு', 'ttuu': 'ட்டூ', 'tte': 'ட்டெ', 'ttE': 'ட்டே',
  'ttai': 'ட்டை', 'tto': 'ட்டொ', 'ttO': 'ட்டோ', 'ttau': 'ட்டௌ',
  
  'kka': 'க்க', 'kkaa': 'க்கா', 'kki': 'க்கி', 'kkii': 'க்கீ',
  'kku': 'க்கு', 'kkuu': 'க்கூ', 'kke': 'க்கெ', 'kkE': 'க்கே',
  'kkai': 'க்கை', 'kko': 'க்கொ', 'kkO': 'க்கோ', 'kkau': 'க்கௌ',
  
  'ppa': 'ப்ப', 'ppaa': 'ப்பா', 'ppi': 'ப்பி', 'ppii': 'ப்பீ',
  'ppu': 'ப்பு', 'ppuu': 'ப்பூ', 'ppe': 'ப்பெ', 'ppE': 'ப்பே',
  'ppai': 'ப்பை', 'ppo': 'ப்பொ', 'ppO': 'ப்போ', 'ppau': 'ப்பௌ',

  'nth': 'ந்த்', 'nthi': 'ந்தி', 'ntha': 'ந்த'
};

// Common Tamil words for better transliteration
const commonWords = {
  'vanakkam': 'வணக்கம்',
  'nandri': 'நன்றி',
  'nanri': 'நன்றி',
  'annan': 'அண்ணன்',
  'akka': 'அக்கா',
  'amma': 'அம்மா',
  'appa': 'அப்பா',
  'thambi': 'தம்பி',
  'thangai': 'தங்கை',
  'kumar': 'குமார்',
  'raman': 'ராமன்',
  'krishnan': 'கிருஷ்ணன்',
  'krishna': 'கிருஷ்ணா',
  'lakshmi': 'லட்சுமி',
  'vishnu': 'விஷ்ணு',
  'murugan': 'முருகன்',
  'madurai': 'மதுரை',
  'nandhini': 'நந்தினி',
  'nanthini': 'நந்தினி',
  'chennai': 'சென்னை',
  'kovai': 'கோவை',
  'kumananthozhu': 'குமணன்தொழு',
  'koraiyuthu': 'கோரையூத்து',
  'salem': 'சேலம்',
  'sanjai': 'சஞ்சய்',
  'soundarya': 'சௌந்தர்யா',
  'trichy': 'திருச்சி',
  'nagar': 'நகர்',
  'puram': 'புரம்',
  'pattinam': 'பட்டினம்',
  
};

export function transliterateToTamil(text) {
  if (!text) return '';
  
  // Check if it's a common word first
  const lowerText = text.toLowerCase();
  if (commonWords[lowerText]) {
    return commonWords[lowerText];
  }
  
  let result = '';
  let i = 0;
  
  while (i < text.length) {
    let matched = false;
    
    // Try to match longest possible sequence (up to 4 characters)
    for (let len = 4; len >= 1; len--) {
      const substr = text.substring(i, i + len);
      
      if (tamilMap[substr]) {
        result += tamilMap[substr];
        i += len;
        matched = true;
        break;
      }
    }
    
    // If no match found, keep the original character
    if (!matched) {
      result += text[i];
      i++;
    }
  }
  
  return result;
}

export function isTamilCharacter(char) {
  const tamilRange = /[\u0B80-\u0BFF]/;
  return tamilRange.test(char);
}
