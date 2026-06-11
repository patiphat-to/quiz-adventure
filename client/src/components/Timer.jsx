import { useEffect, useState } from 'react';

export default function Timer({ seconds = 30, onTimeUp, resetKey }) {
  const [timeLeft, setTimeLeft] = useState(seconds);

  useEffect(() => {
    setTimeLeft(seconds);
  }, [seconds, resetKey]);

  useEffect(() => {
    if (timeLeft <= 0) {
      onTimeUp?.();
      return undefined;
    }

    const timer = setTimeout(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, onTimeUp]);

  const isLow = timeLeft <= 5;

  return (
    <div
      className={`rounded-full px-4 py-1 font-bold ${
        isLow ? 'bg-red-500 text-white' : 'bg-white text-blue-700'
      }`}
    >
      {timeLeft}s
    </div>
  );
}
