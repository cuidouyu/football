'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Users, Calendar, MapPin, Edit, Plus, Shield, ChevronDown } from 'lucide-react';
import { POSITIONS } from '@/lib/constants';
import { formatDate, getImageUrl, parseImages, timeAgo } from '@/lib/utils';

export default function TeamDetailPage() {
  const params = useParams();
  const { data: session } = useSession();
  const [team, setTeam] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchTeam();
    }
  }, [params.id]);

  const fetchTeam = async () => {
    try {
      const res = await fetch(`/api/teams/${params.id}`);
      const data = await res.json();
      setTeam(data.data);
    } catch (error) {
      console.error('获取校队信息失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const isOwner = session?.user && team?.owner?.id === (session.user as any)?.id;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-pitch-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!team) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-2">校队不存在</h2>
          <Link href="/teams" className="text-pitch-400 hover:text-pitch-300">返回校队列表</Link>
        </div>
      </div>
    );
  }

  // Group members by position
  const membersByPosition = {
    GK: team.members?.filter((m: any) => m.position === 'GK') || [],
    DF: team.members?.filter((m: any) => m.position === 'DF') || [],
    MF: team.members?.filter((m: any) => m.position === 'MF') || [],
    FW: team.members?.filter((m: any) => m.position === 'FW') || [],
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative h-[50vh] min-h-[400px] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-pitch-900/80 via-dark/60 to-dark" />
        <div className="absolute inset-0 pitch-bg opacity-30" />
        <div className="relative z-10 h-full flex items-center justify-center">
          <div className="text-center">
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-pitch-400/30 to-pitch-600/30 border-2 border-pitch-500/30 flex items-center justify-center mx-auto mb-6 overflow-hidden">
              {team.logo ? (
                <img src={team.logo} alt={team.name} className="w-full h-full object-cover" />
              ) : (
                <Shield className="w-12 h-12 text-pitch-400" />
              )}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">{team.name}</h1>
            <p className="text-gray-300 flex items-center justify-center gap-2 text-lg">
              <MapPin className="w-5 h-5 text-pitch-400" />
              {team.schoolName}
            </p>
            {isOwner && (
              <div className="mt-6 flex items-center justify-center gap-3">
                <Link
                  href={`/teams/${team.id}/edit`}
                  className="inline-flex items-center gap-2 bg-dark-100/80 hover:bg-dark-200 border border-gray-700 text-white px-4 py-2 rounded-full text-sm transition-colors"
                >
                  <Edit className="w-4 h-4" /> 编辑校队
                </Link>
                <Link
                  href={`/members/new?teamId=${team.id}`}
                  className="inline-flex items-center gap-2 bg-dark-100/80 hover:bg-dark-200 border border-gray-700 text-white px-4 py-2 rounded-full text-sm transition-colors"
                >
                  <Plus className="w-4 h-4" /> 添加队员
                </Link>
                <Link
                  href={`/matches/new?teamId=${team.id}`}
                  className="inline-flex items-center gap-2 bg-pitch-600 hover:bg-pitch-500 text-white px-4 py-2 rounded-full text-sm transition-colors"
                >
                  <Plus className="w-4 h-4" /> 发布比赛
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-12 max-w-lg mx-auto">
          <div className="glass-card rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-pitch-400">{team._count?.members || 0}</div>
            <div className="text-gray-400 text-sm mt-1">队员</div>
          </div>
          <div className="glass-card rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-pitch-400">{team._count?.matches || 0}</div>
            <div className="text-gray-400 text-sm mt-1">比赛</div>
          </div>
          <div className="glass-card rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-pitch-400">{team.owner?.name}</div>
            <div className="text-gray-400 text-sm mt-1">管理者</div>
          </div>
        </div>

        {/* Description */}
        {team.description && (
          <div className="glass-card rounded-xl p-6 mb-12">
            <h2 className="text-xl font-semibold text-white mb-3">关于球队</h2>
            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{team.description}</p>
          </div>
        )}

        {/* Members Section */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-pitch-400" />
              队员阵容
            </h2>
            {isOwner && (
              <Link
                href={`/members/new?teamId=${team.id}`}
                className="text-pitch-400 hover:text-pitch-300 text-sm flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> 添加队员
              </Link>
            )}
          </div>

          {team.members?.length === 0 ? (
            <div className="glass-card rounded-xl p-8 text-center">
              <p className="text-gray-400">还没有队员信息</p>
            </div>
          ) : (
            (['GK', 'DF', 'MF', 'FW'] as const).map((pos) => {
              const members = membersByPosition[pos];
              if (members.length === 0) return null;
              return (
                <div key={pos} className="mb-8">
                  <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-4">
                    {POSITIONS[pos]} ({members.length})
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {members.map((member: any) => (
                      <div
                        key={member.id}
                        className="glass-card rounded-xl p-4 hover:-translate-y-1 transition-all duration-300 glow-border group"
                      >
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-pitch-400/20 to-pitch-600/20 flex items-center justify-center mx-auto mb-3 overflow-hidden">
                          {member.photo ? (
                            <img src={member.photo} alt={member.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-pitch-400 font-bold text-xl">{member.number}</span>
                          )}
                        </div>
                        <div className="text-center">
                          <h4 className="text-white font-medium group-hover:text-pitch-400 transition-colors">
                            {member.name}
                          </h4>
                          <p className="text-gray-500 text-sm">#{member.number}</p>
                          {member.description && (
                            <p className="text-gray-500 text-xs mt-1 line-clamp-2">{member.description}</p>
                          )}
                        </div>
                        {isOwner && (
                          <Link
                            href={`/members/${member.id}/edit`}
                            className="block text-center text-pitch-400 text-xs mt-2 hover:underline"
                          >
                            编辑
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Matches Section */}
        <div className="pb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Calendar className="w-6 h-6 text-pitch-400" />
              比赛动态
            </h2>
            {isOwner && (
              <Link
                href={`/matches/new?teamId=${team.id}`}
                className="text-pitch-400 hover:text-pitch-300 text-sm flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> 发布比赛
              </Link>
            )}
          </div>

          {team.matches?.length === 0 ? (
            <div className="glass-card rounded-xl p-8 text-center">
              <p className="text-gray-400">还没有比赛动态</p>
            </div>
          ) : (
            <div className="space-y-4">
              {team.matches.map((match: any) => {
                const images = parseImages(match.images);
                return (
                  <Link
                    key={match.id}
                    href={`/matches/${match.id}`}
                    className="glass-card rounded-xl p-6 block hover:-translate-y-0.5 transition-all duration-300 glow-border"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-white mb-1">{match.title}</h3>
                        <p className="text-gray-400 text-sm">{timeAgo(match.createdAt)}</p>
                      </div>
                      {match.homeScore !== null && match.awayScore !== null && (
                        <div className="flex items-center gap-2 text-2xl font-bold shrink-0 ml-4">
                          <span className="text-pitch-400">{match.homeScore}</span>
                          <span className="text-gray-500">:</span>
                          <span className="text-white">{match.awayScore}</span>
                        </div>
                      )}
                    </div>
                    {match.opponent && (
                      <p className="text-gray-400 text-sm mt-1">vs {match.opponent}</p>
                    )}
                    <p className="text-gray-500 text-sm mt-3 line-clamp-2">{match.content}</p>
                    {images.length > 0 && (
                      <div className="flex gap-2 mt-3">
                        {images.slice(0, 3).map((img: string, i: number) => (
                          <div key={i} className="w-16 h-16 rounded-lg bg-dark-100 overflow-hidden">
                            <img src={img} alt="" className="w-full h-full object-cover" />
                          </div>
                        ))}
                        {images.length > 3 && (
                          <div className="w-16 h-16 rounded-lg bg-dark-100 flex items-center justify-center">
                            <span className="text-gray-500 text-sm">+{images.length - 3}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
