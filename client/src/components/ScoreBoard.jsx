export default function ScoreBoard({ score, current, total }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-white/90 px-4 py-2 shadow">
      <span className="font-semibold text-gray-700">
        คำถามที่ {Math.min(current + 1, total)}/{total}
      </span>
      <span className="font-bold text-blue-700">คะแนน: {score}</span>
    </div>
  );
}
