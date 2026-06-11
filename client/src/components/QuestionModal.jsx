import { useEffect, useRef, useState } from 'react';

const TIME_LIMIT = 30;
const FEEDBACK_DELAY_MS = 800;

export default function QuestionModal({ question, onAnswer, timeLimit = TIME_LIMIT }) {
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [selected, setSelected] = useState(null);
  const answeredRef = useRef(false);

  // Reset timer/selection whenever a new question is shown
  useEffect(() => {
    setTimeLeft(timeLimit);
    setSelected(null);
    answeredRef.current = false;
  }, [question?.id, timeLimit]);

  useEffect(() => {
    if (!question || answeredRef.current) return undefined;

    if (timeLeft <= 0) {
      answeredRef.current = true;
      const timeout = setTimeout(() => onAnswer(-1, 0), FEEDBACK_DELAY_MS);
      setSelected(-1);
      return () => clearTimeout(timeout);
    }

    const timer = setTimeout(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, question, onAnswer]);

  if (!question) return null;

  function handleSelect(index) {
    if (answeredRef.current) return;
    answeredRef.current = true;
    setSelected(index);
    const finalTimeLeft = timeLeft;
    setTimeout(() => onAnswer(index, finalTimeLeft), FEEDBACK_DELAY_MS);
  }

  const progressPercent = (timeLeft / timeLimit) * 100;
  const isLow = timeLeft <= 10;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        {/* Countdown progress bar */}
        <div className="mb-4 h-3 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className={`h-full rounded-full transition-all duration-1000 ease-linear ${
              isLow ? 'bg-red-500' : 'bg-green-500'
            }`}
            style={{ width: `${Math.max(progressPercent, 0)}%` }}
          />
        </div>

        <div className="mb-4 flex items-center justify-between">
          <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
            {question.points} คะแนน
          </span>
          <span
            className={`rounded-full px-3 py-1 text-sm font-bold ${
              isLow ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {Math.max(timeLeft, 0)} วินาที
          </span>
        </div>

        <p className="mb-4 text-lg font-semibold text-gray-800">{question.question}</p>

        <div className="grid grid-cols-1 gap-3">
          {question.choices.map((choice, index) => {
            let style = 'bg-gray-100 hover:bg-blue-100';
            if (selected !== null) {
              if (index === question.correct_index) {
                style = 'bg-green-200';
              } else if (index === selected) {
                style = 'bg-red-200';
              }
            }

            return (
              <button
                key={index}
                onClick={() => handleSelect(index)}
                disabled={selected !== null}
                className={`rounded-lg px-4 py-3 text-left font-medium text-gray-700 transition ${style}`}
              >
                {choice}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <p
            className={`mt-4 text-center text-lg font-bold ${
              selected === question.correct_index ? 'text-green-600' : 'text-red-500'
            }`}
          >
            {selected === question.correct_index
              ? '🎉 ถูกต้อง!'
              : selected === -1
              ? '⏰ หมดเวลา!'
              : '❌ ไม่ถูกต้อง'}
          </p>
        )}
      </div>
    </div>
  );
}
