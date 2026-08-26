'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { motion, useInView, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import { ChevronDown, Trophy, Users, Calendar, MapPin, ArrowRight, Zap, Star, Flame } from 'lucide-react';
import { timeAgo, parseImages } from '@/lib/utils';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
};

const cardVariant = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

export default function HomePage() {
  const { data: session } = useSession();
  const [teams, setTeams] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [stats, setStats] = useState({ teams: 0, members: 0, matches: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [teamsRes, matchesRes] = await Promise.all([
        fetch('/api/teams?pageSize=6'),
        fetch('/api/matches?pageSize=6'),
      ]);
      const teamsData = await teamsRes.json();
      const matchesData = await matchesRes.json();

      setTeams(teamsData.data || []);
      setMatches(matchesData.data || []);

      const allTeamsRes = await fetch('/api/teams?pageSize=1');
      const allTeamsData = await allTeamsRes.json();
      setStats({
        teams: allTeamsData.total || 0,
        members: teamsData.data?.reduce((sum: number, t: any) => sum + (t._count?.members || 0), 0) || 0,
        matches: matchesData.total || 0,
      });
    } catch (error) {
      console.error('获取数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* ===== Hero Section ===== */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-b from-pitch-950 via-dark to-dark" />
          <div className="absolute inset-0 pitch-bg opacity-20" />
          <motion.div
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-pitch-500/10 rounded-full blur-3xl"
            animate={{ y: [-20, 20, -20], scale: [1, 1.1, 1] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-pitch-400/10 rounded-full blur-3xl"
            animate={{ y: [20, -20, 20], scale: [1.1, 1, 1.1] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>

        <motion.div
          className="relative z-10 text-center px-4 max-w-4xl mx-auto"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { staggerChildren: 0.2, delayChildren: 0.3 } },
          }}
        >
          <motion.div
            variants={fadeUp}
            className="inline-flex items-center gap-2 bg-pitch-500/10 border border-pitch-500/20 rounded-full px-4 py-2 mb-8 text-pitch-400 text-sm"
          >
            <Flame className="w-4 h-4" />
            校园足球社区
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight"
          >
            校园足球
            <br />
            <span className="gradient-text">热血青春</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="text-xl md:text-2xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            发现你身边的足球故事，记录每一场比赛的精彩瞬间
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/teams"
              className="group bg-gradient-to-r from-pitch-500 to-pitch-600 hover:from-pitch-400 hover:to-pitch-500 text-white px-8 py-4 rounded-full text-lg font-medium transition-all hover:shadow-2xl hover:shadow-pitch-500/30 flex items-center gap-2"
            >
              探索校队
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            {session ? (
              <Link
                href="/teams/new"
                className="bg-dark-100/50 hover:bg-dark-200/80 border border-gray-700 hover:border-pitch-500/50 text-white px-8 py-4 rounded-full text-lg font-medium transition-all backdrop-blur-sm"
              >
                创建校队
              </Link>
            ) : (
              <Link
                href="/register"
                className="bg-dark-100/50 hover:bg-dark-200/80 border border-gray-700 hover:border-pitch-500/50 text-white px-8 py-4 rounded-full text-lg font-medium transition-all backdrop-blur-sm"
              >
                立即注册
              </Link>
            )}
          </motion.div>
        </motion.div>

        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 12, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ChevronDown className="w-8 h-8 text-gray-500" />
        </motion.div>
      </section>

      {/* ===== Stats Bar ===== */}
      <section className="relative py-12 bg-dark-300 border-y border-gray-800">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-3 gap-8">
            <AnimatedStat icon={<Users className="w-6 h-6" />} value={stats.teams} label="支校队" />
            <AnimatedStat icon={<Star className="w-6 h-6" />} value={stats.members} label="名队员" />
            <AnimatedStat icon={<Trophy className="w-6 h-6" />} value={stats.matches} label="场比赛" />
          </div>
        </div>
      </section>

      {/* ===== Featured Teams ===== */}
      <section className="py-20 pitch-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-12"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeUp}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
              明星<span className="gradient-text">校队</span>
            </h2>
            <p className="text-gray-400">看看都有哪些学校在展示他们的足球风采</p>
          </motion.div>

          {teams.length === 0 ? (
            <motion.div
              className="text-center py-16 glass-card rounded-2xl"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
            >
              <Zap className="w-12 h-12 text-pitch-500/30 mx-auto mb-4" />
              <p className="text-gray-400 mb-6">还没有校队入驻，成为第一个吧！</p>
              <Link href="/teams/new" className="inline-flex items-center gap-2 text-pitch-400 hover:text-pitch-300 font-medium">
                创建校队 <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          ) : (
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              variants={staggerContainer}
            >
              {teams.map((team) => (
                <motion.div key={team.id} variants={cardVariant}>
                  <Link
                    href={`/teams/${team.id}`}
                    className="glass-card rounded-xl p-6 glow-border hover:-translate-y-2 transition-all duration-300 group block h-full"
                  >
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-pitch-400/20 to-pitch-600/20 border border-pitch-500/20 flex items-center justify-center overflow-hidden shrink-0">
                        {team.logo ? (
                          <img src={team.logo} alt={team.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-pitch-400 font-bold text-xl">{team.name[0]}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-lg font-semibold text-white group-hover:text-pitch-400 transition-colors truncate">
                          {team.name}
                        </h3>
                        <p className="text-gray-500 text-sm flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          <span className="truncate">{team.schoolName}</span>
                        </p>
                      </div>
                    </div>
                    {team.description && (
                      <p className="text-gray-500 text-sm line-clamp-2 mb-4">{team.description}</p>
                    )}
                    <div className="flex items-center gap-4 text-sm text-gray-400">
                      <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{team._count?.members || 0}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{team._count?.matches || 0}</span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}

          {teams.length > 0 && (
            <motion.div
              className="text-center mt-10"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
            >
              <Link href="/teams" className="inline-flex items-center gap-2 text-pitch-400 hover:text-pitch-300 font-medium transition-colors">
                查看全部校队 <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          )}
        </div>
      </section>

      {/* ===== Recent Matches ===== */}
      <section className="py-20 bg-dark-300/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-12"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeUp}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
              赛况<span className="gradient-text">速报</span>
            </h2>
            <p className="text-gray-400">最新比赛结果和动态</p>
          </motion.div>

          {matches.length === 0 ? (
            <motion.div
              className="text-center py-16 glass-card rounded-2xl"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
            >
              <Trophy className="w-12 h-12 text-pitch-500/30 mx-auto mb-4" />
              <p className="text-gray-400">还没有比赛动态</p>
            </motion.div>
          ) : (
            <motion.div
              className="space-y-4"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.05 }}
              variants={staggerContainer}
            >
              {matches.map((match) => {
                const images = parseImages(match.images);
                return (
                  <motion.div key={match.id} variants={cardVariant}>
                    <Link
                      href={`/matches/${match.id}`}
                      className="glass-card rounded-xl p-6 block hover:-translate-y-0.5 transition-all duration-300 glow-border group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3 shrink-0 w-32">
                          {match.team?.logo && (
                            <img src={match.team.logo} alt="" className="w-8 h-8 rounded-full object-cover" />
                          )}
                          <span className="text-white font-medium text-sm truncate">{match.team?.name}</span>
                        </div>
                        {match.homeScore !== null && match.awayScore !== null ? (
                          <div className="flex items-center gap-3 shrink-0">
                            <motion.span
                              className="text-3xl font-bold text-pitch-400"
                              initial={{ scale: 0.5, opacity: 0 }}
                              whileInView={{ scale: 1, opacity: 1 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.4, delay: 0.2 }}
                            >
                              {match.homeScore}
                            </motion.span>
                            <span className="text-gray-600 text-lg">:</span>
                            <motion.span
                              className="text-3xl font-bold text-white"
                              initial={{ scale: 0.5, opacity: 0 }}
                              whileInView={{ scale: 1, opacity: 1 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.4, delay: 0.3 }}
                            >
                              {match.awayScore}
                            </motion.span>
                          </div>
                        ) : (
                          <div className="shrink-0">
                            <span className="text-gray-500 text-sm">暂无比分</span>
                          </div>
                        )}
                        <div className="flex-1 min-w-0 ml-4">
                          <h3 className="text-white font-medium group-hover:text-pitch-400 transition-colors truncate">
                            {match.title}
                          </h3>
                          <div className="flex items-center gap-3 text-gray-500 text-sm mt-1">
                            {match.opponent && <span>vs {match.opponent}</span>}
                            <span>{timeAgo(match.createdAt)}</span>
                          </div>
                        </div>
                        {images.length > 0 && (
                          <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 hidden sm:block">
                            <img src={images[0]} alt="" className="w-full h-full object-cover" />
                          </div>
                        )}
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </section>

      {/* ===== CTA Section ===== */}
      <section className="py-24 pitch-bg relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-pitch-500/5 rounded-full blur-3xl" />
        <motion.div
          className="relative z-10 max-w-3xl mx-auto text-center px-4"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            你的学校还没有主页？
          </h2>
          <p className="text-gray-400 text-lg mb-8">
            注册账号，立即为你的校队创建专属主页，展示你们的风采！
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={session ? '/teams/new' : '/register'}
              className="bg-gradient-to-r from-pitch-500 to-pitch-600 hover:from-pitch-400 hover:to-pitch-500 text-white px-8 py-4 rounded-full text-lg font-medium transition-all hover:shadow-2xl hover:shadow-pitch-500/30"
            >
              {session ? '创建校队' : '立即加入'}
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}

/* 数字滚动动画组件 */
function AnimatedStat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const spring = useSpring(0, { mass: 0.8, stiffness: 75, damping: 15 });
  const display = useTransform(spring, (current) => Math.round(current));
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (isInView) {
      spring.set(value);
    }
  }, [isInView, value, spring]);

  useEffect(() => {
    const unsubscribe = display.on('change', (v) => setDisplayValue(v));
    return unsubscribe;
  }, [display]);

  return (
    <div ref={ref} className="text-center">
      <div className="flex items-center justify-center gap-2 text-pitch-400 mb-2">
        {icon}
      </div>
      <div className="text-3xl md:text-4xl font-bold text-white">{displayValue}</div>
      <div className="text-gray-400 text-sm mt-1">{label}</div>
    </div>
  );
}
