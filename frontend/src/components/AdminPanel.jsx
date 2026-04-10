import { useState, useEffect } from 'react';
import { getVotingContract } from '../utils/ethereum';
import { toast } from 'react-hot-toast';
import { Shield, Plus, Play, Square } from 'lucide-react';

export default function AdminPanel({ wallet }) {
  const [newCandidate, setNewCandidate] = useState('');
  const [sessionDuration, setSessionDuration] = useState(60); // minutes
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ start: 0, end: 0 });

  const loadStatus = async () => {
    if (!wallet.provider) return;
    try {
      const contract = await getVotingContract(wallet.provider);
      const start = await contract.votingStart();
      const end = await contract.votingEnd();
      setStatus({ start: Number(start), end: Number(end) });
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadStatus();
  }, [wallet]);

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    if (!newCandidate.trim()) return;
    setLoading(true);
    try {
      const contract = await getVotingContract(wallet.signer);
      const tx = await contract.addCandidate(newCandidate);
      toast.loading("Adding candidate...", { id: "adminTx" });
      await tx.wait();
      toast.success("Candidate added successfully!", { id: "adminTx" });
      setNewCandidate('');
    } catch (err) {
      toast.error(err.reason || "Failed to add candidate", { id: "adminTx" });
    } finally {
      setLoading(false);
    }
  };

  const handleStartSession = async () => {
    setLoading(true);
    try {
      const contract = await getVotingContract(wallet.signer);
      const tx = await contract.startVotingSession(sessionDuration);
      toast.loading("Starting session...", { id: "adminTx" });
      await tx.wait();
      toast.success("Voting session started!", { id: "adminTx" });
      loadStatus();
    } catch (err) {
      toast.error(err.reason || "Failed to start session", { id: "adminTx" });
    } finally {
      setLoading(false);
    }
  };

  const handleEndSession = async () => {
    setLoading(true);
    try {
      const contract = await getVotingContract(wallet.signer);
      const tx = await contract.endVotingSession();
      toast.loading("Ending session...", { id: "adminTx" });
      await tx.wait();
      toast.success("Voting session ended!", { id: "adminTx" });
      loadStatus();
    } catch (err) {
      toast.error(err.reason || "Failed to end session", { id: "adminTx" });
    } finally {
      setLoading(false);
    }
  };

  const now = Math.floor(Date.now() / 1000);
  const isActive = status.start > 0 && now >= status.start && now < status.end;
  const isEnded = status.end > 0 && now >= status.end;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center space-y-2 mb-8">
        <Shield size={48} className="mx-auto text-purple-500 mb-4" />
        <h2 className="text-3xl font-bold">Admin Dashboard</h2>
        <p className="text-slate-400">Manage candidates and voting sessions.</p>
      </div>

      <div className="bg-slate-800 border border-slate-700/50 rounded-2xl p-6 shadow-xl space-y-6">
        <div>
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Plus size={20} className="text-blue-400" /> Add Candidate
          </h3>
          <form onSubmit={handleAddCandidate} className="flex gap-4">
            <input 
              type="text" 
              value={newCandidate}
              onChange={(e) => setNewCandidate(e.target.value)}
              disabled={isActive || isEnded}
              placeholder="Candidate Name" 
              className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <button 
              type="submit" 
              disabled={loading || isActive || isEnded || !newCandidate.trim()}
              className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white px-6 py-3 rounded-xl font-semibold transition-colors whitespace-nowrap"
            >
              Add
            </button>
          </form>
          {(isActive || isEnded) && <p className="text-xs text-yellow-500 mt-2">Cannot add candidates after voting has started.</p>}
        </div>

        <hr className="border-slate-700" />

        <div>
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Play size={20} className="text-emerald-400" /> Voting Session
          </h3>
          
          {!status.start || status.start === 0 ? (
            <div className="space-y-4">
              <div className="flex gap-4 items-center">
                <input 
                  type="number" 
                  value={sessionDuration}
                  onChange={(e) => setSessionDuration(e.target.value)}
                  min="1"
                  className="w-32 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500"
                />
                <span className="text-slate-400">Duration in minutes</span>
              </div>
              <button 
                onClick={handleStartSession}
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-xl font-semibold transition-colors flex justify-center items-center gap-2"
              >
                Start Voting
              </button>
            </div>
          ) : isActive ? (
            <div className="bg-emerald-900/20 border border-emerald-500/30 rounded-xl p-4 text-center">
              <p className="text-emerald-400 font-bold mb-4">Session is Currently Active</p>
              <button 
                onClick={handleEndSession}
                disabled={loading}
                className="w-full bg-red-600 hover:bg-red-500 text-white px-6 py-3 rounded-xl font-semibold transition-colors flex justify-center items-center gap-2"
              >
                <Square size={18} /> Force End Session
              </button>
            </div>
          ) : isEnded ? (
            <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 text-center">
              <p className="text-slate-400 font-bold">Voting Session Has Ended</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
