import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PartyPopper } from 'lucide-react';
import { functionAPI } from '../services/api';

function FunctionListPage() {
  const [functions, setFunctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadFunctions();
  }, []);

  const loadFunctions = async () => {
    try {
      const res = await functionAPI.getAll();
      setFunctions(res.data);
    } catch (err) {
      alert('Error loading functions');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  if (loading) return <div className="loading">Loading...</div>;

  if (functions.length === 0) {
    return (
      <div className="empty-state">
        <p className="text-gray-600 mb-4">No functions available</p>
        <button 
          onClick={() => navigate('/admin')}
          className="btn btn-primary"
        >
          Go to Admin Panel
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="page-title">Functions</h1>
      <div className="grid grid-cols-1 md-grid-cols-2 lg-grid-cols-3">
        {functions.map(func => (
          <div 
            key={func.id}
            className="card card-clickable"
            onClick={() => navigate(`/entry/${func.id}`)}
          >
            <div className="text-4xl mb-4">
              <PartyPopper size={48} strokeWidth={1.5} />
            </div>
            <h2 className="text-xl font-bold mb-2">{func.function_name}</h2>
            <p className="text-gray-600 mb-2">{formatDate(func.function_date)}</p>
            {func.thalaivan_name && (
              <p className="text-gray-500 mb-2">தலைவன்: {func.thalaivan_name}</p>
            )}
            {func.function_owner && (
              <p className="text-gray-500 mb-4">Owner: {func.function_owner}</p>
            )}
            <button className="btn btn-primary btn-full">
              Start Recording
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default FunctionListPage;
