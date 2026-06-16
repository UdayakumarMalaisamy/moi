import { useState, useEffect, useRef } from 'react';
import { Printer, Trash2, Phone, Clock, Receipt, Edit, X } from 'lucide-react';
import { functionAPI } from '../services/api';
import TamilInput from '../components/TamilInput';
import { testPrint } from '../utils/thermalPrinter';

function AdminPanel() {
  const [functions, setFunctions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    function_name: '',
    function_date: '',
    function_owner: '',
    details: '',
    thalaivan_initial: '',
    thalaivan_name: '',
    thalaivan_business: '',
    thalaivi_initial: '',
    thalaivi_name: '',
    thalaivi_business: '',
    hall_name: '',
    village_name: '',
    start_time: '',
    finish_time: ''
  });
  const [showForm, setShowForm] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showFinishTimePicker, setShowFinishTimePicker] = useState(false);
  const [showStartTimeSelector, setShowStartTimeSelector] = useState(false);
  const [showFinishTimeSelector, setShowFinishTimeSelector] = useState(false);
  const [startTimeAmPm, setStartTimeAmPm] = useState('AM');
  const [finishTimeAmPm, setFinishTimeAmPm] = useState('AM');
  
  // Refs for input fields to maintain focus
  const functionNameRef = useRef(null);
  const thalaivanRef = useRef(null);
  const thalaiviRef = useRef(null);
  const hallNameRef = useRef(null);
  const villageNameRef = useRef(null);
  const samyNameRef = useRef(null);
  const receiptHeaderRef = useRef(null);
  const receiptVillageNameRef = useRef(null);
  const receiptCustomTextRef = useRef(null);
  const receiptFooterRef = useRef(null);
  
  // Delete confirmation modal
  const [deleteConfirmModal, setDeleteConfirmModal] = useState(null);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState('');
  
  // Receipt settings
  const [receiptSettings, setReceiptSettings] = useState({
    samyName: localStorage.getItem('receiptSamyName') || '',
    header: localStorage.getItem('receiptHeader') || 'மொய் ரசீது',
    villageName: localStorage.getItem('receiptVillageName') || '',
    footer: localStorage.getItem('receiptFooter') || 'நன்றி! Thank You!',
    phoneNumber: localStorage.getItem('receiptPhoneNumber') || '',
    customText: localStorage.getItem('receiptCustomText') || '',
    silentPrint: localStorage.getItem('silentPrint') !== null ? localStorage.getItem('silentPrint') === 'true' : true // Default to true
  });
  const [showReceiptSettings, setShowReceiptSettings] = useState(false);
  
  // Input mode states for Thalaivan and Thalaivi fields
  const [inputMode, setInputMode] = useState('english'); // 'english', 'bamini', or 'transliterate'
  const [thalaivanMode, setThalaivanMode] = useState('english');
  const [thalaiviMode, setThalaiviMode] = useState('english');
  const [functionNameMode, setFunctionNameMode] = useState('english');
  const [hallNameMode, setHallNameMode] = useState('english');
  const [villageNameMode, setVillageNameMode] = useState('english');
  const [samyNameMode, setSamyNameMode] = useState('english');
  const [receiptHeaderMode, setReceiptHeaderMode] = useState('english');
  const [receiptVillageNameMode, setReceiptVillageNameMode] = useState('english');
  const [receiptCustomTextMode, setReceiptCustomTextMode] = useState('english');
  const [receiptFooterMode, setReceiptFooterMode] = useState('english');

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    loadFunctions();
  }, []);

  // Tilde key handler for toggling field modes
  useEffect(() => {
    const handleTildeKey = (e) => {
      // Check for tilde key (~) or backtick (`) - use keyCode for better compatibility
      if (e.key === '`' || e.key === '~' || e.keyCode === 192) {
        e.preventDefault();
        e.stopPropagation();
        
        // Get the currently focused element
        const focusedElement = document.activeElement;
        const fieldName = focusedElement?.getAttribute('name');
        
        // Store cursor position
        const cursorPos = focusedElement?.selectionStart;
        
        // Toggle the mode for the currently focused field and refocus
        if (fieldName === 'function_name') {
          setFunctionNameMode(prev => prev === 'english' ? 'tamil' : 'english');
          setTimeout(() => {
            if (functionNameRef.current) {
              functionNameRef.current.focus();
              if (cursorPos !== undefined) {
                functionNameRef.current.setSelectionRange(cursorPos, cursorPos);
              }
            }
          }, 0);
        } else if (fieldName === 'thalaivan_details') {
          setThalaivanMode(prev => prev === 'english' ? 'tamil' : 'english');
          setTimeout(() => {
            if (thalaivanRef.current) {
              thalaivanRef.current.focus();
              if (cursorPos !== undefined) {
                thalaivanRef.current.setSelectionRange(cursorPos, cursorPos);
              }
            }
          }, 0);
        } else if (fieldName === 'thalaivi_details') {
          setThalaiviMode(prev => prev === 'english' ? 'tamil' : 'english');
          setTimeout(() => {
            if (thalaiviRef.current) {
              thalaiviRef.current.focus();
              if (cursorPos !== undefined) {
                thalaiviRef.current.setSelectionRange(cursorPos, cursorPos);
              }
            }
          }, 0);
        } else if (fieldName === 'hall_name') {
          setHallNameMode(prev => prev === 'english' ? 'tamil' : 'english');
          setTimeout(() => {
            if (hallNameRef.current) {
              hallNameRef.current.focus();
              if (cursorPos !== undefined) {
                hallNameRef.current.setSelectionRange(cursorPos, cursorPos);
              }
            }
          }, 0);
        } else if (fieldName === 'village_name') {
          setVillageNameMode(prev => prev === 'english' ? 'tamil' : 'english');
          setTimeout(() => {
            if (villageNameRef.current) {
              villageNameRef.current.focus();
              if (cursorPos !== undefined) {
                villageNameRef.current.setSelectionRange(cursorPos, cursorPos);
              }
            }
          }, 0);
        } else if (fieldName === 'samy_name') {
          setSamyNameMode(prev => prev === 'english' ? 'tamil' : 'english');
          setTimeout(() => {
            if (samyNameRef.current) {
              samyNameRef.current.focus();
              if (cursorPos !== undefined) {
                samyNameRef.current.setSelectionRange(cursorPos, cursorPos);
              }
            }
          }, 0);
        } else if (fieldName === 'receipt_header') {
          setReceiptHeaderMode(prev => prev === 'english' ? 'tamil' : 'english');
          setTimeout(() => {
            if (receiptHeaderRef.current) {
              receiptHeaderRef.current.focus();
              if (cursorPos !== undefined) {
                receiptHeaderRef.current.setSelectionRange(cursorPos, cursorPos);
              }
            }
          }, 0);
        } else if (fieldName === 'receipt_village_name') {
          setReceiptVillageNameMode(prev => prev === 'english' ? 'tamil' : 'english');
          setTimeout(() => {
            if (receiptVillageNameRef.current) {
              receiptVillageNameRef.current.focus();
              if (cursorPos !== undefined) {
                receiptVillageNameRef.current.setSelectionRange(cursorPos, cursorPos);
              }
            }
          }, 0);
        } else if (fieldName === 'receipt_custom_text') {
          setReceiptCustomTextMode(prev => prev === 'english' ? 'tamil' : 'english');
          setTimeout(() => {
            if (receiptCustomTextRef.current) {
              receiptCustomTextRef.current.focus();
              if (cursorPos !== undefined) {
                receiptCustomTextRef.current.setSelectionRange(cursorPos, cursorPos);
              }
            }
          }, 0);
        } else if (fieldName === 'receipt_footer') {
          setReceiptFooterMode(prev => prev === 'english' ? 'tamil' : 'english');
          setTimeout(() => {
            if (receiptFooterRef.current) {
              receiptFooterRef.current.focus();
              if (cursorPos !== undefined) {
                receiptFooterRef.current.setSelectionRange(cursorPos, cursorPos);
              }
            }
          }, 0);
        }
      }
    };

    // Use capture phase to catch the event before it reaches input fields
    window.addEventListener('keydown', handleTildeKey, true);
    return () => window.removeEventListener('keydown', handleTildeKey, true);
  }, []);

  // ESC key handler for modals
  useEffect(() => {
    const handleEscKey = (e) => {
      if (e.key === 'Escape') {
        if (deleteConfirmModal) {
          setDeleteConfirmModal(null);
          setDeleteConfirmInput('');
        }
        setShowStartTimePicker(false);
        setShowFinishTimePicker(false);
      }
    };

    const handleClickOutside = (e) => {
      if (!e.target.closest('.time-picker-container')) {
        setShowStartTimePicker(false);
        setShowFinishTimePicker(false);
      }
    };

    window.addEventListener('keydown', handleEscKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleEscKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [deleteConfirmModal]);

  const loadFunctions = async () => {
    try {
      const res = await functionAPI.getAll();
      setFunctions(res.data);
    } catch (err) {
      alert('Error loading functions');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Parse Thalaivan combined field: "Initial. Name - Business"
      let thalaivanInitial = '';
      let thalaivanName = '';
      let thalaivanBusiness = '';
      
      const thalaivanValue = formData.thalaivan_initial.trim();
      if (thalaivanValue) {
        const businessSplit = thalaivanValue.split(' - ');
        const namePart = businessSplit[0].trim();
        thalaivanBusiness = businessSplit.length > 1 ? businessSplit[1].trim() : '';
        
        const initialSplit = namePart.split('. ');
        if (initialSplit.length > 1) {
          thalaivanInitial = initialSplit[0].trim();
          thalaivanName = initialSplit.slice(1).join('. ').trim();
        } else {
          thalaivanName = namePart;
        }
      }
      
      // Parse Thalaivi combined field: "Initial. Name - Business"
      let thalaiviInitial = '';
      let thalaiviName = '';
      let thalaviBusiness = '';
      
      const thalaiviValue = formData.thalaivi_initial.trim();
      if (thalaiviValue) {
        const businessSplit = thalaiviValue.split(' - ');
        const namePart = businessSplit[0].trim();
        thalaviBusiness = businessSplit.length > 1 ? businessSplit[1].trim() : '';
        
        const initialSplit = namePart.split('. ');
        if (initialSplit.length > 1) {
          thalaiviInitial = initialSplit[0].trim();
          thalaiviName = initialSplit.slice(1).join('. ').trim();
        } else {
          thalaiviName = namePart;
        }
      }
      
      const submitData = {
        ...formData,
        thalaivan_initial: thalaivanInitial,
        thalaivan_name: thalaivanName,
        thalaivan_business: thalaivanBusiness,
        thalaivi_initial: thalaiviInitial,
        thalaivi_name: thalaiviName,
        thalaivi_business: thalaviBusiness
      };
      
      if (editingId) {
        await functionAPI.update(editingId, submitData);
      } else {
        // Create new function and auto-select it in EntryForm
        const createResponse = await functionAPI.create(submitData);
        const newFunctionId = createResponse.data.id;
        // Save to localStorage so EntryForm auto-selects it
        localStorage.setItem('selectedFunction', newFunctionId.toString());
      }
      setShowForm(false);
      setEditingId(null);
      setFormData({ 
        function_name: '', 
        function_date: '', 
        function_owner: '', 
        details: '',
        thalaivan_initial: '',
        thalaivan_name: '',
        thalaivan_business: '',
        thalaivi_initial: '',
        thalaivi_name: '',
        thalaivi_business: '',
        hall_name: '',
        village_name: '',
        start_time: '',
        finish_time: ''
      });
      // Reset modes to English
      setInputMode('english');
      setThalaivanMode('english');
      setThalaiviMode('english');
      setFunctionNameMode('english');
      setHallNameMode('english');
      setVillageNameMode('english');
      loadFunctions();
    } catch (err) {
      alert('Error saving function');
    }
  };

  const handleEdit = (func) => {
    console.log('Editing function:', func); // Debug log
    setEditingId(func.id);
    
    // Combine Thalaivan fields: "Initial. Name - Business"
    let thalaivanCombined = '';
    if (func.thalaivan_initial || func.thalaivan_name || func.thalaivan_business) {
      const parts = [];
      if (func.thalaivan_initial) {
        parts.push(`${func.thalaivan_initial}.`);
      }
      if (func.thalaivan_name) {
        parts.push(func.thalaivan_name);
      }
      const namePart = parts.join(' ');
      
      if (func.thalaivan_business) {
        thalaivanCombined = `${namePart} - ${func.thalaivan_business}`;
      } else {
        thalaivanCombined = namePart;
      }
    }
    
    // Combine Thalaivi fields: "Initial. Name - Business"
    let thalaiviCombined = '';
    if (func.thalaivi_initial || func.thalaivi_name || func.thalaivi_business) {
      const parts = [];
      if (func.thalaivi_initial) {
        parts.push(`${func.thalaivi_initial}.`);
      }
      if (func.thalaivi_name) {
        parts.push(func.thalaivi_name);
      }
      const namePart = parts.join(' ');
      
      if (func.thalaivi_business) {
        thalaiviCombined = `${namePart} - ${func.thalaivi_business}`;
      } else {
        thalaiviCombined = namePart;
      }
    }
    
    const newFormData = {
      function_name: func.function_name || '',
      function_date: func.function_date || '',
      function_owner: func.function_owner || '',
      details: func.details || '',
      thalaivan_initial: thalaivanCombined,
      thalaivan_name: '',
      thalaivan_business: '',
      thalaivi_initial: thalaiviCombined,
      thalaivi_name: '',
      thalaivi_business: '',
      hall_name: func.hall_name || '',
      village_name: func.village_name || '',
      start_time: func.start_time || '',
      finish_time: func.finish_time || ''
    };
    
    console.log('Setting form data:', newFormData); // Debug log
    setFormData(newFormData);
    setShowForm(true);
    // Scroll to top to show form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (func) => {
    console.log('Delete function called for:', func);
    
    // Show custom delete confirmation modal
    setDeleteConfirmModal(func);
    setDeleteConfirmInput('');
  };
  
  const confirmDelete = async () => {
    const func = deleteConfirmModal;
    
    if (deleteConfirmInput !== 'DELETE') {
      alert('You must type "DELETE" exactly to confirm.');
      return;
    }
    
    console.log('All confirmations passed, attempting to delete function ID:', func.id);

    try {
      console.log('Calling functionAPI.delete with ID:', func.id);
      const response = await functionAPI.delete(func.id);
      console.log('Delete response:', response);
      console.log('Delete successful!');
      
      alert('Function and all associated entries deleted successfully!');
      
      // Close modal
      setDeleteConfirmModal(null);
      setDeleteConfirmInput('');
      
      console.log('Reloading functions list...');
      await loadFunctions();
      console.log('Functions list reloaded');
    } catch (err) {
      console.error('Error deleting function:', err);
      console.error('Error details:', err.response);
      console.error('Error message:', err.message);
      console.error('Error stack:', err.stack);
      
      const errorMessage = err.response?.data?.error || err.message || 'Unknown error';
      alert(`Error deleting function: ${errorMessage}\n\nPlease check the console for more details.`);
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const formatTime12Hour = (time24) => {
    if (!time24) return '';
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  const getCurrentTime12Hour = () => {
    const hours = currentTime.getHours();
    const minutes = currentTime.getMinutes();
    const seconds = currentTime.getSeconds();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const hour12 = hours % 12 || 12;
    return {
      time: `${String(hour12).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')} ${ampm}`,
      time24: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
    };
  };

  const setCurrentTimeToField = (field) => {
    const { time24 } = getCurrentTime12Hour();
    setFormData({...formData, [field]: time24});
    if (field === 'start_time') {
      setShowStartTimePicker(false);
    } else {
      setShowFinishTimePicker(false);
    }
  };

  const saveReceiptSettings = () => {
    localStorage.setItem('receiptSamyName', receiptSettings.samyName);
    localStorage.setItem('receiptHeader', receiptSettings.header);
    localStorage.setItem('receiptVillageName', receiptSettings.villageName);
    localStorage.setItem('receiptFooter', receiptSettings.footer);
    localStorage.setItem('receiptPhoneNumber', receiptSettings.phoneNumber);
    localStorage.setItem('receiptCustomText', receiptSettings.customText);
    localStorage.setItem('silentPrint', receiptSettings.silentPrint.toString());
    alert('Receipt settings saved successfully!');
    setShowReceiptSettings(false);
  };

  // Handle Enter key to move to next field
  const handleKeyDown = (e, currentField) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      
      // Define field order
      const fieldOrder = [
        'function_name', 'function_date', 'thalaivan_details', 'thalaivi_details',
        'hall_name', 'village_name', 'start_time', 'finish_time'
      ];
      
      const currentIndex = fieldOrder.indexOf(currentField);
      const nextField = fieldOrder[currentIndex + 1];
      
      if (nextField) {
        // Focus next field
        const nextInput = document.querySelector(`[name="${nextField}"]`);
        if (nextInput) {
          nextInput.focus();
        }
      }
    }
  };

  return (
    <div>
      {!showForm ? (
        <>
          <div className="flex justify-between items-center mb-6">
            <h1 className="page-title">Admin Panel</h1>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button 
                onClick={() => setShowReceiptSettings(!showReceiptSettings)}
                className="btn btn-secondary"
                style={{
                  backgroundColor: '#f59e0b',
                  color: 'white'
                }}
              >
                <Receipt size={18} style={{ marginRight: '8px' }} />
                Receipt Settings
              </button>
              <button 
                onClick={testPrint}
                className="btn btn-secondary"
                style={{
                  backgroundColor: '#10b981',
                  color: 'white'
                }}
              >
                <Printer size={18} style={{ marginRight: '8px' }} />
                Test Thermal Printer
              </button>
              <button 
                onClick={() => { 
                  setShowForm(true); 
                  setEditingId(null);
                  const today = new Date().toISOString().split('T')[0]; // Get current date in YYYY-MM-DD format
                  setFormData({ 
                    function_name: '', 
                    function_date: today, 
                    function_owner: '', 
                    details: '',
                    thalaivan_initial: '',
                    thalaivan_name: '',
                    thalaivan_business: '',
                    thalaivi_initial: '',
                    thalaivi_name: '',
                    thalaivi_business: '',
                    hall_name: '',
                    village_name: '',
                    start_time: '',
                    finish_time: ''
                  }); 
                }}
                className="btn btn-primary"
              >
                Create Function
              </button>
            </div>
          </div>

          {/* Receipt Settings Form */}
          {showReceiptSettings && (
            <div className="card" style={{ marginBottom: '2rem', maxWidth: '800px', margin: '0 auto 2rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem', color: '#333', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Receipt size={24} />
                Receipt Settings
              </h2>
              
              {/* Samy Name Field */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>சாமி பெயர் (Samy Name)</label>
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
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setSamyNameMode(prev => prev === 'english' ? 'tamil' : 'english');
                        setTimeout(() => {
                          if (samyNameRef.current) {
                            samyNameRef.current.focus();
                          }
                        }, 0);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        background: samyNameMode === 'tamil' 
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
                          left: samyNameMode === 'english' ? '1px' : 'calc(100% - 31px)',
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
                        color: samyNameMode === 'english' ? '#1f2937' : '#ffffff',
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
                        color: samyNameMode === 'tamil' ? '#1f2937' : '#ffffff',
                        zIndex: 1,
                        transition: 'color 0.3s ease'
                      }}>
                        த
                      </span>
                    </div>
                  </div>
                </div>
                <TamilInput
                  ref={samyNameRef}
                  value={receiptSettings.samyName}
                  onChange={(text) => setReceiptSettings({...receiptSettings, samyName: text})}
                  className="form-input"
                  placeholder="ஸ்ரீ முருகன்"
                  name="samy_name"
                  mode={samyNameMode === 'tamil' ? inputMode : 'plain'}
                />
                <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
                  This name will appear at the very top of the receipt
                </p>
              </div>
              
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>Receipt Header (Top)</label>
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
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setReceiptHeaderMode(prev => prev === 'english' ? 'tamil' : 'english');
                        setTimeout(() => {
                          if (receiptHeaderRef.current) {
                            receiptHeaderRef.current.focus();
                          }
                        }, 0);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        background: receiptHeaderMode === 'tamil' 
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
                          left: receiptHeaderMode === 'english' ? '1px' : 'calc(100% - 31px)',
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
                        color: receiptHeaderMode === 'english' ? '#1f2937' : '#ffffff',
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
                        color: receiptHeaderMode === 'tamil' ? '#1f2937' : '#ffffff',
                        zIndex: 1,
                        transition: 'color 0.3s ease'
                      }}>
                        த
                      </span>
                    </div>
                  </div>
                </div>
                <TamilInput
                  ref={receiptHeaderRef}
                  value={receiptSettings.header}
                  onChange={(text) => setReceiptSettings({...receiptSettings, header: text})}
                  className="form-input"
                  placeholder="மொய் ரசீது"
                  name="receipt_header"
                  mode={receiptHeaderMode === 'tamil' ? inputMode : 'plain'}
                />
                <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
                  This text will appear at the top of the receipt
                </p>
              </div>
              
              {/* Village/Town Name Field */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>ஊர் பெயர் (Village/Town Name)</label>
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
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setReceiptVillageNameMode(prev => prev === 'english' ? 'tamil' : 'english');
                        setTimeout(() => {
                          if (receiptVillageNameRef.current) {
                            receiptVillageNameRef.current.focus();
                          }
                        }, 0);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        background: receiptVillageNameMode === 'tamil' 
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
                          left: receiptVillageNameMode === 'english' ? '1px' : 'calc(100% - 31px)',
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
                        color: receiptVillageNameMode === 'english' ? '#1f2937' : '#ffffff',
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
                        color: receiptVillageNameMode === 'tamil' ? '#1f2937' : '#ffffff',
                        zIndex: 1,
                        transition: 'color 0.3s ease'
                      }}>
                        த
                      </span>
                    </div>
                  </div>
                </div>
                <TamilInput
                  ref={receiptVillageNameRef}
                  value={receiptSettings.villageName}
                  onChange={(text) => setReceiptSettings({...receiptSettings, villageName: text})}
                  className="form-input"
                  placeholder="சென்னை"
                  name="receipt_village_name"
                  mode={receiptVillageNameMode === 'tamil' ? inputMode : 'plain'}
                />
                <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
                  This village/town name will appear below the receipt header
                </p>
              </div>
              
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>Receipt Footer (Bottom Thank You Message)</label>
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
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setReceiptFooterMode(prev => prev === 'english' ? 'tamil' : 'english');
                        setTimeout(() => {
                          if (receiptFooterRef.current) {
                            receiptFooterRef.current.focus();
                          }
                        }, 0);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        background: receiptFooterMode === 'tamil' 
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
                          left: receiptFooterMode === 'english' ? '1px' : 'calc(100% - 31px)',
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
                        color: receiptFooterMode === 'english' ? '#1f2937' : '#ffffff',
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
                        color: receiptFooterMode === 'tamil' ? '#1f2937' : '#ffffff',
                        zIndex: 1,
                        transition: 'color 0.3s ease'
                      }}>
                        த
                      </span>
                    </div>
                  </div>
                </div>
                <TamilInput
                  ref={receiptFooterRef}
                  value={receiptSettings.footer}
                  onChange={(text) => setReceiptSettings({...receiptSettings, footer: text})}
                  className="form-input"
                  placeholder="நன்றி! Thank You!"
                  name="receipt_footer"
                  mode={receiptFooterMode === 'tamil' ? inputMode : 'plain'}
                />
                <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
                  This text will appear at the bottom of the receipt
                </p>
              </div>

              {/* Phone Number Field */}
              <div style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Phone size={16} />
                  Phone Number (Optional)
                </label>
                <input
                  type="tel"
                  value={receiptSettings.phoneNumber}
                  onChange={(e) => setReceiptSettings({...receiptSettings, phoneNumber: e.target.value})}
                  className="form-input"
                  placeholder="Enter phone number (e.g., 9876543210)"
                  maxLength="15"
                />
                <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
                  This phone number will appear on the receipt header
                </p>
              </div>

              {/* Custom Text Field */}
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <label className="form-label" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    ✏️ Custom Text (Optional)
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
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setReceiptCustomTextMode(prev => prev === 'english' ? 'tamil' : 'english');
                        setTimeout(() => {
                          if (receiptCustomTextRef.current) {
                            receiptCustomTextRef.current.focus();
                          }
                        }, 0);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        background: receiptCustomTextMode === 'tamil' 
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
                          left: receiptCustomTextMode === 'english' ? '1px' : 'calc(100% - 31px)',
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
                        color: receiptCustomTextMode === 'english' ? '#1f2937' : '#ffffff',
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
                        color: receiptCustomTextMode === 'tamil' ? '#1f2937' : '#ffffff',
                        zIndex: 1,
                        transition: 'color 0.3s ease'
                      }}>
                        த
                      </span>
                    </div>
                  </div>
                </div>
                <TamilInput
                  ref={receiptCustomTextRef}
                  value={receiptSettings.customText}
                  onChange={(text) => setReceiptSettings({...receiptSettings, customText: text})}
                  className="form-input"
                  placeholder="Enter any custom text (e.g., address, message)"
                  name="receipt_custom_text"
                  mode={receiptCustomTextMode === 'tamil' ? inputMode : 'plain'}
                />
                <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
                  This text will appear below the thank you message at the bottom of the receipt
                </p>
              </div>

              {/* Silent Print Option */}
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.75rem',
                  cursor: 'pointer',
                  padding: '1rem',
                  backgroundColor: '#f9fafb',
                  borderRadius: '0.5rem',
                  border: '2px solid #e5e7eb'
                }}>
                  <input
                    type="checkbox"
                    checked={receiptSettings.silentPrint}
                    onChange={(e) => setReceiptSettings({...receiptSettings, silentPrint: e.target.checked})}
                    style={{
                      width: '1.25rem',
                      height: '1.25rem',
                      cursor: 'pointer'
                    }}
                  />
                  <div>
                    <div style={{ fontWeight: '600', color: '#1f2937', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Printer size={18} />
                      Silent Print (Auto Print without Dialog)
                    </div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                      Enable this to print directly to default printer without showing print dialog. 
                      When enabled, pressing Enter will automatically print the receipt.
                    </div>
                  </div>
                </label>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button 
                  onClick={() => setShowReceiptSettings(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button 
                  onClick={saveReceiptSettings}
                  className="btn btn-primary"
                >
                  Save Settings
                </button>
              </div>
            </div>
          )}

          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Function Name</th>
                  <th>Date</th>
                  <th>Owner</th>
                  <th style={{ width: '200px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {functions.map(func => {
                  // Build Thalaivan full name
                  const thalaivanName = [
                    func.thalaivan_initial ? `${func.thalaivan_initial}.` : '',
                    func.thalaivan_name || ''
                  ].filter(Boolean).join(' ').trim() || '-';
                  
                  return (
                  <tr key={func.id}>
                    <td>{func.function_name}</td>
                    <td>{formatDate(func.function_date)}</td>
                    <td>{thalaivanName}</td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                        <button 
                          onClick={() => handleEdit(func)}
                          className="btn btn-primary btn-sm"
                          style={{
                            padding: '0.5rem 1rem',
                            fontSize: '0.875rem'
                          }}
                        >
                          <Edit size={16} style={{ marginRight: '4px' }} />
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(func)}
                          className="btn btn-sm"
                          style={{
                            padding: '0.5rem 1rem',
                            fontSize: '0.875rem',
                            backgroundColor: '#dc2626',
                            color: 'white',
                            border: 'none',
                            borderRadius: '0.375rem',
                            cursor: 'pointer',
                            fontWeight: '500'
                          }}
                        >
                          <Trash2 size={16} style={{ marginRight: '4px' }} />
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
        </>
      ) : (
        <>
          <div className="flex items-center mb-6">
            <button 
              onClick={() => { setShowForm(false); setEditingId(null); }}
              className="btn btn-secondary"
              style={{ marginRight: '1rem' }}
            >
              ← Back
            </button>
            <h1 className="page-title" style={{ margin: 0 }}>
              {editingId ? 'Edit Function' : 'Create New Function'}
            </h1>
          </div>

          <div className="card" style={{ maxWidth: '1400px', margin: '0 auto' }}>
            <form onSubmit={handleSubmit}>
              {/* Mode Selection Buttons */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1rem', 
                marginBottom: '2rem',
                padding: '1rem 1.5rem',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '8px'
              }}>
                <span style={{ fontWeight: '600', fontSize: '1rem', color: 'white' }}>Tamil Input Mode:</span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setInputMode('english')}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: inputMode === 'english' ? 'white' : 'transparent',
                      color: inputMode === 'english' ? '#667eea' : 'white',
                      border: inputMode === 'english' ? 'none' : '2px solid white',
                      borderRadius: '0.375rem',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '0.875rem',
                      transition: 'all 0.2s'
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
                      color: inputMode === 'bamini' ? '#667eea' : 'white',
                      border: inputMode === 'bamini' ? 'none' : '2px solid white',
                      borderRadius: '0.375rem',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '0.875rem',
                      transition: 'all 0.2s'
                    }}
                  >
                    Bamini
                  </button>
                  {/* <button
                    type="button"
                    onClick={() => setInputMode('transliterate')}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: inputMode === 'transliterate' ? 'white' : 'transparent',
                      color: inputMode === 'transliterate' ? '#667eea' : 'white',
                      border: inputMode === 'transliterate' ? 'none' : '2px solid white',
                      borderRadius: '0.375rem',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '0.875rem',
                      transition: 'all 0.2s'
                    }}
                  >
                    Transliterate
                  </button> */}
                </div>
              </div>
              
              {/* Function Basic Info */}
              <div style={{ 
                backgroundColor: '#f8f9fa', 
                padding: '1rem 1.5rem', 
                marginBottom: '1.5rem',
                borderRadius: '8px',
                borderLeft: '4px solid #667eea'
              }}>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '600', color: '#333' }}>
                  விழா விவரங்கள் (Function Details)
                </h3>
              </div>

              <div className="grid grid-cols-1 md-grid-cols-2 gap-6" style={{ marginBottom: '2rem' }}>
                <div className="form-group">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>
                      விழா பெயர் (Function Name) *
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
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setFunctionNameMode(prev => prev === 'english' ? 'tamil' : 'english');
                          setTimeout(() => {
                            if (functionNameRef.current) {
                              functionNameRef.current.focus();
                            }
                          }, 0);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          background: functionNameMode === 'tamil' 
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
                            left: functionNameMode === 'english' ? '1px' : 'calc(100% - 31px)',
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
                          color: functionNameMode === 'english' ? '#1f2937' : '#ffffff',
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
                          color: functionNameMode === 'tamil' ? '#1f2937' : '#ffffff',
                          zIndex: 1,
                          transition: 'color 0.3s ease'
                        }}>
                          த
                        </span>
                      </div>
                    </div>
                  </div>
                  <TamilInput
                    ref={functionNameRef}
                    value={formData.function_name}
                    onChange={(text) => {
                      // Convert English letters to uppercase
                      const uppercaseText = text.replace(/[a-z]/g, (char) => char.toUpperCase());
                      setFormData({...formData, function_name: uppercaseText});
                    }}
                    onKeyDown={(e) => handleKeyDown(e, 'function_name')}
                    className="form-input"
                    placeholder="விழா பெயர்"
                    name="function_name"
                    mode={functionNameMode === 'tamil' ? inputMode : 'plain'}
                    uppercaseEnglish={functionNameMode === 'english'}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    தேதி (Date) *
                  </label>
                  <input 
                    type="date"
                    required
                    value={formData.function_date}
                    onChange={(e) => setFormData({...formData, function_date: e.target.value})}
                    onKeyDown={(e) => handleKeyDown(e, 'function_date')}
                    className="form-input"
                    name="function_date"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    விழா உரிமையாளர் (Function Owner)
                  </label>
                  <input 
                    type="text"
                    value={formData.function_owner}
                    onChange={(e) => setFormData({...formData, function_owner: e.target.value})}
                    onKeyDown={(e) => handleKeyDown(e, 'function_owner')}
                    className="form-input"
                    placeholder="owner name"
                    name="function_owner"
                  />
                </div>
              </div>

              {/* Thalaivan Details */}
              <div style={{ 
                backgroundColor: '#f8f9fa', 
                padding: '1rem 1.5rem', 
                marginBottom: '1.5rem',
                borderRadius: '8px',
                borderLeft: '4px solid #28a745'
              }}>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '600', color: '#333' }}>
                  தலைவன் & தலைவி விவரங்கள் (Thalaivan & Thalaivi Details)
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-6" style={{ marginBottom: '2rem' }}>
                {/* Thalaivan Combined Field */}
                <div className="form-group" style={{ position: 'relative' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>
                      தலைவன் விவரங்கள் (Thalaivan Details)
                      <span style={{ fontSize: '0.875rem', color: '#6b7280', marginLeft: '0.5rem' }}>
                        (Format: Initial. Name - Business)
                      </span>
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
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setThalaivanMode(prev => prev === 'english' ? 'tamil' : 'english');
                          setTimeout(() => {
                            if (thalaivanRef.current) {
                              thalaivanRef.current.focus();
                            }
                          }, 0);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          background: thalaivanMode === 'tamil' 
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
                            left: thalaivanMode === 'english' ? '1px' : 'calc(100% - 31px)',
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
                          color: thalaivanMode === 'english' ? '#1f2937' : '#ffffff',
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
                          color: thalaivanMode === 'tamil' ? '#1f2937' : '#ffffff',
                          zIndex: 1,
                          transition: 'color 0.3s ease'
                        }}>
                          த
                        </span>
                      </div>
                    </div>
                  </div>
                  <TamilInput
                    ref={thalaivanRef}
                    value={formData.thalaivan_initial}
                    onChange={(text) => {
                      // Convert English letters to uppercase only in English mode
                      if (thalaivanMode === 'english') {
                        const uppercaseText = text.replace(/[a-z]/g, (char) => char.toUpperCase());
                        setFormData({...formData, thalaivan_initial: uppercaseText});
                      } else {
                        setFormData({...formData, thalaivan_initial: text});
                      }
                    }}
                    onKeyDown={(e) => handleKeyDown(e, 'thalaivan_details')}
                    className="form-input"
                    placeholder="M. MURUGAN - SHOP"
                    name="thalaivan_details"
                    mode={thalaivanMode === 'tamil' ? inputMode : 'plain'}
                    uppercaseEnglish={thalaivanMode === 'english'}
                  />
                </div>

                {/* Thalaivi Combined Field */}
                <div className="form-group" style={{ position: 'relative' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>
                      தலைவி விவரங்கள் (Thalaivi Details)
                      <span style={{ fontSize: '0.875rem', color: '#6b7280', marginLeft: '0.5rem' }}>
                        (Format: Initial. Name - Business)
                      </span>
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
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setThalaiviMode(prev => prev === 'english' ? 'tamil' : 'english');
                          setTimeout(() => {
                            if (thalaiviRef.current) {
                              thalaiviRef.current.focus();
                            }
                          }, 0);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          background: thalaiviMode === 'tamil' 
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
                            left: thalaiviMode === 'english' ? '1px' : 'calc(100% - 31px)',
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
                          color: thalaiviMode === 'english' ? '#1f2937' : '#ffffff',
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
                          color: thalaiviMode === 'tamil' ? '#1f2937' : '#ffffff',
                          zIndex: 1,
                          transition: 'color 0.3s ease'
                        }}>
                          த
                        </span>
                      </div>
                    </div>
                  </div>
                  <TamilInput
                    ref={thalaiviRef}
                    value={formData.thalaivi_initial}
                    onChange={(text) => {
                      // Convert English letters to uppercase only in English mode
                      if (thalaiviMode === 'english') {
                        const uppercaseText = text.replace(/[a-z]/g, (char) => char.toUpperCase());
                        setFormData({...formData, thalaivi_initial: uppercaseText});
                      } else {
                        setFormData({...formData, thalaivi_initial: text});
                      }
                    }}
                    onKeyDown={(e) => handleKeyDown(e, 'thalaivi_details')}
                    className="form-input"
                    placeholder="S. SELVI - SHOP"
                    name="thalaivi_details"
                    mode={thalaiviMode === 'tamil' ? inputMode : 'plain'}
                    uppercaseEnglish={thalaiviMode === 'english'}
                  />
                </div>
              </div>

              {/* Location Details */}
              <div style={{ 
                backgroundColor: '#f8f9fa', 
                padding: '1rem 1.5rem', 
                marginBottom: '1.5rem',
                borderRadius: '8px',
                borderLeft: '4px solid #17a2b8'
              }}>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '600', color: '#333' }}>
                  இடம் விவரங்கள் (Location Details)
                </h3>
              </div>

              <div className="grid grid-cols-1 md-grid-cols-2 gap-6" style={{ marginBottom: '2rem' }}>
                <div className="form-group">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>மண்டபம் பெயர் (Hall Name)</label>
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
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setHallNameMode(prev => prev === 'english' ? 'tamil' : 'english');
                          setTimeout(() => {
                            if (hallNameRef.current) {
                              hallNameRef.current.focus();
                            }
                          }, 0);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          background: hallNameMode === 'tamil' 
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
                            left: hallNameMode === 'english' ? '1px' : 'calc(100% - 31px)',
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
                          color: hallNameMode === 'english' ? '#1f2937' : '#ffffff',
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
                          color: hallNameMode === 'tamil' ? '#1f2937' : '#ffffff',
                          zIndex: 1,
                          transition: 'color 0.3s ease'
                        }}>
                          த
                        </span>
                      </div>
                    </div>
                  </div>
                  <TamilInput
                    ref={hallNameRef}
                    value={formData.hall_name}
                    onChange={(text) => {
                      // Convert English letters to uppercase only in English mode
                      if (hallNameMode === 'english') {
                        const uppercaseText = text.replace(/[a-z]/g, (char) => char.toUpperCase());
                        setFormData({...formData, hall_name: uppercaseText});
                      } else {
                        setFormData({...formData, hall_name: text});
                      }
                    }}
                    onKeyDown={(e) => handleKeyDown(e, 'hall_name')}
                    className="form-input"
                    placeholder="கல்யாண மண்டபம்"
                    name="hall_name"
                    mode={hallNameMode === 'tamil' ? inputMode : 'plain'}
                    uppercaseEnglish={hallNameMode === 'english'}
                  />
                </div>

                <div className="form-group">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>ஊர் பெயர் (Village Name)</label>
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
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setVillageNameMode(prev => prev === 'english' ? 'tamil' : 'english');
                          setTimeout(() => {
                            if (villageNameRef.current) {
                              villageNameRef.current.focus();
                            }
                          }, 0);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          background: villageNameMode === 'tamil' 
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
                            left: villageNameMode === 'english' ? '1px' : 'calc(100% - 31px)',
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
                          color: villageNameMode === 'english' ? '#1f2937' : '#ffffff',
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
                          color: villageNameMode === 'tamil' ? '#1f2937' : '#ffffff',
                          zIndex: 1,
                          transition: 'color 0.3s ease'
                        }}>
                          த
                        </span>
                      </div>
                    </div>
                  </div>
                  <TamilInput
                    ref={villageNameRef}
                    value={formData.village_name}
                    onChange={(text) => {
                      // Convert English letters to uppercase only in English mode
                      if (villageNameMode === 'english') {
                        const uppercaseText = text.replace(/[a-z]/g, (char) => char.toUpperCase());
                        setFormData({...formData, village_name: uppercaseText});
                      } else {
                        setFormData({...formData, village_name: text});
                      }
                    }}
                    onKeyDown={(e) => handleKeyDown(e, 'village_name')}
                    className="form-input"
                    placeholder="சென்னை"
                    name="village_name"
                    mode={villageNameMode === 'tamil' ? inputMode : 'plain'}
                    uppercaseEnglish={villageNameMode === 'english'}
                  />
                </div>
              </div>

              {/* Timing Details */}
              <div style={{ 
                backgroundColor: '#f8f9fa', 
                padding: '1rem 1.5rem', 
                marginBottom: '1.5rem',
                borderRadius: '8px',
                borderLeft: '4px solid #dc3545'
              }}>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '600', color: '#333' }}>
                  நேரம் விவரங்கள் (Timing Details)
                </h3>
              </div>

              <div className="grid grid-cols-1 md-grid-cols-2 gap-6" style={{ marginBottom: '2rem' }}>
                {/* Start Time */}
                <div className="form-group">
                  <label className="form-label">தொடக்க நேரம் (Start Time)</label>
                  <div style={{ position: 'relative' }} className="time-picker-container">
                    <div 
                      onClick={() => setShowStartTimePicker(!showStartTimePicker)}
                      style={{
                        padding: '1rem 1.25rem',
                        background: 'white',
                        border: '2px solid #e2e8f0',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: '1.125rem',
                        fontWeight: '600',
                        transition: 'all 0.2s ease',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = '#3b82f6';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.15)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = '#e2e8f0';
                        e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.05)';
                      }}
                    >
                      <span style={{ color: formData.start_time ? '#1e293b' : '#94a3b8' }}>
                        {formData.start_time ? formatTime12Hour(formData.start_time) : 'Select time'}
                      </span>
                      <Clock size={20} style={{ color: '#3b82f6' }} />
                    </div>
                    
                    {showStartTimePicker && (
                      <div style={{
                        position: 'absolute',
                        bottom: 'calc(100% + 0.5rem)',
                        left: 0,
                        right: 0,
                        background: 'white',
                        borderRadius: '16px',
                        padding: '1.5rem',
                        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
                        zIndex: 10000,
                        border: '2px solid #e2e8f0'
                      }}>
                        {!showStartTimeSelector ? (
                          <>
                            {/* Live Clock - Clickable */}
                            <div 
                              onClick={() => setShowStartTimeSelector(true)}
                              style={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                borderRadius: '16px',
                                padding: '2rem 1.5rem',
                                marginBottom: '1rem',
                                textAlign: 'center',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)',
                                position: 'relative',
                                overflow: 'hidden'
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'scale(1.02)';
                                e.currentTarget.style.boxShadow = '0 12px 32px rgba(102, 126, 234, 0.4)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'scale(1)';
                                e.currentTarget.style.boxShadow = '0 8px 24px rgba(102, 126, 234, 0.3)';
                              }}
                            >
                              <div style={{
                                position: 'absolute',
                                top: -30,
                                right: -30,
                                width: 120,
                                height: 120,
                                background: 'rgba(255, 255, 255, 0.1)',
                                borderRadius: '50%'
                              }} />
                              <div style={{ 
                                fontSize: '2.5rem', 
                                fontWeight: '800', 
                                fontFamily: 'monospace',
                                color: 'white',
                                letterSpacing: '-2px',
                                textShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
                                position: 'relative'
                              }}>
                                {getCurrentTime12Hour().time}
                              </div>
                              <div style={{
                                fontSize: '0.75rem',
                                color: 'rgba(255, 255, 255, 0.9)',
                                marginTop: '0.75rem',
                                fontWeight: '600',
                                letterSpacing: '1px',
                                textTransform: 'uppercase'
                              }}>
                                🕐 Tap to Set Time
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => setCurrentTimeToField('start_time')}
                              style={{
                                width: '100%',
                                padding: '0.875rem',
                                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '12px',
                                fontSize: '0.875rem',
                                fontWeight: '700',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px'
                              }}
                              onMouseEnter={(e) => {
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 6px 16px rgba(16, 185, 129, 0.4)';
                              }}
                              onMouseLeave={(e) => {
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
                              }}
                            >
                              ⚡ Use Now
                            </button>
                          </>
                        ) : (
                          <div style={{
                            background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)',
                            borderRadius: '12px',
                            padding: '1rem'
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                              <button
                                type="button"
                                onClick={() => setShowStartTimeSelector(false)}
                                style={{
                                  background: '#f1f5f9',
                                  border: 'none',
                                  color: '#64748b',
                                  cursor: 'pointer',
                                  fontSize: '1.25rem',
                                  padding: '0.5rem 0.75rem',
                                  borderRadius: '8px',
                                  fontWeight: 'bold',
                                  transition: 'all 0.2s ease'
                                }}
                                onMouseEnter={(e) => {
                                  e.target.style.background = '#e2e8f0';
                                  e.target.style.color = '#1e293b';
                                }}
                                onMouseLeave={(e) => {
                                  e.target.style.background = '#f1f5f9';
                                  e.target.style.color = '#64748b';
                                }}
                              >
                                ← Back
                              </button>
                              <div style={{ fontSize: '0.875rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                Set Time
                              </div>
                              <div style={{ width: '70px' }} />
                            </div>

                            {/* Time Display */}
                            <div style={{
                              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                              borderRadius: '16px',
                              padding: '1.5rem',
                              marginBottom: '1.5rem',
                              textAlign: 'center',
                              boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)'
                            }}>
                              <div style={{
                                fontSize: '3rem',
                                fontWeight: '800',
                                color: 'white',
                                fontFamily: 'monospace',
                                letterSpacing: '-2px',
                                textShadow: '0 2px 8px rgba(0, 0, 0, 0.2)'
                              }}>
                                {formData.start_time || '00:00'}
                              </div>
                            </div>

                            {/* Scrollable Hour, Minute, and AM/PM */}
                            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
                              {/* Hour Wheel (1-12) */}
                              <div style={{ flex: 1 }}>
                                <div style={{ 
                                  fontSize: '0.65rem', 
                                  color: '#94a3b8', 
                                  fontWeight: '700', 
                                  marginBottom: '0.5rem', 
                                  textAlign: 'center',
                                  textTransform: 'uppercase',
                                  letterSpacing: '1px'
                                }}>
                                  Hour
                                </div>
                                <div style={{
                                  height: '150px',
                                  overflowY: 'scroll',
                                  background: 'white',
                                  borderRadius: '12px',
                                  border: '2px solid #e2e8f0',
                                  padding: '0.5rem 0',
                                  scrollbarWidth: 'thin'
                                }}>
                                  {Array.from({length: 12}, (_, i) => {
                                    const hour12 = i === 0 ? 12 : i;
                                    const currentHour24 = formData.start_time ? parseInt(formData.start_time.split(':')[0]) : 0;
                                    const currentHour12 = currentHour24 === 0 ? 12 : currentHour24 > 12 ? currentHour24 - 12 : currentHour24;
                                    const isSelected = currentHour12 === hour12;
                                    
                                    return (
                                      <div
                                        key={hour12}
                                        onClick={() => {
                                          const minute = formData.start_time ? formData.start_time.split(':')[1] : '00';
                                          let hour24;
                                          if (hour12 === 12) {
                                            hour24 = startTimeAmPm === 'AM' ? 0 : 12;
                                          } else {
                                            hour24 = startTimeAmPm === 'AM' ? hour12 : hour12 + 12;
                                          }
                                          setFormData({...formData, start_time: `${String(hour24).padStart(2, '0')}:${minute}`});
                                        }}
                                        style={{
                                          padding: '0.75rem',
                                          textAlign: 'center',
                                          fontSize: '1.25rem',
                                          fontWeight: '700',
                                          fontFamily: 'monospace',
                                          cursor: 'pointer',
                                          background: isSelected ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
                                          color: isSelected ? 'white' : '#64748b',
                                          margin: '0.25rem 0.5rem',
                                          borderRadius: '8px',
                                          transition: 'all 0.2s ease'
                                        }}
                                        onMouseEnter={(e) => {
                                          if (!isSelected) {
                                            e.target.style.background = '#f8fafc';
                                            e.target.style.color = '#1e293b';
                                          }
                                        }}
                                        onMouseLeave={(e) => {
                                          if (!isSelected) {
                                            e.target.style.background = 'transparent';
                                            e.target.style.color = '#64748b';
                                          }
                                        }}
                                      >
                                        {hour12}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Minute Wheel */}
                              <div style={{ flex: 1 }}>
                                <div style={{ 
                                  fontSize: '0.65rem', 
                                  color: '#94a3b8', 
                                  fontWeight: '700', 
                                  marginBottom: '0.5rem', 
                                  textAlign: 'center',
                                  textTransform: 'uppercase',
                                  letterSpacing: '1px'
                                }}>
                                  Minute
                                </div>
                                <div style={{
                                  height: '150px',
                                  overflowY: 'scroll',
                                  background: 'white',
                                  borderRadius: '12px',
                                  border: '2px solid #e2e8f0',
                                  padding: '0.5rem 0',
                                  scrollbarWidth: 'thin'
                                }}>
                                  {Array.from({length: 60}, (_, i) => {
                                    const minute = String(i).padStart(2, '0');
                                    const isSelected = formData.start_time && formData.start_time.split(':')[1] === minute;
                                    return (
                                      <div
                                        key={minute}
                                        onClick={() => {
                                          const hour = formData.start_time ? formData.start_time.split(':')[0] : '00';
                                          setFormData({...formData, start_time: `${hour}:${minute}`});
                                        }}
                                        style={{
                                          padding: '0.75rem',
                                          textAlign: 'center',
                                          fontSize: '1.25rem',
                                          fontWeight: '700',
                                          fontFamily: 'monospace',
                                          cursor: 'pointer',
                                          background: isSelected ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
                                          color: isSelected ? 'white' : '#64748b',
                                          margin: '0.25rem 0.5rem',
                                          borderRadius: '8px',
                                          transition: 'all 0.2s ease'
                                        }}
                                        onMouseEnter={(e) => {
                                          if (!isSelected) {
                                            e.target.style.background = '#f8fafc';
                                            e.target.style.color = '#1e293b';
                                          }
                                        }}
                                        onMouseLeave={(e) => {
                                          if (!isSelected) {
                                            e.target.style.background = 'transparent';
                                            e.target.style.color = '#64748b';
                                          }
                                        }}
                                      >
                                        {minute}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* AM/PM Selector */}
                              <div style={{ flex: 0.7 }}>
                                <div style={{ 
                                  fontSize: '0.65rem', 
                                  color: '#94a3b8', 
                                  fontWeight: '700', 
                                  marginBottom: '0.5rem', 
                                  textAlign: 'center',
                                  textTransform: 'uppercase',
                                  letterSpacing: '1px'
                                }}>
                                  Period
                                </div>
                                <div style={{
                                  height: '150px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  justifyContent: 'center',
                                  gap: '0.5rem',
                                  background: 'white',
                                  borderRadius: '12px',
                                  border: '2px solid #e2e8f0',
                                  padding: '0.5rem'
                                }}>
                                  {['AM', 'PM'].map((period) => {
                                    const isSelected = startTimeAmPm === period;
                                    return (
                                      <div
                                        key={period}
                                        onClick={() => {
                                          setStartTimeAmPm(period);
                                          if (formData.start_time) {
                                            const [hourStr, minute] = formData.start_time.split(':');
                                            let currentHour24 = parseInt(hourStr);
                                            let currentHour12 = currentHour24 === 0 ? 12 : currentHour24 > 12 ? currentHour24 - 12 : currentHour24;
                                            
                                            let newHour24;
                                            if (currentHour12 === 12) {
                                              newHour24 = period === 'AM' ? 0 : 12;
                                            } else {
                                              newHour24 = period === 'AM' ? currentHour12 : currentHour12 + 12;
                                            }
                                            setFormData({...formData, start_time: `${String(newHour24).padStart(2, '0')}:${minute}`});
                                          }
                                        }}
                                        style={{
                                          padding: '1rem 0.5rem',
                                          textAlign: 'center',
                                          fontSize: '1.125rem',
                                          fontWeight: '800',
                                          cursor: 'pointer',
                                          background: isSelected ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
                                          color: isSelected ? 'white' : '#64748b',
                                          borderRadius: '8px',
                                          transition: 'all 0.2s ease'
                                        }}
                                        onMouseEnter={(e) => {
                                          if (!isSelected) {
                                            e.target.style.background = '#f8fafc';
                                            e.target.style.color = '#1e293b';
                                          }
                                        }}
                                        onMouseLeave={(e) => {
                                          if (!isSelected) {
                                            e.target.style.background = 'transparent';
                                            e.target.style.color = '#64748b';
                                          }
                                        }}
                                      >
                                        {period}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setShowStartTimeSelector(false);
                                setShowStartTimePicker(false);
                              }}
                              style={{
                                width: '100%',
                                padding: '0.875rem',
                                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '12px',
                                fontSize: '0.875rem',
                                fontWeight: '700',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px'
                              }}
                              onMouseEnter={(e) => {
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 6px 16px rgba(16, 185, 129, 0.4)';
                              }}
                              onMouseLeave={(e) => {
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
                              }}
                            >
                              ✓ Confirm
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Finish Time */}
                <div className="form-group">
                  <label className="form-label">முடிவு நேரம் (Finish Time)</label>
                  <div style={{ position: 'relative' }} className="time-picker-container">
                    <div 
                      onClick={() => setShowFinishTimePicker(!showFinishTimePicker)}
                      style={{
                        padding: '1rem 1.25rem',
                        background: 'white',
                        border: '2px solid #e2e8f0',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: '1.125rem',
                        fontWeight: '600',
                        transition: 'all 0.2s ease',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = '#3b82f6';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.15)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = '#e2e8f0';
                        e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.05)';
                      }}
                    >
                      <span style={{ color: formData.finish_time ? '#1e293b' : '#94a3b8' }}>
                        {formData.finish_time ? formatTime12Hour(formData.finish_time) : 'Select time'}
                      </span>
                      <Clock size={20} style={{ color: '#3b82f6' }} />
                    </div>
                    
                    {showFinishTimePicker && (
                      <div style={{
                        position: 'absolute',
                        bottom: 'calc(100% + 0.5rem)',
                        left: 0,
                        right: 0,
                        background: 'white',
                        borderRadius: '16px',
                        padding: '1.5rem',
                        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
                        zIndex: 10000,
                        border: '2px solid #e2e8f0'
                      }}>
                        {!showFinishTimeSelector ? (
                          <>
                            {/* Live Clock - Clickable */}
                            <div 
                              onClick={() => setShowFinishTimeSelector(true)}
                              style={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                borderRadius: '16px',
                                padding: '2rem 1.5rem',
                                marginBottom: '1rem',
                                textAlign: 'center',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)',
                                position: 'relative',
                                overflow: 'hidden'
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'scale(1.02)';
                                e.currentTarget.style.boxShadow = '0 12px 32px rgba(102, 126, 234, 0.4)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'scale(1)';
                                e.currentTarget.style.boxShadow = '0 8px 24px rgba(102, 126, 234, 0.3)';
                              }}
                            >
                              <div style={{
                                position: 'absolute',
                                top: -30,
                                right: -30,
                                width: 120,
                                height: 120,
                                background: 'rgba(255, 255, 255, 0.1)',
                                borderRadius: '50%'
                              }} />
                              <div style={{ 
                                fontSize: '2.5rem', 
                                fontWeight: '800', 
                                fontFamily: 'monospace',
                                color: 'white',
                                letterSpacing: '-2px',
                                textShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
                                position: 'relative'
                              }}>
                                {getCurrentTime12Hour().time}
                              </div>
                              <div style={{
                                fontSize: '0.75rem',
                                color: 'rgba(255, 255, 255, 0.9)',
                                marginTop: '0.75rem',
                                fontWeight: '600',
                                letterSpacing: '1px',
                                textTransform: 'uppercase'
                              }}>
                                🕐 Tap to Set Time
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => setCurrentTimeToField('finish_time')}
                              style={{
                                width: '100%',
                                padding: '0.875rem',
                                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '12px',
                                fontSize: '0.875rem',
                                fontWeight: '700',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px'
                              }}
                              onMouseEnter={(e) => {
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 6px 16px rgba(16, 185, 129, 0.4)';
                              }}
                              onMouseLeave={(e) => {
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
                              }}
                            >
                              ⚡ Use Now
                            </button>
                          </>
                        ) : (
                          <div style={{
                            background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)',
                            borderRadius: '12px',
                            padding: '1rem'
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                              <button
                                type="button"
                                onClick={() => setShowFinishTimeSelector(false)}
                                style={{
                                  background: '#f1f5f9',
                                  border: 'none',
                                  color: '#64748b',
                                  cursor: 'pointer',
                                  fontSize: '1.25rem',
                                  padding: '0.5rem 0.75rem',
                                  borderRadius: '8px',
                                  fontWeight: 'bold',
                                  transition: 'all 0.2s ease'
                                }}
                                onMouseEnter={(e) => {
                                  e.target.style.background = '#e2e8f0';
                                  e.target.style.color = '#1e293b';
                                }}
                                onMouseLeave={(e) => {
                                  e.target.style.background = '#f1f5f9';
                                  e.target.style.color = '#64748b';
                                }}
                              >
                                ← Back
                              </button>
                              <div style={{ fontSize: '0.875rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                Set Time
                              </div>
                              <div style={{ width: '70px' }} />
                            </div>

                            {/* Time Display */}
                            <div style={{
                              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                              borderRadius: '16px',
                              padding: '1.5rem',
                              marginBottom: '1.5rem',
                              textAlign: 'center',
                              boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)'
                            }}>
                              <div style={{
                                fontSize: '3rem',
                                fontWeight: '800',
                                color: 'white',
                                fontFamily: 'monospace',
                                letterSpacing: '-2px',
                                textShadow: '0 2px 8px rgba(0, 0, 0, 0.2)'
                              }}>
                                {formData.finish_time || '00:00'}
                              </div>
                            </div>

                            {/* Scrollable Hour, Minute, and AM/PM */}
                            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
                              {/* Hour Wheel (1-12) */}
                              <div style={{ flex: 1 }}>
                                <div style={{ 
                                  fontSize: '0.65rem', 
                                  color: '#94a3b8', 
                                  fontWeight: '700', 
                                  marginBottom: '0.5rem', 
                                  textAlign: 'center',
                                  textTransform: 'uppercase',
                                  letterSpacing: '1px'
                                }}>
                                  Hour
                                </div>
                                <div style={{
                                  height: '150px',
                                  overflowY: 'scroll',
                                  background: 'white',
                                  borderRadius: '12px',
                                  border: '2px solid #e2e8f0',
                                  padding: '0.5rem 0',
                                  scrollbarWidth: 'thin'
                                }}>
                                  {Array.from({length: 12}, (_, i) => {
                                    const hour12 = i === 0 ? 12 : i;
                                    const currentHour24 = formData.finish_time ? parseInt(formData.finish_time.split(':')[0]) : 0;
                                    const currentHour12 = currentHour24 === 0 ? 12 : currentHour24 > 12 ? currentHour24 - 12 : currentHour24;
                                    const isSelected = currentHour12 === hour12;
                                    
                                    return (
                                      <div
                                        key={hour12}
                                        onClick={() => {
                                          const minute = formData.finish_time ? formData.finish_time.split(':')[1] : '00';
                                          let hour24;
                                          if (hour12 === 12) {
                                            hour24 = finishTimeAmPm === 'AM' ? 0 : 12;
                                          } else {
                                            hour24 = finishTimeAmPm === 'AM' ? hour12 : hour12 + 12;
                                          }
                                          setFormData({...formData, finish_time: `${String(hour24).padStart(2, '0')}:${minute}`});
                                        }}
                                        style={{
                                          padding: '0.75rem',
                                          textAlign: 'center',
                                          fontSize: '1.25rem',
                                          fontWeight: '700',
                                          fontFamily: 'monospace',
                                          cursor: 'pointer',
                                          background: isSelected ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
                                          color: isSelected ? 'white' : '#64748b',
                                          margin: '0.25rem 0.5rem',
                                          borderRadius: '8px',
                                          transition: 'all 0.2s ease'
                                        }}
                                        onMouseEnter={(e) => {
                                          if (!isSelected) {
                                            e.target.style.background = '#f8fafc';
                                            e.target.style.color = '#1e293b';
                                          }
                                        }}
                                        onMouseLeave={(e) => {
                                          if (!isSelected) {
                                            e.target.style.background = 'transparent';
                                            e.target.style.color = '#64748b';
                                          }
                                        }}
                                      >
                                        {hour12}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Minute Wheel */}
                              <div style={{ flex: 1 }}>
                                <div style={{ 
                                  fontSize: '0.65rem', 
                                  color: '#94a3b8', 
                                  fontWeight: '700', 
                                  marginBottom: '0.5rem', 
                                  textAlign: 'center',
                                  textTransform: 'uppercase',
                                  letterSpacing: '1px'
                                }}>
                                  Minute
                                </div>
                                <div style={{
                                  height: '150px',
                                  overflowY: 'scroll',
                                  background: 'white',
                                  borderRadius: '12px',
                                  border: '2px solid #e2e8f0',
                                  padding: '0.5rem 0',
                                  scrollbarWidth: 'thin'
                                }}>
                                  {Array.from({length: 60}, (_, i) => {
                                    const minute = String(i).padStart(2, '0');
                                    const isSelected = formData.finish_time && formData.finish_time.split(':')[1] === minute;
                                    return (
                                      <div
                                        key={minute}
                                        onClick={() => {
                                          const hour = formData.finish_time ? formData.finish_time.split(':')[0] : '00';
                                          setFormData({...formData, finish_time: `${hour}:${minute}`});
                                        }}
                                        style={{
                                          padding: '0.75rem',
                                          textAlign: 'center',
                                          fontSize: '1.25rem',
                                          fontWeight: '700',
                                          fontFamily: 'monospace',
                                          cursor: 'pointer',
                                          background: isSelected ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
                                          color: isSelected ? 'white' : '#64748b',
                                          margin: '0.25rem 0.5rem',
                                          borderRadius: '8px',
                                          transition: 'all 0.2s ease'
                                        }}
                                        onMouseEnter={(e) => {
                                          if (!isSelected) {
                                            e.target.style.background = '#f8fafc';
                                            e.target.style.color = '#1e293b';
                                          }
                                        }}
                                        onMouseLeave={(e) => {
                                          if (!isSelected) {
                                            e.target.style.background = 'transparent';
                                            e.target.style.color = '#64748b';
                                          }
                                        }}
                                      >
                                        {minute}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* AM/PM Selector */}
                              <div style={{ flex: 0.7 }}>
                                <div style={{ 
                                  fontSize: '0.65rem', 
                                  color: '#94a3b8', 
                                  fontWeight: '700', 
                                  marginBottom: '0.5rem', 
                                  textAlign: 'center',
                                  textTransform: 'uppercase',
                                  letterSpacing: '1px'
                                }}>
                                  Period
                                </div>
                                <div style={{
                                  height: '150px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  justifyContent: 'center',
                                  gap: '0.5rem',
                                  background: 'white',
                                  borderRadius: '12px',
                                  border: '2px solid #e2e8f0',
                                  padding: '0.5rem'
                                }}>
                                  {['AM', 'PM'].map((period) => {
                                    const isSelected = finishTimeAmPm === period;
                                    return (
                                      <div
                                        key={period}
                                        onClick={() => {
                                          setFinishTimeAmPm(period);
                                          if (formData.finish_time) {
                                            const [hourStr, minute] = formData.finish_time.split(':');
                                            let currentHour24 = parseInt(hourStr);
                                            let currentHour12 = currentHour24 === 0 ? 12 : currentHour24 > 12 ? currentHour24 - 12 : currentHour24;
                                            
                                            let newHour24;
                                            if (currentHour12 === 12) {
                                              newHour24 = period === 'AM' ? 0 : 12;
                                            } else {
                                              newHour24 = period === 'AM' ? currentHour12 : currentHour12 + 12;
                                            }
                                            setFormData({...formData, finish_time: `${String(newHour24).padStart(2, '0')}:${minute}`});
                                          }
                                        }}
                                        style={{
                                          padding: '1rem 0.5rem',
                                          textAlign: 'center',
                                          fontSize: '1.125rem',
                                          fontWeight: '800',
                                          cursor: 'pointer',
                                          background: isSelected ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
                                          color: isSelected ? 'white' : '#64748b',
                                          borderRadius: '8px',
                                          transition: 'all 0.2s ease'
                                        }}
                                        onMouseEnter={(e) => {
                                          if (!isSelected) {
                                            e.target.style.background = '#f8fafc';
                                            e.target.style.color = '#1e293b';
                                          }
                                        }}
                                        onMouseLeave={(e) => {
                                          if (!isSelected) {
                                            e.target.style.background = 'transparent';
                                            e.target.style.color = '#64748b';
                                          }
                                        }}
                                      >
                                        {period}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setShowFinishTimeSelector(false);
                                setShowFinishTimePicker(false);
                              }}
                              style={{
                                width: '100%',
                                padding: '0.875rem',
                                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '12px',
                                fontSize: '0.875rem',
                                fontWeight: '700',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px'
                              }}
                              onMouseEnter={(e) => {
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 6px 16px rgba(16, 185, 129, 0.4)';
                              }}
                              onMouseLeave={(e) => {
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
                              }}
                            >
                              ✓ Confirm
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ 
                display: 'flex', 
                gap: '1rem', 
                justifyContent: 'center',
                paddingTop: '1.5rem',
                borderTop: '2px solid #e5e7eb'
              }}>
                <button 
                  type="button"
                  onClick={() => { setShowForm(false); setEditingId(null); }}
                  className="btn btn-secondary"
                  style={{ 
                    minWidth: '150px',
                    padding: '0.75rem 2rem',
                    fontSize: '1.125rem'
                  }}
                >
                  ரத்து (Cancel)
                </button>
                <button 
                  type="submit"
                  className="btn btn-primary"
                  style={{ 
                    minWidth: '150px',
                    padding: '0.75rem 2rem',
                    fontSize: '1.125rem'
                  }}
                >
                  {editingId ? 'புதுப்பி (Update)' : 'சேமி (Save)'}
                </button>
              </div>
            </form>
          </div>
        </>
      )}
      
      {/* Delete Confirmation Modal */}
      {deleteConfirmModal && (
        <div className="modal-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="modal-content" style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '12px',
            maxWidth: '500px',
            width: '90%',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)'
          }}>
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: '700',
              marginBottom: '1rem',
              color: '#dc2626',
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}>
              <Trash2 size={24} color="#ef4444" />
              Delete Function
            </h2>
            
            <div style={{
              backgroundColor: '#fee2e2',
              border: '2px solid #dc2626',
              borderRadius: '8px',
              padding: '1rem',
              marginBottom: '1.5rem'
            }}>
              <p style={{ marginBottom: '0.5rem', fontWeight: '600' }}>
                Function: {deleteConfirmModal.function_name}
              </p>
              <p style={{ marginBottom: '0.5rem' }}>
                Date: {formatDate(deleteConfirmModal.function_date)}
              </p>
              <p style={{ marginTop: '1rem', color: '#dc2626', fontWeight: '600' }}>
                ⚠️ WARNING: This will permanently delete the function and ALL associated entries!
              </p>
              <p style={{ color: '#dc2626' }}>
                This action cannot be undone.
              </p>
            </div>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '600',
                color: '#374151'
              }}>
                Type "DELETE" to confirm:
              </label>
              <input
                type="text"
                value={deleteConfirmInput}
                onChange={(e) => setDeleteConfirmInput(e.target.value.toUpperCase())}
                placeholder="DELETE"
                autoFocus
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  fontFamily: 'monospace'
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && deleteConfirmInput === 'DELETE') {
                    confirmDelete();
                  } else if (e.key === 'Escape') {
                    setDeleteConfirmModal(null);
                    setDeleteConfirmInput('');
                  }
                }}
              />
            </div>
            
            <div style={{
              display: 'flex',
              gap: '1rem',
              justifyContent: 'flex-end'
            }}>
              <button
                onClick={() => {
                  setDeleteConfirmModal(null);
                  setDeleteConfirmInput('');
                }}
                className="btn btn-secondary"
                style={{ minWidth: '100px' }}
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleteConfirmInput !== 'DELETE'}
                className="btn btn-danger"
                style={{
                  minWidth: '100px',
                  opacity: deleteConfirmInput !== 'DELETE' ? 0.5 : 1,
                  cursor: deleteConfirmInput !== 'DELETE' ? 'not-allowed' : 'pointer'
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPanel;
