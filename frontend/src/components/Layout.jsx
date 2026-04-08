import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Database, LayoutDashboard, Plus, BarChart3, Layers,
  User, LogOut, ChevronRight, ChevronDown, Menu, X,
  Zap, Settings, Star, Clock
} from 'lucide-react';
import useAuthStore from '../store/authStore';
import api from '../utils/api';

const ICONS = { Database, Layers, Settings, Star, Zap, BarChart3 };

const MenuNode = ({ node, depth = 0, onQuerySelect }) => {
  const [open, setOpen] = useState(false);
  const hasChildren = node.children?.length > 0;
  const navigate = useNavigate();

  const handleClick = () => {
    if (node.queryId) {
      navigate(`/builder/${node.queryId._id}`);
      onQuerySelect?.();
    } else if (hasChildren) {
      setOpen(o => !o);
    }
  };

  const Icon = ICONS[node.icon] || Layers;

  return (
    <div>
      <button
        onClick={handleClick}
        className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-ink-400 hover:text-ink-100 hover:bg-ink-800/60 rounded-lg transition-all group"
        style={{ paddingLeft: `${12 + depth * 14}px` }}
      >
        {depth === 0 ? <Icon size={14} className="text-ink-500 group-hover:text-acid-400 transition-colors" /> : (
          <span className="w-3.5 h-3.5 flex items-center justify-center">
            <span className="w-1 h-1 rounded-full bg-ink-600 group-hover:bg-acid-400 transition-colors" />
          </span>
        )}
        <span className="flex-1 text-left truncate">{node.name}</span>
        {hasChildren && (
          <span className="text-ink-600">{open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}</span>
        )}
        {node.queryId && (
          <span className={`badge text-xs ${node.queryId.queryType === 'SELECT' ? 'badge-select' : node.queryId.queryType === 'INSERT' ? 'badge-insert' : node.queryId.queryType === 'UPDATE' ? 'badge-update' : 'badge-delete'}`}>
            {node.queryId.queryType}
          </span>
        )}
      </button>
      {hasChildren && open && (
        <div className="mt-0.5">
          {node.children.map(child => (
            <MenuNode key={child._id} node={child} depth={depth + 1} onQuerySelect={onQuerySelect} />
          ))}
        </div>
      )}
    </div>
  );
};

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [menuData, setMenuData] = useState([]);
  const { user, logout, isAdmin } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    api.get('/menu').then(r => setMenuData(r.data.menu)).catch(() => {});
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  const navLinks = [
    { to: '/', label: 'All Queries', icon: Database },
    ...(isAdmin() ? [
      { to: '/queries/new', label: 'New Query', icon: Plus },
      { to: '/modules', label: 'Modules', icon: Layers },
      { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    ] : []),
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-0'} flex-shrink-0 transition-all duration-300 overflow-hidden`}>
        <div className="w-64 h-full flex flex-col bg-ink-900/90 border-r border-ink-800 backdrop-blur-xl">
          {/* Logo */}
          <div className="px-5 py-5 border-b border-ink-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-acid-400 flex items-center justify-center flex-shrink-0">
                <Zap size={16} className="text-ink-950" />
              </div>
              <div>
                <h1 className="font-display font-800 text-sm text-ink-50 leading-none">Smart Query</h1>
                <p className="font-mono text-xs text-ink-500 mt-0.5">Builder</p>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
            {navLinks.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to;
              return (
                <Link key={to} to={to} className={active ? 'nav-item-active' : 'nav-item'}>
                  <Icon size={15} />
                  <span className="font-display font-500">{label}</span>
                </Link>
              );
            })}

            {/* Dynamic Menu */}
            {menuData.length > 0 && (
              <div className="mt-4 pt-4 border-t border-ink-800">
                <p className="px-3 mb-2 text-xs font-display font-600 text-ink-600 uppercase tracking-wider">Menu</p>
                {menuData.map(node => (
                  <MenuNode key={node._id} node={node} onQuerySelect={() => {}} />
                ))}
              </div>
            )}
          </nav>

          {/* User */}
          <div className="p-3 border-t border-ink-800">
            <div className="flex items-center gap-2.5 px-2 py-2">
              <div className="w-7 h-7 rounded-lg bg-ink-700 flex items-center justify-center text-xs font-display font-700 text-acid-400 flex-shrink-0">
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-display font-600 text-ink-100 truncate">{user?.name}</p>
                <p className="text-xs text-ink-500 truncate">{user?.role}</p>
              </div>
              <button onClick={handleLogout} className="text-ink-600 hover:text-red-400 transition-colors" title="Logout">
                <LogOut size={14} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-14 flex items-center gap-3 px-4 border-b border-ink-800 bg-ink-950/80 backdrop-blur-sm flex-shrink-0">
          <button
            onClick={() => setSidebarOpen(o => !o)}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-ink-500 hover:text-ink-100 hover:bg-ink-800 transition-all"
          >
            {sidebarOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
          <div className="h-4 w-px bg-ink-800" />
          <div className="flex-1" />
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-mono text-ink-600">v1.0</span>
            <div className="w-1.5 h-1.5 rounded-full bg-acid-400 animate-pulse-slow" />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
