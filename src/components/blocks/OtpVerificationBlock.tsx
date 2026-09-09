'use client';
import { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

interface Props {
  title?: string; subtitle?: string; otpType?: string; otpLength?: number;
  resendDelay?: number; successMessage?: string; redirectAfterVerify?: string;
  style?: string; inputStyle?: string;
}

export function OtpVerificationBlock({
  title = 'Verify OTP', subtitle = 'Enter the code sent to your device.',
  otpType = 'email', otpLength = 6, resendDelay = 60,
  successMessage = 'Verified successfully!', redirectAfterVerify = '/',
  style = 'card', inputStyle = 'box'
}: Props) {
  const [otp, setOtp] = useState<string[]>(new Array(otpLength).fill(''));
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(resendDelay);
  const [error, setError] = useState('');
  const [verified, setVerified] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const router = useRouter();

  useEffect(() => {
    if (timer > 0) {
      const t = setInterval(() => setTimer(p => p - 1), 1000);
      return () => clearInterval(t);
    }
  }, [timer]);

  const handleChange = (val: string, index: number) => {
    if (!/^\d*$/.test(val)) return;
    const newOtp = [...otp];
    newOtp[index] = val.slice(-1);
    setOtp(newOtp);

    if (val && index < otpLength - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length < otpLength) { setError('Please enter the full code'); return; }
    
    setLoading(true);
    setError('');
    // Mock verification (In real app, call your API/Firebase)
    setTimeout(() => {
      if (code === '123456'.slice(0, otpLength)) { // Simple mock
        setVerified(true);
        setTimeout(() => router.push(redirectAfterVerify || '/'), 1500);
      } else {
        setError('Invalid verification code. Try 123456');
        setLoading(false);
      }
    }, 1000);
  };

  const handleResend = () => {
    if (timer > 0) return;
    setTimer(resendDelay);
    // Call resend API here
  };

  return (
    <section className="py-16 px-4">
      <div className={cn('max-w-md mx-auto text-center', style === 'card' && 'border rounded-2xl shadow-lg bg-card p-8')}>
        <h1 className="text-2xl font-black mb-2">{title}</h1>
        <p className="text-muted-foreground mb-8">{subtitle}</p>

        {error && <div className="mb-6 p-3 rounded-xl bg-destructive/10 text-destructive text-sm border border-destructive/20">{error}</div>}
        {verified && <div className="mb-6 p-3 rounded-xl bg-green-100 text-green-700 text-sm font-bold border border-green-200">{successMessage}</div>}

        <div className="flex justify-center gap-2 mb-8">
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={el => { inputRefs.current[i] = el; }}
              type="text"
              inputMode="numeric"
              value={digit}
              onChange={e => handleChange(e.target.value, i)}
              onKeyDown={e => handleKeyDown(e, i)}
              disabled={loading || verified}
              className={cn(
                'text-center font-bold text-xl transition-all outline-none focus:ring-2 focus:ring-primary/30',
                inputStyle === 'box' ? 'w-12 h-14 border-2 rounded-xl bg-background' : 'w-10 h-12 border-b-2 rounded-none bg-transparent',
                digit ? 'border-primary' : 'border-border'
              )}
            />
          ))}
        </div>

        <button
          onClick={handleVerify}
          disabled={loading || verified || otp.some(d => !d)}
          className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Verify Code
        </button>

        <div className="mt-6 text-sm">
          <p className="text-muted-foreground">Didn&apos;t receive the code?</p>
          <button
            onClick={handleResend}
            disabled={timer > 0 || loading || verified}
            className={cn('mt-1 font-bold transition-colors', timer > 0 ? 'text-muted-foreground cursor-not-allowed' : 'text-primary hover:underline')}
          >
            {timer > 0 ? `Resend in ${timer}s` : 'Resend Code'}
          </button>
        </div>
      </div>
    </section>
  );
}
