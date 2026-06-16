import { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import { binAPI, functionAPI } from '../services/api';

function BinPage() {
  const [deletedEntries, setDeletedEntries] = useState([]);
  const [allFunctions, setAllFunctions] = useState([]);
  const [selectedFunction, setSelectedFunction] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFunctions();
  }, []);

  useEffect(() => {
    loadDeletedEntries();
  }, [selectedFunction]);

  const loadFunctions = async () => {
    try {
      const res = await functionAPI.getAll();
      setAllFunctions(res.data);
    } catch (err) {
      console.error('Error loading functions');
    }
  };

  const loadDeletedEntries = async () => {
    try {
      setLoading(true);
      let res;
      if (selectedFunction === 'all') {
        res = await binAPI.getAll();
      } else {
        res = await binAPI.getByFunction(selectedFunction);
      }
      setDeletedEntries(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Error loading deleted entries');
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div style={{ padding: '2rem' }}>
      <div className="card">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '2rem'
        }}>
          <h1 className="text-2xl font-bold" style={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>
            <Trash2 size={28} style={{ display: 'inline-block', marginRight: '0.5rem' }} />
            Recycle Bin
          </h1>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <label htmlFor="bin-function-filter" style={{ fontWeight: '600' }}>Filter by Function:</label>
            <select
              id="bin-function-filter"
              value={selectedFunction}
              onChange={(e) => setSelectedFunction(e.target.value)}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '0.375rem',
                border: '2px solid #e5e7eb',
                fontSize: '1rem',
                minWidth: '250px',
                cursor: 'pointer'
              }}
            >
              <option value="all">All Functions</option>
              {allFunctions.map(func => {
                const thalaivan = func.thalaivan_name ? ` - ${func.thalaivan_name}` : '';
                return (
                  <option key={func.id} value={func.id}>
                    {func.function_name}{thalaivan} - {formatDate(func.function_date)}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {deletedEntries.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '3rem',
            color: '#6b7280'
          }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>
              <Trash2 size={80} strokeWidth={1.5} />
            </div>
            <p style={{ fontSize: '1.25rem', fontWeight: '600' }}>Bin is empty</p>
            <p style={{ marginTop: '0.5rem' }}>
              {selectedFunction === 'all' 
                ? 'Deleted entries will appear here' 
                : 'No deleted entries for this function'}
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table" style={{ minWidth: '1200px', fontSize: '0.875rem', tableLayout: 'fixed' }}>
              <thead style={{ position: 'sticky', top: 0, backgroundColor: '#f3f4f6', zIndex: 1 }}>
                <tr>
                  <th style={{ width: '60px', textAlign: 'center', padding: '0.75rem 1rem' }}>#</th>
                  <th style={{ width: '280px', textAlign: 'center', padding: '0.75rem 1rem' }}>Name</th>
                  <th style={{ width: '100px', textAlign: 'center', padding: '0.75rem 1rem' }}>Initial</th>
                  <th style={{ width: '180px', textAlign: 'center', padding: '0.75rem 1rem' }}>Village</th>
                  <th style={{ width: '110px', textAlign: 'center', padding: '0.75rem 1rem' }}>Amount</th>
                  <th style={{ width: '90px', textAlign: 'center', padding: '0.75rem 1rem' }}>Payment</th>
                  <th style={{ width: '250px', textAlign: 'center', padding: '0.75rem 1rem' }}>Deleted In</th>
                  <th style={{ width: '130px', textAlign: 'center', padding: '0.75rem 1rem' }}>Deleted Date</th>
                </tr>
              </thead>
              <tbody>
                {deletedEntries.map((entry, idx) => (
                  <tr key={entry.id}>
                    <td style={{ textAlign: 'center', padding: '0.75rem 1rem', fontWeight: '600', width: '60px' }}>
                      {idx + 1}
                    </td>
                    <td style={{ 
                      padding: '0.75rem 1rem',
                      width: '280px',
                      maxWidth: '280px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                    title={entry.name || '-'}
                    >
                      {entry.name || '-'}
                    </td>
                    <td style={{ textAlign: 'center', padding: '0.75rem 1rem', width: '100px' }}>
                      {entry.initial || '-'}
                    </td>
                    <td style={{ 
                      padding: '0.75rem 1rem',
                      width: '180px',
                      maxWidth: '180px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                    title={entry.village || '-'}
                    >
                      {entry.village || '-'}
                    </td>
                    <td style={{ textAlign: 'center', padding: '0.75rem 1rem', fontWeight: '600', width: '110px' }}>
                      ₹{entry.amount}
                    </td>
                    <td style={{ textAlign: 'center', padding: '0.75rem 1rem', width: '90px' }}>
                      {entry.payment_type}
                    </td>
                    <td style={{ 
                      padding: '0.75rem 1rem',
                      fontWeight: '600',
                      color: '#667eea',
                      width: '250px',
                      maxWidth: '250px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                    title={entry.function_name}
                    >
                      {entry.function_name}
                    </td>
                    <td style={{ textAlign: 'center', padding: '0.75rem 1rem', width: '130px' }}>
                      {formatDate(entry.deleted_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default BinPage;
