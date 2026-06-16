import { useState, useEffect, useRef, useCallback, useMemo, memo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Banknote, Smartphone } from 'lucide-react';
import TamilInput from '../components/TamilInput';
import { functionAPI, entryAPI, reportAPI } from '../services/api';
import { printReceipt } from '../utils/thermalPrinter';

function EntryForm() {
  const { functionId } = useParams();
  const navigate = useNavigate();
  const [functionData, setFunctionData] = useState(null);
  const [allFunctions, setAllFunctions] = useState([]);
  const [currentFunctionId, setCurrentFunctionId] = useState(functionId || '');
  const [entries, setEntries] = useState([]);
  const [totalCollection, setTotalCollection] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [nameSuggestions, setNameSuggestions] = useState([]);
  const [villageSuggestions, setVillageSuggestions] = useState([]);
  const [businessSuggestions, setBusinessSuggestions] = useState([]);
  const [husbandBusinessSuggestions, setHusbandBusinessSuggestions] = useState([]);
  const [wifeBusinessSuggestions, setWifeBusinessSuggestions] = useState([]);
  const [relationSuggestions, setRelationSuggestions] = useState([]);
  const [phoneSuggestions, setPhoneSuggestions] = useState([]);
  const [selectedNameIndex, setSelectedNameIndex] = useState(-1);
  const [selectedVillageIndex, setSelectedVillageIndex] = useState(-1);
  const [selectedBusinessIndex, setSelectedBusinessIndex] = useState(-1);
  const [selectedHusbandBusinessIndex, setSelectedHusbandBusinessIndex] = useState(-1);
  const [selectedWifeBusinessIndex, setSelectedWifeBusinessIndex] = useState(-1);
  const [selectedRelationIndex, setSelectedRelationIndex] = useState(-1);
  const [selectedPhoneIndex, setSelectedPhoneIndex] = useState(-1);
  
  // DEBUG FIX: Add refs for debounce timers to prevent race conditions
  const husbandBusinessTimerRef = useRef(null);
  const wifeBusinessTimerRef = useRef(null);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [lastEntry, setLastEntry] = useState(null);
  const [editModal, setEditModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [inlineEditModal, setInlineEditModal] = useState(null);
  const [validationError, setValidationError] = useState(null);
  
  // Typing mode states
  const [typingMode, setTypingMode] = useState('english');
  const [activeField, setActiveField] = useState(null);
  const [villageInitialMode, setVillageInitialMode] = useState('english');
  const [initialMode, setInitialMode] = useState('english');
  const [husbandBusinessMode, setHusbandBusinessMode] = useState('english');
  const [wifeBusinessMode, setWifeBusinessMode] = useState('english');
  
  // Edit modal individual field modes
  const [editVillageInitialMode, setEditVillageInitialMode] = useState('english');
  const [editInitialMode, setEditInitialMode] = useState('english');
  const [editHusbandBusinessMode, setEditHusbandBusinessMode] = useState('english');
  const [editWifeBusinessMode, setEditWifeBusinessMode] = useState('english');
  const [editFocusedField, setEditFocusedField] = useState(null);
  
  // Refs for input fields
  const villageInitialRef = useRef(null);
  const initialRef = useRef(null);
  const husbandBusinessRef = useRef(null);
  const wifeBusinessRef = useRef(null);
  
  // Refs for edit modal fields
  const editVillageInitialRef = useRef(null);
  const editInitialRef = useRef(null);
  const editHusbandBusinessRef = useRef(null);
  const editWifeBusinessRef = useRef(null);
  const amountRef = useRef(null);
  
  const [formData, setFormData] = useState({
    phone: '',
    initial: '',
    name: '',
    villageInitial: '',
    village: '',
    husband_business: '',
    wife_business: '',
    relation: '',
    amount: '',
    payment_type: 'Cash'
  });
  const [inputMode, setInputMode] = useState('english'); // 'english', 'bamini', or 'transliterate'

  useEffect(() => {
    loadAllFunctions();
  }, []);

  useEffect(() => {
    if (currentFunctionId) {
      loadFunction();
      loadEntries();
    }
  }, [currentFunctionId]);

  const loadAllFunctions = async () => {
    try {
      const res = await functionAPI.getAll();
      // Sort functions by ID descending (most recent first)
      const sortedFunctions = res.data.sort((a, b) => b.id - a.id);
      setAllFunctions(sortedFunctions);
      
      // If no functionId in URL, load from localStorage or use first function (most recent)
      if (!functionId) {
        const savedFunction = localStorage.getItem('selectedFunction');
        if (savedFunction && sortedFunctions.find(f => f.id.toString() === savedFunction)) {
          setCurrentFunctionId(savedFunction);
        } else if (sortedFunctions.length > 0) {
          setCurrentFunctionId(sortedFunctions[0].id.toString());
        }
      } else {
        setCurrentFunctionId(functionId);
      }
    } catch (err) {
      console.error('Error loading functions:', err);
      console.error('Error details:', err.response);
      const errorMsg = err.response?.data?.error || err.message || 'Unknown error';
      alert(`Error loading functions: ${errorMsg}\n\nPlease check:\n1. Backend server is running (port 5000)\n2. Database file exists\n3. Check console for details`);
    }
  };

  const loadFunction = async () => {
    try {
      const res = await functionAPI.getById(currentFunctionId);
      setFunctionData(res.data);
      // Save current function to localStorage for Reports page
      localStorage.setItem('selectedFunction', currentFunctionId);
    } catch (err) {
      console.error('Error loading function:', err);
      console.error('Error details:', err.response);
      const errorMsg = err.response?.data?.error || err.message || 'Unknown error';
      alert(`Error loading function: ${errorMsg}\n\nFunction ID: ${currentFunctionId}\n\nPlease check:\n1. Function exists in database\n2. Backend server is running\n3. Check console for details`);
    }
  };

  const loadEntries = async () => {
    try {
      const res = await entryAPI.getAll(currentFunctionId);
      setEntries(res.data);
    } catch (err) {
      alert('Error loading entries');
    }
  };

  const handleFunctionChange = (e) => {
    const newFunctionId = e.target.value;
    setCurrentFunctionId(newFunctionId);
    navigate(`/entry/${newFunctionId}`);
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  useEffect(() => {
    const total = entries.reduce((sum, e) => sum + e.amount, 0);
    setTotalCollection(total);
  }, [entries]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // DEBUG FIX: F1-F4 keys now have dual functionality:
      // 1. If amount field is focused: Set quick amount (F1=1000, F2=2000, F3=3000, F4=4000)
      // 2. If toggle field is focused: Toggle English/Tamil mode
      if (e.key === 'F1' || e.key === 'F2' || e.key === 'F3' || e.key === 'F4') {
        e.preventDefault();
        e.stopPropagation();
        
        // Get the currently focused element
        const focusedElement = document.activeElement;
        const fieldName = focusedElement?.getAttribute('name');
        const placeholder = focusedElement?.getAttribute('placeholder');
        
        // Check if amount field is focused
        const isAmountField = fieldName === 'amount' || placeholder === 'Amount' || 
                             focusedElement === amountRef.current;
        
        if (isAmountField && !editModal) {
          // Job 1: Set quick amount
          let amount = 0;
          if (e.key === 'F1') amount = 1000;
          else if (e.key === 'F2') amount = 2000;
          else if (e.key === 'F3') amount = 3000;
          else if (e.key === 'F4') amount = 4000;
          
          setFormData(prev => ({...prev, amount: amount.toString()}));
          
          // Focus the amount field
          if (amountRef.current) {
            amountRef.current.focus();
          }
        } else {
          // Job 2: Toggle English/Tamil for fields with toggle button
          // Check if edit modal is open
          if (editModal) {
            // Toggle mode for edit modal fields
            if (fieldName === 'edit-villageInitial' || placeholder === 'Village Initial') {
              setEditFocusedField('villageInitial');
              setEditVillageInitialMode(prev => prev === 'english' ? 'tamil' : 'english');
            } else if (fieldName === 'edit-initial' || placeholder === 'Initial') {
              setEditFocusedField('initial');
              setEditInitialMode(prev => prev === 'english' ? 'tamil' : 'english');
            } else if (fieldName === 'edit-husband_business' || placeholder === 'Husband Business') {
              setEditFocusedField('husband_business');
              setEditHusbandBusinessMode(prev => prev === 'english' ? 'tamil' : 'english');
            } else if (fieldName === 'edit-wife_business' || placeholder === 'Wife Business') {
              setEditFocusedField('wife_business');
              setEditWifeBusinessMode(prev => prev === 'english' ? 'tamil' : 'english');
            }
          } else {
            // Toggle mode for main form fields
            if (fieldName === 'villageInitial') {
              setActiveField('villageInitial');
              setVillageInitialMode(prev => prev === 'english' ? 'tamil' : 'english');
            } else if (fieldName === 'initial') {
              setActiveField('initial');
              setInitialMode(prev => prev === 'english' ? 'tamil' : 'english');
            } else if (fieldName === 'husband_business') {
              setActiveField('husband_business');
              setHusbandBusinessMode(prev => prev === 'english' ? 'tamil' : 'english');
            } else if (fieldName === 'wife_business') {
              setActiveField('wife_business');
              setWifeBusinessMode(prev => prev === 'english' ? 'tamil' : 'english');
            }
          }
        }
        return;
      }
      
      // Check for tilde key (~) or backtick (`) - use keyCode for better compatibility
      if (e.key === '`' || e.key === '~' || e.keyCode === 192) {
        e.preventDefault();
        e.stopPropagation();
        
        // Get the currently focused element
        const focusedElement = document.activeElement;
        const fieldName = focusedElement?.getAttribute('name');
        const placeholder = focusedElement?.getAttribute('placeholder');
        
        // Check if edit modal is open
        if (editModal) {
          // Store which field was focused and toggle its mode
          if (fieldName === 'edit-villageInitial' || placeholder === 'Village Initial') {
            setEditFocusedField('villageInitial');
            setEditVillageInitialMode(prev => prev === 'english' ? 'tamil' : 'english');
          } else if (fieldName === 'edit-initial' || placeholder === 'Initial') {
            setEditFocusedField('initial');
            setEditInitialMode(prev => prev === 'english' ? 'tamil' : 'english');
          } else if (fieldName === 'edit-husband_business' || placeholder === 'Husband Business') {
            setEditFocusedField('husband_business');
            setEditHusbandBusinessMode(prev => prev === 'english' ? 'tamil' : 'english');
          } else if (fieldName === 'edit-wife_business' || placeholder === 'Wife Business') {
            setEditFocusedField('wife_business');
            setEditWifeBusinessMode(prev => prev === 'english' ? 'tamil' : 'english');
          }
        } else {
          // Toggle the mode for the currently focused field in main form
          // Check the actual focused element instead of relying on activeField state
          if (fieldName === 'villageInitial') {
            setActiveField('villageInitial');
            setVillageInitialMode(prev => prev === 'english' ? 'tamil' : 'english');
          } else if (fieldName === 'initial') {
            setActiveField('initial');
            setInitialMode(prev => prev === 'english' ? 'tamil' : 'english');
          } else if (fieldName === 'husband_business') {
            setActiveField('husband_business');
            setHusbandBusinessMode(prev => prev === 'english' ? 'tamil' : 'english');
          } else if (fieldName === 'wife_business') {
            setActiveField('wife_business');
            setWifeBusinessMode(prev => prev === 'english' ? 'tamil' : 'english');
          }
        }
      }
    };

    // Use capture phase to catch the event before it reaches input fields
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [editModal]);

  // Refocus field after mode change
  useEffect(() => {
    if (activeField === 'villageInitial' && villageInitialRef.current) {
      villageInitialRef.current.focus();
    }
  }, [villageInitialMode]);

  useEffect(() => {
    if (activeField === 'initial' && initialRef.current) {
      initialRef.current.focus();
    }
  }, [initialMode]);

  useEffect(() => {
    if (activeField === 'husband_business' && husbandBusinessRef.current) {
      husbandBusinessRef.current.focus();
    }
  }, [husbandBusinessMode]);

  useEffect(() => {
    if (activeField === 'wife_business' && wifeBusinessRef.current) {
      wifeBusinessRef.current.focus();
    }
  }, [wifeBusinessMode]);

  // Refocus edit modal fields after mode change - using refs like main form
  useEffect(() => {
    if (editFocusedField === 'villageInitial' && editVillageInitialRef.current) {
      // Use setTimeout to ensure DOM has updated after mode change
      setTimeout(() => {
        if (editVillageInitialRef.current) {
          // For TamilInput, the ref is forwarded to the input element
          const inputElement = editVillageInitialRef.current;
          if (inputElement && inputElement.focus) {
            inputElement.focus();
            // Move cursor to end of text
            const length = editModal?.villageInitial?.length || 0;
            inputElement.setSelectionRange(length, length);
          }
        }
      }, 0);
    }
  }, [editVillageInitialMode]);

  useEffect(() => {
    if (editFocusedField === 'initial' && editInitialRef.current) {
      // Use setTimeout to ensure DOM has updated after mode change
      setTimeout(() => {
        if (editInitialRef.current) {
          const inputElement = editInitialRef.current;
          if (inputElement && inputElement.focus) {
            inputElement.focus();
            // Move cursor to end of text
            const length = editModal?.initial?.length || 0;
            inputElement.setSelectionRange(length, length);
          }
        }
      }, 0);
    }
  }, [editInitialMode]);

  useEffect(() => {
    if (editFocusedField === 'husband_business' && editHusbandBusinessRef.current) {
      setTimeout(() => {
        if (editHusbandBusinessRef.current) {
          const inputElement = editHusbandBusinessRef.current;
          if (inputElement && inputElement.focus) {
            inputElement.focus();
            const length = editModal?.husband_business?.length || 0;
            inputElement.setSelectionRange(length, length);
          }
        }
      }, 0);
    }
  }, [editHusbandBusinessMode]);

  useEffect(() => {
    if (editFocusedField === 'wife_business' && editWifeBusinessRef.current) {
      setTimeout(() => {
        if (editWifeBusinessRef.current) {
          const inputElement = editWifeBusinessRef.current;
          if (inputElement && inputElement.focus) {
            inputElement.focus();
            const length = editModal?.wife_business?.length || 0;
            inputElement.setSelectionRange(length, length);
          }
        }
      }, 0);
    }
  }, [editWifeBusinessMode]);

  // ESC key handler for modals
  useEffect(() => {
    const handleEscKey = (e) => {
      if (e.key === 'Escape') {
        if (showPrintModal) {
          setShowPrintModal(false);
        } else if (editModal) {
          setEditModal(null);
        } else if (deleteConfirm) {
          setDeleteConfirm(null);
        } else if (inlineEditModal) {
          setInlineEditModal(null);
        }
      }
    };

    window.addEventListener('keydown', handleEscKey);
    return () => window.removeEventListener('keydown', handleEscKey);
  }, [showPrintModal, editModal, deleteConfirm, inlineEditModal]);

  const handlePhoneChange = async (e) => {
    const phone = e.target.value;
    // Only allow numbers
    if (phone && !/^\d*$/.test(phone)) {
      return;
    }
    
    setFormData({...formData, phone});
    
    if (phone.length >= 3) {
      setTimeout(async () => {
        try {
          const res = await reportAPI.searchPhone(phone);
          setPhoneSuggestions(res.data.map(r => ({ phone: r.phone, name: r.name })));
          setSelectedPhoneIndex(0); // Auto-select first item
        } catch (err) {
          console.error('Error searching phone');
        }
      }, 300);
    } else {
      setPhoneSuggestions([]);
      setSelectedPhoneIndex(-1);
    }
    
    if (phone.length === 10) {
      try {
        const res = await entryAPI.getByPhone(phone);
        if (res.data && res.data.name) {
          // Build the combined Person Details string
          let personDetails = '';
          if (res.data.initial) {
            personDetails = res.data.initial + '. ';
          }
          personDetails += res.data.name;
          
          // Build the combined Village string
          let villageDetails = '';
          if (res.data.villageInitial) {
            villageDetails = res.data.villageInitial + '. ';
          }
          if (res.data.village) {
            villageDetails += res.data.village;
          }
          
          // Auto-fill the combined fields and separate business fields
          setFormData(prev => ({
            ...prev,
            phone: phone,
            initial: personDetails,
            village: villageDetails,
            husband_business: res.data.husband_business || '',
            wife_business: res.data.wife_business || ''
          }));
          
          // Show a subtle notification
          console.log('Auto-filled from existing entry:', res.data.name);
        }
      } catch (err) {
        console.error('Error fetching phone data');
      }
    }
  };

  const handleNameChange = async (name) => {
    setFormData({...formData, name});
    
    if (name.length >= 1) {
      setTimeout(async () => {
        try {
          const res = await reportAPI.searchNames(name);
          setNameSuggestions(res.data.map(r => r.name));
          setSelectedNameIndex(0); // Auto-select first item
        } catch (err) {
          console.error('Error searching names');
        }
      }, 300);
    } else {
      setNameSuggestions([]);
      setSelectedNameIndex(-1);
    }
  };

  const handleVillageChange = async (village) => {
    setFormData({...formData, village});
    
    if (village.length >= 1) {
      setTimeout(async () => {
        try {
          const res = await reportAPI.searchVillages(village);
          setVillageSuggestions(res.data.map(r => r.village));
          setSelectedVillageIndex(0); // Auto-select first item
        } catch (err) {
          console.error('Error searching villages');
        }
      }, 300);
    } else {
      setVillageSuggestions([]);
      setSelectedVillageIndex(-1);
    }
  };

  const handleBusinessChange = async (business) => {
    setFormData({...formData, business});
    
    if (business.length >= 1) {
      setTimeout(async () => {
        try {
          const res = await reportAPI.searchBusiness(business);
          setBusinessSuggestions(res.data.map(r => r.business));
          setSelectedBusinessIndex(0); // Auto-select first item
        } catch (err) {
          console.error('Error searching business');
        }
      }, 300);
    } else {
      setBusinessSuggestions([]);
      setSelectedBusinessIndex(-1);
    }
  };

  // DEBUG FIX: Handler for Husband Business field with auto-suggest - FIXED state conflict
  const handleHusbandBusinessChange = async (value) => {
    console.log('handleHusbandBusinessChange called with:', value);
    
    // DEBUG FIX: Don't call setFormData here - it's already set by onChange
    // setFormData({...formData, husband_business: value}); // REMOVED - causing conflict
    
    // Clear previous timer
    if (husbandBusinessTimerRef.current) {
      clearTimeout(husbandBusinessTimerRef.current);
    }
    
    if (value.length >= 1) {
      // Set new timer with ref to prevent race conditions
      husbandBusinessTimerRef.current = setTimeout(async () => {
        try {
          console.log('Searching husband business for:', value);
          // Search in husband_business column
          const res = await entryAPI.getAll(currentFunctionId);
          const entries = res.data;
          
          console.log('Total entries:', entries.length);
          
          // Get unique husband business names that match
          const matches = entries
            .filter(entry => entry.husband_business && 
                           entry.husband_business.toLowerCase().includes(value.toLowerCase()))
            .map(entry => entry.husband_business)
            .filter((value, index, self) => self.indexOf(value) === index) // Remove duplicates
            .slice(0, 5); // Limit to 5 suggestions
          
          console.log('Husband Business matches found:', matches.length, matches);
          setHusbandBusinessSuggestions(matches);
          if (matches.length > 0) {
            setSelectedHusbandBusinessIndex(0);
          }
        } catch (err) {
          console.error('Error searching husband business:', err);
        }
      }, 100);
    } else {
      setHusbandBusinessSuggestions([]);
      setSelectedHusbandBusinessIndex(-1);
    }
  };

  // DEBUG FIX: Handler for Wife Business field with auto-suggest - FIXED state conflict
  const handleWifeBusinessChange = async (value) => {
    console.log('handleWifeBusinessChange called with:', value);
    
    // DEBUG FIX: Don't call setFormData here - it's already set by onChange
    // setFormData({...formData, wife_business: value}); // REMOVED - causing conflict
    
    // Clear previous timer
    if (wifeBusinessTimerRef.current) {
      clearTimeout(wifeBusinessTimerRef.current);
    }
    
    if (value.length >= 1) {
      // Set new timer with ref to prevent race conditions
      wifeBusinessTimerRef.current = setTimeout(async () => {
        try {
          console.log('Searching wife business for:', value);
          // Search in wife_business column
          const res = await entryAPI.getAll(currentFunctionId);
          const entries = res.data;
          
          console.log('Total entries:', entries.length);
          
          // Get unique wife business names that match
          const matches = entries
            .filter(entry => entry.wife_business && 
                           entry.wife_business.toLowerCase().includes(value.toLowerCase()))
            .map(entry => entry.wife_business)
            .filter((value, index, self) => self.indexOf(value) === index) // Remove duplicates
            .slice(0, 5); // Limit to 5 suggestions
          
          console.log('Wife Business matches found:', matches.length, matches);
          setWifeBusinessSuggestions(matches);
          if (matches.length > 0) {
            setSelectedWifeBusinessIndex(0);
          }
        } catch (err) {
          console.error('Error searching wife business:', err);
        }
      }, 100);
    } else {
      setWifeBusinessSuggestions([]);
      setSelectedWifeBusinessIndex(-1);
    }
  };

  const handleRelationChange = async (relation) => {
    setFormData({...formData, relation});
    
    if (relation.length >= 1) {
      setTimeout(async () => {
        try {
          const res = await reportAPI.searchRelation(relation);
          setRelationSuggestions(res.data.map(r => r.relation));
          setSelectedRelationIndex(0); // Auto-select first item
        } catch (err) {
          console.error('Error searching relation');
        }
      }, 300);
    } else {
      setRelationSuggestions([]);
      setSelectedRelationIndex(-1);
    }
  };

  const handlePersonDetailsChange = async (value) => {
    // DEBUG FIX: Added logging and error handling for auto-suggest
    console.log('handlePersonDetailsChange called with:', value);
    
    if (value.length >= 1) {
      setTimeout(async () => {
        try {
          // Extract the name part to search
          let searchTerm = value;
          
          // If there's a dot followed by space, search after that
          if (value.includes('. ')) {
            searchTerm = value.split('. ')[1] || value;
          }
          
          // If there's & or /, take the first part
          if (searchTerm.includes(' & ')) {
            searchTerm = searchTerm.split(' & ')[0];
          } else if (searchTerm.includes(' / ')) {
            searchTerm = searchTerm.split(' / ')[0];
          }
          
          searchTerm = searchTerm.trim();
          
          console.log('Search term extracted:', searchTerm);
          
          if (searchTerm.length >= 1) {
            // Search for entries and build combined format
            const res = await entryAPI.getAll(currentFunctionId);
            const entries = res.data;
            
            console.log('Total entries fetched:', entries.length);
            
            // Filter entries that match the search term
            const matchingEntries = entries.filter(entry => {
              const name = entry.name || '';
              const initial = entry.initial || '';
              const husbandBusiness = entry.husband_business || '';
              const wifeBusiness = entry.wife_business || '';
              
              return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                     initial.toLowerCase().includes(searchTerm.toLowerCase()) ||
                     husbandBusiness.toLowerCase().includes(searchTerm.toLowerCase()) ||
                     wifeBusiness.toLowerCase().includes(searchTerm.toLowerCase());
            });
            
            console.log('Matching entries found:', matchingEntries.length);
            
            // Build unique combined suggestions with all details
            const suggestions = [];
            const seen = new Set();
            
            matchingEntries.forEach(entry => {
              // Build display string: Initial. Name & Name / Business & Business
              let displayText = '';
              
              // Add initial if exists
              if (entry.initial) {
                displayText = entry.initial + '. ';
              }
              
              // Add name(s)
              if (entry.name) {
                displayText += entry.name;
              }
              
              // Add businesses if they exist
              const businesses = [];
              if (entry.husband_business) businesses.push(entry.husband_business);
              if (entry.wife_business) businesses.push(entry.wife_business);
              
              if (businesses.length > 0) {
                displayText += ' / ' + businesses.join(' & ');
              }
              
              if (displayText && !seen.has(displayText)) {
                seen.add(displayText);
                // Store both display text and entry data
                suggestions.push({
                  display: displayText,
                  entry: entry
                });
              }
            });
            
            console.log('Suggestions built:', suggestions.length);
            
            setNameSuggestions(suggestions.slice(0, 5));
            if (suggestions.length > 0) {
              setSelectedNameIndex(0);
            }
          }
        } catch (err) {
          console.error('Error searching person details:', err);
          console.error('Error details:', err.response);
        }
      }, 300);
    } else {
      setNameSuggestions([]);
      setSelectedNameIndex(-1);
    }
  };

  // Quick amount setter
  const setQuickAmount = (amount) => {
    setFormData({...formData, amount: amount.toString()});
    if (amountRef.current) {
      amountRef.current.focus();
    }
  };

  // Handle keyboard shortcuts for quick amounts (F-keys only)
  const handleAmountKeyPress = (e) => {
    // Only handle F1-F4 keys, not number keys 1-4
    if (e.key === 'F1' || e.key === 'F2' || e.key === 'F3' || e.key === 'F4') {
      e.preventDefault();
      const keyNum = parseInt(e.key.substring(1)); // Extract number from F1, F2, etc.
      const amount = keyNum * 1000;
      setFormData({...formData, amount: amount.toString()});
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.initial || !formData.village || !formData.amount) {
      setValidationError('Person Details, Village Name, and Amount are required\n\nநபர் விவரங்கள், ஊர் பெயர் மற்றும் தொகை அவசியம்');
      return;
    }

    try {
      // Parse the combined initial field: "Initial. Name"
      // Extract initial and name from the combined field
      let initial = '';
      let name = '';
      
      const combinedValue = formData.initial.trim();
      
      // Check if there's an initial part (contains ". ")
      const initialSplit = combinedValue.split('. ');
      if (initialSplit.length > 1) {
        initial = initialSplit[0].trim();
        name = initialSplit.slice(1).join('. ').trim();
      } else {
        // No initial found, treat entire combinedValue as name
        name = combinedValue;
      }
      
      // Prepare data for backend with separate fields - trim all text fields
      const entryData = {
        ...formData,
        initial: initial.trim(),
        name: name.trim(),
        husband_business: formData.husband_business.trim(),
        wife_business: formData.wife_business.trim(),
        village: formData.village.trim(),
        villageInitial: formData.villageInitial.trim(),
        relation: formData.relation.trim(),
        phone: formData.phone.trim(),
        function_id: currentFunctionId
      };
      
      const res = await entryAPI.create(entryData);
      const newEntry = { ...entryData, id: res.data.id, created_at: new Date() };
      setLastEntry(newEntry);
      
      // Auto-print immediately without showing modal
      try {
        printReceipt(newEntry, functionData);
      } catch (printError) {
        console.error('Auto-print error:', printError);
      }
      
      setFormData({
        phone: '',
        initial: '',
        name: '',
        villageInitial: '',
        village: '',
        husband_business: '',
        wife_business: '',
        relation: '',
        amount: '',
        payment_type: 'Cash'
      });
      
      // DEBUG FIX: Reset ALL toggle modes to English after save
      setInitialMode('english');
      setVillageInitialMode('english');
      setHusbandBusinessMode('english');
      setWifeBusinessMode('english');
      
      loadEntries();
    } catch (err) {
      console.error('Error saving entry:', err);
      
      // Check if it's a duplicate phone number error
      if (err.response && err.response.status === 400 && err.response.data.error === 'Phone number already exists') {
        alert(`⚠️ Phone Number Already Exists!\n\nஇந்த தொலைபேசி எண் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது!\n\nThis phone number is already registered for:\n${err.response.data.existingName}\n\nPlease use a different phone number or update the existing entry.`);
      } else {
        alert('Error saving entry: ' + (err.response?.data?.message || err.message || 'Unknown error'));
      }
    }
  };

  // Handle Enter key to move to next field
  const handleKeyDown = (e, currentField) => {
    // Handle ESC key to clear suggestions
    if (e.key === 'Escape') {
      e.preventDefault();
      if (currentField === 'phone') {
        setPhoneSuggestions([]);
        setSelectedPhoneIndex(-1);
      } else if (currentField === 'name') {
        setNameSuggestions([]);
        setSelectedNameIndex(-1);
      } else if (currentField === 'initial') {
        setNameSuggestions([]);
        setSelectedNameIndex(-1);
      } else if (currentField === 'village') {
        setVillageSuggestions([]);
        setSelectedVillageIndex(-1);
      } else if (currentField === 'business') {
        setBusinessSuggestions([]);
        setSelectedBusinessIndex(-1);
      } else if (currentField === 'husband_business') {
        setHusbandBusinessSuggestions([]);
        setSelectedHusbandBusinessIndex(-1);
      } else if (currentField === 'wife_business') {
        setWifeBusinessSuggestions([]);
        setSelectedWifeBusinessIndex(-1);
      } else if (currentField === 'relation') {
        setRelationSuggestions([]);
        setSelectedRelationIndex(-1);
      }
      return;
    }
    
    // Handle suggestions navigation for Phone field
    if (currentField === 'phone' && phoneSuggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedPhoneIndex(prev => 
          prev < phoneSuggestions.length - 1 ? prev + 1 : prev
        );
        return;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedPhoneIndex(prev => prev > 0 ? prev - 1 : -1);
        return;
      } else if (e.key === 'Enter' && selectedPhoneIndex >= 0) {
        e.preventDefault();
        
        const selectedPhone = phoneSuggestions[selectedPhoneIndex].phone;
        
        // Auto-fill details from selected phone
        (async () => {
          try {
            const res = await entryAPI.getByPhone(selectedPhone);
            if (res.data && res.data.name) {
              // Build the combined Person Details string
              let personDetails = '';
              if (res.data.initial) {
                personDetails = res.data.initial + '. ';
              }
              personDetails += res.data.name;
              
              // Build the combined Village string
              let villageDetails = '';
              if (res.data.villageInitial) {
                villageDetails = res.data.villageInitial + '. ';
              }
              if (res.data.village) {
                villageDetails += res.data.village;
              }
              
              // Auto-fill the combined fields and separate business fields
              setFormData(prev => ({
                ...prev,
                phone: selectedPhone,
                initial: personDetails,
                village: villageDetails,
                husband_business: res.data.husband_business || '',
                wife_business: res.data.wife_business || ''
              }));
              
              // Move cursor to Person Details field
              setTimeout(() => {
                if (initialRef.current) {
                  initialRef.current.focus();
                  // Move cursor to end of text
                  if (initialRef.current.setSelectionRange) {
                    const length = personDetails.length;
                    initialRef.current.setSelectionRange(length, length);
                  }
                }
              }, 100);
            }
          } catch (err) {
            console.error('Error fetching phone data');
          }
        })();
        
        setPhoneSuggestions([]);
        setSelectedPhoneIndex(-1);
        return;
      }
    }
    
    // Handle suggestions navigation for Person Details (initial) field
    if (currentField === 'initial' && nameSuggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedNameIndex(prev => 
          prev < nameSuggestions.length - 1 ? prev + 1 : prev
        );
        return;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedNameIndex(prev => prev > 0 ? prev - 1 : -1);
        return;
      } else if (e.key === 'Enter' && selectedNameIndex >= 0) {
        e.preventDefault();
        
        // Get the selected suggestion object
        const selectedSuggestion = nameSuggestions[selectedNameIndex];
        
        // Extract name part from display (before the " / " separator)
        let namePart = selectedSuggestion.display;
        if (namePart.includes(' / ')) {
          namePart = namePart.split(' / ')[0];
        }
        
        // Update formData with name part and separate business fields
        setFormData({
          ...formData, 
          initial: namePart,
          husband_business: selectedSuggestion.entry.husband_business || '',
          wife_business: selectedSuggestion.entry.wife_business || ''
        });
        
        setNameSuggestions([]);
        setSelectedNameIndex(-1);
        
        // Move to next field (husband_business)
        setTimeout(() => {
          const nextInput = document.querySelector('[name="husband_business"]');
          if (nextInput) {
            nextInput.focus();
          }
        }, 50);
        
        return;
      }
    }
    
    // Handle suggestions navigation for Name field
    if (currentField === 'name' && nameSuggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedNameIndex(prev => 
          prev < nameSuggestions.length - 1 ? prev + 1 : prev
        );
        return;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedNameIndex(prev => prev > 0 ? prev - 1 : -1);
        return;
      } else if (e.key === 'Enter' && selectedNameIndex >= 0) {
        e.preventDefault();
        setFormData({...formData, name: nameSuggestions[selectedNameIndex]});
        setNameSuggestions([]);
        setSelectedNameIndex(-1);
        return;
      }
    }
    
    // Handle suggestions navigation for Village field
    if (currentField === 'village' && villageSuggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedVillageIndex(prev => 
          prev < villageSuggestions.length - 1 ? prev + 1 : prev
        );
        return;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedVillageIndex(prev => prev > 0 ? prev - 1 : -1);
        return;
      } else if (e.key === 'Enter' && selectedVillageIndex >= 0) {
        e.preventDefault();
        setFormData({...formData, village: villageSuggestions[selectedVillageIndex]});
        setVillageSuggestions([]);
        setSelectedVillageIndex(-1);
        
        // Move to next field (initial/person details)
        setTimeout(() => {
          const nextInput = document.querySelector('[name="initial"]');
          if (nextInput) {
            nextInput.focus();
          }
        }, 50);
        
        return;
      }
    }
    
    // Handle suggestions navigation for Business field
    if (currentField === 'business' && businessSuggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedBusinessIndex(prev => 
          prev < businessSuggestions.length - 1 ? prev + 1 : prev
        );
        return;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedBusinessIndex(prev => prev > 0 ? prev - 1 : -1);
        return;
      } else if (e.key === 'Enter' && selectedBusinessIndex >= 0) {
        e.preventDefault();
        setFormData({...formData, business: businessSuggestions[selectedBusinessIndex]});
        setBusinessSuggestions([]);
        setSelectedBusinessIndex(-1);
        return;
      }
    }
    
    // DEBUG FIX: Handle suggestions navigation for Husband Business field
    if (currentField === 'husband_business' && husbandBusinessSuggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedHusbandBusinessIndex(prev => 
          prev < husbandBusinessSuggestions.length - 1 ? prev + 1 : prev
        );
        return;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedHusbandBusinessIndex(prev => prev > 0 ? prev - 1 : -1);
        return;
      } else if (e.key === 'Enter' && selectedHusbandBusinessIndex >= 0) {
        e.preventDefault();
        const selectedValue = husbandBusinessSuggestions[selectedHusbandBusinessIndex];
        console.log('Husband Business selected via keyboard:', selectedValue);
        setFormData({...formData, husband_business: selectedValue});
        setHusbandBusinessSuggestions([]);
        setSelectedHusbandBusinessIndex(-1);
        
        // Move to next field (wife_business)
        setTimeout(() => {
          const nextInput = document.querySelector('[name="wife_business"]');
          if (nextInput) {
            nextInput.focus();
          }
        }, 50);
        
        return;
      }
    }
    
    // DEBUG FIX: Handle suggestions navigation for Wife Business field
    if (currentField === 'wife_business' && wifeBusinessSuggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedWifeBusinessIndex(prev => 
          prev < wifeBusinessSuggestions.length - 1 ? prev + 1 : prev
        );
        return;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedWifeBusinessIndex(prev => prev > 0 ? prev - 1 : -1);
        return;
      } else if (e.key === 'Enter' && selectedWifeBusinessIndex >= 0) {
        e.preventDefault();
        const selectedValue = wifeBusinessSuggestions[selectedWifeBusinessIndex];
        console.log('Wife Business selected via keyboard:', selectedValue);
        setFormData({...formData, wife_business: selectedValue});
        setWifeBusinessSuggestions([]);
        setSelectedWifeBusinessIndex(-1);
        
        // Move to next field (relation)
        setTimeout(() => {
          const nextInput = document.querySelector('[name="relation"]');
          if (nextInput) {
            nextInput.focus();
          }
        }, 50);
        
        return;
      }
    }
    
    // Handle suggestions navigation for Relation field
    if (currentField === 'relation' && relationSuggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedRelationIndex(prev => 
          prev < relationSuggestions.length - 1 ? prev + 1 : prev
        );
        return;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedRelationIndex(prev => prev > 0 ? prev - 1 : -1);
        return;
      } else if (e.key === 'Enter' && selectedRelationIndex >= 0) {
        e.preventDefault();
        setFormData({...formData, relation: relationSuggestions[selectedRelationIndex]});
        setRelationSuggestions([]);
        setSelectedRelationIndex(-1);
        
        // Move to next field (amount)
        setTimeout(() => {
          const nextInput = document.querySelector('[name="amount"]');
          if (nextInput) {
            nextInput.focus();
          }
        }, 50);
        
        return;
      }
    }
    
    if (e.key === 'Enter') {
      e.preventDefault();
      
      // Define field order - includes all fields
      const fieldOrder = [
        'phone', 'villageInitial', 'village', 'initial', 
        'husband_business', 'wife_business', 'relation', 'amount'
      ];
      
      const currentIndex = fieldOrder.indexOf(currentField);
      const nextField = fieldOrder[currentIndex + 1];
      
      if (nextField) {
        // Focus next field
        const nextInput = document.querySelector(`[name="${nextField}"]`);
        if (nextInput) {
          nextInput.focus();
        }
      } else {
        // Last field (amount) - submit form
        handleSubmit(e);
      }
    }
  };

  const handleThermalPrint = () => {
    if (!lastEntry || !functionData) {
      alert('No entry data to print');
      return;
    }

    try {
      // Use the thermal printer utility
      printReceipt(lastEntry, functionData);
      setShowPrintModal(false);
    } catch (error) {
      console.error('Thermal print error:', error);
      alert('Failed to print to thermal printer. Please check printer connection.');
    }
  };

  const handleEdit = async (id, field, value) => {
    try {
      const entry = entries.find(e => e.id === id);
      const updatedEntry = {...entry, [field]: value};
      await entryAPI.update(id, updatedEntry);
      
      // Reload entries to get fresh data
      await loadEntries();
      
      // Get the updated entry from database to ensure we have all fields
      const updatedEntries = await entryAPI.getAll(currentFunctionId);
      const freshEntry = updatedEntries.data.find(e => e.id === id);
      
      // Print the updated entry with complete data
      if (freshEntry) {
        try {
          await printReceipt(freshEntry, functionData);
        } catch (printError) {
          console.error('Auto-print error after edit:', printError);
        }
      }
    } catch (err) {
      alert('Error updating entry');
    }
  };

  const handleInlineEdit = (entry, field, fieldLabel) => {
    setInlineEditModal({
      entry,
      field,
      fieldLabel,
      value: entry[field] || '',
      suggestions: [],
      selectedIndex: -1
    });
  };

  const handleInlineEditChange = async (value) => {
    const field = inlineEditModal.field;
    setInlineEditModal(prev => ({...prev, value}));
    
    // Fetch suggestions based on field type
    if (value.length >= 1) {
      setTimeout(async () => {
        try {
          let res;
          console.log('Fetching suggestions for field:', field, 'value:', value);
          if (field === 'village') {
            res = await reportAPI.searchVillages(value);
            console.log('Village suggestions:', res.data);
            setInlineEditModal(prev => ({...prev, suggestions: res.data.map(r => r.village), selectedIndex: 0}));
          } else if (field === 'phone') {
            res = await reportAPI.searchPhone(value);
            console.log('Phone suggestions:', res.data);
            setInlineEditModal(prev => ({...prev, suggestions: res.data.map(r => ({ phone: r.phone, name: r.name })), selectedIndex: 0}));
          } else if (field === 'business') {
            res = await reportAPI.searchBusiness(value);
            console.log('Business suggestions:', res.data);
            setInlineEditModal(prev => ({...prev, suggestions: res.data.map(r => r.business), selectedIndex: 0}));
          } else if (field === 'relation') {
            res = await reportAPI.searchRelation(value);
            console.log('Relation suggestions:', res.data);
            setInlineEditModal(prev => ({...prev, suggestions: res.data.map(r => r.relation), selectedIndex: 0}));
          }
        } catch (err) {
          console.error('Error fetching suggestions:', err);
          console.error('Error details:', err.response);
        }
      }, 300);
    } else {
      setInlineEditModal(prev => ({...prev, suggestions: [], selectedIndex: -1}));
    }
  };

  const handleInlineEditKeyDown = (e) => {
    // Handle ESC key to close modal or clear suggestions
    if (e.key === 'Escape') {
      e.preventDefault();
      if (inlineEditModal.suggestions && inlineEditModal.suggestions.length > 0) {
        // Clear suggestions first
        setInlineEditModal(prev => ({...prev, suggestions: [], selectedIndex: -1}));
      } else {
        // Close modal if no suggestions
        setInlineEditModal(null);
      }
      return;
    }
    
    if (inlineEditModal.suggestions && inlineEditModal.suggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setInlineEditModal(prev => ({
          ...prev,
          selectedIndex: prev.selectedIndex < prev.suggestions.length - 1 ? prev.selectedIndex + 1 : prev.selectedIndex
        }));
        return;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setInlineEditModal(prev => ({
          ...prev,
          selectedIndex: prev.selectedIndex > 0 ? prev.selectedIndex - 1 : -1
        }));
        return;
      } else if (e.key === 'Enter' && inlineEditModal.selectedIndex >= 0) {
        e.preventDefault();
        const selected = inlineEditModal.suggestions[inlineEditModal.selectedIndex];
        const newValue = inlineEditModal.field === 'phone' ? selected.phone : selected;
        setInlineEditModal(prev => ({...prev, value: newValue, suggestions: [], selectedIndex: -1}));
        return;
      }
    }
    
    if (e.key === 'Enter') {
      e.preventDefault();
      saveInlineEdit();
    }
  };

  const saveInlineEdit = async () => {
    try {
      await handleEdit(inlineEditModal.entry.id, inlineEditModal.field, inlineEditModal.value);
      setInlineEditModal(null);
    } catch (err) {
      alert('Error updating entry');
    }
  };

  const handleFullEdit = async (e) => {
    e.preventDefault();
    try {
      await entryAPI.update(editModal.id, editModal);
      
      // Reload entries to get fresh data
      await loadEntries();
      
      // Get the updated entry from database to ensure we have all fields
      const updatedEntries = await entryAPI.getAll(currentFunctionId);
      const freshEntry = updatedEntries.data.find(e => e.id === editModal.id);
      
      // Print the updated entry with complete data
      if (freshEntry) {
        try {
          await printReceipt(freshEntry, functionData);
        } catch (printError) {
          console.error('Auto-print error after full edit:', printError);
        }
      }
      
      setEditModal(null);
    } catch (err) {
      console.error('Error updating entry:', err);
      
      // Check if it's a duplicate phone number error
      if (err.response && err.response.status === 400 && err.response.data.error === 'Phone number already exists') {
        alert(`⚠️ Phone Number Already Exists!\n\nஇந்த தொலைபேசி எண் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது!\n\nThis phone number is already registered for:\n${err.response.data.existingName}\n\nPlease use a different phone number.`);
      } else {
        alert('Error updating entry: ' + (err.response?.data?.message || err.message || 'Unknown error'));
      }
    }
  };

  // Handle Enter key navigation in edit modal
  const handleEditModalKeyDown = (e, currentField) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      
      // Define field order for edit modal
      const fieldOrder = [
        'phone', 'villageInitial', 'village', 'initial', 'name',
        'husband_business', 'wife_business', 'relation', 'amount', 'payment_type'
      ];
      
      const currentIndex = fieldOrder.indexOf(currentField);
      const nextField = fieldOrder[currentIndex + 1];
      
      if (nextField) {
        // Focus next field - try multiple selectors
        const nextInput = document.querySelector(`[name="edit-${nextField}"]`) || 
                         document.querySelector(`input[placeholder*="${nextField}"]`) ||
                         document.querySelector(`select[name="edit-${nextField}"]`);
        if (nextInput) {
          nextInput.focus();
        }
      } else {
        // Last field - submit form
        handleFullEdit(e);
      }
    }
  };

  const handleDelete = async (id) => {
    try {
      await entryAPI.delete(id);
      setDeleteConfirm(null);
      loadEntries();
    } catch (err) {
      alert('Error deleting entry');
    }
  };

  const filteredEntries = entries.filter((e, idx) => {
    const search = searchTerm.toLowerCase();
    const entryNumber = entries.length - idx; // Calculate correct entry number
    
    // Check if search is a number for exact ID match
    const isNumberSearch = /^\d+$/.test(searchTerm);
    
    if (isNumberSearch) {
      // Exact match for ID
      return entryNumber.toString() === searchTerm;
    } else {
      // Partial match for text fields
      return (
        e.name.toLowerCase().includes(search) ||
        e.initial?.toLowerCase().includes(search) ||
        e.village?.toLowerCase().includes(search) ||
        e.villageInitial?.toLowerCase().includes(search)
      );
    }
  }).slice(0, 10);

  const billNumber = entries.length + 1;

  // Helper function to render field with typing mode indicator
  const renderFieldWithIndicator = (fieldName, label, isToggleable, suggestions = null) => {
    // Get the appropriate mode for this field
    let currentMode = 'english';
    let setMode = null;
    
    if (fieldName === 'villageInitial') {
      currentMode = villageInitialMode;
      setMode = setVillageInitialMode;
    } else if (fieldName === 'initial') {
      currentMode = initialMode;
      setMode = setInitialMode;
    } else if (fieldName === 'husband_business') {
      currentMode = husbandBusinessMode;
      setMode = setHusbandBusinessMode;
    } else if (fieldName === 'wife_business') {
      currentMode = wifeBusinessMode;
      setMode = setWifeBusinessMode;
    }
    
    return (
      <div className="form-group autosuggest-container" style={{ position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <label className="form-label" style={{ marginBottom: 0 }}>
            {label}
          </label>
          {isToggleable && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ 
                fontSize: '0.7rem', 
                color: '#6b7280',
                fontWeight: '500',
                fontFamily: 'monospace'
              }}>
               
              </span>
              <div
                onMouseDown={(e) => {
                  // Prevent blur event on the input field when clicking toggle
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onMouseUp={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  
                  // Get the input element before mode change
                  const input = document.querySelector(`[name="${fieldName}"]`);
                  const hadFocus = document.activeElement === input;
                  
                  // Toggle the mode
                  setMode(prev => {
                    const newMode = prev === 'english' ? 'tamil' : 'english';
                    
                    // If field had focus, restore it after mode change
                    if (hadFocus) {
                      // Use multiple attempts to refocus
                      [50, 100, 150, 200].forEach(delay => {
                        setTimeout(() => {
                          const newInput = document.querySelector(`[name="${fieldName}"]`);
                          if (newInput && document.activeElement !== newInput) {
                            newInput.focus();
                          }
                        }, delay);
                      });
                    }
                    
                    return newMode;
                  });
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  background: currentMode === 'tamil' 
                    ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' 
                    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  padding: '1px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  width: '60px',
                  height: '20px',
                  position: 'relative',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.15)'
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: currentMode === 'english' ? '1px' : 'calc(100% - 31px)',
                    width: '30px',
                    height: '18px',
                    backgroundColor: '#ffffff',
                    borderRadius: '9px',
                    transition: 'left 0.3s ease',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                  }}
                />
                <span style={{
                  flex: 1,
                  textAlign: 'center',
                  fontSize: '0.6rem',
                  fontWeight: '600',
                  color: currentMode === 'english' ? '#1f2937' : '#ffffff',
                  zIndex: 1,
                  transition: 'color 0.3s ease'
                }}>
                  EN
                </span>
                <span style={{
                  flex: 1,
                  textAlign: 'center',
                  fontSize: '0.6rem',
                  fontWeight: '600',
                  color: currentMode === 'tamil' ? '#1f2937' : '#ffffff',
                  zIndex: 1,
                  transition: 'color 0.3s ease'
                }}>
                  த
                </span>
              </div>
            </div>
          )}
        </div>
        {renderFieldInput(fieldName, isToggleable, currentMode)}
        
        {/* DEBUG FIX: Render suggestions if provided */}
        {suggestions}
      </div>
    );
  };

  const renderFieldInput = (fieldName, isToggleable, currentMode) => {
    const value = formData[fieldName];
    const shouldUseTamil = isToggleable && currentMode === 'tamil';
    
    // Get the appropriate ref for this field
    let fieldRef = null;
    if (fieldName === 'villageInitial') fieldRef = villageInitialRef;
    else if (fieldName === 'initial') fieldRef = initialRef;
    else if (fieldName === 'husband_business') fieldRef = husbandBusinessRef;
    else if (fieldName === 'wife_business') fieldRef = wifeBusinessRef;

    // Get placeholder based on field name
    const getPlaceholder = () => {
      if (fieldName === 'villageInitial') {
        return shouldUseTamil ? 'ஊர் முதல் எழுத்து' : 'ஊர் முதல் எழுத்து';
      } else if (fieldName === 'husband_business') {
        return shouldUseTamil ? 'கணவர் தொழில்' : 'கணவர் தொழில்';
      } else if (fieldName === 'wife_business') {
        return shouldUseTamil ? 'மனைவி தொழில்' : 'மனைவி தொழில்';
      }
      return '';
    };

    if (shouldUseTamil) {
      return (
        <TamilInput
          ref={fieldRef}
          name={fieldName}
          value={value}
          onChange={(text) => {
            console.log('TamilInput onChange - fieldName:', fieldName, 'text:', text); // DEBUG
            setFormData({...formData, [fieldName]: text});
            // DEBUG FIX: Call auto-suggest for business fields
            if (fieldName === 'husband_business') {
              console.log('Calling handleHusbandBusinessChange'); // DEBUG
              handleHusbandBusinessChange(text);
            } else if (fieldName === 'wife_business') {
              console.log('Calling handleWifeBusinessChange'); // DEBUG
              handleWifeBusinessChange(text);
            }
          }}
          onFocus={() => {
            console.log('TamilInput field focused:', fieldName); // DEBUG
            setActiveField(fieldName);
          }}
          onBlur={() => {
            console.log('TamilInput field blurred:', fieldName, 'current value:', formData[fieldName]); // DEBUG
            // DEBUG FIX: Don't clear activeField if user is interacting with suggestions
            setTimeout(() => {
              // Only clear if field is truly not focused and no suggestions are being clicked
              const currentlyFocused = document.activeElement?.getAttribute('name');
              console.log('Checking blur - currently focused:', currentlyFocused); // DEBUG
              if (currentlyFocused !== fieldName) {
                console.log('Clearing activeField for:', fieldName); // DEBUG
                setActiveField(null);
              }
            }, 200);
          }}
          onKeyDown={(e) => handleKeyDown(e, fieldName)}
          className="form-input"
          mode={inputMode}
          placeholder={getPlaceholder()}
        />
      );
    } else {
      // When toggle is OFF (English mode), use plain input regardless of global inputMode
      return (
        <input
          ref={fieldRef}
          type="text"
          name={fieldName}
          value={value}
          onChange={(e) => {
            const inputValue = e.target.value;
            console.log('English input onChange - fieldName:', fieldName, 'inputValue:', inputValue); // DEBUG
            // Auto-uppercase for initial, villageInitial, husband_business, and wife_business fields
            const finalValue = (fieldName === 'initial' || fieldName === 'villageInitial' || fieldName === 'husband_business' || fieldName === 'wife_business') 
              ? inputValue.toUpperCase() 
              : inputValue;
            
            setFormData({...formData, [fieldName]: finalValue});
            
            // DEBUG FIX: Call auto-suggest for business fields
            if (fieldName === 'husband_business') {
              console.log('Calling handleHusbandBusinessChange from English input'); // DEBUG
              handleHusbandBusinessChange(finalValue);
            } else if (fieldName === 'wife_business') {
              console.log('Calling handleWifeBusinessChange from English input'); // DEBUG
              handleWifeBusinessChange(finalValue);
            }
          }}
          onFocus={() => {
            console.log('English field focused:', fieldName); // DEBUG
            setActiveField(fieldName);
          }}
          onBlur={() => {
            console.log('English field blurred:', fieldName, 'current value:', formData[fieldName]); // DEBUG
            // DEBUG FIX: Don't clear activeField if user is interacting with suggestions
            setTimeout(() => {
              // Only clear if field is truly not focused and no suggestions are being clicked
              const currentlyFocused = document.activeElement?.getAttribute('name');
              console.log('Checking blur - currently focused:', currentlyFocused); // DEBUG
              if (currentlyFocused !== fieldName) {
                console.log('Clearing activeField for:', fieldName); // DEBUG
                setActiveField(null);
              }
            }, 200);
          }}
          onKeyDown={(e) => handleKeyDown(e, fieldName)}
          className="form-input"
          placeholder={getPlaceholder()}
          style={(fieldName === 'initial' || fieldName === 'villageInitial' || fieldName === 'husband_business' || fieldName === 'wife_business') ? { textTransform: 'uppercase' } : {}}
        />
      );
    }
  };

  if (!functionData) return <div className="loading">Loading...</div>;

  return (
    <div className="entry-form-container">
      <div className="entry-form-left">
        {/* Input Mode Toggle with Function Selector */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '1rem',
          padding: '1rem',
          background: 'linear-gradient(135deg, #1e3a8a 0%, #3730a3 100%)',
          borderRadius: '12px',
          color: 'white',
          boxShadow: '0 4px 15px rgba(30, 58, 138, 0.3)',
          gap: '1rem',
          flexWrap: 'wrap'
        }}>
          {/* Function Selector */}
          <div style={{ flex: '1 1 300px', minWidth: '250px' }}>
            <label htmlFor="entry-function-select" style={{ 
              display: 'block',
              fontSize: '0.875rem', 
              fontWeight: '600',
              marginBottom: '0.5rem',
              opacity: 0.9
            }}>
              Select Function
            </label>
            <select 
              id="entry-function-select"
              value={currentFunctionId}
              onChange={handleFunctionChange}
              className="form-select"
              style={{ 
                width: '100%',
                padding: '0.625rem 0.875rem',
                fontSize: '1rem',
                fontWeight: '600',
                border: '2px solid rgba(255, 255, 255, 0.3)',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                color: '#1e3a8a',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
            >
              {allFunctions.map(func => {
                const date = formatDate(func.function_date);
                const thalaivan = func.thalaivan_name ? ` - ${func.thalaivan_name}` : '';
                return (
                  <option key={func.id} value={func.id}>
                    {func.function_name}{thalaivan} - {date}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Tamil Input Mode */}
          <div style={{ flex: '1 1 auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <span style={{ fontWeight: '600', fontSize: '0.875rem', opacity: 0.9 }}>Tamil Input Mode:</span>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setInputMode('english')}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: inputMode === 'english' ? 'white' : 'transparent',
                  color: inputMode === 'english' ? '#1e3a8a' : 'white',
                  border: inputMode === 'english' ? 'none' : '2px solid rgba(255, 255, 255, 0.5)',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '0.875rem',
                  transition: 'all 0.3s ease',
                  boxShadow: inputMode === 'english' ? '0 2px 8px rgba(0, 0, 0, 0.15)' : 'none'
                }}
              >
                English → Tamil
              </button>
              <button
                type="button"
                onClick={() => setInputMode('bamini')}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: inputMode === 'bamini' ? 'white' : 'transparent',
                  color: inputMode === 'bamini' ? '#1e3a8a' : 'white',
                  border: inputMode === 'bamini' ? 'none' : '2px solid rgba(255, 255, 255, 0.5)',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '0.875rem',
                  transition: 'all 0.3s ease',
                  boxShadow: inputMode === 'bamini' ? '0 2px 8px rgba(0, 0, 0, 0.15)' : 'none'
                }}
              >
                Bamini
              </button>
            </div>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} style={{ 
          background: 'transparent',
          padding: 0,
          boxShadow: 'none',
          borderRadius: 0
        }}>
          {/* Row 1: Phone, Village Initial, Village */}
          <div className="grid gap-4 mb-4" style={{ gridTemplateColumns: '1fr 1fr 2fr' }}>
            <div className="form-group autosuggest-container">
              <label className="form-label">Phone Number</label>
              <input 
                type="tel"
                name="phone"
                maxLength="10"
                value={formData.phone}
                onChange={handlePhoneChange}
                onKeyDown={(e) => handleKeyDown(e, 'phone')}
                className="form-input"
                placeholder="தொலைபேசி எண்"
                pattern="[0-9]*"
                inputMode="numeric"
              />
              {phoneSuggestions.length > 0 && (
                <div className="suggestions-list">
                  {phoneSuggestions.slice(0, 5).map((item, idx) => (
                    <div 
                      key={idx}
                      onMouseDown={async (e) => {
                        e.preventDefault();
                        
                        // Set phone number
                        setFormData(prev => ({...prev, phone: item.phone}));
                        
                        // Auto-fill details from this phone number
                        try {
                          const res = await entryAPI.getByPhone(item.phone);
                          if (res.data && res.data.name) {
                            // Build the combined Person Details string
                            let personDetails = '';
                            if (res.data.initial) {
                              personDetails = res.data.initial + '. ';
                            }
                            personDetails += res.data.name;
                            
                            // Build the combined Village string
                            let villageDetails = '';
                            if (res.data.villageInitial) {
                              villageDetails = res.data.villageInitial + '. ';
                            }
                            if (res.data.village) {
                              villageDetails += res.data.village;
                            }
                            
                            // Auto-fill the combined fields and separate business fields
                            setFormData(prev => ({
                              ...prev,
                              phone: item.phone,
                              initial: personDetails,
                              village: villageDetails,
                              husband_business: res.data.husband_business || '',
                              wife_business: res.data.wife_business || ''
                            }));
                            
                            // Move cursor to Person Details field
                            setTimeout(() => {
                              if (initialRef.current) {
                                initialRef.current.focus();
                                // Move cursor to end of text
                                if (initialRef.current.setSelectionRange) {
                                  const length = personDetails.length;
                                  initialRef.current.setSelectionRange(length, length);
                                }
                              }
                            }, 100);
                          }
                        } catch (err) {
                          console.error('Error fetching phone data');
                        }
                        
                        setPhoneSuggestions([]); 
                        setSelectedPhoneIndex(-1);
                      }}
                      className={`suggestion-item ${idx === selectedPhoneIndex ? 'suggestion-active' : ''}`}
                    >
                      {item.phone}
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Village Initial - Supports both English and Tamil */}
            {renderFieldWithIndicator('villageInitial', 'Village Initial', true)}
            
            {/* Village Name - Tamil only */}
            <div className="form-group autosuggest-container">
              <label className="form-label">Village *</label>
              <TamilInput
                mode={inputMode}
                name="village"
                value={formData.village}
                onChange={(text) => handleVillageChange(text)}
                onFocus={() => setActiveField('village')}
                onBlur={() => {
                  setTimeout(() => setActiveField(null), 100);
                }}
                onKeyDown={(e) => handleKeyDown(e, 'village')}
                className="form-input"
                placeholder="ஊர் பெயர்"
              />
              {villageSuggestions.length > 0 && (
                <div className="suggestions-list">
                  {villageSuggestions.slice(0, 5).map((village, idx) => (
                    <div 
                      key={idx}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setFormData({...formData, village}); 
                        setVillageSuggestions([]); 
                        setSelectedVillageIndex(-1);
                      }}
                      className={`suggestion-item ${idx === selectedVillageIndex ? 'suggestion-active' : ''}`}
                    >
                      {village}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Row 2: Person Details (Initial + Husband & Wife) - Combined with Toggle */}
          <div className="form-group autosuggest-container">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <label className="form-label" style={{ marginBottom: 0 }}>
                Person Details (Initial + Husband & Wife) *
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ 
                  fontSize: '0.7rem', 
                  color: '#6b7280',
                  fontWeight: '500',
                  fontFamily: 'monospace'
                }}>
                  Press ~ to toggle
                </span>
                <div
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onMouseUp={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    // Get the input element before mode change
                    const input = document.querySelector(`[name="initial"]`);
                    const hadFocus = document.activeElement === input;
                    
                    // Toggle mode
                    setInitialMode(prev => {
                      const newMode = prev === 'english' ? 'tamil' : 'english';
                      
                      // If field had focus, restore it after mode change
                      if (hadFocus) {
                        // Use multiple attempts to refocus
                        [50, 100, 150, 200].forEach(delay => {
                          setTimeout(() => {
                            const newInput = document.querySelector(`[name="initial"]`);
                            if (newInput && document.activeElement !== newInput) {
                              newInput.focus();
                            }
                          }, delay);
                        });
                      }
                      
                      return newMode;
                    });
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    background: initialMode === 'tamil' 
                      ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' 
                      : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    padding: '1px',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    width: '60px',
                    height: '20px',
                    position: 'relative',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.15)'
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: initialMode === 'english' ? '1px' : 'calc(100% - 31px)',
                      width: '30px',
                      height: '18px',
                      backgroundColor: '#ffffff',
                      borderRadius: '9px',
                      transition: 'left 0.3s ease',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                    }}
                  />
                  <span style={{
                    flex: 1,
                    textAlign: 'center',
                    fontSize: '0.6rem',
                    fontWeight: '600',
                    color: initialMode === 'english' ? '#1f2937' : '#ffffff',
                    zIndex: 1,
                    transition: 'color 0.3s ease'
                  }}>
                    EN
                  </span>
                  <span style={{
                    flex: 1,
                    textAlign: 'center',
                    fontSize: '0.6rem',
                    fontWeight: '600',
                    color: initialMode === 'tamil' ? '#1f2937' : '#ffffff',
                    zIndex: 1,
                    transition: 'color 0.3s ease'
                  }}>
                    த
                  </span>
                </div>
              </div>
            </div>
            
            {/* Combined Input Field with Transliterate Button */}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
              <div style={{ flex: 1, position: 'relative' }}>
                {initialMode === 'tamil' ? (
                  <TamilInput
                    ref={initialRef}
                    name="initial"
                    value={formData.initial}
                    onChange={(text) => {
                      console.log('TamilInput onChange:', text); // DEBUG
                      setFormData({...formData, initial: text});
                      handlePersonDetailsChange(text);
                    }}
                    onFocus={() => {
                      console.log('Person Details field focused'); // DEBUG
                      setActiveField('initial');
                    }}
                    onBlur={() => {
                      console.log('Person Details field blurred'); // DEBUG
                      setTimeout(() => setActiveField(null), 100);
                    }}
                    onKeyDown={(e) => handleKeyDown(e, 'initial')}
                    className="form-input"
                    mode={inputMode}
                    placeholder="எ.கா: க. முருகன் & லட்சுமி"
                    uppercaseEnglish={true}
                  />
                ) : (
                  <input
                    ref={initialRef}
                    type="text"
                    name="initial"
                    value={formData.initial}
                    onChange={(e) => {
                      // Convert English letters to uppercase
                      const uppercaseValue = e.target.value.replace(/[a-z]/g, (char) => char.toUpperCase());
                      console.log('English input onChange:', uppercaseValue); // DEBUG
                      setFormData({...formData, initial: uppercaseValue});
                      handlePersonDetailsChange(uppercaseValue);
                    }}
                    onFocus={() => {
                      console.log('Person Details field focused (English)'); // DEBUG
                      setActiveField('initial');
                    }}
                    onBlur={() => {
                      console.log('Person Details field blurred (English)'); // DEBUG
                      setTimeout(() => setActiveField(null), 100);
                    }}
                    onKeyDown={(e) => handleKeyDown(e, 'initial')}
                    className="form-input"
                    placeholder="e.g: K. MURUGAN & LAKSHMI"
                    style={{ textTransform: 'uppercase' }}
                  />
                )}
                
                {/* Person Details Suggestions */}
                {/* DEBUG: Log suggestion state */}
                {console.log('Suggestions state:', { 
                  nameSuggestions: nameSuggestions.length, 
                  activeField, 
                  shouldShow: nameSuggestions.length > 0 && activeField === 'initial' 
                })}
                {nameSuggestions.length > 0 && activeField === 'initial' && (
                  <div className="suggestions-list" style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    zIndex: 1000,
                    marginTop: '0.5rem'
                  }}>
                    {nameSuggestions.map((suggestion, index) => (
                      <div
                        key={index}
                        className={`suggestion-item ${selectedNameIndex === index ? 'suggestion-active' : ''}`}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          console.log('Suggestion clicked:', suggestion.display); // DEBUG
                          // Set person details (just name part, without business)
                          const namePart = suggestion.display.split(' / ')[0];
                          setFormData({
                            ...formData, 
                            initial: namePart,
                            husband_business: suggestion.entry.husband_business || '',
                            wife_business: suggestion.entry.wife_business || ''
                          });
                          setNameSuggestions([]);
                          setSelectedNameIndex(-1);
                          
                          // Move to next field (husband_business)
                          setTimeout(() => {
                            const nextInput = document.querySelector('[name="husband_business"]');
                            if (nextInput) {
                              nextInput.focus();
                            }
                          }, 50);
                        }}
                        onMouseEnter={() => setSelectedNameIndex(index)}
                      >
                        {suggestion.display}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Row 4: Husband Business and Wife Business in 2 columns */}
          <div className="grid grid-cols-2 gap-4">
            {/* Husband Business - Toggle with Auto-Suggest */}
            {renderFieldWithIndicator('husband_business', 'Husband Business', true, 
              // Husband Business Suggestions
              <>
                {console.log('Husband Business - suggestions:', husbandBusinessSuggestions.length, 'activeField:', activeField)}
                {husbandBusinessSuggestions.length > 0 && activeField === 'husband_business' && (
                  <div className="suggestions-list" style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    zIndex: 1000,
                    marginTop: '0.5rem'
                  }}>
                    {husbandBusinessSuggestions.map((suggestion, index) => (
                      <div
                        key={index}
                        className={`suggestion-item ${selectedHusbandBusinessIndex === index ? 'suggestion-active' : ''}`}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation(); // DEBUG FIX: Stop propagation to prevent blur
                          console.log('Husband Business suggestion clicked:', suggestion);
                          setFormData({...formData, husband_business: suggestion});
                          setHusbandBusinessSuggestions([]);
                          setSelectedHusbandBusinessIndex(-1);
                          
                          // DEBUG FIX: Keep focus on current field instead of moving to next
                          // This allows user to immediately edit if needed
                          setTimeout(() => {
                            const currentInput = document.querySelector('[name="husband_business"]');
                            if (currentInput) {
                              currentInput.focus();
                              // Move cursor to end
                              if (currentInput.setSelectionRange) {
                                const len = suggestion.length;
                                currentInput.setSelectionRange(len, len);
                              }
                            }
                          }, 10);
                        }}
                        onMouseEnter={() => setSelectedHusbandBusinessIndex(index)}
                      >
                        {suggestion}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
            
            {/* Wife Business - Toggle with Auto-Suggest */}
            {renderFieldWithIndicator('wife_business', 'Wife Business', true,
              // Wife Business Suggestions
              <>
                {console.log('Wife Business - suggestions:', wifeBusinessSuggestions.length, 'activeField:', activeField)}
                {wifeBusinessSuggestions.length > 0 && activeField === 'wife_business' && (
                  <div className="suggestions-list" style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    zIndex: 1000,
                    marginTop: '0.5rem'
                  }}>
                    {wifeBusinessSuggestions.map((suggestion, index) => (
                      <div
                        key={index}
                        className={`suggestion-item ${selectedWifeBusinessIndex === index ? 'suggestion-active' : ''}`}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation(); // DEBUG FIX: Stop propagation to prevent blur
                          console.log('Wife Business suggestion clicked:', suggestion);
                          setFormData({...formData, wife_business: suggestion});
                          setWifeBusinessSuggestions([]);
                          setSelectedWifeBusinessIndex(-1);
                          
                          // DEBUG FIX: Keep focus on current field instead of moving to next
                          // This allows user to immediately edit if needed
                          setTimeout(() => {
                            const currentInput = document.querySelector('[name="wife_business"]');
                            if (currentInput) {
                              currentInput.focus();
                              // Move cursor to end
                              if (currentInput.setSelectionRange) {
                                const len = suggestion.length;
                                currentInput.setSelectionRange(len, len);
                              }
                            }
                          }, 10);
                        }}
                        onMouseEnter={() => setSelectedWifeBusinessIndex(index)}
                      >
                        {suggestion}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Row 5: Relation, Amount, and Payment Type in 3 columns */}
          <div className="grid gap-4" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
            {/* Relation field */}
            <div className="form-group autosuggest-container">
              <label className="form-label">Relation</label>
              <TamilInput
                mode={inputMode}
                name="relation"
                value={formData.relation}
                onChange={(text) => handleRelationChange(text)}
                onFocus={() => setActiveField('relation')}
                onBlur={() => {
                  setTimeout(() => setActiveField(null), 100);
                }}
                onKeyDown={(e) => handleKeyDown(e, 'relation')}
                className="form-input"
                placeholder="உறவு"
              />
              {relationSuggestions.length > 0 && (
                <div className="suggestions-list">
                  {relationSuggestions.slice(0, 5).map((relation, idx) => (
                    <div 
                      key={idx}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setFormData({...formData, relation}); 
                        setRelationSuggestions([]); 
                        setSelectedRelationIndex(-1);
                      }}
                      className={`suggestion-item ${idx === selectedRelationIndex ? 'suggestion-active' : ''}`}
                    >
                      {relation}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Amount */}
            <div className="form-group">
              <label className="form-label">Amount *</label>
              <input 
                ref={amountRef}
                type="number"
                name="amount"
                required
                min="0"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({...formData, amount: e.target.value})}
                onKeyDown={(e) => {
                  handleAmountKeyPress(e);
                  handleKeyDown(e, 'amount');
                }}
                onWheel={(e) => e.target.blur()}
                className="form-input"
                placeholder="தொகை"
              />
            </div>
            
            {/* Payment Type */}
            <div className="form-group">
              <label className="form-label">Payment *</label>
              <div className="payment-toggle">
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, payment_type: 'Cash'})}
                  className={`payment-btn ${formData.payment_type === 'Cash' ? 'active-cash' : 'inactive'}`}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.875rem', padding: '0.75rem 0.5rem' }}
                >
                  <Banknote size={16} />
                  Cash
                </button>
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, payment_type: 'UPI'})}
                  className={`payment-btn ${formData.payment_type === 'UPI' ? 'active-upi' : 'inactive'}`}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.875rem', padding: '0.75rem 0.5rem' }}
                >
                  <Smartphone size={16} />
                  UPI
                </button>
              </div>
            </div>
          </div>

          {/* Row 6: Quick Amount Buttons */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(4, 1fr)', 
            gap: '0.5rem',
            marginBottom: '0.5rem'
          }}>
            {[1000, 2000, 3000, 4000].map((amount, idx) => (
              <button
                key={amount}
                type="button"
                onClick={() => setQuickAmount(amount)}
                className="btn-secondary"
                style={{
                  padding: '0.5rem 0.25rem',
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  background: formData.amount === amount.toString() 
                    ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                    : '#f3f4f6',
                  color: formData.amount === amount.toString() ? 'white' : '#374151',
                  border: formData.amount === amount.toString() ? 'none' : '1px solid #d1d5db',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  boxShadow: formData.amount === amount.toString() 
                    ? '0 2px 4px rgba(102, 126, 234, 0.3)' 
                    : 'none'
                }}
              >
                <div style={{ 
                  fontSize: '0.65rem', 
                  color: formData.amount === amount.toString() ? '#e0e7ff' : '#9ca3af',
                  marginBottom: '2px'
                }}>
                  F{idx + 1}
                </div>
                ₹{amount}
              </button>
            ))}
          </div>

          {/* Row 7: Save Entry Button */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <button 
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
            >
              Save Entry
            </button>
          </div>
        </form>
      </div>

      <div className="entry-form-right">
        <div className="stats-card">
          <div className="text-lg font-bold">Total Entries: {entries.length}</div>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold mb-4">Recent Entries</h2>
          <div style={{ marginBottom: '1rem' }}>
            <TamilInput
              mode={inputMode}
              value={searchTerm}
              onChange={(value) => setSearchTerm(value)}
              className="form-input"
              placeholder="Search by ID, Name, Initial, Village..."
            />
          </div>
          <div style={{ 
            overflowX: 'scroll', 
            overflowY: 'scroll', 
            maxHeight: '500px',
            scrollbarWidth: 'auto',
            scrollbarColor: '#667eea #e5e7eb',
            WebkitOverflowScrolling: 'touch'
          }}
          className="custom-scrollbar-visible"
          >
            <style>{`
              .custom-scrollbar-visible::-webkit-scrollbar {
                width: 14px;
                height: 14px;
                display: block !important;
              }
              
              .custom-scrollbar-visible::-webkit-scrollbar-track {
                background: #e5e7eb;
                border-radius: 10px;
                border: 1px solid #d1d5db;
              }
              
              .custom-scrollbar-visible::-webkit-scrollbar-thumb {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border-radius: 10px;
                border: 2px solid #e5e7eb;
                min-height: 40px;
              }
              
              .custom-scrollbar-visible::-webkit-scrollbar-thumb:hover {
                background: linear-gradient(135deg, #5568d3 0%, #653a8b 100%);
                border: 2px solid #d1d5db;
              }
              
              .custom-scrollbar-visible::-webkit-scrollbar-thumb:active {
                background: linear-gradient(135deg, #4c5bc7 0%, #5a3380 100%);
              }
              
              .custom-scrollbar-visible::-webkit-scrollbar-corner {
                background: #e5e7eb;
                border: 1px solid #d1d5db;
              }
              
              /* Force scrollbar to always show */
              .custom-scrollbar-visible {
                scrollbar-width: auto !important;
              }
              
              /* Firefox specific */
              @-moz-document url-prefix() {
                .custom-scrollbar-visible {
                  scrollbar-width: auto;
                  scrollbar-color: #667eea #e5e7eb;
                }
              }
            `}</style>
            <table className="table" style={{ minWidth: '1200px', fontSize: '0.875rem', tableLayout: 'fixed' }}>
              <thead style={{ position: 'sticky', top: 0, backgroundColor: '#f3f4f6', zIndex: 1 }}>
                <tr>
                  <th style={{ width: '60px', textAlign: 'center', padding: '0.75rem 1rem' }}>S.No</th>
                  <th style={{ width: '320px', textAlign: 'center', padding: '0.75rem 1rem' }}>Name</th>
                  <th style={{ width: '100px', textAlign: 'center', padding: '0.75rem 1rem' }}>Initial</th>
                  <th style={{ width: '180px', textAlign: 'center', padding: '0.75rem 1rem' }}>Village</th>
                  <th style={{ width: '180px', textAlign: 'center', padding: '0.75rem 1rem' }}>Business</th>
                  <th style={{ width: '140px', textAlign: 'center', padding: '0.75rem 1rem' }}>Relation</th>
                  <th style={{ width: '110px', textAlign: 'center', padding: '0.75rem 1rem' }}>Amount</th>
                  <th style={{ width: '90px', textAlign: 'center', padding: '0.75rem 1rem' }}>Payment</th>
                  <th style={{ width: '150px', textAlign: 'center', padding: '0.75rem 1rem' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEntries.map((entry, idx) => {
                  // Find the actual index in the original entries array
                  const actualIndex = entries.findIndex(e => e.id === entry.id);
                  const entryNumber = entries.length - actualIndex;
                  
                  return (
                  <tr key={entry.id}>
                    <td style={{ textAlign: 'center', padding: '0.75rem 1rem', fontWeight: '600', width: '60px' }}>{entryNumber}</td>
                    <td 
                      onClick={() => handleInlineEdit(entry, 'name', 'Name')}
                      className="cursor-pointer"
                      style={{ 
                        color: '#667eea',
                        transition: 'all 0.2s',
                        padding: '0.75rem 1rem',
                        borderRadius: '4px',
                        width: '320px',
                        maxWidth: '320px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#f0f9ff';
                        e.target.style.transform = 'scale(1.02)';
                        e.target.style.fontWeight = '600';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = 'transparent';
                        e.target.style.transform = 'scale(1)';
                        e.target.style.fontWeight = 'normal';
                      }}
                      title={entry.name || '-'}
                    >
                      {entry.name || '-'}
                    </td>
                    <td 
                      onClick={() => handleInlineEdit(entry, 'initial', 'Initial')}
                      className="cursor-pointer"
                      style={{ 
                        color: '#667eea',
                        transition: 'all 0.2s',
                        padding: '0.75rem 1rem',
                        borderRadius: '4px',
                        textAlign: 'center',
                        width: '100px'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#f0f9ff';
                        e.target.style.transform = 'scale(1.02)';
                        e.target.style.fontWeight = '600';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = 'transparent';
                        e.target.style.transform = 'scale(1)';
                        e.target.style.fontWeight = 'normal';
                      }}
                    >
                      {entry.initial || '-'}
                    </td>
                    <td 
                      onClick={() => handleInlineEdit(entry, 'village', 'Village')}
                      className="cursor-pointer"
                      style={{ 
                        color: '#667eea',
                        transition: 'all 0.2s',
                        padding: '0.75rem 1rem',
                        borderRadius: '4px',
                        width: '180px'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#f0f9ff';
                        e.target.style.transform = 'scale(1.02)';
                        e.target.style.fontWeight = '600';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = 'transparent';
                        e.target.style.transform = 'scale(1)';
                        e.target.style.fontWeight = 'normal';
                      }}
                    >
                      {entry.village || '-'}
                    </td>
                    <td 
                      onClick={() => setEditModal(entry)}
                      className="cursor-pointer"
                      style={{ 
                        color: '#667eea',
                        transition: 'all 0.2s',
                        padding: '0.75rem 1rem',
                        borderRadius: '4px',
                        width: '180px',
                        maxWidth: '180px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#f0f9ff';
                        e.target.style.transform = 'scale(1.02)';
                        e.target.style.fontWeight = '600';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = 'transparent';
                        e.target.style.transform = 'scale(1)';
                        e.target.style.fontWeight = 'normal';
                      }}
                      title={(() => {
                        const businesses = [];
                        if (entry.husband_business) businesses.push(entry.husband_business);
                        if (entry.wife_business) businesses.push(entry.wife_business);
                        return businesses.length > 0 ? businesses.join(' & ') : '-';
                      })()}
                    >
                      {(() => {
                        const businesses = [];
                        if (entry.husband_business) businesses.push(entry.husband_business);
                        if (entry.wife_business) businesses.push(entry.wife_business);
                        return businesses.length > 0 ? businesses.join(' & ') : '-';
                      })()}
                    </td>
                    <td 
                      onClick={() => handleInlineEdit(entry, 'relation', 'Relation')}
                      className="cursor-pointer"
                      style={{ 
                        color: '#667eea',
                        transition: 'all 0.2s',
                        padding: '0.75rem 1rem',
                        borderRadius: '4px',
                        width: '140px'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#f0f9ff';
                        e.target.style.transform = 'scale(1.02)';
                        e.target.style.fontWeight = '600';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = 'transparent';
                        e.target.style.transform = 'scale(1)';
                        e.target.style.fontWeight = 'normal';
                      }}
                    >
                      {entry.relation || '-'}
                    </td>
                    <td 
                      onClick={() => handleInlineEdit(entry, 'amount', 'Amount')}
                      className="cursor-pointer"
                      style={{ 
                        color: '#667eea',
                        fontWeight: '600',
                        transition: 'all 0.2s',
                        padding: '0.75rem 1rem',
                        borderRadius: '4px',
                        textAlign: 'center',
                        width: '110px'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#f0f9ff';
                        e.target.style.transform = 'scale(1.05)';
                        e.target.style.fontSize = '1rem';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = 'transparent';
                        e.target.style.transform = 'scale(1)';
                        e.target.style.fontSize = '0.875rem';
                      }}
                    >
                      ₹{entry.amount}
                    </td>
                    <td style={{ textAlign: 'center', padding: '0.75rem 1rem', width: '90px' }}>{entry.payment_type}</td>
                    <td style={{ padding: '0.75rem 1rem', width: '150px' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button 
                          onClick={() => setEditModal(entry)}
                          className="text-blue-600 text-sm"
                          style={{ 
                            padding: '6px 12px', 
                            border: '1px solid #3b82f6',
                            borderRadius: '6px',
                            backgroundColor: '#eff6ff',
                            transition: 'all 0.2s',
                            fontWeight: '600'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.backgroundColor = '#3b82f6';
                            e.target.style.color = 'white';
                            e.target.style.transform = 'scale(1.05)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.backgroundColor = '#eff6ff';
                            e.target.style.color = '#2563eb';
                            e.target.style.transform = 'scale(1)';
                          }}
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => setDeleteConfirm(entry)}
                          className="text-red-600 text-sm"
                          style={{ 
                            padding: '6px 12px', 
                            border: '1px solid #ef4444',
                            borderRadius: '6px',
                            backgroundColor: '#fef2f2',
                            transition: 'all 0.2s',
                            fontWeight: '600'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.backgroundColor = '#ef4444';
                            e.target.style.color = 'white';
                            e.target.style.transform = 'scale(1.05)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.backgroundColor = '#fef2f2';
                            e.target.style.color = '#dc2626';
                            e.target.style.transform = 'scale(1)';
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showPrintModal && lastEntry && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="text-xl font-bold mb-4">பதிவு வெற்றிகரமாக சேமிக்கப்பட்டது</h2>
            <p className="mb-6">பில் அச்சிட வேண்டுமா?</p>
            <div className="modal-actions" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button 
                onClick={() => setShowPrintModal(false)}
                className="btn btn-secondary"
              >
                ரத்து (Cancel)
              </button>
              <button 
                onClick={handleThermalPrint}
                className="btn btn-primary"
                style={{
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  border: 'none',
                  padding: '0.75rem 2rem',
                  fontSize: '1.125rem'
                }}
              >
                🧾 அச்சிடு (Print)
              </button>
            </div>
          </div>
        </div>
      )}

      {editModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 className="modal-title">Edit Entry</h2>
            <form onSubmit={handleFullEdit}>
              <div className="space-y-3">
                {/* Phone Number */}
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input 
                    type="text"
                    name="edit-phone"
                    value={editModal.phone || ''}
                    onChange={(e) => setEditModal({...editModal, phone: e.target.value})}
                    onKeyDown={(e) => handleEditModalKeyDown(e, 'phone')}
                    className="form-input"
                    placeholder="Phone Number"
                    maxLength="10"
                  />
                </div>

                {/* Village Initial - Toggle */}
                <div className="form-group">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>Village Initial</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ 
                        fontSize: '0.7rem', 
                        color: '#6b7280',
                        fontWeight: '500',
                        fontFamily: 'monospace'
                      }}>
                       
                      </span>
                      <div
                        onMouseDown={(e) => {
                          // Prevent blur event on the input field when clicking toggle
                          e.preventDefault();
                        }}
                        onClick={() => {
                          setEditVillageInitialMode(prev => prev === 'english' ? 'tamil' : 'english');
                          // Refocus the field after toggling
                          setTimeout(() => {
                            if (editVillageInitialRef.current) {
                              editVillageInitialRef.current.focus();
                              const length = editModal?.villageInitial?.length || 0;
                              if (editVillageInitialRef.current.setSelectionRange) {
                                editVillageInitialRef.current.setSelectionRange(length, length);
                              }
                            }
                          }, 50);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          background: editVillageInitialMode === 'tamil' 
                            ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' 
                            : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          padding: '2px',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          width: '60px',
                          height: '20px',
                          position: 'relative',
                          transition: 'all 0.3s ease',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
                        }}
                      >
                        <div
                          style={{
                            position: 'absolute',
                            left: editVillageInitialMode === 'english' ? '2px' : 'calc(100% - 30px)',
                            width: '28px',
                            height: '16px',
                            backgroundColor: '#ffffff',
                            borderRadius: '10px',
                            transition: 'left 0.3s ease',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                          }}
                        />
                        <span style={{
                          flex: 1,
                          textAlign: 'center',
                          fontSize: '0.6rem',
                          fontWeight: '600',
                        color: editVillageInitialMode === 'english' ? '#1f2937' : '#ffffff',
                        zIndex: 1,
                        transition: 'color 0.3s ease'
                      }}>
                        EN
                      </span>
                      <span style={{
                        flex: 1,
                        textAlign: 'center',
                        fontSize: '0.6rem',
                        fontWeight: '600',
                        color: editVillageInitialMode === 'tamil' ? '#1f2937' : '#ffffff',
                        zIndex: 1,
                        transition: 'color 0.3s ease'
                      }}>
                        த
                      </span>
                    </div>
                  </div>
                </div>
                  {editVillageInitialMode === 'tamil' ? (
                    <TamilInput
                      ref={editVillageInitialRef}
                      value={editModal.villageInitial || ''}
                      onChange={(text) => setEditModal({...editModal, villageInitial: text})}
                      onKeyDown={(e) => handleEditModalKeyDown(e, 'villageInitial')}
                      onFocus={() => {
                        if (!editFocusedField) {
                          setEditFocusedField('villageInitial');
                        }
                      }}
                      onBlur={() => {
                        setTimeout(() => setEditFocusedField(null), 100);
                      }}
                      className="form-input"
                      placeholder="Village Initial"
                      mode={inputMode}
                      name="edit-villageInitial"
                    />
                  ) : (
                    <input 
                      ref={editVillageInitialRef}
                      type="text"
                      name="edit-villageInitial"
                      value={editModal.villageInitial || ''}
                      onChange={(e) => setEditModal({...editModal, villageInitial: e.target.value.toUpperCase()})}
                      onKeyDown={(e) => handleEditModalKeyDown(e, 'villageInitial')}
                      onFocus={() => {
                        if (!editFocusedField) {
                          setEditFocusedField('villageInitial');
                        }
                      }}
                      onBlur={() => {
                        setTimeout(() => setEditFocusedField(null), 100);
                      }}
                      className="form-input"
                      placeholder="Village Initial"
                      style={{ textTransform: 'uppercase' }}
                    />
                  )}
                </div>

                {/* Village - Tamil only */}
                <div className="form-group">
                  <label className="form-label">Village (Tamil)</label>
                  <TamilInput
                    mode={inputMode}
                    name="edit-village"
                    value={editModal.village || ''}
                    onChange={(text) => setEditModal({...editModal, village: text})}
                    onKeyDown={(e) => handleEditModalKeyDown(e, 'village')}
                    className="form-input"
                    placeholder="Village"
                  />
                </div>

                {/* Initial - Toggle */}
                <div className="form-group">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>Initial</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ 
                        fontSize: '0.7rem', 
                        color: '#6b7280',
                        fontWeight: '500',
                        fontFamily: 'monospace'
                      }}>
                      
                      </span>
                      <div
                        onMouseDown={(e) => {
                          // Prevent blur event on the input field when clicking toggle
                          e.preventDefault();
                        }}
                        onClick={() => {
                          setEditInitialMode(prev => prev === 'english' ? 'tamil' : 'english');
                          // Refocus the field after toggling
                          setTimeout(() => {
                            if (editInitialRef.current) {
                              editInitialRef.current.focus();
                              const length = editModal?.initial?.length || 0;
                              if (editInitialRef.current.setSelectionRange) {
                                editInitialRef.current.setSelectionRange(length, length);
                              }
                            }
                          }, 50);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          background: editInitialMode === 'tamil' 
                            ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' 
                            : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          padding: '2px',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          width: '60px',
                          height: '20px',
                          position: 'relative',
                          transition: 'all 0.3s ease',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
                        }}
                      >
                        <div
                          style={{
                            position: 'absolute',
                            left: editInitialMode === 'english' ? '2px' : 'calc(100% - 30px)',
                            width: '28px',
                            height: '16px',
                            backgroundColor: '#ffffff',
                            borderRadius: '10px',
                            transition: 'left 0.3s ease',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                          }}
                        />
                        <span style={{
                          flex: 1,
                          textAlign: 'center',
                          fontSize: '0.6rem',
                          fontWeight: '600',
                          color: editInitialMode === 'english' ? '#1f2937' : '#ffffff',
                          zIndex: 1,
                          transition: 'color 0.3s ease'
                        }}>
                          EN
                        </span>
                        <span style={{
                          flex: 1,
                          textAlign: 'center',
                          fontSize: '0.6rem',
                          fontWeight: '600',
                          color: editInitialMode === 'tamil' ? '#1f2937' : '#ffffff',
                          zIndex: 1,
                          transition: 'color 0.3s ease'
                        }}>
                          த
                        </span>
                      </div>
                    </div>
                  </div>
                  {editInitialMode === 'tamil' ? (
                    <TamilInput
                      ref={editInitialRef}
                      value={editModal.initial || ''}
                      onChange={(text) => setEditModal({...editModal, initial: text})}
                      onKeyDown={(e) => handleEditModalKeyDown(e, 'initial')}
                      onFocus={() => {
                        if (!editFocusedField) {
                          setEditFocusedField('initial');
                        }
                      }}
                      onBlur={() => {
                        setTimeout(() => setEditFocusedField(null), 100);
                      }}
                      className="form-input"
                      placeholder="Initial"
                      mode={inputMode}
                      name="edit-initial"
                    />
                  ) : (
                    <input 
                      ref={editInitialRef}
                      type="text"
                      name="edit-initial"
                      value={editModal.initial || ''}
                      onChange={(e) => setEditModal({...editModal, initial: e.target.value.toUpperCase()})}
                      onKeyDown={(e) => handleEditModalKeyDown(e, 'initial')}
                      onFocus={() => {
                        if (!editFocusedField) {
                          setEditFocusedField('initial');
                        }
                      }}
                      onBlur={() => {
                        setTimeout(() => setEditFocusedField(null), 100);
                      }}
                      className="form-input"
                      placeholder="Initial"
                      style={{ textTransform: 'uppercase' }}
                    />
                  )}
                </div>

                {/* Name - Tamil only */}
                <div className="form-group">
                  <label className="form-label">Name (Tamil)</label>
                  <TamilInput
                    mode={inputMode}
                    name="edit-name"
                    value={editModal.name}
                    onChange={(text) => setEditModal({...editModal, name: text})}
                    onKeyDown={(e) => handleEditModalKeyDown(e, 'name')}
                    className="form-input"
                    placeholder="Name"
                  />
                </div>

                {/* Husband Business - Toggle */}
                <div className="form-group">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>Husband Business</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ 
                        fontSize: '0.7rem', 
                        color: '#6b7280',
                        fontWeight: '500',
                        fontFamily: 'monospace'
                      }}>
                        
                      </span>
                      <div
                        onMouseDown={(e) => {
                          e.preventDefault();
                        }}
                        onClick={() => {
                          setEditHusbandBusinessMode(prev => prev === 'english' ? 'tamil' : 'english');
                          setTimeout(() => {
                            if (editHusbandBusinessRef.current) {
                              editHusbandBusinessRef.current.focus();
                              const length = editModal?.husband_business?.length || 0;
                              if (editHusbandBusinessRef.current.setSelectionRange) {
                                editHusbandBusinessRef.current.setSelectionRange(length, length);
                              }
                            }
                          }, 50);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          background: editHusbandBusinessMode === 'tamil' 
                            ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' 
                            : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          padding: '2px',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          width: '60px',
                          height: '20px',
                          position: 'relative',
                          transition: 'all 0.3s ease',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
                        }}
                      >
                        <div
                          style={{
                            position: 'absolute',
                            left: editHusbandBusinessMode === 'english' ? '2px' : 'calc(100% - 30px)',
                            width: '28px',
                            height: '16px',
                            backgroundColor: '#ffffff',
                            borderRadius: '10px',
                            transition: 'left 0.3s ease',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                          }}
                        />
                        <span style={{
                          flex: 1,
                          textAlign: 'center',
                          fontSize: '0.6rem',
                          fontWeight: '600',
                          color: editHusbandBusinessMode === 'english' ? '#1f2937' : '#ffffff',
                          zIndex: 1,
                          transition: 'color 0.3s ease'
                        }}>
                          EN
                        </span>
                        <span style={{
                          flex: 1,
                          textAlign: 'center',
                          fontSize: '0.6rem',
                          fontWeight: '600',
                          color: editHusbandBusinessMode === 'tamil' ? '#1f2937' : '#ffffff',
                          zIndex: 1,
                          transition: 'color 0.3s ease'
                        }}>
                          த
                        </span>
                      </div>
                    </div>
                  </div>
                  {editHusbandBusinessMode === 'tamil' ? (
                    <TamilInput
                      ref={editHusbandBusinessRef}
                      value={editModal.husband_business || ''}
                      onChange={(text) => setEditModal({...editModal, husband_business: text})}
                      onKeyDown={(e) => handleEditModalKeyDown(e, 'husband_business')}
                      onFocus={() => {
                        if (!editFocusedField) {
                          setEditFocusedField('husband_business');
                        }
                      }}
                      onBlur={() => {
                        setTimeout(() => setEditFocusedField(null), 100);
                      }}
                      className="form-input"
                      placeholder="Husband Business"
                      mode={inputMode}
                      name="edit-husband_business"
                    />
                  ) : (
                    <input 
                      ref={editHusbandBusinessRef}
                      type="text"
                      name="edit-husband_business"
                      value={editModal.husband_business || ''}
                      onChange={(e) => setEditModal({...editModal, husband_business: e.target.value.toUpperCase()})}
                      onKeyDown={(e) => handleEditModalKeyDown(e, 'husband_business')}
                      onFocus={() => {
                        if (!editFocusedField) {
                          setEditFocusedField('husband_business');
                        }
                      }}
                      onBlur={() => {
                        setTimeout(() => setEditFocusedField(null), 100);
                      }}
                      className="form-input"
                      placeholder="Husband Business"
                      style={{ textTransform: 'uppercase' }}
                    />
                  )}
                </div>

                {/* Wife Business - Toggle */}
                <div className="form-group">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>Wife Business</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ 
                        fontSize: '0.7rem', 
                        color: '#6b7280',
                        fontWeight: '500',
                        fontFamily: 'monospace'
                      }}>
                        
                      </span>
                      <div
                        onMouseDown={(e) => {
                          e.preventDefault();
                        }}
                        onClick={() => {
                          setEditWifeBusinessMode(prev => prev === 'english' ? 'tamil' : 'english');
                          setTimeout(() => {
                            if (editWifeBusinessRef.current) {
                              editWifeBusinessRef.current.focus();
                              const length = editModal?.wife_business?.length || 0;
                              if (editWifeBusinessRef.current.setSelectionRange) {
                                editWifeBusinessRef.current.setSelectionRange(length, length);
                              }
                            }
                          }, 50);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          background: editWifeBusinessMode === 'tamil' 
                            ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' 
                            : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          padding: '2px',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          width: '60px',
                          height: '20px',
                          position: 'relative',
                          transition: 'all 0.3s ease',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
                        }}
                      >
                        <div
                          style={{
                            position: 'absolute',
                            left: editWifeBusinessMode === 'english' ? '2px' : 'calc(100% - 30px)',
                            width: '28px',
                            height: '16px',
                            backgroundColor: '#ffffff',
                            borderRadius: '10px',
                            transition: 'left 0.3s ease',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                          }}
                        />
                        <span style={{
                          flex: 1,
                          textAlign: 'center',
                          fontSize: '0.6rem',
                          fontWeight: '600',
                          color: editWifeBusinessMode === 'english' ? '#1f2937' : '#ffffff',
                          zIndex: 1,
                          transition: 'color 0.3s ease'
                        }}>
                          EN
                        </span>
                        <span style={{
                          flex: 1,
                          textAlign: 'center',
                          fontSize: '0.6rem',
                          fontWeight: '600',
                          color: editWifeBusinessMode === 'tamil' ? '#1f2937' : '#ffffff',
                          zIndex: 1,
                          transition: 'color 0.3s ease'
                        }}>
                          த
                        </span>
                      </div>
                    </div>
                  </div>
                  {editWifeBusinessMode === 'tamil' ? (
                    <TamilInput
                      ref={editWifeBusinessRef}
                      value={editModal.wife_business || ''}
                      onChange={(text) => setEditModal({...editModal, wife_business: text})}
                      onKeyDown={(e) => handleEditModalKeyDown(e, 'wife_business')}
                      onFocus={() => {
                        if (!editFocusedField) {
                          setEditFocusedField('wife_business');
                        }
                      }}
                      onBlur={() => {
                        setTimeout(() => setEditFocusedField(null), 100);
                      }}
                      className="form-input"
                      placeholder="Wife Business"
                      mode={inputMode}
                      name="edit-wife_business"
                    />
                  ) : (
                    <input 
                      ref={editWifeBusinessRef}
                      type="text"
                      name="edit-wife_business"
                      value={editModal.wife_business || ''}
                      onChange={(e) => setEditModal({...editModal, wife_business: e.target.value.toUpperCase()})}
                      onKeyDown={(e) => handleEditModalKeyDown(e, 'wife_business')}
                      onFocus={() => {
                        if (!editFocusedField) {
                          setEditFocusedField('wife_business');
                        }
                      }}
                      onBlur={() => {
                        setTimeout(() => setEditFocusedField(null), 100);
                      }}
                      className="form-input"
                      placeholder="Wife Business"
                      style={{ textTransform: 'uppercase' }}
                    />
                  )}
                </div>

                {/* Relation - Tamil only */}
                <div className="form-group">
                  <label className="form-label">Relation (Tamil)</label>
                  <TamilInput
                    mode={inputMode}
                    name="edit-relation"
                    value={editModal.relation || ''}
                    onChange={(text) => setEditModal({...editModal, relation: text})}
                    onKeyDown={(e) => handleEditModalKeyDown(e, 'relation')}
                    className="form-input"
                    placeholder="Relation"
                  />
                </div>

                {/* Amount */}
                <div className="form-group">
                  <label className="form-label">Amount</label>
                  <input 
                    type="number"
                    name="edit-amount"
                    value={editModal.amount}
                    onChange={(e) => setEditModal({...editModal, amount: parseFloat(e.target.value)})}
                    onKeyDown={(e) => handleEditModalKeyDown(e, 'amount')}
                    className="form-input"
                    placeholder="Amount"
                  />
                </div>

                {/* Payment Type */}
                <div className="form-group">
                  <label htmlFor="edit-payment-type-select" className="form-label">Payment Type</label>
                  <select 
                    id="edit-payment-type-select"
                    name="edit-payment_type"
                    value={editModal.payment_type}
                    onChange={(e) => setEditModal({...editModal, payment_type: e.target.value})}
                    onKeyDown={(e) => handleEditModalKeyDown(e, 'payment_type')}
                    className="form-select"
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button 
                  type="button"
                  onClick={() => setEditModal(null)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn btn-primary"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="modal-title">Delete Entry</h2>
            <p className="mb-2">Delete entry for {deleteConfirm.name}?</p>
            <p className="text-red-600 mb-4">This action cannot be undone!</p>
            <div className="modal-actions">
              <button 
                onClick={() => setDeleteConfirm(null)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={() => handleDelete(deleteConfirm.id)}
                className="btn btn-danger"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Validation Error Modal */}
      {validationError && (
        <div className="modal-overlay" onClick={() => setValidationError(null)}>
          <div className="modal-content" style={{ maxWidth: '450px' }} onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title" style={{ color: '#dc2626', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '2rem' }}>⚠️</span>
              Validation Error
            </h2>
            <p style={{ 
              fontSize: '1.1rem', 
              marginBottom: '1.5rem', 
              color: '#374151',
              whiteSpace: 'pre-line',
              lineHeight: '1.8'
            }}>
              {validationError}
            </p>
            <div className="modal-actions">
              <button 
                onClick={() => {
                  setValidationError(null);
                  // Focus on first empty required field
                  setTimeout(() => {
                    if (!formData.initial) {
                      document.querySelector('input[name="initial"]')?.focus();
                    } else if (!formData.village) {
                      document.querySelector('input[name="village"]')?.focus();
                    } else if (!formData.amount) {
                      document.querySelector('input[name="amount"]')?.focus();
                    }
                  }, 100);
                }}
                className="btn btn-primary"
                style={{ width: '100%' }}
                autoFocus
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {lastEntry && (
        <div className="thermal-receipt">
          <div className="receipt-title">MOI Tech</div>
          <div>{functionData.function_name}</div>
          <div>{functionData.function_date}</div>
          <div style={{margin: '0.5rem 0'}}>Bill #{billNumber}</div>
          <div className="receipt-section">
            <div>Name: {lastEntry.initial} {lastEntry.name}</div>
            <div>Village: {lastEntry.village}</div>
            <div>Phone: {lastEntry.phone}</div>
            <div>Payment: {lastEntry.payment_type}</div>
          </div>
          <div className="receipt-divider">
            <div style={{fontWeight: 'bold'}}>Amount Paid</div>
            <div className="receipt-amount">₹{lastEntry.amount}</div>
          </div>
          <div className="receipt-divider hide-on-print">
            <div style={{fontWeight: 'bold'}}>Total Collection</div>
            <div className="receipt-amount">₹{totalCollection.toFixed(2)}</div>
          </div>
          <div className="receipt-footer">
            <div>Thank you for your contribution!</div>
            <div>MOI Tech Collection Manager</div>
          </div>
        </div>
      )}

      {inlineEditModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <h2 className="modal-title">Edit {inlineEditModal.fieldLabel}</h2>
            <form onSubmit={(e) => {
              e.preventDefault();
              saveInlineEdit();
            }}>
              <div className="space-y-3">
                {/* Show toggle for fields that support both languages */}
                {(inlineEditModal.field === 'initial' || 
                  inlineEditModal.field === 'villageInitial' || 
                  inlineEditModal.field === 'business') && (
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
                    <div
                      onClick={() => setTypingMode(prev => prev === 'english' ? 'tamil' : 'english')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        background: typingMode === 'tamil' 
                          ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' 
                          : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        padding: '2px',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        width: '80px',
                        height: '24px',
                        position: 'relative',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          left: typingMode === 'english' ? '2px' : 'calc(100% - 40px)',
                          width: '38px',
                          height: '20px',
                          backgroundColor: '#ffffff',
                          borderRadius: '10px',
                          transition: 'left 0.3s ease',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                        }}
                      />
                      <span style={{
                        flex: 1,
                        textAlign: 'center',
                        fontSize: '0.65rem',
                        fontWeight: '600',
                        color: typingMode === 'english' ? '#1f2937' : '#ffffff',
                        zIndex: 1,
                        transition: 'color 0.3s ease'
                      }}>
                        EN
                      </span>
                      <span style={{
                        flex: 1,
                        textAlign: 'center',
                        fontSize: '0.65rem',
                        fontWeight: '600',
                        color: typingMode === 'tamil' ? '#1f2937' : '#ffffff',
                        zIndex: 1,
                        transition: 'color 0.3s ease'
                      }}>
                        த
                      </span>
                    </div>
                  </div>
                )}

                {/* Render appropriate input based on field type */}
                <div className="autosuggest-container" style={{ position: 'relative' }}>
                  {inlineEditModal.field === 'amount' ? (
                    <input 
                      type="number"
                      value={inlineEditModal.value}
                      onChange={(e) => setInlineEditModal({...inlineEditModal, value: e.target.value})}
                      onKeyDown={handleInlineEditKeyDown}
                      className="form-input"
                      placeholder={inlineEditModal.fieldLabel}
                      autoFocus
                      style={{ fontSize: '1.125rem' }}
                    />
                  ) : (inlineEditModal.field === 'name' || 
                         inlineEditModal.field === 'village' || 
                         inlineEditModal.field === 'relation' ||
                         (inlineEditModal.field === 'initial' && typingMode === 'tamil') ||
                         (inlineEditModal.field === 'villageInitial' && typingMode === 'tamil') ||
                         (inlineEditModal.field === 'business' && typingMode === 'tamil')) ? (
                    <TamilInput
                      mode={inputMode}
                      value={inlineEditModal.value}
                      onChange={(text) => handleInlineEditChange(text)}
                      onKeyDown={handleInlineEditKeyDown}
                      className="form-input"
                      placeholder={inlineEditModal.fieldLabel}
                      autoFocus
                      style={{ fontSize: '1.125rem' }}
                    />
                  ) : (
                    <input 
                      type="text"
                      value={inlineEditModal.value}
                      onChange={(e) => {
                        const value = e.target.value;
                        // Auto-uppercase for initial and villageInitial fields
                        const finalValue = (inlineEditModal.field === 'initial' || inlineEditModal.field === 'villageInitial') 
                          ? value.toUpperCase() 
                          : value;
                        handleInlineEditChange(finalValue);
                      }}
                      onKeyDown={handleInlineEditKeyDown}
                      className="form-input"
                      placeholder={inlineEditModal.fieldLabel}
                      autoFocus
                      style={{ 
                        fontSize: '1.125rem',
                        textTransform: (inlineEditModal.field === 'initial' || inlineEditModal.field === 'villageInitial') ? 'uppercase' : 'none'
                      }}
                    />
                  )}
                  
                  {/* Suggestions dropdown */}
                  {inlineEditModal.suggestions && inlineEditModal.suggestions.length > 0 && (
                    <div className="suggestions-list">
                      {inlineEditModal.suggestions.slice(0, 5).map((item, idx) => (
                        <div 
                          key={idx}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            const newValue = inlineEditModal.field === 'phone' ? item.phone : item;
                            setInlineEditModal({...inlineEditModal, value: newValue, suggestions: [], selectedIndex: -1});
                          }}
                          className={`suggestion-item ${idx === inlineEditModal.selectedIndex ? 'suggestion-active' : ''}`}
                        >
                          {inlineEditModal.field === 'phone' ? `${item.phone} - ${item.name}` : item}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-actions">
                <button 
                  type="button"
                  onClick={() => setInlineEditModal(null)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn btn-primary"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default EntryForm;
