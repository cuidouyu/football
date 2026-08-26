'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, User, Eye, EyeOff, AlertCircle, CheckCircle, ArrowRight, ArrowLeft } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const sendCode = async () => {
    if (!email) {
      setError('请输入邮箱');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, type: 'REGISTER' }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || '发送失败');
      } else {
        setCodeSent(true);
        setCooldown(60);
        const timer = setInterval(() => {
          setCooldown((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
        setStep(2);
      }
    } catch {
      setError('发送失败，请检查网络');
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async () => {
    if (code.length !== 6) {
      setError('请输入6位验证码');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, type: 'REGISTER' }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || '验证失败');
      } else {
        setStep(3);
      }
    } catch {
      setError('验证失败，请检查网络');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }
    if (password.length < 6) {
      setError('密码至少需要6位');
      return;
    }
    if (!name.trim()) {
      setError('请输入昵称');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, code }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || '注册失败');
      } else {
        // 自动登录
        const result = await signIn('credentials', {
          email,
          password,
          redirect: false,
        });
        if (result?.ok) {
          router.push('/');
          router.refresh();
        }
      }
    } catch {
      setError('注册失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-8 shadow-2xl">
      {/* Logo */}
      <div className="text-center mb-8">
        <Link href="/" className="inline-block">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-pitch-400 to-pitch-600 flex items-center justify-center mx-auto mb-3">
            <span className="text-white font-bold text-2xl">F</span>
          </div>
        </Link>
        <h1 className="text-2xl font-bold text-white">加入校园足球</h1>
        <p className="text-gray-400 mt-1">创建你的账号</p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center justify-center gap-2 mb-8">
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className={`w-10 h-1.5 rounded-full transition-all ${
              s <= step ? 'bg-pitch-500' : 'bg-gray-700'
            }`}
          />
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-400 bg-red-400/10 rounded-lg px-4 py-3 text-sm mb-5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Step 1: Email */}
      {step === 1 && (
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">邮箱地址</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full bg-dark-100 border border-gray-700 rounded-lg pl-11 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pitch-500 focus:ring-1 focus:ring-pitch-500 transition-colors"
              />
            </div>
          </div>
          <button
            onClick={sendCode}
            disabled={loading || !email}
            className="w-full bg-gradient-to-r from-pitch-500 to-pitch-600 hover:from-pitch-400 hover:to-pitch-500 text-white py-3 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? '发送中...' : '发送验证码'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Step 2: Code */}
      {step === 2 && (
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">验证码</label>
            <p className="text-gray-400 text-sm mb-3">
              验证码已发送至 <span className="text-pitch-400">{email}</span>
              <br />
              <span className="text-xs">请查看终端输出的验证码</span>
            </p>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="输入6位验证码"
              maxLength={6}
              className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white text-center text-2xl tracking-widest placeholder-gray-500 focus:outline-none focus:border-pitch-500 focus:ring-1 focus:ring-pitch-500 transition-colors"
            />
          </div>
          <button
            onClick={verifyCode}
            disabled={loading || code.length !== 6}
            className="w-full bg-gradient-to-r from-pitch-500 to-pitch-600 hover:from-pitch-400 hover:to-pitch-500 text-white py-3 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? '验证中...' : '验证'}
            <ArrowRight className="w-4 h-4" />
          </button>
          <div className="flex items-center justify-between text-sm">
            <button
              onClick={() => setStep(1)}
              className="text-gray-400 hover:text-white flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> 返回
            </button>
            <button
              onClick={sendCode}
              disabled={cooldown > 0}
              className="text-pitch-400 hover:text-pitch-300 disabled:text-gray-500"
            >
              {cooldown > 0 ? `${cooldown}秒后可重发` : '重新发送'}
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Password & Name */}
      {step === 3 && (
        <form onSubmit={handleRegister} className="space-y-5">
          <div className="flex items-center gap-2 text-pitch-400 text-sm mb-2">
            <CheckCircle className="w-4 h-4" />
            邮箱验证成功
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">昵称</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="你的昵称"
                required
                className="w-full bg-dark-100 border border-gray-700 rounded-lg pl-11 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pitch-500 focus:ring-1 focus:ring-pitch-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">密码</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="至少6位密码"
                required
                minLength={6}
                className="w-full bg-dark-100 border border-gray-700 rounded-lg pl-11 pr-12 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pitch-500 focus:ring-1 focus:ring-pitch-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">确认密码</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="再次输入密码"
                required
                className="w-full bg-dark-100 border border-gray-700 rounded-lg pl-11 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pitch-500 focus:ring-1 focus:ring-pitch-500 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-pitch-500 to-pitch-600 hover:from-pitch-400 hover:to-pitch-500 text-white py-3 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-pitch-500/25"
          >
            {loading ? '注册中...' : '注册'}
          </button>
        </form>
      )}

      <p className="text-center mt-6 text-gray-400 text-sm">
        已有账号？{' '}
        <Link href="/login" className="text-pitch-400 hover:text-pitch-300 font-medium transition-colors">
          立即登录
        </Link>
      </p>
    </div>
  );
}
