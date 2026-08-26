import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }

    const member = await prisma.member.findUnique({
      where: { id: params.id },
      include: { team: true },
    });
    if (!member) {
      return NextResponse.json({ error: '队员不存在' }, { status: 404 });
    }
    if (member.team.ownerId !== (session.user as { id: string }).id) {
      return NextResponse.json({ error: '没有权限修改' }, { status: 403 });
    }

    const { name, position, number, photo, description } = await request.json();

    // 检查号码冲突
    if (number && number !== member.number) {
      const existing = await prisma.member.findUnique({
        where: { teamId_number: { teamId: member.teamId, number: parseInt(number) } },
      });
      if (existing) {
        return NextResponse.json({ error: '该号码已被使用' }, { status: 400 });
      }
    }

    const updated = await prisma.member.update({
      where: { id: params.id },
      data: {
        name: name ?? member.name,
        position: position ?? member.position,
        number: number ? parseInt(number) : member.number,
        photo: photo ?? member.photo,
        description: description ?? member.description,
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('更新队员失败:', error);
    return NextResponse.json({ error: '更新队员失败' }, { status: 500 });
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

    const member = await prisma.member.findUnique({
      where: { id: params.id },
      include: { team: true },
    });
    if (!member) {
      return NextResponse.json({ error: '队员不存在' }, { status: 404 });
    }
    if (member.team.ownerId !== (session.user as { id: string }).id) {
      return NextResponse.json({ error: '没有权限删除' }, { status: 403 });
    }

    await prisma.member.delete({ where: { id: params.id } });

    return NextResponse.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('删除队员失败:', error);
    return NextResponse.json({ error: '删除队员失败' }, { status: 500 });
  }
}
