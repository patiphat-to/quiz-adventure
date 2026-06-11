export default function QRLogin({ qrImage, loading }) {
  if (loading || !qrImage) {
    return (
      <div className="flex h-64 w-64 items-center justify-center rounded-xl bg-white shadow-lg">
        <p className="text-gray-400">กำลังสร้าง QR Code...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 rounded-xl bg-white p-6 shadow-lg">
      <img src={qrImage} alt="QR Code สำหรับเข้าสู่ระบบ" className="h-64 w-64" />
      <p className="text-center text-sm text-gray-500">
        สแกน QR Code นี้ด้วยมือถือเพื่อเข้าสู่ระบบ
      </p>
    </div>
  );
}
