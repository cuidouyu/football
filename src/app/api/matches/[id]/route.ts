import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const match = await prisma.match.findUnique({
      where: { id: params.id },
      include: {
        team: {
          select: { id: true, name: true, schoolName: true, logo: true },
        },
      },
    });

    if (!match) {
      return NextResponse.json({ error: '比赛不存在' }, { status: 404 });
    }

    return NextResponse.json({ data: match });
  } catch (error) {
    console.error('获取比赛详情失败:', error);
    return NextResponse.json({ error: '获取比赛详情失败' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }

    const match = await prisma.match.findUnique({
      where: { id: params.id },
      include: { team: true },
    });
    if (!match) {
      return NextResponse.json({ error: '比赛不存在' }, { status: 404 });
    }
    if (match.team.ownerId !== (session.user as { id: string }).id) {
      return NextResponse.json({ error: '没有权限修改' }, { status: 403 });
    }

    const { title, content, matchDate, opponent, homeScore, awayScore, images, videoUrl } =
      await request.json();

    const updated = await prisma.match.update({
      where: { id: params.id },
      data: {
        title: title ?? match.title,
        content: content ?? match.content,
        matchDate: matchDate !== undefined ? (matchDate ? new Date(matchDate) : null) : match.matchDate,
        opponent: opponent ?? match.opponent,
        homeScore: homeScore !== undefined ? (homeScore !== null ? parseInt(homeScore) : null) : match.homeScore,
        awayScore: awayScore !== undefined ? (awayScore !== null ? parseInt(awayScore) : null) : match.awayScore,
        images: images !== undefined ? (images ? JSON.stringify(images) : null) : match.images,
        videoUrl: videoUrl ?? match.videoUrl,
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('更新比赛失败:', error);
    return NextResponse.json({ error: '更新比赛失败' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }

    const match = await prisma.match.findUnique({
      where: { id: params.id },
      include: { team: true },
    });
    if (!match) {
      return NextResponse.json({ error: '比赛不存在' }, { status: 404 });
    }
    if (match.team.ownerId !== (session.user as { id: string }).id) {
      return NextResponse.json({ error: '没有权限删除' }, { status: 403 });
    }

    await prisma.match.delete({ where: { id: params.id } });

    return NextResponse.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('删除比赛失败:', error);
    return NextResponse.json({ error: '删除比赛失败' }, { status: 500 });
  }
}
