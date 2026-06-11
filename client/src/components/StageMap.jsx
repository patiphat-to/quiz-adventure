import { useNavigate } from 'react-router-dom';

const STAGE_THEMES = [
  { id: 1, name: 'ตกปลา', emoji: '🎣' },
  { id: 2, name: 'ผจญภัยป่า', emoji: '🌳' },
  { id: 3, name: 'อวกาศ', emoji: '🚀' },
  { id: 4, name: 'ใต้ทะเล', emoji: '🌊' },
  { id: 5, name: 'ปราสาท', emoji: '🏰' },
  { id: 6, name: 'ทะเลทราย', emoji: '🏜️' },
  { id: 7, name: 'ภูเขาไฟ', emoji: '🌋' },
  { id: 8, name: 'หิมะ', emoji: '❄️' },
  { id: 9, name: 'เมือง', emoji: '🏙️' },
  { id: 10, name: 'ฟาร์ม', emoji: '🚜' },
  { id: 11, name: 'จักรวาล', emoji: '🌌' },
];

// unlockedStages: Set of stage_ids the player can play (stage 1 always unlocked)
export default function StageMap({ unlockedStages, completedStages }) {
  const navigate = useNavigate();

  function handleClick(stageId, isUnlocked) {
    if (!isUnlocked) return;
    navigate(`/game/${stageId}/1`);
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
      {STAGE_THEMES.map((stage) => {
        const isUnlocked = unlockedStages.has(stage.id);
        const isCompleted = completedStages.has(stage.id);

        return (
          <button
            key={stage.id}
            onClick={() => handleClick(stage.id, isUnlocked)}
            disabled={!isUnlocked}
            className={`relative flex flex-col items-center gap-2 rounded-xl p-4 shadow-md transition ${
              isUnlocked
                ? 'bg-white hover:scale-105 hover:shadow-lg'
                : 'cursor-not-allowed bg-gray-200 opacity-60'
            }`}
          >
            <span className="text-4xl">{isUnlocked ? stage.emoji : '🔒'}</span>
            <span className="font-semibold text-gray-700">ด่าน {stage.id}</span>
            <span className="text-sm text-gray-500">{stage.name}</span>
            {isCompleted && (
              <span className="absolute right-2 top-2 text-xl" title="ผ่านแล้ว">
                ✅
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
