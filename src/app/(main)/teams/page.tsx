'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Users, Calendar, MapPin } from 'lucide-react';

export default function TeamsPage() {
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchTeams();
  }, [search]);

  const fetchTeams = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      params.set('pageSize', '20');
      const res = await fetch(`/api/teams?${params}`);
      const data = await res.json();
      setTeams(data.data || []);
    } catch (error) {
      console.error('获取校队列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 pb-16 pitch-bg min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">
            所有<span className="gradient-text">校队</span>
          </h1>
          <p className="text-gray-400 max-w-xl mx-auto">
            探索各个学校的足球队，了解他们的队员、比赛和故事
          </p>
        </div>

        {/* Search */}
        <div className="max-w-md mx-auto mb-10">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索校队或学校名..."
              className="w-full bg-dark-100/80 border border-gray-700 rounded-full pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pitch-500 focus:ring-1 focus:ring-pitch-500 transition-colors"
            />
          </div>
        </div>

        {/* Teams Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="glass-card rounded-xl p-6 animate-pulse">
                <div className="w-16 h-16 rounded-full bg-gray-700 mb-4" />
                <div className="h-5 bg-gray-700 rounded w-3/4 mb-2" />
                <div className="h-4 bg-gray-700 rounded w-1/2 mb-4" />
                <div className="h-3 bg-gray-700 rounded w-full" />
              </div>
            ))}
          </div>
        ) : teams.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-full bg-dark-100 flex items-center justify-center mx-auto mb-4">
              <Users className="w-10 h-10 text-gray-600" />
            </div>
            <h3 className="text-xl font-medium text-gray-300 mb-2">还没有校队</h3>
            <p className="text-gray-500 mb-6">成为第一个创建校队主页的人吧！</p>
            <Link
              href="/teams/new"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-pitch-500 to-pitch-600 text-white px-6 py-3 rounded-full font-medium hover:shadow-lg hover:shadow-pitch-500/25 transition-all"
            >
              创建校队
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {teams.map((team) => (
              <Link
                key={team.id}
                href={`/teams/${team.id}`}
                className="glass-card rounded-xl p-6 glow-border hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-pitch-400/20 to-pitch-600/20 border border-pitch-500/20 flex items-center justify-center shrink-0 overflow-hidden">
                    {team.logo ? (
                      <img src={team.logo} alt={team.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-pitch-400 font-bold text-xl">{team.name[0]}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-white group-hover:text-pitch-400 transition-colors truncate">
                      {team.name}
                    </h3>
                    <p className="text-gray-400 text-sm flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5" />
                      {team.schoolName}
                    </p>
                  </div>
                </div>

                {team.description && (
                  <p className="text-gray-500 text-sm mt-3 line-clamp-2">{team.description}</p>
                )}

                <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-800">
                  <div className="flex items-center gap-1.5 text-gray-400 text-sm">
                    <Users className="w-4 h-4" />
                    {team._count?.members || 0} 队员
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-400 text-sm">
                    <Calendar className="w-4 h-4" />
                    {team._count?.matches || 0} 场比赛
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
