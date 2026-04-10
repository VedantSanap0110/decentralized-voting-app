import { useState, useEffect } from 'react';
import { getVotingContract } from '../utils/ethereum';
import { toast } from 'react-hot-toast';
import { Trophy, Loader2 } from 'lucide-react';

export default function Results({ wallet }) {
  const [candidates, setCandidates] = useState([]);
  const [winner, setWinner] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      if (!wallet.provider) return;
      try {
        const contract = await getVotingContract(wallet.provider);
        const allCands = await contract.getAllCandidates();
        setCandidates(allCands);

        const end = await contract.votingEnd();
        const now = Math.floor(Date.now() / 1000);
        
        if (Number(end) > 0 && now >= Number(end)) {
            // Voting ended, we can get winner
            try {
                const win = await contract.getWinner();
                setWinner(win);
            } catch(e) { console.log("No winner yet"); }
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to load results");
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
    
    // Auto refresh every 10 seconds
    const interval = setInterval(fetchResults, 10000);
    return () => clearInterval(interval);
  }, [wallet]);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-blue-500" size={40} /></div>;

  const totalVotes = candidates.reduce((acc, cand) => acc + Number(cand.voteCount), 0);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold">Live Results</h2>
        <p className="text-slate-400">Real-time statistics directly from the blockchain.</p>
      </div>

      {winner && (
        <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/50 rounded-2xl p-8 text-center animate-pulse">
            <Trophy className="mx-auto text-yellow-500 mb-4" size={48} />
            <h3 className="text-2xl font-bold text-yellow-400">Winner: {winner.name}</h3>
            <p className="text-yellow-200 mt-2">With {winner.voteCount.toString()} votes!</p>
        </div>
      )}

      <div className="bg-slate-800 border border-slate-700/50 rounded-2xl p-6 shadow-xl">
        <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-700">
            <h3 className="text-xl font-bold">Total Votes Cast</h3>
            <span className="text-3xl font-mono text-blue-400">{totalVotes}</span>
        </div>

        <div className="space-y-6">
          {candidates.map((cand) => {
            const votes = Number(cand.voteCount);
            const percentage = totalVotes > 0 ? ((votes / totalVotes) * 100).toFixed(1) : 0;
            
            return (
              <div key={cand.id.toString()} className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-slate-200">{cand.name}</span>
                  <span className="text-slate-400">{votes} votes ({percentage}%)</span>
                </div>
                <div className="h-4 bg-slate-900 rounded-full overflow-hidden border border-slate-700/50">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
          {candidates.length === 0 && <p className="text-center text-slate-500">No data available.</p>}
        </div>
      </div>
    </div>
  );
}
