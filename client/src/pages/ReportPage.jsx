import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Users, MapPin, FolderOpen, Save, Download, Upload, FileText, Loader, Edit2, X, Check } from 'lucide-react';
import { functionAPI, reportAPI, entryAPI } from '../services/api';
import TamilInput from '../components/TamilInput';
import { amountToWords } from '../utils/numberToWords';
import { printSummaryReport } from '../utils/thermalPrinter';
import axios from 'axios';

function ReportPage() {
  const [functions, setFunctions] = useState([]);
  const [selectedFunction, setSelectedFunction] = useState('');
  const [report, setReport] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchParams] = useSearchParams();
  const [isExporting, setIsExporting] = useState(false);
  const [isImportedData, setIsImportedData] = useState(false);
  const [importedFunctionData, setImportedFunctionData] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);
  
  // Edit entry state
  const [editingEntry, setEditingEntry] = useState(null);
  const [editFormData, setEditFormData] = useState(null);
  
  // Village management state
  const [showVillageManagement, setShowVillageManagement] = useState(false);
  const [villages, setVillages] = useState([]);
  const [editingVillage, setEditingVillage] = useState(null);
  const [newVillageName, setNewVillageName] = useState('');
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    loadFunctions();
    
    // Check for imported data in localStorage
    const importedData = localStorage.getItem('importedReportData');
    if (importedData) {
      try {
        const data = JSON.parse(importedData);
        setReport({
          stats: data.stats,
          entries: data.entries
        });
        setImportedFunctionData(data.function);
        setIsImportedData(true);
      } catch (error) {
        console.error('Error loading imported data:', error);
        localStorage.removeItem('importedReportData');
      }
    }

    // Handle window resize for responsive design
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (functions.length > 0 && !isImportedData) {
      // Check if function ID is in URL params
      const functionId = searchParams.get('function');
      if (functionId) {
        setSelectedFunction(functionId);
        loadReport(functionId);
        // Save to localStorage
        localStorage.setItem('selectedFunction', functionId);
      } else {
        // Load from localStorage if no URL param
        const savedFunction = localStorage.getItem('selectedFunction');
        if (savedFunction) {
          setSelectedFunction(savedFunction);
          loadReport(savedFunction);
        }
      }
    }
  }, [functions, searchParams, isImportedData]);

  const loadFunctions = async () => {
    try {
      const res = await functionAPI.getAll();
      setFunctions(res.data);
    } catch (err) {
      alert('Error loading functions');
    }
  };

  const loadReport = async (functionId) => {
    try {
      const res = await reportAPI.getFunction(functionId);
      setReport(res.data);
    } catch (err) {
      alert('Error loading report');
    }
  };

  const handleFunctionChange = (e) => {
    const id = e.target.value;
    setSelectedFunction(id);
    if (id) {
      loadReport(id);
      // Save to localStorage
      localStorage.setItem('selectedFunction', id);
      // Clear imported data when switching to a function
      localStorage.removeItem('importedReportData');
      setIsImportedData(false);
    }
  };

  const filteredEntries = report?.entries.filter((entry, idx) => {
    const search = searchTerm.toLowerCase();
    const entryNumber = idx + 1;
    
    // Check if search is a number for exact ID match
    const isNumberSearch = /^\d+$/.test(searchTerm);
    
    if (isNumberSearch) {
      // Exact match for ID
      return entryNumber.toString() === searchTerm;
    } else {
      // Partial match for text fields
      return (
        entry.name.toLowerCase().includes(search) ||
        entry.initial?.toLowerCase().includes(search) ||
        entry.village?.toLowerCase().includes(search) ||
        entry.villageInitial?.toLowerCase().includes(search) ||
        entry.phone?.toLowerCase().includes(search) ||
        entry.business?.toLowerCase().includes(search) ||
        entry.relation?.toLowerCase().includes(search)
      );
    }
  }) || [];

  // Pagination calculations
  const totalPages = Math.ceil(filteredEntries.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedEntries = filteredEntries.slice(startIndex, endIndex);
  
  // Reset to first page when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);
  
  const handleEditEntry = (entry) => {
    setEditingEntry(entry);
    setEditFormData({
      phone: entry.phone || '',
      villageInitial: entry.villageInitial || '',
      village: entry.village || '',
      initial: entry.initial || '',
      name: entry.name || '',
      business: entry.business || '',
      relation: entry.relation || '',
      amount: entry.amount || 0,
      payment_type: entry.payment_type || 'Cash'
    });
  };
  
  const handleSaveEdit = async () => {
    try {
      await entryAPI.update(editingEntry.id, editFormData);
      alert('Entry updated successfully!');
      setEditingEntry(null);
      setEditFormData(null);
      // Reload report
      if (selectedFunction) {
        const res = await reportAPI.getFunction(selectedFunction);
        setReport(res.data);
      }
    } catch (err) {
      console.error('Error updating entry:', err);
      alert('Error updating entry');
    }
  };
  
  const handleCancelEdit = () => {
    setEditingEntry(null);
    setEditFormData(null);
  };
  
  // Village management functions
  const loadVillages = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/villages');
      setVillages(res.data);
    } catch (err) {
      console.error('Error loading villages:', err);
      alert('Error loading villages');
    }
  };
  
  const handleRenameVillage = async (oldName) => {
    if (!newVillageName.trim()) {
      alert('New name cannot be empty');
      return;
    }
    
    if (newVillageName.trim() === oldName) {
      alert('New name is the same as old name');
      setEditingVillage(null);
      return;
    }
    
    const confirmRename = window.confirm(
      `Are you sure you want to rename "${oldName}" to "${newVillageName.trim()}"?\n\n` +
      `This will update all records with this village name.`
    );
    
    if (!confirmRename) return;
    
    try {
      const res = await axios.post('http://localhost:5000/api/villages/rename', {
        oldName,
        newName: newVillageName.trim()
      });
      
      alert(res.data.message);
      await loadVillages();
      
      // Reload current report to show updated village names
      if (selectedFunction) {
        await loadReport(selectedFunction);
      }
      
      setEditingVillage(null);
      setNewVillageName('');
    } catch (err) {
      console.error('Error renaming village:', err);
      alert('Error renaming village: ' + (err.response?.data?.message || err.message));
    }
  };

  const exportToJSON = () => {
    if (!report || !report.entries.length) {
      alert('No data to export');
      return;
    }

    const selectedFunc = functions.find(f => f.id === parseInt(selectedFunction));
    const exportData = {
      function: {
        id: selectedFunc.id,
        name: selectedFunc.function_name,
        date: selectedFunc.function_date,
        thalaivan: selectedFunc.thalaivan_name
      },
      stats: report.stats,
      entries: report.entries,
      exportDate: new Date().toISOString()
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedFunc.function_name.replace(/[^a-z0-9]/gi, '_')}_${selectedFunc.function_date}_data.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const importFromJSON = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      try {
        const text = await file.text();
        const data = JSON.parse(text);
        
        if (!data.function || !data.entries) {
          alert('Invalid JSON format. Missing required fields.');
          return;
        }

        // Ask user if they want to import to existing function or create new
        const importChoice = window.confirm(
          `Import Options:\n\n` +
          `Exported Function: ${data.function.name}\n` +
          `Entries: ${data.entries.length}\n\n` +
          `Click OK to import into EXISTING function\n` +
          `Click Cancel to create NEW function`
        );

        if (importChoice) {
          // Import to existing function - show function selector
          if (!selectedFunction) {
            alert('Please select a function first to import data into it.');
            return;
          }

          const confirmImport = window.confirm(
            `Import ${data.entries.length} entries into the currently selected function?\n\n` +
            `This will ADD entries to the existing function.`
          );

          if (confirmImport) {
            await importToExistingFunction(data.entries);
          }
        } else {
          // Create new function (existing behavior)
          setReport({
            stats: data.stats,
            entries: data.entries
          });
          
          localStorage.setItem('importedReportData', JSON.stringify(data));
          setImportedFunctionData(data.function);
          setIsImportedData(true);
          
          setSelectedFunction('');
          localStorage.removeItem('selectedFunction');
          
          alert(`Successfully imported ${data.entries.length} entries from ${data.function.name}\n\nClick "Save to Database" to create new function.`);
        }
      } catch (error) {
        console.error('Error importing JSON:', error);
        alert('Error importing JSON file. Please check the file format.');
      }
    };
    input.click();
  };

  const importToExistingFunction = async (entries) => {
    if (!selectedFunction) {
      alert('No function selected');
      return;
    }

    try {
      let successCount = 0;
      let errorCount = 0;
      const errors = [];

      for (const entry of entries) {
        try {
          const entryData = {
            function_id: selectedFunction,
            phone: entry.phone || '',
            villageInitial: entry.villageInitial || '',
            village: entry.village || '',
            initial: entry.initial || '',
            name: entry.name,
            business: entry.business || '',
            relation: entry.relation || '',
            amount: entry.amount,
            payment_type: entry.payment_type || 'Cash'
          };
          
          await entryAPI.create(entryData);
          successCount++;
        } catch (error) {
          console.error('Error saving entry:', entry.name, error);
          errors.push({ name: entry.name, error: error.message });
          errorCount++;
        }
      }

      // Reload the report to show new entries
      await loadReport(selectedFunction);

      if (errorCount > 0) {
        console.error('Failed entries:', errors);
        alert(
          `Import completed with some errors:\n\n` +
          `✓ ${successCount} entries imported\n` +
          `✗ ${errorCount} entries failed\n\n` +
          `Check console for details.`
        );
      } else {
        alert(
          `Import successful!\n\n` +
          `✓ ${successCount} entries imported to existing function`
        );
      }
    } catch (error) {
      console.error('Error importing to existing function:', error);
      alert('Error importing data. Please try again.');
    }
  };

  const saveImportedDataToDatabase = async () => {
    if (!importedFunctionData || !report?.entries) {
      alert('No imported data to save');
      return;
    }

    const confirmSave = window.confirm(
      `Are you sure you want to save this data to the database?\n\n` +
      `Function: ${importedFunctionData.name}\n` +
      `Date: ${importedFunctionData.date}\n` +
      `Entries: ${report.entries.length}\n\n` +
      `This will create a new function and all entries.`
    );

    if (!confirmSave) return;

    setIsSaving(true);

    try {
      // First, create the function
      const functionResponse = await functionAPI.create({
        function_name: importedFunctionData.name,
        function_date: importedFunctionData.date,
        thalaivan_name: importedFunctionData.thalaivan || ''
      });

      const newFunctionId = functionResponse.data.id;

      // Then, create all entries
      let successCount = 0;
      let errorCount = 0;
      const errors = [];

      for (const entry of report.entries) {
        try {
          const entryData = {
            function_id: newFunctionId,
            phone: entry.phone || '',
            villageInitial: entry.villageInitial || '',
            village: entry.village || '',
            initial: entry.initial || '',
            name: entry.name,
            business: entry.business || '',
            relation: entry.relation || '',
            amount: entry.amount,
            payment_type: entry.payment_type || 'Cash'
          };
          
          console.log('Saving entry:', entryData);
          
          await entryAPI.create(entryData);
          successCount++;
        } catch (error) {
          console.error('Error saving entry:', entry.name, error);
          errors.push({ name: entry.name, error: error.message });
          errorCount++;
        }
      }

      // Clear imported data
      localStorage.removeItem('importedReportData');
      setIsImportedData(false);
      setImportedFunctionData(null);
      setReport(null);

      // Reload functions
      await loadFunctions();

      // Select the newly created function
      setSelectedFunction(newFunctionId.toString());
      await loadReport(newFunctionId);

      if (errorCount > 0) {
        console.error('Failed entries:', errors);
        alert(
          `Data saved with some errors:\n\n` +
          `✓ Function created\n` +
          `✓ ${successCount} entries saved\n` +
          `✗ ${errorCount} entries failed\n\n` +
          `Check console for details.`
        );
      } else {
        alert(
          `Data saved successfully!\n\n` +
          `✓ Function created\n` +
          `✓ ${successCount} entries saved`
        );
      }

    } catch (error) {
      console.error('Error saving imported data:', error);
      alert('Error saving data to database. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const exportToPDF = async () => {
    if (!report || !report.entries.length) {
      alert('No data to export');
      return;
    }

    setIsExporting(true);

    try {
      const [jsPDFModule, html2canvasModule] = await Promise.all([
        import('jspdf'),
        import('html2canvas')
      ]);
      const jsPDF = jsPDFModule.default;
      const html2canvas = html2canvasModule.default;
      // Get function details
      const selectedFunc = functions.find(f => f.id === parseInt(selectedFunction));
      const functionName = selectedFunc?.function_name || 'Function Report';
      const functionDate = selectedFunc?.function_date || '';
      // Use function_owner if available, otherwise use thalaivan_name (husband name)
      const functionOwner = (selectedFunc?.function_owner || selectedFunc?.thalaivan_name || 'Unknown');
      
      // Helper function to pluralize Tamil relation names
      const pluralizeRelation = (relation) => {
        if (!relation) return 'உறவினர்கள்';
        
        // Common Tamil relation pluralization rules
        const pluralMap = {
          'தாய்மாமன்': 'தாய்மாமன்கள்',
          'மாமன்': 'மாமன்கள்',
          'அத்தை': 'அத்தைகள்',
          'சித்தப்பா': 'சித்தப்பாக்கள்',
          'பெரியப்பா': 'பெரியப்பாக்கள்',
          'சின்னப்பா': 'சின்னப்பாக்கள்',
          'அண்ணன்': 'அண்ணன்கள்',
          'தம்பி': 'தம்பிகள்',
          'அக்காள்': 'அக்காள்கள்',
          'தங்கை': 'தங்கைகள்',
          'மாமா': 'மாமாக்கள்',
          'அத்தான்': 'அத்தான்கள்',
          'மைத்துனன்': 'மைத்துனன்கள்',
          'மைத்துனி': 'மைத்துனிகள்',
          'நண்பன்': 'நண்பன்கள்',
          'நண்பர்': 'நண்பர்கள்',
          'தோழன்': 'தோழன்கள்',
          'தோழர்': 'தோழர்கள்',
          'உறவினர்': 'உறவினர்கள்',
          'மகன்': 'மகன்கள்',
          'மகள்': 'மகள்கள்',
          'மருமகன்': 'மருமகன்கள்',
          'மருமகள்': 'மருமகள்கள்'
        };
        
        // Check if exact match exists
        if (pluralMap[relation]) {
          return pluralMap[relation];
        }
        
        // Default: add கள் suffix if not already present
        if (relation.endsWith('கள்')) {
          return relation;
        }
        
        return relation + 'கள்';
      };
      
      // Group entries by relation and sort
      const groupedByRelation = {};
      report.entries.forEach(entry => {
        const relation = entry.relation || '';
        if (!groupedByRelation[relation]) {
          groupedByRelation[relation] = [];
        }
        groupedByRelation[relation].push(entry);
      });
      
      // Custom sort: தாய்மாமன் first, then alphabetically, empty relation last
      const sortedRelations = Object.keys(groupedByRelation).sort((a, b) => {
        // Empty relation should come last
        if (a === '' && b !== '') return 1;
        if (b === '' && a !== '') return -1;
        
        // தாய்மாமன் should always come first (after handling empty)
        if (a === 'தாய்மாமன்') return -1;
        if (b === 'தாய்மாமன்') return 1;
        
        // Otherwise sort alphabetically in Tamil
        return a.localeCompare(b, 'ta');
      });
      
      sortedRelations.forEach(relation => {
        groupedByRelation[relation].sort((a, b) => a.name.localeCompare(b.name, 'ta'));
      });

      // Create pages with entries, keeping relations together when possible
      const ENTRIES_PER_PAGE = 20; // Maximum 20 names per page
      const MIN_ENTRIES_WITH_RELATION = 2; // Minimum entries to show with relation header
      const pages = [];
      let currentPage = [];
      let currentPageTotal = 0;
      let serialNumber = 1;
      let pageNumber = 1;

      sortedRelations.forEach(relation => {
        const entries = groupedByRelation[relation];
        
        // Force new page for தாய்மாமன் and for empty relation (no relation)
        const shouldForceNewPage = relation === 'தாய்மாமன்' || relation === '';
        
        // Check if we should start a new page for this relation
        if (shouldForceNewPage && currentPage.length > 0) {
          // Save current page and start new one
          pages.push({
            pageNumber: pageNumber++,
            entries: [...currentPage],
            total: currentPageTotal
          });
          currentPage = [];
          currentPageTotal = 0;
        } else if (currentPage.length > 0 && 
            currentPage.length + 1 + MIN_ENTRIES_WITH_RELATION > ENTRIES_PER_PAGE) {
          // Save current page and start new one
          pages.push({
            pageNumber: pageNumber++,
            entries: [...currentPage],
            total: currentPageTotal
          });
          currentPage = [];
          currentPageTotal = 0;
        }
        
        // For entries with no relation, group by village
        if (relation === '') {
          // Group entries by village
          const groupedByVillage = {};
          entries.forEach(entry => {
            const village = entry.village || 'No Village';
            if (!groupedByVillage[village]) {
              groupedByVillage[village] = [];
            }
            groupedByVillage[village].push(entry);
          });
          
          // Sort villages alphabetically
          const sortedVillages = Object.keys(groupedByVillage).sort((a, b) => a.localeCompare(b, 'ta'));
          
          // Process each village
          sortedVillages.forEach(village => {
            const villageEntries = groupedByVillage[village];
            villageEntries.sort((a, b) => a.name.localeCompare(b.name, 'ta'));
            
            // Add village header
            currentPage.push({
              isVillageHeader: true,
              village: village
            });
            
            villageEntries.forEach(entry => {
              const actualIndex = report.entries.findIndex(e => e.id === entry.id);
              const entryNumber = actualIndex + 1;
              
              currentPage.push({
                serial: serialNumber++,
                entryNo: entryNumber,
                initial: entry.initial || '',
                name: entry.name,
                business: entry.business || '',
                amount: entry.amount,
                village: village,
                paymentType: entry.payment_type || 'Cash',
                hasVillageHeader: true  // Mark entries that are under village headers
              });
              currentPageTotal += entry.amount;

              if (currentPage.length >= ENTRIES_PER_PAGE) {
                pages.push({
                  pageNumber: pageNumber++,
                  entries: [...currentPage],
                  total: currentPageTotal
                });
                currentPage = [];
                currentPageTotal = 0;
              }
            });
          });
        } else {
          // For entries with relation, add relation header
          if (relation && relation.trim() !== '') {
            currentPage.push({
              isRelationHeader: true,
              relation: pluralizeRelation(relation)
            });
          }
          
          entries.forEach(entry => {
            const actualIndex = report.entries.findIndex(e => e.id === entry.id);
            const entryNumber = actualIndex + 1;
            
            currentPage.push({
              serial: serialNumber++,
              entryNo: entryNumber,
              initial: entry.initial || '',
              name: entry.name,
              business: entry.business || '',
              amount: entry.amount,
              village: entry.village || '',
              paymentType: entry.payment_type || 'Cash'
            });
            currentPageTotal += entry.amount;

            if (currentPage.length >= ENTRIES_PER_PAGE) {
              pages.push({
                pageNumber: pageNumber++,
                entries: [...currentPage],
                total: currentPageTotal
              });
              currentPage = [];
              currentPageTotal = 0;
            }
          });
        }
        
        // Force end page after தாய்மாமன் or empty relation group
        if (shouldForceNewPage && currentPage.length > 0) {
          pages.push({
            pageNumber: pageNumber++,
            entries: [...currentPage],
            total: currentPageTotal
          });
          currentPage = [];
          currentPageTotal = 0;
        }
      });

      // Add remaining entries as last page
      if (currentPage.length > 0) {
        pages.push({
          pageNumber: pageNumber,
          entries: currentPage,
          total: currentPageTotal
        });
      }

      // Create HTML content for first page only
      const firstPageContent = document.createElement('div');
      firstPageContent.style.fontFamily = "'Arial', sans-serif";
      firstPageContent.style.width = '210mm';
      firstPageContent.style.backgroundColor = 'white';
      firstPageContent.style.padding = '20mm';
      
      // Calculate count of people by payment type
      const cashCount = report.entries.filter(e => e.payment_type === 'Cash').length;
      const upiCount = report.entries.filter(e => e.payment_type === 'UPI').length;
      
      // Calculate amount distribution
      const amountDistribution = {
        1000: report.entries.filter(e => e.amount === 1000).length,
        2000: report.entries.filter(e => e.amount === 2000).length,
        3000: report.entries.filter(e => e.amount === 3000).length,
        4000: report.entries.filter(e => e.amount === 4000).length,
        other: report.entries.filter(e => ![1000, 2000, 3000, 4000].includes(e.amount)).length
      };
      
      // Calculate percentages for pie chart
      const total = report.stats.totalEntries;
      const pieData = [
        { amount: 1000, count: amountDistribution[1000], percent: (amountDistribution[1000] / total * 100).toFixed(1) },
        { amount: 2000, count: amountDistribution[2000], percent: (amountDistribution[2000] / total * 100).toFixed(1) },
        { amount: 3000, count: amountDistribution[3000], percent: (amountDistribution[3000] / total * 100).toFixed(1) },
        { amount: 4000, count: amountDistribution[4000], percent: (amountDistribution[4000] / total * 100).toFixed(1) },
        { amount: 'மற்றவை', count: amountDistribution.other, percent: (amountDistribution.other / total * 100).toFixed(1) }
      ].filter(d => d.count > 0);
      
      // Colors for pie chart
      const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
      
      // Calculate bar chart heights (max 200px)
      const maxAmount = Math.max(report.stats.cashCollection, report.stats.upiCollection);
      const cashHeight = (report.stats.cashCollection / maxAmount * 200).toFixed(0);
      const upiHeight = (report.stats.upiCollection / maxAmount * 200).toFixed(0);
      
      firstPageContent.innerHTML = `
        <div style="margin-bottom: 30px; text-align: center; font-size: 20px; font-weight: bold;">
          Function: ${functionName}
        </div>
        <div style="margin-bottom: 30px; text-align: center; font-size: 18px;">
          Owner: ${functionOwner}
        </div>
        <div style="margin-bottom: 40px; text-align: center; font-size: 16px; color: #666;">
          Date: ${functionDate}
        </div>
        
        <div style="margin-top: 60px;">
          <table style="width: 100%; border-collapse: separate; border-spacing: 0; font-size: 18px; border: 3px solid #000;">
            <tr style="background-color: white; border-bottom: 2px solid #000; border-top: 2px solid #000;">
              <td style="padding: 20px; text-align: center; font-weight: bold; border-right: 2px solid #000; width: 50%; background-color: white; border-top: 2px solid #000; border-bottom: 2px solid #000;">விவரம்</td>
              <td style="padding: 20px; text-align: center; font-weight: bold; width: 50%; background-color: white; border-top: 2px solid #000; border-bottom: 2px solid #000;">எண்ணிக்கை</td>
            </tr>
            <tr style="border-bottom: 2px solid #000; border-top: 2px solid #000;">
              <td style="padding: 20px; text-align: center; border-right: 2px solid #000; background-color: white; border-top: 2px solid #000; border-bottom: 2px solid #000;">மொத்த பதிவுகள்</td>
              <td style="padding: 20px; text-align: center; font-size: 20px; font-weight: bold; background-color: white; border-top: 2px solid #000; border-bottom: 2px solid #000;">${report.stats.totalEntries}</td>
            </tr>
            <tr style="border-bottom: 2px solid #000; border-top: 2px solid #000;">
              <td style="padding: 20px; text-align: center; border-right: 2px solid #000; background-color: white; border-top: 2px solid #000; border-bottom: 2px solid #000;">மொத்த தொகை</td>
              <td style="padding: 20px; text-align: center; font-size: 20px; font-weight: bold; color: #059669; background-color: white; border-top: 2px solid #000; border-bottom: 2px solid #000;">₹${report.stats.totalCollection.toFixed(2)}</td>
            </tr>
            <tr style="border-bottom: 2px solid #000; border-top: 2px solid #000;">
              <td style="padding: 20px; text-align: center; border-right: 2px solid #000; background-color: white; border-top: 2px solid #000; border-bottom: 2px solid #000;">ரொக்கம் (${cashCount} பேர்)</td>
              <td style="padding: 20px; text-align: center; font-size: 20px; font-weight: bold; background-color: white; border-top: 2px solid #000; border-bottom: 2px solid #000;">₹${report.stats.cashCollection.toFixed(2)}</td>
            </tr>
            <tr style="border-top: 2px solid #000; border-bottom: 2px solid #000;">
              <td style="padding: 20px; text-align: center; border-right: 2px solid #000; background-color: white; border-top: 2px solid #000; border-bottom: 2px solid #000;">UPI (${upiCount} பேர்)</td>
              <td style="padding: 20px; text-align: center; font-size: 20px; font-weight: bold; background-color: white; border-top: 2px solid #000; border-bottom: 2px solid #000;">₹${report.stats.upiCollection.toFixed(2)}</td>
            </tr>
          </table>
        </div>

        <div style="margin-top: 40px;">
          <!-- Pie Chart: Amount Distribution -->
          <div style="display: flex; justify-content: center;">
            <div style="width: 600px;">
              <h3 style="text-align: center; margin-bottom: 20px; font-size: 18px;">தொகை விநியோகம்</h3>
              <div style="display: flex; align-items: center; gap: 30px; justify-content: center;">
                <svg width="200" height="200" viewBox="0 0 200 200" style="transform: rotate(-90deg);">
                  ${pieData.map((d, i) => {
                    const prevPercent = pieData.slice(0, i).reduce((sum, item) => sum + parseFloat(item.percent), 0);
                    const startAngle = (prevPercent / 100) * 360;
                    const endAngle = startAngle + (parseFloat(d.percent) / 100) * 360;
                    const largeArc = parseFloat(d.percent) > 50 ? 1 : 0;
                    
                    const startX = 100 + 90 * Math.cos((startAngle * Math.PI) / 180);
                    const startY = 100 + 90 * Math.sin((startAngle * Math.PI) / 180);
                    const endX = 100 + 90 * Math.cos((endAngle * Math.PI) / 180);
                    const endY = 100 + 90 * Math.sin((endAngle * Math.PI) / 180);
                    
                    return `
                      <path d="M 100 100 L ${startX} ${startY} A 90 90 0 ${largeArc} 1 ${endX} ${endY} Z" 
                            fill="${colors[i]}" stroke="white" stroke-width="2"/>
                    `;
                  }).join('')}
                </svg>
                <div style="flex: 1;">
                  ${pieData.map((d, i) => `
                    <div style="display: flex; align-items: center; margin-bottom: 10px;">
                      <div style="width: 20px; height: 20px; background-color: ${colors[i]}; margin-right: 10px; border: 1px solid #000;"></div>
                      <span style="font-size: 14px;">₹${d.amount} - ${d.count} பேர் (${d.percent}%)</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style="margin-top: 40px; text-align: center; font-size: 16px; color: #666;">
          <p style="margin: 10px 0;">மொத்த உறவுகள்: ${sortedRelations.length}</p>
        </div>
      `;

      // Temporarily add to document
      firstPageContent.style.position = 'absolute';
      firstPageContent.style.left = '-9999px';
      document.body.appendChild(firstPageContent);

      // Convert first page to canvas
      const firstCanvas = await html2canvas(firstPageContent, {
        scale: 2,
        useCORS: true,
        logging: false,
        width: firstPageContent.scrollWidth,
        height: firstPageContent.scrollHeight
      });

      document.body.removeChild(firstPageContent);

      // Create PDF and add first page
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const firstImgData = firstCanvas.toDataURL('image/png');
      const firstImgWidth = firstCanvas.width;
      const firstImgHeight = firstCanvas.height;
      const firstRatio = pdfWidth / (firstImgWidth / 2);
      const firstImgHeightInPDF = (firstImgHeight / 2) * firstRatio;
      
      pdf.addImage(firstImgData, 'PNG', 0, 0, pdfWidth, firstImgHeightInPDF);

      // Now create each data page separately
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        
        const pageContent = document.createElement('div');
        pageContent.style.fontFamily = "'Arial', sans-serif";
        pageContent.style.width = '210mm';
        pageContent.style.backgroundColor = 'white';
        pageContent.style.padding = '15mm';
        
        pageContent.innerHTML = `
          <div style="margin-bottom: 15px; font-size: 16px; text-align: center; font-weight: bold;">
            பக்கம் ${page.pageNumber + 1}
          </div>
          
          <table style="width: 100%; border-collapse: separate; border-spacing: 0; font-size: 16px; border: 3px solid #000;">
            <thead>
              <tr style="background-color: white; border-bottom: 3px solid #000;">
                <th style="padding: 14px 8px; text-align: center; width: 6%; border-right: 2px solid #000; background-color: white;">வ.எண்</th>
                <th style="padding: 14px 8px; text-align: center; width: 8%; border-right: 2px solid #000; background-color: white;">எண்</th>
                <th style="padding: 14px 8px; text-align: center; width: 6%; border-right: 2px solid #000; background-color: white;"></th>
                <th style="padding: 14px 8px; text-align: center; width: 44%; border-right: 2px solid #000; background-color: white;">பெயர் மற்றும் தொழில்</th>
                <th style="padding: 14px 8px; text-align: center; width: 9%; border-right: 2px solid #000; background-color: white;">செய்த மொய்</th>
                <th style="padding: 14px 8px; text-align: center; width: 9%; border-right: 2px solid #000; background-color: white;">வந்த மொய்</th>
                <th style="padding: 14px 8px; text-align: center; width: 9%; background-color: white;">நமது மொய்</th>
              </tr>
            </thead>
            <tbody>
              ${page.entries.map((entry, idx) => {
                if (entry.isRelationHeader) {
                  return `
                    <tr style="border-top: 3px solid #000; border-bottom: 3px solid #000;">
                      <td colspan="7" style="padding: 14px 8px; text-align: center; font-weight: bold; font-size: 17px; background-color: white; border-top: 3px solid #000; border-bottom: 3px solid #000;">
                        ${entry.relation}
                      </td>
                    </tr>
                  `;
                }
                if (entry.isVillageHeader) {
                  return `
                    <tr style="border-top: 3px solid #000; border-bottom: 3px solid #000;">
                      <td colspan="7" style="padding: 14px 8px; text-align: center; font-weight: bold; font-size: 17px; background-color: white; border-top: 3px solid #000; border-bottom: 3px solid #000;">
                        ${entry.village}
                      </td>
                    </tr>
                  `;
                }
                return `
                  <tr style="border-bottom: 2px solid #000; border-top: 2px solid #000;">
                    <td style="padding: 12px 8px; text-align: center; border-right: 2px solid #000; background-color: white; border-top: 2px solid #000; border-bottom: 2px solid #000;">${entry.serial}</td>
                    <td style="padding: 12px 8px; text-align: center; border-right: 2px solid #000; background-color: white; border-top: 2px solid #000; border-bottom: 2px solid #000;">${entry.entryNo}</td>
                    <td style="padding: 12px 8px; text-align: center; border-right: 2px solid #000; background-color: white; border-top: 2px solid #000; border-bottom: 2px solid #000;">${entry.initial}</td>
                    <td style="padding: 12px 8px; text-align: center; border-right: 2px solid #000; line-height: 1.6; background-color: white; border-top: 2px solid #000; border-bottom: 2px solid #000;">
                      ${entry.name}${entry.business ? ` (${entry.business})` : ''}${entry.village && !entry.hasVillageHeader ? ` - ${entry.village}` : ''}${entry.paymentType === 'UPI' ? ' (UPI)' : ''}
                    </td>
                    <td style="padding: 12px 8px; text-align: center; border-right: 2px solid #000; background-color: white; border-top: 2px solid #000; border-bottom: 2px solid #000;"></td>
                    <td style="padding: 12px 8px; text-align: center; border-right: 2px solid #000; background-color: white; border-top: 2px solid #000; border-bottom: 2px solid #000;">${entry.amount}</td>
                    <td style="padding: 12px 8px; text-align: center; background-color: white; border-top: 2px solid #000; border-bottom: 2px solid #000;"></td>
                  </tr>
                `;
              }).join('')}
              
              <tr style="border-top: 3px solid #000; border-bottom: 3px solid #000; font-weight: bold;">
                <td colspan="5" style="padding: 16px 8px; text-align: center; border-right: 2px solid #000; font-size: 17px; background-color: white; border-top: 3px solid #000; border-bottom: 3px solid #000;">பக்கத்தின் மொத்தம்</td>
                <td style="padding: 16px 8px; text-align: center; font-size: 17px; border-right: 2px solid #000; background-color: white; border-top: 3px solid #000; border-bottom: 3px solid #000;">${page.total}</td>
                <td style="padding: 16px 8px; text-align: center; font-size: 17px; background-color: white; border-top: 3px solid #000; border-bottom: 3px solid #000;"></td>
              </tr>
            </tbody>
          </table>
        `;

        // Temporarily add to document
        pageContent.style.position = 'absolute';
        pageContent.style.left = '-9999px';
        document.body.appendChild(pageContent);

        // Convert to canvas
        const canvas = await html2canvas(pageContent, {
          scale: 2,
          useCORS: true,
          logging: false,
          width: pageContent.scrollWidth,
          height: pageContent.scrollHeight
        });

        document.body.removeChild(pageContent);

        // Add new page to PDF
        pdf.addPage();
        
        const imgData = canvas.toDataURL('image/png');
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = pdfWidth / (imgWidth / 2);
        const imgHeightInPDF = (imgHeight / 2) * ratio;
        
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, imgHeightInPDF);
      }

      const fileName = `${functionDate || new Date().toISOString().split('T')[0]}_${(functionName || 'Report').replace(/[^\u0B80-\u0BFF a-zA-Z0-9]/g, '_').substring(0, 30)}_${(functionOwner || 'Unknown').replace(/[^\u0B80-\u0BFF a-zA-Z0-9]/g, '_').substring(0, 30)}.pdf`;
      pdf.save(fileName);

    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div style={{ padding: '1rem' }}>
      <h1 className="page-title">Reports</h1>
      
      <div className="mb-2" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ flex: '1', minWidth: '100%' }}>
            <label htmlFor="report-function-select" className="form-label">Select Function</label>
            <select
              id="report-function-select"
              style={{cursor:'pointer'}} 
              value={selectedFunction}
              onChange={handleFunctionChange}
              className="form-select"
              disabled={isImportedData}
            >
              {functions.map(func => {
                // Format date to dd/mm/yyyy
                const date = new Date(func.function_date);
                const formattedDate = `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
                const thalaivan = func.thalaivan_name ? ` - ${func.thalaivan_name}` : '';
                
                return (
                  <option key={func.id} value={func.id}>
                    {func.function_name}{thalaivan} - {formattedDate}
                  </option>
                );
              })}
            </select>
            {isImportedData && (
              <div style={{ 
                marginTop: '0.5rem', 
                padding: '0.5rem 1rem',
                backgroundColor: '#fef3c7',
                color: '#92400e',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FolderOpen size={18} />
                  <span>Viewing imported data - {importedFunctionData?.name}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    onClick={saveImportedDataToDatabase}
                    disabled={isSaving}
                    style={{
                      padding: '0.25rem 0.75rem',
                      backgroundColor: isSaving ? '#9ca3af' : '#10b981',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.25rem',
                      cursor: isSaving ? 'not-allowed' : 'pointer',
                      fontSize: '0.75rem',
                      fontWeight: '500',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}
                  >
                    {isSaving ? (
                      <>
                        <Loader size={16} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={16} />
                        Save to DB
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => {
                      localStorage.removeItem('importedReportData');
                      setIsImportedData(false);
                      setImportedFunctionData(null);
                      setReport(null);
                      setSelectedFunction('');
                    }}
                    style={{
                      padding: '0.25rem 0.75rem',
                      backgroundColor: '#dc2626',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.25rem',
                      cursor: 'pointer',
                      fontSize: '0.75rem',
                      fontWeight: '500'
                    }}
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
            
            {/* Manage Villages Button */}
            <button
              onClick={() => {
                setShowVillageManagement(!showVillageManagement);
                if (!showVillageManagement) {
                  loadVillages();
                }
              }}
              style={{
                marginTop: '1rem',
                width: '100%',
                padding: '0.6rem 1.2rem',
                backgroundColor: '#8b5cf6',
                color: 'white',
                border: 'none',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                boxShadow: '0 2px 8px rgba(139, 92, 246, 0.3)',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#7c3aed';
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 4px 12px rgba(139, 92, 246, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#8b5cf6';
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 2px 8px rgba(139, 92, 246, 0.3)';
              }}
            >
              <MapPin size={18} />
              {showVillageManagement ? 'Hide' : 'Manage'} Villages
            </button>
          </div>
          
          {report && (
            <div style={{ 
              flex: '1', 
              padding: '1rem 1.5rem',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '0.5rem',
              color: 'white',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
            }}>
              <div style={{ fontSize: '0.875rem', marginBottom: '0.5rem', opacity: 0.9 }}>
                மொத்த தொகை / Total Collection
              </div>
              <div style={{ fontSize: '0.95rem', lineHeight: '1.5' }}>
                <div style={{ fontWeight: '600', fontSize: '1.05rem' }}>
                  {amountToWords(report.stats.totalCollection).tamil}
                </div>
                <div style={{ opacity: 0.9, marginTop: '0.25rem', fontSize: '0.9rem' }}>
                  {amountToWords(report.stats.totalCollection).english}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Village Management Section */}
      {showVillageManagement && (
        <div className="card" style={{ marginBottom: '2rem', backgroundColor: '#faf5ff' }}>
          <h3 style={{ 
            fontSize: '1.25rem', 
            fontWeight: '700', 
            marginBottom: '1.5rem',
            color: '#6b21a8',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <MapPin size={24} />
            Village/City Name Management
          </h3>
          
          {villages.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>
              No villages found in the database.
            </p>
          ) : (
            <>
              {/* Desktop/Tablet View - Table */}
              <div style={{ overflowX: 'auto', display: 'block' }} className="hidden-mobile">
                <table style={{ 
                  width: '100%', 
                  minWidth: '600px',
                  borderCollapse: 'collapse',
                  backgroundColor: 'white',
                  borderRadius: '0.5rem',
                  overflow: 'hidden',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                }}>
                  <thead>
                    <tr style={{ backgroundColor: '#8b5cf6', color: 'white' }}>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>
                        Village Name (Click to Edit)
                      </th>
                      <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', width: '150px' }}>
                        Record Count
                      </th>
                      <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', width: '200px' }}>
                        Instructions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {villages.map((v) => (
                      <tr key={v.village} style={{ borderBottom: '1px solid #e5e7eb' }}>
                        <td style={{ padding: '1rem' }}>
                          {editingVillage === v.village ? (
                            <input
                              type="text"
                              value={newVillageName}
                              onChange={(e) => setNewVillageName(e.target.value)}
                              placeholder="Type new village name"
                              style={{
                                width: '100%',
                                padding: '0.75rem',
                                border: '2px solid #8b5cf6',
                                borderRadius: '0.5rem',
                                fontSize: '1rem',
                                fontWeight: '500',
                                backgroundColor: '#faf5ff',
                                outline: 'none'
                              }}
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleRenameVillage(v.village);
                                } else if (e.key === 'Escape') {
                                  e.preventDefault();
                                  setEditingVillage(null);
                                  setNewVillageName('');
                                }
                              }}
                            />
                          ) : (
                            <div
                              onClick={() => {
                                setEditingVillage(v.village);
                                setNewVillageName(v.village);
                              }}
                              style={{ 
                                fontSize: '1rem', 
                                fontWeight: '500',
                                cursor: 'pointer',
                                padding: '0.5rem',
                                borderRadius: '0.375rem',
                                transition: 'all 0.2s',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = '#f3f4f6';
                                e.currentTarget.style.transform = 'translateX(4px)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                                e.currentTarget.style.transform = 'translateX(0)';
                              }}
                            >
                              <Edit2 size={16} style={{ color: '#8b5cf6', opacity: 0.6 }} />
                              {v.village}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                          <span style={{ 
                            padding: '0.25rem 0.75rem',
                            backgroundColor: '#dbeafe',
                            color: '#1e40af',
                            borderRadius: '9999px',
                            fontSize: '0.875rem',
                            fontWeight: '600'
                          }}>
                            {v.count}
                          </span>
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                          {editingVillage === v.village ? (
                            <div style={{ 
                              display: 'flex', 
                              flexDirection: 'column',
                              gap: '0.5rem', 
                              alignItems: 'center',
                              fontSize: '0.75rem',
                              color: '#6b7280'
                            }}>
                              <div style={{ fontWeight: '600' }}>Press:</div>
                              <div style={{ 
                                padding: '0.25rem 0.5rem',
                                backgroundColor: '#10b981',
                                color: 'white',
                                borderRadius: '0.25rem',
                                fontWeight: '600'
                              }}>
                                Enter to Save
                              </div>
                              <div style={{ 
                                padding: '0.25rem 0.5rem',
                                backgroundColor: '#ef4444',
                                color: 'white',
                                borderRadius: '0.25rem',
                                fontWeight: '600'
                              }}>
                                ESC to Cancel
                              </div>
                            </div>
                          ) : (
                            <div style={{
                              fontSize: '0.875rem',
                              color: '#6b7280',
                              fontStyle: 'italic'
                            }}>
                              Click name to edit
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile View - Card Layout */}
              <div style={{ display: 'none' }} className="mobile-only">
                {villages.map((v) => (
                  <div key={v.village} style={{
                    backgroundColor: 'white',
                    borderRadius: '0.75rem',
                    padding: '1rem',
                    marginBottom: '1rem',
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                    border: editingVillage === v.village ? '2px solid #8b5cf6' : '1px solid #e5e7eb'
                  }}>
                    <div style={{ marginBottom: '0.75rem' }}>
                      <div style={{ 
                        fontSize: '0.75rem', 
                        color: '#6b7280', 
                        marginBottom: '0.25rem',
                        fontWeight: '600'
                      }}>
                        Village Name
                      </div>
                      {editingVillage === v.village ? (
                        <input
                          type="text"
                          value={newVillageName}
                          onChange={(e) => setNewVillageName(e.target.value)}
                          placeholder="Type new village name"
                          style={{
                            width: '100%',
                            padding: '0.75rem',
                            border: '2px solid #8b5cf6',
                            borderRadius: '0.5rem',
                            fontSize: '1rem',
                            fontWeight: '500',
                            backgroundColor: '#faf5ff',
                            outline: 'none'
                          }}
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleRenameVillage(v.village);
                            } else if (e.key === 'Escape') {
                              e.preventDefault();
                              setEditingVillage(null);
                              setNewVillageName('');
                            }
                          }}
                        />
                      ) : (
                        <div
                          onClick={() => {
                            setEditingVillage(v.village);
                            setNewVillageName(v.village);
                          }}
                          style={{
                            fontSize: '1.125rem',
                            fontWeight: '600',
                            color: '#1f2937',
                            padding: '0.75rem',
                            backgroundColor: '#f9fafb',
                            borderRadius: '0.5rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            border: '1px solid #e5e7eb'
                          }}
                        >
                          <Edit2 size={18} style={{ color: '#8b5cf6' }} />
                          {v.village}
                        </div>
                      )}
                    </div>

                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: '0.75rem',
                      paddingTop: '0.75rem',
                      borderTop: '1px solid #e5e7eb'
                    }}>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                          Records
                        </div>
                        <span style={{
                          padding: '0.25rem 0.75rem',
                          backgroundColor: '#dbeafe',
                          color: '#1e40af',
                          borderRadius: '9999px',
                          fontSize: '0.875rem',
                          fontWeight: '600'
                        }}>
                          {v.count}
                        </span>
                      </div>

                      {editingVillage === v.village && (
                        <div style={{ 
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.5rem',
                          fontSize: '0.75rem',
                          textAlign: 'right'
                        }}>
                          <div style={{ 
                            padding: '0.25rem 0.5rem',
                            backgroundColor: '#10b981',
                            color: 'white',
                            borderRadius: '0.25rem',
                            fontWeight: '600'
                          }}>
                            Enter = Save
                          </div>
                          <div style={{ 
                            padding: '0.25rem 0.5rem',
                            backgroundColor: '#ef4444',
                            color: 'white',
                            borderRadius: '0.25rem',
                            fontWeight: '600'
                          }}>
                            ESC = Cancel
                          </div>
                        </div>
                      )}
                    </div>

                    {editingVillage !== v.village && (
                      <div style={{
                        marginTop: '0.75rem',
                        fontSize: '0.875rem',
                        color: '#8b5cf6',
                        fontStyle: 'italic',
                        textAlign: 'center'
                      }}>
                        Tap name to edit
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
          
          <div style={{ 
            marginTop: '1rem', 
            padding: '0.75rem', 
            backgroundColor: '#fef3c7', 
            borderRadius: '0.375rem',
            fontSize: '0.875rem',
            color: '#92400e'
          }}>
            <strong>Note:</strong> Renaming a village will automatically update all records with the old name to the new name across all functions.
          </div>
        </div>
      )}

      {report && (
        <>
          <div className="grid grid-cols-1 md-grid-cols-2 lg-grid-cols-4 gap-4 mb-6">
            <div className="card">
              <div className="text-gray-600 mb-2" style={{ fontSize: '0.875rem' }}>Total Entries / மொத்த நபர்</div>
              <div className="text-3xl font-bold" style={{ fontSize: 'clamp(1.5rem, 5vw, 2rem)' }}>{report.stats.totalEntries}</div>
            </div>
            <div className="card">
              <div className="text-gray-600 mb-2" style={{ fontSize: '0.875rem' }}>Total Collection</div>
              <div className="text-3xl font-bold text-green-600" style={{ fontSize: 'clamp(1.5rem, 5vw, 2rem)' }}>₹{report.stats.totalCollection.toFixed(2)}</div>
            </div>
            <div className="card">
              <div className="text-gray-600 mb-2" style={{ fontSize: '0.875rem' }}>Cash Collection</div>
              <div className="text-3xl font-bold" style={{ fontSize: 'clamp(1.5rem, 5vw, 2rem)' }}>₹{report.stats.cashCollection.toFixed(2)}</div>
            </div>
            <div className="card">
              <div className="text-gray-600 mb-2" style={{ fontSize: '0.875rem' }}>UPI Collection</div>
              <div className="text-3xl font-bold" style={{ fontSize: 'clamp(1.5rem, 5vw, 2rem)' }}>₹{report.stats.upiCollection.toFixed(2)}</div>
            </div>
          </div>

          <div className="card">
            <div className="mb-4" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <TamilInput
                value={searchTerm}
                onChange={(text) => setSearchTerm(text)}
                className="form-input"
                placeholder="Search by ID, Name, Initial, Village, Phone..."
                style={{ width: '100%' }}
              />
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button 
                  onClick={importFromJSON}
                  className="btn btn-secondary"
                  style={{ 
                    padding: '0.5rem 1rem',
                    backgroundColor: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: 'pointer',
                    fontWeight: '500',
                    whiteSpace: 'nowrap',
                    flex: '1 1 auto',
                    minWidth: 'fit-content',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <Upload size={16} />
                  <span className="hide-on-small">Import JSON</span>
                  <span className="show-on-small">Import</span>
                </button>
                <button 
                  onClick={exportToJSON}
                  className="btn btn-secondary"
                  style={{ 
                    padding: '0.5rem 1rem',
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: 'pointer',
                    fontWeight: '500',
                    whiteSpace: 'nowrap',
                    flex: '1 1 auto',
                    minWidth: 'fit-content',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <Download size={16} />
                  <span className="hide-on-small">Export JSON</span>
                  <span className="show-on-small">Export</span>
                </button>
                <button 
                  onClick={() => {
                    if (!report || !report.entries.length) {
                      alert('No data to print');
                      return;
                    }
                    const selectedFunc = functions.find(f => f.id === parseInt(selectedFunction));
                    printSummaryReport(report, selectedFunc);
                  }}
                  className="btn btn-secondary"
                  style={{ 
                    padding: '0.5rem 1rem',
                    backgroundColor: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: 'pointer',
                    fontWeight: '500',
                    whiteSpace: 'nowrap',
                    flex: '1 1 auto',
                    minWidth: 'fit-content',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}
                >
                  🧾 <span className="hide-on-small">Print Summary</span>
                  <span className="show-on-small">Print</span>
                </button>
                <button 
                  onClick={exportToPDF}
                  disabled={isExporting}
                  className="btn btn-primary"
                  style={{ 
                    padding: '0.5rem 1rem',
                    backgroundColor: isExporting ? '#9ca3af' : '#667eea',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: isExporting ? 'not-allowed' : 'pointer',
                    fontWeight: '500',
                    whiteSpace: 'nowrap',
                    flex: '1 1 auto',
                    minWidth: 'fit-content',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}
                >
                  {isExporting ? (
                    <>
                      <Loader size={16} className="animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <FileText size={16} />
                      <span className="hide-on-small">Export to PDF</span>
                      <span className="show-on-small">PDF</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            
            <div style={{ overflowX: 'auto', overflowY: 'auto', maxWidth: '100%', maxHeight: '600px' }}>
              <table className="table" style={{ minWidth: '1200px' }}>
                <thead style={{ position: 'sticky', top: 0, backgroundColor: '#f3f4f6', zIndex: 10 }}>
                  <tr>
                    <th style={{ width: '60px', textAlign: 'center' }}>#</th>
                    <th style={{ width: '120px' }}>Phone</th>
                    <th style={{ width: '90px' }}>V.Initial</th>
                    <th style={{ width: '150px' }}>Village</th>
                    <th style={{ width: '80px' }}>Initial</th>
                    <th style={{ width: '160px' }}>Name</th>
                    <th style={{ width: '130px' }}>Business</th>
                    <th style={{ width: '130px' }}>Relation</th>
                    <th style={{ width: '110px', textAlign: 'right' }}>Amount</th>
                    <th style={{ width: '100px', textAlign: 'center' }}>Payment</th>
                    <th style={{ width: '110px' }}>Date</th>
                    <th style={{ width: '90px' }}>Time</th>
                    <th style={{ width: '80px', textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedEntries.map((entry) => {
                    // Find the actual index in the original entries array
                    const actualIndex = report.entries.findIndex(e => e.id === entry.id);
                    const entryNumber = actualIndex + 1;
                    const entryDate = new Date(entry.created_at);
                    
                    // Format time in 12-hour format with AM/PM
                    const hours = entryDate.getHours();
                    const minutes = entryDate.getMinutes();
                    const seconds = entryDate.getSeconds();
                    const ampm = hours >= 12 ? 'PM' : 'AM';
                    const hours12 = hours % 12 || 12; // Convert to 12-hour format
                    const timeString = `${String(hours12).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')} ${ampm}`;
                    
                    return (
                    <tr key={entry.id}>
                      <td style={{ textAlign: 'center' }}>{entryNumber}</td>
                      <td>{entry.phone || ''}</td>
                      <td>{entry.villageInitial || ''}</td>
                      <td>{entry.village || ''}</td>
                      <td>{entry.initial || ''}</td>
                      <td style={{ fontWeight: '500' }}>{entry.name}</td>
                      <td>{entry.business || ''}</td>
                      <td>{entry.relation || ''}</td>
                      <td style={{ textAlign: 'right', fontWeight: '600', color: '#059669' }}>₹{entry.amount.toFixed(2)}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{
                          padding: '0.3rem 0.6rem',
                          borderRadius: '0.25rem',
                          fontSize: '0.8rem',
                          fontWeight: '600',
                          backgroundColor: entry.payment_type === 'Cash' ? '#dcfce7' : '#dbeafe',
                          color: entry.payment_type === 'Cash' ? '#166534' : '#1e40af'
                        }}>
                          {entry.payment_type}
                        </span>
                      </td>
                      <td>{entryDate.toLocaleDateString()}</td>
                      <td>{timeString}</td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          onClick={() => handleEditEntry(entry)}
                          className="text-blue-600 text-sm"
                          style={{ 
                            padding: '6px 12px', 
                            border: '1px solid #3b82f6',
                            borderRadius: '6px',
                            backgroundColor: '#eff6ff',
                            transition: 'all 0.2s',
                            fontWeight: '600',
                            cursor: 'pointer'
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
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            
            {/* Pagination Controls */}
            {filteredEntries.length > 0 && (
              <div style={{ 
                marginTop: '1.5rem', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                gap: '0.5rem',
                flexWrap: 'wrap'
              }}>
                <button
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                  style={{
                    padding: '0.5rem 1rem',
                    backgroundColor: currentPage === 1 ? '#e5e7eb' : '#667eea',
                    color: currentPage === 1 ? '#9ca3af' : 'white',
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    fontSize: '0.875rem'
                  }}
                >
                  First
                </button>
                
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  style={{
                    padding: '0.5rem 1rem',
                    backgroundColor: currentPage === 1 ? '#e5e7eb' : '#667eea',
                    color: currentPage === 1 ? '#9ca3af' : 'white',
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    fontSize: '0.875rem'
                  }}
                >
                  ← Previous
                </button>
                
                <div style={{
                  display: 'flex',
                  gap: '0.25rem',
                  alignItems: 'center'
                }}>
                  {Array.from({ length: Math.min(5, totalPages) }).map((_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        style={{
                          padding: '0.4rem 0.7rem',
                          backgroundColor: currentPage === pageNum ? '#667eea' : '#f3f4f6',
                          color: currentPage === pageNum ? 'white' : '#374151',
                          border: currentPage === pageNum ? 'none' : '1px solid #d1d5db',
                          borderRadius: '0.375rem',
                          cursor: 'pointer',
                          fontWeight: currentPage === pageNum ? '600' : '500',
                          fontSize: '0.875rem'
                        }}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  style={{
                    padding: '0.5rem 1rem',
                    backgroundColor: currentPage === totalPages ? '#e5e7eb' : '#667eea',
                    color: currentPage === totalPages ? '#9ca3af' : 'white',
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    fontSize: '0.875rem'
                  }}
                >
                  Next →
                </button>
                
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                  style={{
                    padding: '0.5rem 1rem',
                    backgroundColor: currentPage === totalPages ? '#e5e7eb' : '#667eea',
                    color: currentPage === totalPages ? '#9ca3af' : 'white',
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    fontSize: '0.875rem'
                  }}
                >
                  Last
                </button>
                
                <span style={{
                  fontSize: '0.875rem',
                  color: '#6b7280',
                  marginLeft: '1rem'
                }}>
                  Page {currentPage} of {totalPages} ({filteredEntries.length} total)
                </span>
              </div>
            )}
          </div>
        </>
      )}
      
      {/* Edit Entry Modal */}
      {editingEntry && editFormData && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '2rem',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', fontWeight: '600' }}>
              Edit Entry #{report.entries.findIndex(e => e.id === editingEntry.id) + 1}
            </h2>
            
            <div style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Phone</label>
                <input
                  type="tel"
                  value={editFormData.phone}
                  onChange={(e) => setEditFormData({...editFormData, phone: e.target.value})}
                  className="form-input"
                  style={{ width: '100%' }}
                />
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Initial</label>
                  <input
                    type="text"
                    value={editFormData.initial}
                    onChange={(e) => setEditFormData({...editFormData, initial: e.target.value})}
                    className="form-input"
                    style={{ width: '100%' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Name *</label>
                  <input
                    type="text"
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({...editFormData, name: e.target.value})}
                    className="form-input"
                    style={{ width: '100%' }}
                    required
                  />
                </div>
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Business</label>
                <input
                  type="text"
                  value={editFormData.business}
                  onChange={(e) => setEditFormData({...editFormData, business: e.target.value})}
                  className="form-input"
                  style={{ width: '100%' }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Relation</label>
                <input
                  type="text"
                  value={editFormData.relation}
                  onChange={(e) => setEditFormData({...editFormData, relation: e.target.value})}
                  className="form-input"
                  style={{ width: '100%' }}
                />
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Amount *</label>
                  <input
                    type="number"
                    value={editFormData.amount}
                    onChange={(e) => setEditFormData({...editFormData, amount: parseFloat(e.target.value) || 0})}
                    className="form-input"
                    style={{ width: '100%' }}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="report-edit-payment-type" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Payment Type</label>
                  <select
                    id="report-edit-payment-type"
                    value={editFormData.payment_type}
                    onChange={(e) => setEditFormData({...editFormData, payment_type: e.target.value})}
                    className="form-input"
                    style={{ width: '100%' }}
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                  </select>
                </div>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', justifyContent: 'flex-end' }}>
              <button
                onClick={handleCancelEdit}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#e5e7eb',
                  color: '#374151',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ReportPage;
