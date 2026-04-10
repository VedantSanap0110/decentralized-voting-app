import { useState, useEffect } from 'react';
import { getVotingContract } from '../utils/ethereum';
import { toast } from 'react-hot-toast';
import { Loader2, CheckCircle2 } from 'lucide-react';

export default function VotingDashboard({ wallet }) {
  const [candidates, setCandidates] = useState([]);
  const [hasVoted, setHasVoted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [votingTx, setVotingTx] = useState(null);
  const [sessionActive, setSessionActive] = useState(false);

  const loadData = async () => {
    if (!wallet.provider) return;
    try {
      const contract = await getVotingContract(wallet.provider);
      
      const allCands = await contract.getAllCandidates();
      setCandidates(allCands);

      const voted = await contract.voters(wallet.address);
      setHasVoted(voted);

      const start = await contract.votingStart();
      const end = await contract.votingEnd();
      const now = Math.floor(Date.now() / 1000);
      
      if (Number(start) > 0 && now >= Number(start) && now < Number(end)) {
        setSessionActive(true);
      } else {
        setSessionActive(false);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load voting data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [wallet]);

  const castVote = async (id) => {
    try {
      setVotingTx(id);
      const contract = await getVotingContract(wallet.signer);
      const tx = await contract.vote(id);
      toast.loading("Transaction pending...", { id: "voteTx" });
      await tx.wait();
      toast.success("Vote cast successfully!", { id: "voteTx" });
      setHasVoted(true);
      loadData();
    } catch (err) {
      console.error(err);
      toast.error(err.reason || "Voting failed. Checkout MetaMask.", { id: "voteTx" });
    } finally {
      setVotingTx(null);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-blue-500" size={40} /></div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold">Cast Your Vote</h2>
        {!sessionActive ? (
            <p className="text-yellow-400 bg-yellow-900/30 py-2 rounded-lg inline-block px-4">Voting Session is not active currently.</p>
        ) : hasVoted ? (
            <p className="text-emerald-400 flex items-center justify-center gap-2">
                <CheckCircle2 /> You have already voted!
            </p>
        ) : (
            <p className="text-slate-400">Select one candidate below. This action is irreversible.</p>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {candidates.map((cand) => (
          <div key={cand.id.toString()} className="bg-slate-800 border border-slate-700/50 rounded-2xl p-6 hover:border-blue-500/50 transition-all duration-300 transform hover:-translate-y-1 group">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                {cand.name}
              </h3>
              <div className="bg-slate-900 px-3 py-1 rounded-full text-xs font-mono text-slate-400 border border-slate-700">
                ID: {cand.id.toString()}
              </div>
            </div>
            
            <button
              onClick={() => castVote(cand.id)}
              disabled={hasVoted || !sessionActive || votingTx !== null}
              className={`w-full py-3 rounded-xl font-bold flex justify-center items-center gap-2 transition-all duration-200
                ${hasVoted || !sessionActive ? 'bg-slate-700 text-slate-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg'}
              `}
            >
              {votingTx === cand.id ? <Loader2 className="animate-spin" size={20} /> : null}
              {votingTx === cand.id ? "Processing..." : "Vote"}
            </button>
          </div>
        ))}
        {candidates.length === 0 && <p className="col-span-2 text-center text-slate-500">No candidates available.</p>}
      </div>
    </div>
  );
}
