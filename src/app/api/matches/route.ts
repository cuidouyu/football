import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const teamId = searchParams.get('teamId');
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');

    const where = teamId ? { teamId } : {};

    const [matches, total] = await Promise.all([
      prisma.match.findMany({
        where,
        include: {
          team: {
            select: {
              id: true,
              name: true,
              schoolName: true,
              logo: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.match.count({ where }),
    ]);

    return NextResponse.json({
      data: matches,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    console.error('获取比赛列表失败:', error);
    return NextResponse.json({ error: '获取比赛列表失败' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }

    const { title, content, matchDate, opponent, homeScore, awayScore, images, videoUrl, teamId } =
      await request.json();

    if (!title || !content || !teamId) {
      return NextResponse.json({ error: '请填写必填字段' }, { status: 400 });
    }

    // 验证是否是校队所有者
    const team = await prisma.team.findUnique({ where: { id: teamId } });
    if (!team) {
      return NextResponse.json({ error: '校队不存在' }, { status: 404 });
    }
    if (team.ownerId !== (session.user as { id: string }).id) {
      return NextResponse.json({ error: '没有权限发布比赛' }, { status: 403 });
    }

    const match = await prisma.match.create({
      data: {
        title,
        content,
        matchDate: matchDate ? new Date(matchDate) : null,
        opponent: opponent || null,
        homeScore: homeScore !== undefined ? parseInt(homeScore) : null,
        awayScore: awayScore !== undefined ? parseInt(awayScore) : null,
        images: images ? JSON.stringify(images) : null,
        videoUrl: videoUrl || null,
        teamId,
      },
      include: {
        team: {
          select: { id: true, name: true, schoolName: true, logo: true },
        },
      },
    });

    return NextResponse.json({ success: true, data: match });
  } catch (error) {
    console.error('发布比赛失败:', error);
    return NextResponse.json({ error: '发布比赛失败' }, { status: 500 });
  }
}
