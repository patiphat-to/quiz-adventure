import { useLocation, useNavigate } from 'react-router-dom';

export default function ResultPage() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <button
          onClick={() => navigate('/map')}
          className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white"
        >
          กลับไปหน้าแผนที่
        </button>
      </div>
    );
  }

  const { stageId, subStageId, score, isFirstAttempt } = state;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-b from-sky-300 to-blue-600 p-6">
      <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl bg-white p-8 text-center shadow-2xl">
        <h1 className="text-2xl font-bold text-gray-800">เล่นจบแล้ว!</h1>
        <p className="text-gray-500">
          ด่าน {stageId} - ตอนที่ {subStageId}
        </p>
        <p className="text-5xl font-extrabold text-blue-600">{score}</p>
        <p className="text-gray-500">คะแนน</p>

        {isFirstAttempt ? (
          <p className="rounded-lg bg-green-100 px-4 py-2 text-green-700">
            🎉 บันทึกคะแนนรอบแรกของคุณแล้ว!
          </p>
        ) : (
          <p className="rounded-lg bg-yellow-100 px-4 py-2 text-yellow-700">
            คะแนนรอบแรกของคุณถูกบันทึกไว้แล้วก่อนหน้านี้
          </p>
        )}

        <button
          onClick={() => navigate('/map')}
          className="mt-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white"
        >
          กลับไปหน้าแผนที่
        </button>
      </div>
    </div>
  );
}
