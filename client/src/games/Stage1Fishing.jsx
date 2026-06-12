import { useMemo, useState } from 'react';
import QuestionModal from '../components/QuestionModal.jsx';
import StageHeader from '../components/StageHeader.jsx';
import { StageLoading, StageError } from '../components/StageStatus.jsx';
import { useStageGame } from '../hooks/useStageGame.js';

const FISH_CONFIG = {
  big: {
    label: 'ปลายักษ์',
    points: 30,
    color: '#f97316',
    finColor: '#ea580c',
    scale: 1.6,
    animation: 'animate-swim-slow',
    count: 2,
  },
  med: {
    label: 'ปลากลาง',
    points: 15,
    color: '#facc15',
    finColor: '#eab308',
    scale: 1.1,
    animation: 'animate-swim-medium',
    count: 3,
  },
  small: {
    label: 'ปลาเล็ก',
    points: 5,
    color: '#38bdf8',
    finColor: '#0ea5e9',
    scale: 0.7,
    animation: 'animate-swim-fast',
    count: 4,
  },
};

// Fixed pond layout: 2 big + 3 med + 4 small fish, each with a stable
// position/animation so the pond looks alive without re-randomizing on render.
function buildFishLayout() {
  const fish = [];
  let id = 0;

  Object.entries(FISH_CONFIG).forEach(([type, config]) => {
    for (let i = 0; i < config.count; i += 1) {
      fish.push({
        id: `${type}-${id}`,
        type,
        top: 18 + ((id * 37) % 60), // spread fish vertically across the pond
        left: 5 + ((id * 53) % 70),
        delay: `${(id % 4) * -1.5}s`,
      });
      id += 1;
    }
  });

  return fish;
}

function FishShape({ type, flipped }) {
  const config = FISH_CONFIG[type];
  return (
    <g
      transform={`scale(${config.scale * (flipped ? -1 : 1)}, ${config.scale})`}
      style={{ transformOrigin: 'center' }}
    >
      {/* tail */}
      <polygon points="-22,0 -34,-10 -34,10" fill={config.finColor} />
      {/* body */}
      <ellipse cx="0" cy="0" rx="22" ry="13" fill={config.color} />
      {/* eye */}
      <circle cx="11" cy="-3" r="2.5" fill="#1f2937" />
      {/* top fin */}
      <polygon points="-2,-12 6,-20 10,-10" fill={config.finColor} />
    </g>
  );
}

export default function Stage1Fishing({ stageId, subStageId, onComplete }) {
  const game = useStageGame(stageId, subStageId, onComplete);
  const fishLayout = useMemo(buildFishLayout, []);
  const [caughtFishId, setCaughtFishId] = useState(null);
  const [hiddenFishIds, setHiddenFishIds] = useState(new Set());

  if (game.loading) return <StageLoading />;
  if (game.error) return <StageError />;

  const targetType = game.currentQuestion?.fish_type;

  function handleFishClick(fish) {
    if (game.phase !== 'idle' || game.finished) return;
    if (fish.type !== targetType) return;
    if (hiddenFishIds.has(fish.id)) return;

    setCaughtFishId(fish.id);
    game.selectItem(fish.id);
  }

  function handleAnswer(choiceIndex, timeLeft) {
    const result = game.submitAnswer(choiceIndex, timeLeft);

    if (result.correct && caughtFishId) {
      const id = caughtFishId;
      setHiddenFishIds((prev) => new Set(prev).add(id));
      // Fish respawns after a short break so there's always something to catch
      setTimeout(() => {
        setHiddenFishIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }, 4000);
    }

    setCaughtFishId(null);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-sky-300 via-sky-400 to-blue-700 pb-24 pt-24">
      <StageHeader
        title="ด่าน 1: ตกปลา"
        score={game.score}
        current={game.currentIndex}
        total={game.total}
      />

      {/* Pond */}
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className="h-screen w-full"
      >
        <defs>
          <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="100%" stopColor="#0369a1" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="400" height="300" fill="url(#water)" />

        {/* gentle wave lines */}
        {[60, 120, 180, 240].map((y) => (
          <path
            key={y}
            d={`M0 ${y} Q 50 ${y - 8} 100 ${y} T 200 ${y} T 300 ${y} T 400 ${y}`}
            fill="none"
            stroke="rgba(255,255,255,0.15)"
            strokeWidth="2"
          />
        ))}

        {fishLayout.map((fish) => {
          const isTarget = fish.type === targetType && game.phase === 'idle';
          const isHidden = hiddenFishIds.has(fish.id);
          const isCaught = fish.id === caughtFishId;

          if (isHidden && !isCaught) return null;

          const animationClasses = [
            'transition-opacity duration-500',
            isCaught ? 'animate-reel' : fish.type && FISH_CONFIG[fish.type].animation,
            isTarget ? 'cursor-pointer' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <g
              key={fish.id}
              transform={`translate(${fish.left * 4}, ${fish.top * 3})`}
              onClick={() => handleFishClick(fish)}
            >
              {isTarget && (
                <circle r="30" fill="rgba(255,255,255,0.25)" className="animate-ripple" />
              )}
              {/* Animation classes set a CSS transform, which would override the
                  SVG translate() above if applied to the same element, so they
                  live on this nested <g> instead. */}
              <g
                className={animationClasses}
                style={!isCaught ? { animationDelay: fish.delay } : undefined}
              >
                <FishShape type={fish.type} flipped={fish.left > 50} />
              </g>
            </g>
          );
        })}
      </svg>

      {/* Hint */}
      {game.phase === 'idle' && targetType && (
        <div className="absolute bottom-6 left-0 z-10 w-full px-4 text-center">
          <p className="mx-auto inline-block rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-gray-600 shadow">
            แตะ{FISH_CONFIG[targetType].label} ({FISH_CONFIG[targetType].points} คะแนน) เพื่อตอบคำถาม!
          </p>
        </div>
      )}

      {game.phase === 'reveal' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <p className="animate-bob rounded-full bg-white/90 px-6 py-3 text-lg font-bold text-blue-700 shadow">
            🎣 กำลังดึงสายเบ็ด...
          </p>
        </div>
      )}

      {game.phase === 'question' && game.currentQuestion && (
        <QuestionModal question={game.currentQuestion} onAnswer={handleAnswer} />
      )}
    </div>
  );
}