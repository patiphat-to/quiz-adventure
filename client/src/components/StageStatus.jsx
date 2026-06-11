export function StageLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-sky-300 to-blue-700">
      <p className="rounded-full bg-white/90 px-6 py-3 font-semibold text-gray-600 shadow">
        กำลังโหลดคำถาม...
      </p>
    </div>
  );
}

export function StageError() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-sky-300 to-blue-700">
      <p className="rounded-full bg-white/90 px-6 py-3 font-semibold text-red-500 shadow">
        ไม่สามารถโหลดคำถามได้
      </p>
    </div>
  );
}
