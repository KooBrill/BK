'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function TestEmailPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const testSignup = async () => {
    setLoading(true);
    setResult(null);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: 'test12345678', // Password dummy untuk test
        options: {
          emailRedirectTo: window.location.origin + '/verify',
        }
      });

      if (error) {
        setResult({ 
          success: false, 
          error: error.message,
          details: error 
        });
      } else {
        setResult({ 
          success: true, 
          data,
          message: 'Silakan cek email Anda!' 
        });
      }
    } catch (err: any) {
      setResult({ 
        success: false, 
        error: err.message 
      });
    } finally {
      setLoading(false);
    }
  };

  const testResendOTP = async () => {
    setLoading(true);
    setResult(null);

    try {
      const { data, error } = await supabase.auth.resend({
        type: 'signup',
        email,
      });

      if (error) {
        setResult({ 
          success: false, 
          error: error.message,
          details: error 
        });
      } else {
        setResult({ 
          success: true, 
          data,
          message: 'OTP berhasil dikirim ulang!' 
        });
      }
    } catch (err: any) {
      setResult({ 
        success: false, 
        error: err.message 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">🧪 Test Email OTP</h1>
        
        <div className="bg-white p-6 rounded-2xl shadow-lg space-y-6">
          <div>
            <label className="block text-sm font-bold mb-2">Email untuk Test</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="test@example.com"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div className="flex gap-4">
            <button
              onClick={testSignup}
              disabled={loading || !email}
              className="flex-1 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 disabled:opacity-50"
            >
              {loading ? 'Testing...' : 'Test Signup + OTP'}
            </button>

            <button
              onClick={testResendOTP}
              disabled={loading || !email}
              className="flex-1 py-3 bg-secondary text-white rounded-xl font-bold hover:bg-secondary/90 disabled:opacity-50"
            >
              {loading ? 'Testing...' : 'Test Resend OTP'}
            </button>
          </div>

          {result && (
            <div className={`p-4 rounded-xl ${result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
              <h3 className={`font-bold mb-2 ${result.success ? 'text-green-800' : 'text-red-800'}`}>
                {result.success ? '✅ Success' : '❌ Error'}
              </h3>
              
              {result.message && (
                <p className="mb-2 text-sm">{result.message}</p>
              )}

              {result.error && (
                <p className="text-red-600 text-sm mb-2">
                  <strong>Error:</strong> {result.error}
                </p>
              )}

              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-bold">View Full Response</summary>
                <pre className="mt-2 p-3 bg-gray-100 rounded text-xs overflow-auto">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </details>
            </div>
          )}

          <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl">
            <h4 className="font-bold text-yellow-800 mb-2">⚠️ Catatan:</h4>
            <ul className="text-sm text-yellow-700 space-y-1 list-disc list-inside">
              <li>Jika success tapi email tidak masuk, cek <strong>SMTP configuration</strong> di Supabase</li>
              <li>Cek folder <strong>Spam/Junk</strong> email Anda</li>
              <li>Cek <strong>Logs Supabase</strong> di Dokploy untuk error SMTP</li>
              <li>Pastikan <strong>MAILER_AUTOCONFIRM=false</strong> di Supabase env vars</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 bg-white p-6 rounded-2xl shadow-lg">
          <h2 className="text-xl font-bold mb-4">📝 Checklist Troubleshooting</h2>
          <div className="space-y-2 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" className="w-4 h-4" />
              <span>SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS sudah di-set di Supabase (Dokploy)</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="w-4 h-4" />
              <span>SMTP_PASS menggunakan <strong>App Password</strong> Gmail (bukan password biasa)</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="w-4 h-4" />
              <span>ENABLE_EMAIL_SIGNUP=true di Supabase</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="w-4 h-4" />
              <span>MAILER_AUTOCONFIRM=false di Supabase</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="w-4 h-4" />
              <span>Supabase app sudah di-restart setelah update env vars</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="w-4 h-4" />
              <span>Cek Logs Supabase di Dokploy untuk error SMTP</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
