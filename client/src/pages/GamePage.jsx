import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useScore } from '../hooks/useScore.js';
import { StageLoading } from '../components/StageStatus.jsx';

const STAGE_COMPONENTS = {
  1: lazy(() => import('../games/Stage1Fishing.jsx')),
  2: lazy(() => import('../games/Stage2Mining.jsx')),
  3: lazy(() => import('../games/Stage3Archery.jsx')),
  4: lazy(() => import('../games/Stage4Garden.jsx')),
  5: lazy(() => import('../games/Stage5Cooking.jsx')),
  6: lazy(() => import('../games/Stage6Rocket.jsx')),
  7: lazy(() => import('../games/Stage7Stars.jsx')),
  8: lazy(() => import('../games/Stage8Dragon.jsx')),
  9: lazy(() => import('../games/Stage9Robot.jsx')),
  10: lazy(() => import('../games/Stage10Circuit.jsx')),
  11: lazy(() => import('../games/Stage11Boss.jsx')),
};

export default function GamePage() {
  const { stageId, subStageId } = useParams();
  const navigate = useNavigate();
  const { scores, loading: scoresLoading, saveScore } = useScore();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSaving(false);
  }, [stageId, subStageId]);

  const isFirstAttempt = useMemo(() => {
    return !scores.some(
      (s) => String(s.stage_id) === String(stageId) && String(s.sub_stage_id) === String(subStageId)
    );
  }, [scores, stageId, subStageId]);

  async function handleComplete(score) {
    if (saving) return;
    setSaving(true);
    try {
      const result = await saveScore(Number(stageId), Number(subStageId), score);
      navigate('/result', {
        state: {
          stageId,
          subStageId,
          score,
          isFirstAttempt: result.is_first_attempt,
        },
      });
    } catch {
      navigate('/result', {
        state: { stageId, subStageId, score, isFirstAttempt },
      });
    }
  }

  if (scoresLoading) return <StageLoading />;

  const StageComponent = STAGE_COMPONENTS[Number(stageId)];

  if (!StageComponent) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-sky-300 to-blue-600 p-6">
        <p className="rounded-xl bg-white/90 p-6 text-center text-gray-600 shadow">
          ด่านนี้กำลังพัฒนา เร็ว ๆ นี้!
        </p>
      </div>
    );
  }

  return (
    <Suspense fallback={<StageLoading />}>
      <StageComponent
        stageId={stageId}
        subStageId={subStageId}
        onComplete={handleComplete}
        isFirstAttempt={isFirstAttempt}
      />
    </Suspense>
  );
}
