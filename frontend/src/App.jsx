import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { connectWallet, getVotingContract } from './utils/ethereum';
import Navbar from './components/Navbar';
import VotingDashboard from './components/VotingDashboard';
import Results from './components/Results';
import AdminPanel from './components/AdminPanel';

function App() {
  const [wallet, setWallet] = useState({ provider: null, signer: null, address: null });
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Listen for account changes
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          handleConnectWallet();
        } else {
          setWallet({ provider: null, signer: null, address: null });
          setIsAdmin(false);
        }
      });
    }
  }, []);

  const handleConnectWallet = async () => {
    try {
      const { provider, signer, address } = await connectWallet();
      setWallet({ provider, signer, address });
      
      // Check if admin
      try {
        const contract = await getVotingContract(provider);
        const adminAddress = await contract.admin();
        setIsAdmin(address.toLowerCase() === adminAddress.toLowerCase());
      } catch (e) {
        console.error("Could not fetch admin:", e);
      }

      toast.success("Wallet connected!");
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <Router>
      <div className="min-h-screen bg-slate-900 text-slate-100 font-sans">
        <Toaster position="bottom-right" />
        <Navbar address={wallet.address} connectWallet={handleConnectWallet} />
        
        <main className="container mx-auto px-4 py-8">
          {!wallet.address ? (
            <div className="flex flex-col items-center justify-center h-[70vh]">
              <div className="bg-slate-800 p-8 rounded-2xl shadow-xl w-full max-w-md text-center border border-slate-700/50">
                <h1 className="text-3xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">Decentralized Voting</h1>
                <p className="text-slate-400 mb-8">Secure, transparent, and immutable voting on the Ethereum blockchain.</p>
                <button 
                  onClick={handleConnectWallet}
                  className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 rounded-xl font-semibold transition-all duration-200 shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_25px_rgba(37,99,235,0.5)] transform hover:-translate-y-0.5"
                >
                  Connect MetaMask
                </button>
              </div>
            </div>
          ) : (
            <Routes>
              <Route path="/" element={<VotingDashboard wallet={wallet} />} />
              <Route path="/results" element={<Results wallet={wallet} />} />
              {isAdmin && <Route path="/admin" element={<AdminPanel wallet={wallet} />} />}
            </Routes>
          )}
        </main>
      </div>
    </Router>
  );
}

export default App;
