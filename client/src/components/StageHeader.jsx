import ScoreBoard from './ScoreBoard.jsx';

export default function StageHeader({ title, score, current, total }) {
  return (
    <div className="absolute left-0 top-0 z-20 w-full p-4">
      <div className="mx-auto flex max-w-lg items-center gap-4">
        <span className="rounded-full bg-white/90 px-4 py-1 font-semibold text-blue-700 shadow">
          {title}
        </span>
        <div className="flex-1">
          <ScoreBoard score={score} current={current} total={total} />
        </div>
      </div>
    </div>
  );
}
