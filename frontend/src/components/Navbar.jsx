import { Link, useLocation } from 'react-router-dom';
import { Vote, Activity, Settings, Wallet } from 'lucide-react';

export default function Navbar({ address, connectWallet }) {
  const location = useLocation();

  const NavLink = ({ to, children, icon: Icon }) => (
    <Link 
      to={to} 
      className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-200 ${
        location.pathname === to 
        ? 'bg-blue-600/20 text-blue-400 font-semibold border border-blue-500/30' 
        : 'hover:bg-slate-800 text-slate-300 hover:text-white'
      }`}
    >
      <Icon size={18} />
      {children}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-900/80 border-b border-slate-800">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-tr from-blue-600 to-purple-600 p-2 rounded-lg">
            <Vote size={24} className="text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">BlockVote</span>
        </div>

        {address ? (
          <>
            <nav className="flex items-center gap-2">
              <NavLink to="/" icon={Vote}>Vote</NavLink>
              <NavLink to="/results" icon={Activity}>Results</NavLink>
              <NavLink to="/admin" icon={Settings}>Admin</NavLink>
            </nav>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-xl border border-slate-700">
                <Wallet size={16} className="text-emerald-400" />
                <span className="text-sm font-medium">
                  {address.slice(0, 6)}...{address.slice(-4)}
                </span>
              </div>
            </div>
          </>
        ) : (
          <button 
            onClick={connectWallet}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-semibold transition-colors"
          >
            Connect
          </button>
        )}
      </div>
    </header>
  );
}
