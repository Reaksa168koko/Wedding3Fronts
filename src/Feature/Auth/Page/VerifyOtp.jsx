import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { verifyOtp, resendOtp } from '../AuthSlice';
import { useNavigate, useLocation } from 'react-router-dom';
import { Shield, Mail, Loader2, ArrowRight, RefreshCw } from 'lucide-react';

const VerifyOtp = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error } = useSelector(state => state.auth);

  const [email] = useState(location.state?.email || '');
  const [otp, setOtp] = useState('');
  const [resendTimer, setResendTimer] = useState(60);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

const handleSubmit = async (e) => {
  e.preventDefault();

  if (otp.length !== 6) return; 

  try {
    const response = await dispatch(verifyOtp({ email, otp })).unwrap();
    console.log('OTP verified:', response);

    if (response.token) {
      localStorage.setItem('token', response.token);
    }

    navigate('/dashboard');
  } catch (err) {
    console.error('OTP verification failed:', err);
    alert(err?.message || 'Invalid or expired OTP. Please try again.');
  }
};

  const handleResend = async () => {
    try {
      await dispatch(resendOtp({ email })).unwrap();
      setResendTimer(60);
      alert('New OTP sent!');
    } catch (err) {
      console.error('Resend OTP failed:', err);
      alert('Failed to resend OTP.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-violet-600 to-purple-600 p-8 text-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Verify Email</h1>
            <p className="text-violet-100 text-sm">Enter the code sent to your email</p>
          </div>

          <div className="p-8">
            {error && <div className="mb-4 p-2 text-red-600">{error}</div>}

            <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-violet-100 rounded-full flex items-center justify-center">
                  <Mail className="w-5 h-5 text-violet-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Code sent to</p>
                  <p className="font-semibold text-gray-900 truncate">{email}</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex justify-center gap-2">
                {[...Array(6)].map((_, i) => (
                  <input
                    key={i}
                    type="text"
                    maxLength={1}
                    value={otp[i] || ''}
                    onChange={e => {
                      const val = e.target.value;
                      if (/^\d*$/.test(val)) {
                        const newOtp = otp.split('');
                        newOtp[i] = val;
                        setOtp(newOtp.join(''));
                        if (val && i < 5) e.target.nextSibling?.focus();
                      }
                    }}
                    onKeyDown={e => {
                      if (e.key === 'Backspace' && !otp[i] && i > 0) {
                        e.target.previousSibling?.focus();
                      }
                    }}
                    className="w-12 h-14 text-center text-2xl font-bold border rounded-lg focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full bg-gradient-to-r from-violet-600 to-purple-600 text-white py-3 rounded-lg flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verify Code'}
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>

            <div className="mt-4 text-center">
              {resendTimer > 0 ? (
                <p className="text-gray-400 text-sm">Resend in {resendTimer}s</p>
              ) : (
                <button
                  onClick={handleResend}
                  className="inline-flex items-center gap-1 text-violet-600 hover:text-violet-700 font-semibold text-sm"
                >
                  <RefreshCw className="w-4 h-4" /> Resend Code
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtp;