import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const teamId = searchParams.get('teamId');

    if (!teamId) {
      return NextResponse.json({ error: '缺少 teamId 参数' }, { status: 400 });
    }

    const members = await prisma.member.findMany({
      where: { teamId },
      orderBy: { number: 'asc' },
    });

    return NextResponse.json({ data: members });
  } catch (error) {
    console.error('获取队员列表失败:', error);
    return NextResponse.json({ error: '获取队员列表失败' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }

    const { name, position, number, photo, description, teamId } = await request.json();

    if (!name || !position || !number || !teamId) {
      return NextResponse.json({ error: '请填写必填字段' }, { status: 400 });
    }

    // 验证是否是校队所有者
    const team = await prisma.team.findUnique({ where: { id: teamId } });
    if (!team) {
      return NextResponse.json({ error: '校队不存在' }, { status: 404 });
    }
    if (team.ownerId !== (session.user as { id: string }).id) {
      return NextResponse.json({ error: '没有权限添加队员' }, { status: 403 });
    }

    // 检查号码是否已存在
    const existingMember = await prisma.member.findUnique({
      where: { teamId_number: { teamId, number } },
    });
    if (existingMember) {
      return NextResponse.json({ error: '该号码已被使用' }, { status: 400 });
    }

    const member = await prisma.member.create({
      data: {
        name,
        position,
        number: parseInt(number),
        photo: photo || null,
        description: description || null,
        teamId,
      },
    });

    return NextResponse.json({ success: true, data: member });
  } catch (error) {
    console.error('添加队员失败:', error);
    return NextResponse.json({ error: '添加队员失败' }, { status: 500 });
  }
}
