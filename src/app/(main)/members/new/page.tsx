'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { AlertCircle, Upload } from 'lucide-react';
import { POSITION_LIST } from '@/lib/constants';

export default function NewMemberPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const teamId = searchParams.get('teamId') || '';
  const [name, setName] = useState('');
  const [position, setPosition] = useState('MF');
  const [number, setNumber] = useState('');
  const [photo, setPhoto] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', 'members');
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.url) setPhoto(data.url);
    } catch {
      console.error('上传失败');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !number || !teamId) {
      setError('请填写所有必填字段');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, position, number: parseInt(number), photo, description, teamId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '添加失败');
      } else {
        router.push(`/teams/${teamId}`);
      }
    } catch {
      setError('添加失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 pb-16 min-h-screen pitch-bg">
      <div className="max-w-2xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-white mb-8 text-center">添加队员</h1>
        <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-8 space-y-6">
          {error && (
            <div className="flex items-center gap-2 text-red-400 bg-red-400/10 rounded-lg px-4 py-3 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />{error}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">照片</label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-dark-100 border-2 border-dashed border-gray-600 flex items-center justify-center overflow-hidden">
                {photo ? <img src={photo} alt="" className="w-full h-full object-cover" /> : <span className="text-gray-500 text-sm">照片</span>}
              </div>
              <label className="cursor-pointer bg-dark-100 hover:bg-dark-200 border border-gray-700 rounded-lg px-4 py-2 text-sm text-gray-300">
                选择照片<input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">姓名 *</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="队员姓名" className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pitch-500 transition-colors" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">位置 *</label>
              <select value={position} onChange={(e) => setPosition(e.target.value)} className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-pitch-500 transition-colors">
                {POSITION_LIST.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">号码 *</label>
              <input type="number" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="球衣号码" min="1" max="99" className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pitch-500 transition-colors" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">简介</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="队员介绍..." className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pitch-500 transition-colors resize-none" />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => router.back()} className="flex-1 bg-dark-100 border border-gray-700 text-white py-3 rounded-lg font-medium hover:bg-dark-200 transition-colors">取消</button>
            <button type="submit" disabled={loading} className="flex-1 bg-gradient-to-r from-pitch-500 to-pitch-600 text-white py-3 rounded-lg font-medium disabled:opacity-50 transition-all">
              {loading ? '添加中...' : '添加队员'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
