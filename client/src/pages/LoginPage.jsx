import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../lib/api.js';
import QRLogin from '../components/QRLogin.jsx';

const POLL_INTERVAL_MS = 2000;
const MOCK_AUTH = import.meta.env.VITE_MOCK_AUTH === 'true';
const MOCK_USER = {
  id: '00000000-0000-0000-0000-000000000001',
  username: 'tester',
  display_name: 'Test Player',
};

export default function LoginPage() {
  const [qrToken, setQrToken] = useState(null);
  const [qrImage, setQrImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const pollRef = useRef(null);

  useEffect(() => {
    if (MOCK_AUTH) {
      localStorage.setItem('token', 'mock-token');
      localStorage.setItem('user', JSON.stringify(MOCK_USER));
      navigate('/map');
    }
  }, [navigate]);

  useEffect(() => {
    if (MOCK_AUTH) return undefined;

    let cancelled = false;

    async function generateQr() {
      try {
        setLoading(true);
        const { data } = await api.post('/api/auth/generate-qr');
        if (cancelled) return;
        setQrToken(data.qrToken);
        setQrImage(data.qrImage);
        setError(null);
      } catch (err) {
        if (!cancelled) setError('ไม่สามารถสร้าง QR Code ได้ กรุณาลองใหม่');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    generateQr();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!qrToken) return undefined;

    pollRef.current = setInterval(async () => {
      try {
        const { data } = await api.post('/api/auth/verify-qr', { token: qrToken });
        if (data.verified) {
          clearInterval(pollRef.current);
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          navigate('/map');
        }
      } catch {
        // ignore transient polling errors
      }
    }, POLL_INTERVAL_MS);

    return () => clearInterval(pollRef.current);
  }, [qrToken, navigate]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-b from-sky-400 to-blue-700 p-6">
      <h1 className="text-center text-3xl font-bold text-white">Quiz Adventure</h1>
      <p className="text-center text-white/80">เข้าสู่ระบบด้วยการสแกน QR Code</p>
      <QRLogin qrImage={qrImage} loading={loading} />
      {error && <p className="text-red-200">{error}</p>}
    </div>
  );
}

// Page opened from a scanning device (e.g. student's phone) to claim the session.
export function ConfirmLoginPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!token || !username) return;

    setStatus('loading');
    setError(null);

    try {
      await api.post('/api/auth/verify-qr', {
        token,
        username,
        displayName: displayName || username,
      });
      setStatus('success');
    } catch {
      setError('ไม่สามารถยืนยันตัวตนได้ กรุณาลองใหม่');
      setStatus('idle');
    }
  }

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <p className="text-gray-500">ไม่พบ token สำหรับเข้าสู่ระบบ</p>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <p className="text-xl font-semibold text-green-600">
          เข้าสู่ระบบสำเร็จ! กลับไปที่หน้าจอเดิมเพื่อเล่นเกม
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-sm flex-col gap-4 rounded-xl bg-white p-6 shadow-lg"
      >
        <h2 className="text-xl font-bold">ยืนยันการเข้าสู่ระบบ</h2>
        <input
          className="rounded border border-gray-300 px-3 py-2"
          placeholder="ชื่อผู้ใช้"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          className="rounded border border-gray-300 px-3 py-2"
          placeholder="ชื่อที่แสดง (ไม่บังคับ)"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
        />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={status === 'loading'}
          className="rounded bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
        >
          {status === 'loading' ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
        </button>
      </form>
    </div>
  );
}
