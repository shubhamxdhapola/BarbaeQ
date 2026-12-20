import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, AlertCircle, ArrowLeft, KeyRound } from 'lucide-react';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { AuthLayout } from '../../layouts/AuthLayout';
import axiosInstance from '../../utils/axiosInstance.js';
import { API_PATHS } from '../../utils/apiPaths.js';

const emailSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
});

const resetSchema = z.object({
  otp: z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit OTP'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your new password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const ForgotPasswordPage = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendsLeft, setResendsLeft] = useState(5);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const formatTimer = (seconds) => {
    const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
    const secs = String(seconds % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const requestOtp = async (cleanEmail) => {
    const { data } = await axiosInstance.post(API_PATHS.AUTH.FORGOT_PASSWORD_OTP, {
      email: cleanEmail,
    });
    setResendCooldown(data?.resendAfter ?? 120);
    if (typeof data?.resendsLeft === 'number') {
      setResendsLeft(data.resendsLeft);
    }
    toast.success('6-digit reset OTP sent to your email');
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      const parsed = emailSchema.parse({ email });
      setFieldErrors({});
      const cleanEmail = parsed.email.toLowerCase();

      setLoading(true);
      await requestOtp(cleanEmail);
      setEmail(cleanEmail);
      setOtp('');
      setNewPassword('');
      setConfirmPassword('');
      setStep(2);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errs = {};
        error.errors.forEach((err) => {
          if (err.path[0]) errs[err.path[0]] = err.message;
        });
        setFieldErrors(errs);
      } else {
        const retryAfter = error.response?.data?.retryAfter;
        if (retryAfter) setResendCooldown(retryAfter);
        setErrorMsg(error.response?.data?.message || error.message || 'Failed to send reset OTP');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || resendsLeft <= 0 || loading) return;
    setErrorMsg('');
    try {
      setLoading(true);
      await requestOtp(email.trim().toLowerCase());
    } catch (error) {
      const retryAfter = error.response?.data?.retryAfter;
      if (retryAfter) setResendCooldown(retryAfter);
      setErrorMsg(error.response?.data?.message || error.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      const parsed = resetSchema.parse({ otp, newPassword, confirmPassword });
      setFieldErrors({});

      setLoading(true);
      await axiosInstance.post(API_PATHS.AUTH.RESET_PASSWORD, {
        email: email.trim().toLowerCase(),
        otp: parsed.otp,
        newPassword: parsed.newPassword,
      });

      toast.success('Password reset successfully! Please sign in.');
      navigate('/login', { replace: true });
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errs = {};
        error.errors.forEach((err) => {
          if (err.path[0]) errs[err.path[0]] = err.message;
        });
        setFieldErrors(errs);
      } else {
        setErrorMsg(error.response?.data?.message || error.message || 'Failed to reset password');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      tag="ACCOUNT RECOVERY"
      headingPrefix="Reset your "
      highlightWord="password safely."
      description="Recover access to your BarbaeQ account in seconds using a 6-digit verification code sent directly to your registered email."
      features={[
        '6-digit OTP verification via email',
        'Code stays valid for 5 minutes',
        'Works across all your BarbaeQ roles',
      ]}
    >
      <div className="mb-6">
        <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary-600 border border-primary-200/80 flex items-center justify-center mb-4 shadow-2xs">
          {step === 1 ? <Mail className="w-6 h-6" /> : <KeyRound className="w-6 h-6" />}
        </div>
        <h2 className="text-2xl font-bold text-navy-900 mb-1.5">
          {step === 1 ? 'Forgot Password?' : 'Reset Your Password'}
        </h2>
        <p className="text-gray-500 text-sm">
          {step === 1
            ? 'Enter your registered email address and we will send you a 6-digit OTP.'
            : (
              <>
                Enter the 6-digit OTP sent to <strong className="text-gray-800">{email}</strong> (valid for 5 minutes) and choose a new password.
              </>
            )}
        </p>
      </div>

      {errorMsg && (
        <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-100 flex items-start gap-3 animate-fade-in">
          <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-red-700">{errorMsg}</p>
        </div>
      )}

      {step === 1 ? (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <div>
            <label className="label" htmlFor="email">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  if (errorMsg) setErrorMsg('');
                }}
                className={`input pl-11 ${fieldErrors.email ? 'input-error' : ''}`}
                placeholder="you@example.com"
                disabled={loading}
                autoFocus
              />
            </div>
            {fieldErrors.email && <p className="mt-1.5 text-sm text-red-500">{fieldErrors.email}</p>}
          </div>

          <button
            type="submit"
            className="btn-primary w-full flex justify-center py-3 mt-6 cursor-pointer"
            disabled={loading}
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              'Send Reset OTP'
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="label mb-0" htmlFor="otp">6-Digit Email OTP</label>
              {resendsLeft <= 0 ? (
                <span className="text-xs font-medium text-red-500">Max resend limit reached</span>
              ) : resendCooldown > 0 ? (
                <span className="text-xs font-medium text-gray-500">
                  Resend in {formatTimer(resendCooldown)}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={loading}
                  className="text-xs font-semibold text-primary-600 hover:text-primary-500 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Sending...' : `Resend OTP (${resendsLeft} left)`}
                </button>
              )}
            </div>
            <input
              id="otp"
              name="otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, ''));
                if (fieldErrors.otp) setFieldErrors((prev) => ({ ...prev, otp: undefined }));
                if (errorMsg) setErrorMsg('');
              }}
              className={`input tracking-[0.35em] placeholder:tracking-normal ${fieldErrors.otp ? 'input-error' : ''}`}
              placeholder="Enter 6-digit OTP"
              disabled={loading}
              autoFocus
            />
            {fieldErrors.otp && <p className="mt-1.5 text-sm text-red-500">{fieldErrors.otp}</p>}
          </div>

          <div>
            <label className="label" htmlFor="newPassword">New Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="newPassword"
                name="newPassword"
                type={showNewPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (fieldErrors.newPassword) setFieldErrors((prev) => ({ ...prev, newPassword: undefined }));
                  if (errorMsg) setErrorMsg('');
                }}
                className={`input pl-11 pr-11 ${fieldErrors.newPassword ? 'input-error' : ''}`}
                placeholder="At least 6 characters"
                disabled={loading}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
                onClick={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.newPassword && <p className="mt-1.5 text-sm text-red-500">{fieldErrors.newPassword}</p>}
          </div>

          <div>
            <label className="label" htmlFor="confirmPassword">Confirm New Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (fieldErrors.confirmPassword) setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                  if (errorMsg) setErrorMsg('');
                }}
                className={`input pl-11 pr-11 ${fieldErrors.confirmPassword ? 'input-error' : ''}`}
                placeholder="Re-enter new password"
                disabled={loading}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.confirmPassword && <p className="mt-1.5 text-sm text-red-500">{fieldErrors.confirmPassword}</p>}
          </div>

          <button
            type="submit"
            className="btn-primary w-full flex justify-center py-3 mt-6 cursor-pointer"
            disabled={loading}
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              'Reset Password'
            )}
          </button>
        </form>
      )}

      <div className="mt-6 flex items-center justify-between text-sm">
        {step === 2 ? (
          <button
            type="button"
            onClick={() => {
              setStep(1);
              setErrorMsg('');
              setFieldErrors({});
            }}
            className="flex items-center gap-1.5 text-zinc-500 hover:text-zinc-800 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Change Email
          </button>
        ) : (
          <span className="text-gray-500">Remembered it?</span>
        )}
        <Link
          to="/login"
          className="font-semibold text-primary-600 hover:text-primary-500 transition-colors"
        >
          Back to Sign In
        </Link>
      </div>
    </AuthLayout>
  );
};
