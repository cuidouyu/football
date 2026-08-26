'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { ArrowLeft, Calendar, MapPin, Edit, Video } from 'lucide-react';
import { formatDate, parseImages, timeAgo } from '@/lib/utils';

export default function MatchDetailPage() {
  const params = useParams();
  const { data: session } = useSession();
  const [match, setMatch] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) fetchMatch();
  }, [params.id]);

  const fetchMatch = async () => {
    try {
      const res = await fetch(`/api/matches/${params.id}`);
      const data = await res.json();
      setMatch(data.data);
    } catch (error) {
      console.error('获取比赛详情失败:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-2 border-pitch-500 border-t-transparent rounded-full" /></div>;
  }

  if (!match) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-2">比赛不存在</h2>
          <Link href="/teams" className="text-pitch-400 hover:text-pitch-300">返回校队列表</Link>
        </div>
      </div>
    );
  }

  const images = parseImages(match.images);
  const isOwner = session?.user && match.team && match.teamId; // simplified

  return (
    <div className="pt-24 pb-16 min-h-screen pitch-bg">
      <div className="max-w-4xl mx-auto px-4">
        {/* Back */}
        <Link href={`/teams/${match.teamId}`} className="inline-flex items-center gap-2 text-gray-400 hover:text-pitch-400 mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> 返回校队主页
        </Link>

        <article className="glass-card rounded-2xl p-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white mb-3">{match.title}</h1>
                <div className="flex items-center gap-4 text-gray-400 text-sm">
                  {match.team && (
                    <Link href={`/teams/${match.teamId}`} className="flex items-center gap-2 hover:text-pitch-400 transition-colors">
                      <div className="w-6 h-6 rounded-full bg-pitch-600/30 flex items-center justify-center">
                        <span className="text-xs font-medium text-pitch-400">{match.team.name[0]}</span>
                      </div>
                      {match.team.name}
                    </Link>
                  )}
                  <span>{timeAgo(match.createdAt)}</span>
                  {match.matchDate && <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{formatDate(match.matchDate)}</span>}
                </div>
              </div>
            </div>
          </div>

          {/* Score */}
          {match.homeScore !== null && match.awayScore !== null && (
            <div className="glass-card rounded-xl p-8 mb-8 text-center">
              <div className="flex items-center justify-center gap-8">
                <div className="text-center">
                  <p className="text-gray-400 text-sm mb-2">{match.team?.name || '我方'}</p>
                  <p className="text-5xl font-bold text-pitch-400">{match.homeScore}</p>
                </div>
                <div className="text-3xl text-gray-600 font-bold">VS</div>
                <div className="text-center">
                  <p className="text-gray-400 text-sm mb-2">{match.opponent || '对手'}</p>
                  <p className="text-5xl font-bold text-white">{match.awayScore}</p>
                </div>
              </div>
            </div>
          )}

          {/* Content */}
          <div className="prose prose-invert max-w-none mb-8">
            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-lg">{match.content}</p>
          </div>

          {/* Images */}
          {images.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
              {images.map((img: string, i: number) => (
                <div key={i} className="rounded-xl overflow-hidden aspect-square">
                  <img src={img} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                </div>
              ))}
            </div>
          )}

          {/* Video */}
          {match.videoUrl && (
            <div className="glass-card rounded-xl p-4">
              <div className="flex items-center gap-2 text-pitch-400 mb-3">
                <Video className="w-5 h-5" />
                <span className="font-medium">比赛视频</span>
              </div>
              <a href={match.videoUrl} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline break-all text-sm">
                {match.videoUrl}
              </a>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
