import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StageMap from '../components/StageMap.jsx';
import { useScore } from '../hooks/useScore.js';

const TOTAL_STAGES = 11;

export default function MapPage() {
  const { scores, loading } = useScore();
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
  }, []);

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  }

  // Stage 1 is always unlocked. Stage N is unlocked once stage N-1 has a recorded score.
  const completedStages = new Set(scores.map((s) => s.stage_id));
  const unlockedStages = new Set([1]);
  for (let stageId = 2; stageId <= TOTAL_STAGES; stageId += 1) {
    if (completedStages.has(stageId - 1)) {
      unlockedStages.add(stageId);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-300 to-blue-600 p-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Quiz Adventure</h1>
            {user && <p className="text-white/80">สวัสดี, {user.display_name}</p>}
          </div>
          <button
            onClick={handleLogout}
            className="rounded-lg bg-white/90 px-4 py-2 font-semibold text-blue-700 shadow"
          >
            ออกจากระบบ
          </button>
        </div>

        {loading ? (
          <p className="text-center text-white">กำลังโหลด...</p>
        ) : (
          <StageMap unlockedStages={unlockedStages} completedStages={completedStages} />
        )}
      </div>
    </div>
  );
}
