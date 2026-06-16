import { HashRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { useState, useEffect, lazy, Suspense } from 'react';
import { UserCog, FileText, BarChart3, Trash2, Banknote, LogOut, Menu, ChevronLeft } from 'lucide-react';
import './App.css';

const FunctionListPage = lazy(() => import('./pages/FunctionListPage'));
const EntryForm = lazy(() => import('./pages/EntryForm'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));
const ReportPage = lazy(() => import('./pages/ReportPage'));
const BinPage = lazy(() => import('./pages/BinPage'));
const DenominationPage = lazy(() => import('./pages/DenominationPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const TestTransliterate = lazy(() => import('./pages/TestTransliterate'));

function Sidebar({ onLogout, isCollapsed, onToggle, onLinkClick }) {
  const location = useLocation();
  
  const isActive = (path) => {
    if (path === '/entry') {
      return location.pathname.startsWith('/entry') ? 'active' : '';
    }
    return location.pathname === path ? 'active' : '';
  };
  
  const handleLinkClick = (path) => {
    if (onLinkClick) {
      onLinkClick(path);
    }
  };
  
  return (
    <div className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        {!isCollapsed && <div className="sidebar-logo">கோபி மொய்நெட் </div>}
        <button 
          onClick={onToggle}
          className="sidebar-toggle-btn"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>
      <nav className="sidebar-nav">
        <Link to="/admin" className={`sidebar-link ${isActive('/admin')}`} title="Admin" onClick={() => handleLinkClick('/admin')}>
          <UserCog size={20} />
          {!isCollapsed && <span>Admin</span>}
        </Link>
        <Link to="/entry" className={`sidebar-link ${isActive('/entry')}`} title="Entry" onClick={() => handleLinkClick('/entry')}>
          <FileText size={20} />
          {!isCollapsed && <span>Entry</span>}
        </Link>
        <Link to="/reports" className={`sidebar-link ${isActive('/reports')}`} title="Reports" onClick={() => handleLinkClick('/reports')}>
          <BarChart3 size={20} />
          {!isCollapsed && <span>Reports</span>}
        </Link>
        <Link to="/bin" className={`sidebar-link ${isActive('/bin')}`} title="Bin" onClick={() => handleLinkClick('/bin')}>
          <Trash2 size={20} />
          {!isCollapsed && <span>Bin</span>}
        </Link>
        <Link to="/denomination" className={`sidebar-link ${isActive('/denomination')}`} title="Denomination" onClick={() => handleLinkClick('/denomination')}>
          <Banknote size={20} />
          {!isCollapsed && <span>Denomination</span>}
        </Link>
        <button 
          onClick={onLogout}
          className="sidebar-link"
          title="Logout"
          style={{
            width: '100%',
            textAlign: 'left',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            marginTop: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            justifyContent: isCollapsed ? 'center' : 'flex-start'
          }}
        >
          <LogOut size={20} />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </nav>
      {!isCollapsed && (
        <div style={{
          position: 'absolute',
          bottom: '1rem',
          left: '1.5rem',
          right: '1.5rem',
          textAlign: 'center',
          borderTop: '1px solid rgba(255, 255, 255, 0.2)',
          paddingTop: '1rem'
        }}>
          <div style={{
            fontSize: '0.75rem',
            color: 'rgba(255, 255, 255, 0.6)',
            marginBottom: '0.25rem'
          }}>
            Developed by
          </div>
          <div style={{
            fontSize: '0.875rem',
            color: 'rgba(255, 255, 255, 0.9)',
            fontWeight: '600',
            letterSpacing: '0.5px'
          }}>
            Praveen & Udaya
          </div>
          <div className="sidebar-version" style={{ position: 'relative', marginTop: '0.5rem' }}>v1.0.0</div>
        </div>
      )}
    </div>
  );
}

function ProtectedRoute({ children }) {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  return isLoggedIn ? children : <Navigate to="/login" />;
}

function MainContent() {
  const location = useLocation();
  const isEntryForm = location.pathname === '/entry' || location.pathname.startsWith('/entry');
  
  return (
    <main className={`main-content ${isEntryForm ? 'no-scroll' : ''}`}>
      <Suspense fallback={<div className="loading">Loading page...</div>}>
        <Routes>
          <Route path="/" element={<Navigate to="/admin" replace />} />
          <Route path="/entry" element={<EntryForm />} />
          <Route path="/entry/:functionId" element={<EntryForm />} />
          <Route path="/denomination" element={<DenominationPage />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/reports" element={<ReportPage />} />
          <Route path="/bin" element={<BinPage />} />
          <Route path="/test-transliterate" element={<TestTransliterate />} />
        </Routes>
      </Suspense>
    </main>
  );
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    setIsAuthenticated(isLoggedIn);
    
    // Load sidebar state from localStorage
    const savedCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
    setSidebarCollapsed(savedCollapsed);
  }, []);

  // DEBUG FIX: Handle ESC key to close logout modal
  useEffect(() => {
    const handleEscKey = (e) => {
      if (e.key === 'Escape' && showLogoutModal) {
        cancelLogout();
      }
    };

    window.addEventListener('keydown', handleEscKey);
    return () => window.removeEventListener('keydown', handleEscKey);
  }, [showLogoutModal]);

  const handleLogout = () => {
    // DEBUG FIX: Use custom modal instead of window.confirm to prevent focus issues
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    localStorage.removeItem('isLoggedIn');
    setIsAuthenticated(false);
    setShowLogoutModal(false);
    window.location.href = '/login';
  };

  const cancelLogout = () => {
    // DEBUG FIX: Properly close modal and restore focus
    setShowLogoutModal(false);
    // Force focus restoration after a brief delay
    setTimeout(() => {
      const activeElement = document.activeElement;
      if (activeElement && activeElement.blur) {
        activeElement.blur();
      }
    }, 100);
  };
  
  const toggleSidebar = () => {
    const newState = !sidebarCollapsed;
    setSidebarCollapsed(newState);
    localStorage.setItem('sidebarCollapsed', newState.toString());
  };
  
  const handleLinkClick = (path) => {
    // Collapse sidebar only when Entry link is clicked
    if (path === '/entry') {
      setSidebarCollapsed(true);
      localStorage.setItem('sidebarCollapsed', 'true');
    } else {
      // Expand sidebar when navigating away from Entry
      setSidebarCollapsed(false);
      localStorage.setItem('sidebarCollapsed', 'false');
    }
  };

  return (
    <HashRouter>
      <Suspense fallback={<div className="loading">Loading...</div>}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div className="app-container">
                <Sidebar onLogout={handleLogout} isCollapsed={sidebarCollapsed} onToggle={toggleSidebar} onLinkClick={handleLinkClick} />
                <MainContent />
                
                {/* DEBUG FIX: Custom logout confirmation modal to prevent focus issues */}
                {showLogoutModal && (
                  <div 
                    className="modal-overlay" 
                    onClick={cancelLogout}
                    style={{
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: 'rgba(0, 0, 0, 0.6)',
                      backdropFilter: 'blur(4px)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 9999,
                      pointerEvents: 'auto'
                    }}
                  >
                    <div 
                      className="modal-content"
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        backgroundColor: 'white',
                        padding: '2rem',
                        borderRadius: '20px',
                        maxWidth: '400px',
                        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
                        pointerEvents: 'auto'
                      }}
                    >
                      <h2 style={{
                        fontSize: '1.5rem',
                        fontWeight: '700',
                        marginBottom: '1rem',
                        color: '#1e293b',
                        textAlign: 'center'
                      }}>
                        Confirm Logout
                      </h2>
                      <p style={{
                        fontSize: '1rem',
                        color: '#64748b',
                        marginBottom: '0.5rem',
                        textAlign: 'center'
                      }}>
                        Are you sure you want to logout?
                      </p>
                      <p style={{
                        fontSize: '1rem',
                        color: '#64748b',
                        marginBottom: '1.5rem',
                        textAlign: 'center'
                      }}>
                        உறுதியாக வெளியேற விரும்புகிறீர்களா?
                      </p>
                      <div style={{
                        display: 'flex',
                        gap: '1rem',
                        justifyContent: 'center'
                      }}>
                        <button
                          onClick={cancelLogout}
                          className="btn"
                          style={{
                            padding: '0.75rem 1.5rem',
                            background: '#f1f5f9',
                            color: '#334155',
                            border: '2px solid #e2e8f0',
                            borderRadius: '10px',
                            cursor: 'pointer',
                            fontWeight: '600',
                            fontSize: '1rem',
                            pointerEvents: 'auto'
                          }}
                        >
                          Cancel
                        </button>
                        <button
                          onClick={confirmLogout}
                          className="btn"
                          style={{
                            padding: '0.75rem 1.5rem',
                            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '10px',
                            cursor: 'pointer',
                            fontWeight: '600',
                            fontSize: '1rem',
                            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
                            pointerEvents: 'auto'
                          }}
                        >
                          Logout
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
      </Suspense>
    </HashRouter>
  );
}

export default App;
