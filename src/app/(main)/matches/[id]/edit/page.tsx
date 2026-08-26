'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { AlertCircle, Upload, X, Video } from 'lucide-react';

export default function EditMatchPage() {
  const router = useRouter();
  const params = useParams();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [matchDate, setMatchDate] = useState('');
  const [opponent, setOpponent] = useState('');
  const [homeScore, setHomeScore] = useState('');
  const [awayScore, setAwayScore] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [teamId, setTeamId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (params.id) fetchMatch();
  }, [params.id]);

  const fetchMatch = async () => {
    try {
      const res = await fetch(`/api/matches/${params.id}`);
      const data = await res.json();
      if (data.data) {
        const m = data.data;
        setTitle(m.title);
        setContent(m.content);
        setMatchDate(m.matchDate ? m.matchDate.split('T')[0] : '');
        setOpponent(m.opponent || '');
        setHomeScore(m.homeScore !== null ? String(m.homeScore) : '');
        setAwayScore(m.awayScore !== null ? String(m.awayScore) : '');
        setImages(m.images ? JSON.parse(m.images) : []);
        setVideoUrl(m.videoUrl || '');
        setTeamId(m.teamId);
      }
    } catch { console.error('获取失败'); }
    finally { setLoading(false); }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    for (const file of Array.from(files)) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'matches');
      try {
        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        const data = await res.json();
        if (data.url) setImages((prev) => [...prev, data.url]);
      } catch { console.error('上传失败'); }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`/api/matches/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title, content, matchDate: matchDate || null,
          opponent: opponent || null,
          homeScore: homeScore !== '' ? parseInt(homeScore) : null,
          awayScore: awayScore !== '' ? parseInt(awayScore) : null,
          images, videoUrl: videoUrl || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || '更新失败');
      else router.push(`/matches/${params.id}`);
    } catch { setError('更新失败'); }
    finally { setSaving(false); }
  };

  if (loading) {
    return <div className="pt-24 pb-16 min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-2 border-pitch-500 border-t-transparent rounded-full" /></div>;
  }

  return (
    <div className="pt-24 pb-16 min-h-screen pitch-bg">
      <div className="max-w-2xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-white mb-8 text-center">编辑比赛动态</h1>
        <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-8 space-y-6">
          {error && <div className="flex items-center gap-2 text-red-400 bg-red-400/10 rounded-lg px-4 py-3 text-sm"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">标题</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-pitch-500 transition-colors" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">内容</label>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={6} className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-pitch-500 transition-colors resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">比赛日期</label>
            <input type="date" value={matchDate} onChange={(e) => setMatchDate(e.target.value)} className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-pitch-500 transition-colors" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">对手</label>
            <input type="text" value={opponent} onChange={(e) => setOpponent(e.target.value)} className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pitch-500 transition-colors" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">我方比分</label>
              <input type="number" value={homeScore} onChange={(e) => setHomeScore(e.target.value)} min="0" className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white text-center text-2xl font-bold focus:outline-none focus:border-pitch-500 transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">对方比分</label>
              <input type="number" value={awayScore} onChange={(e) => setAwayScore(e.target.value)} min="0" className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white text-center text-2xl font-bold focus:outline-none focus:border-pitch-500 transition-colors" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">图片</label>
            <div className="flex flex-wrap gap-3 mb-3">
              {images.map((img, i) => (
                <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden group">
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 bg-red-500 rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <X className="w-3 h-3 text-white" />
                  </button>
                </div>
              ))}
              <label className="w-20 h-20 rounded-lg border-2 border-dashed border-gray-600 flex items-center justify-center cursor-pointer hover:border-pitch-500 transition-colors">
                <Upload className="w-5 h-5 text-gray-500" />
                <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">视频链接</label>
            <input type="url" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="视频链接" className="w-full bg-dark-100 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pitch-500 transition-colors" />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => router.back()} className="flex-1 bg-dark-100 border border-gray-700 text-white py-3 rounded-lg font-medium hover:bg-dark-200 transition-colors">取消</button>
            <button type="submit" disabled={saving} className="flex-1 bg-gradient-to-r from-pitch-500 to-pitch-600 text-white py-3 rounded-lg font-medium disabled:opacity-50 transition-all">
              {saving ? '保存中...' : '保存修改'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
