'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { AlertCircle, Upload } from 'lucide-react';

export default function EditTeamPage() {
  const router = useRouter();
  const params = useParams();
  const { data: session, status } = useSession();
  const [name, setName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [description, setDescription] = useState('');
  const [logo, setLogo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (params.id && status !== 'loading') {
      fetchTeam();
    }
  }, [params.id, status]);

  const fetchTeam = async () => {
    try {
      const res = await fetch(`/api/teams/${params.id}`);
      const data = await res.json();
      if (data.data) {
        const team = data.data;
        if (session?.user && team.owner?.id !== (session.user as any)?.id) {
          router.push(`/teams/${params.id}`);
          return;
        }
        setName(team.name);
        setSchoolName(team.schoolName);
        setDescription(team.description || '');
        setLogo(team.logo || '');
      }
    } catch (error) {
      console.error('获取校队信息失败:', error);
    } finally {
      setLoading(false);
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
      if (data.url) setLogo(data.url);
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
    setError('');
    setSaving(true);
    try {
      const res = await fetch(`/api/teams/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, schoolName, logo, description }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '更新失败');
      } else {
        router.push(`/teams/${params.id}`);
      }
    } catch {
      setError('更新失败');
    } finally {
      setSaving(false);
    }
  };

  if (loading || status === 'loading') {
    return (
      <div className="pt-24 pb-16 min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-pitch-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="pt-24 pb-16 min-h-screen pitch-bg">
      <div className="max-w-2xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-white mb-8 text-center">编辑校队信息</h1>
        <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-8 space-y-6">
          {error && (
            <div className="flex items-center gap-2 text-red-400 bg-red-400/10 rounded-lg px-4 py-3 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}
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
                更换图片
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">队名</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-pitch-500 transition-colors" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">学校全称</label>
            <input type="text" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-pitch-500 transition-colors" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">简介</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-pitch-500 transition-colors resize-none" />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => router.back()} className="flex-1 bg-dark-100 border border-gray-700 text-white py-3 rounded-lg font-medium hover:bg-dark-200 transition-colors">
              取消
            </button>
            <button type="submit" disabled={saving} className="flex-1 bg-gradient-to-r from-pitch-500 to-pitch-600 text-white py-3 rounded-lg font-medium disabled:opacity-50 transition-all hover:shadow-lg hover:shadow-pitch-500/25">
              {saving ? '保存中...' : '保存修改'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
