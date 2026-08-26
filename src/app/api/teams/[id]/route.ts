import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const team = await prisma.team.findUnique({
      where: { id: params.id },
      include: {
        owner: { select: { id: true, name: true } },
        members: { orderBy: { number: 'asc' } },
        matches: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: { select: { members: true, matches: true } },
      },
    });

    if (!team) {
      return NextResponse.json({ error: '校队不存在' }, { status: 404 });
    }

    return NextResponse.json({ data: team });
  } catch (error) {
    console.error('获取校队详情失败:', error);
    return NextResponse.json({ error: '获取校队详情失败' }, { status: 500 });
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

    const team = await prisma.team.findUnique({ where: { id: params.id } });
    if (!team) {
      return NextResponse.json({ error: '校队不存在' }, { status: 404 });
    }

    if (team.ownerId !== (session.user as { id: string }).id) {
      return NextResponse.json({ error: '没有权限修改' }, { status: 403 });
    }

    const { name, schoolName, logo, description } = await request.json();

    // 如果修改了学校名，检查是否与其他校队冲突
    if (schoolName && schoolName !== team.schoolName) {
      const existing = await prisma.team.findUnique({ where: { schoolName } });
      if (existing) {
        return NextResponse.json(
          { error: '该学校名称已被使用' },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.team.update({
      where: { id: params.id },
      data: {
        name: name ?? team.name,
        schoolName: schoolName ?? team.schoolName,
        logo: logo ?? team.logo,
        description: description ?? team.description,
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('更新校队失败:', error);
    return NextResponse.json({ error: '更新校队失败' }, { status: 500 });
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

    const team = await prisma.team.findUnique({ where: { id: params.id } });
    if (!team) {
      return NextResponse.json({ error: '校队不存在' }, { status: 404 });
    }

    if (team.ownerId !== (session.user as { id: string }).id) {
      return NextResponse.json({ error: '没有权限删除' }, { status: 403 });
    }

    await prisma.team.delete({ where: { id: params.id } });

    return NextResponse.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('删除校队失败:', error);
    return NextResponse.json({ error: '删除校队失败' }, { status: 500 });
  }
}
