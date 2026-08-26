'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Upload, AlertCircle, CheckCircle } from 'lucide-react';

export default function NewTeamPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [name, setName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [description, setDescription] = useState('');
  const [logo, setLogo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [schoolCheck, setSchoolCheck] = useState<'idle' | 'available' | 'taken'>('idle');

  if (status === 'loading') {
    return (
      <div className="pt-24 pb-16 min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-pitch-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="pt-24 pb-16 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">请先登录</h2>
          <Link href="/login" className="text-pitch-400 hover:text-pitch-300">
            前往登录
          </Link>
        </div>
      </div>
    );
  }

  const checkSchoolName = async (value: string) => {
    if (!value.trim()) {
      setSchoolCheck('idle');
      return;
    }
    try {
      const res = await fetch(`/api/teams?search=${encodeURIComponent(value)}`);
      const data = await res.json();
      const exists = data.data?.some(
        (t: any) => t.schoolName.toLowerCase() === value.toLowerCase()
      );
      setSchoolCheck(exists ? 'taken' : 'available');
    } catch {
      setSchoolCheck('idle');
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', 'logos');

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.url) {
        setLogo(data.url);
      }
    } catch {
      console.error('上传失败');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !schoolName.trim()) {
      setError('请填写队名和学校名称');
      return;
    }
    if (schoolCheck === 'taken') {
      setError('该学校已有校队主页');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, schoolName, logo, description }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || '创建失败');
      } else {
        router.push(`/teams/${data.data.id}`);
      }
    } catch {
      setError('创建失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 pb-16 min-h-screen pitch-bg">
      <div className="max-w-2xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-white mb-2">创建校队主页</h1>
          <p className="text-gray-400">为你的学校足球队建立一个展示平台</p>
        </div>

        <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-8 space-y-6">
          {error && (
            <div className="flex items-center gap-2 text-red-400 bg-red-400/10 rounded-lg px-4 py-3 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Logo Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">队徽/Logo</label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-dark-100 border-2 border-dashed border-gray-600 flex items-center justify-center overflow-hidden">
                {logo ? (
                  <img src={logo} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <Upload className="w-6 h-6 text-gray-500" />
                )}
              </div>
              <label className="cursor-pointer bg-dark-100 hover:bg-dark-200 border border-gray-700 rounded-lg px-4 py-2 text-sm text-gray-300 hover:text-white transition-colors">
                选择图片
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Team Name */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">队名 *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如：猛虎队"
              className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pitch-500 focus:ring-1 focus:ring-pitch-500 transition-colors"
            />
          </div>

          {/* School Name */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">学校全称 *</label>
            <input
              type="text"
              value={schoolName}
              onChange={(e) => {
                setSchoolName(e.target.value);
                checkSchoolName(e.target.value);
              }}
              placeholder="例如：北京市第一中学"
              className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pitch-500 focus:ring-1 focus:ring-pitch-500 transition-colors"
            />
            {schoolCheck === 'taken' && (
              <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> 该学校已有校队主页
              </p>
            )}
            {schoolCheck === 'available' && (
              <p className="mt-1 text-sm text-pitch-400 flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" /> 该学校名可用
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">校队简介</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="介绍一下你们的校队..."
              className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pitch-500 focus:ring-1 focus:ring-pitch-500 transition-colors resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading || schoolCheck === 'taken'}
            className="w-full bg-gradient-to-r from-pitch-500 to-pitch-600 hover:from-pitch-400 hover:to-pitch-500 text-white py-3 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-pitch-500/25"
          >
            {loading ? '创建中...' : '创建校队主页'}
          </button>
        </form>
      </div>
    </div>
  );
}
