import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '12');

    const where = search
      ? {
          OR: [
            { name: { contains: search } },
            { schoolName: { contains: search } },
          ],
        }
      : {};

    const [teams, total] = await Promise.all([
      prisma.team.findMany({
        where,
        include: {
          owner: { select: { id: true, name: true } },
          _count: { select: { members: true, matches: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.team.count({ where }),
    ]);

    return NextResponse.json({
      data: teams,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    console.error('获取校队列表失败:', error);
    return NextResponse.json(
      { error: '获取校队列表失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }

    const { name, schoolName, logo, description } = await request.json();

    if (!name || !schoolName) {
      return NextResponse.json(
        { error: '请填写队名和学校名称' },
        { status: 400 }
      );
    }

    // 检查用户是否已创建校队
    const existingTeam = await prisma.team.findUnique({
      where: { ownerId: (session.user as { id: string }).id },
    });
    if (existingTeam) {
      return NextResponse.json(
        { error: '你已经创建过校队了' },
        { status: 400 }
      );
    }

    // 检查学校名是否已存在
    const existingSchool = await prisma.team.findUnique({
      where: { schoolName },
    });
    if (existingSchool) {
      return NextResponse.json(
        { error: '该学校已有校队主页，不能重复创建' },
        { status: 400 }
      );
    }

    const team = await prisma.team.create({
      data: {
        name,
        schoolName,
        logo: logo || null,
        description: description || null,
        ownerId: (session.user as { id: string }).id,
      },
      include: {
        owner: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ success: true, data: team });
  } catch (error) {
    console.error('创建校队失败:', error);
    return NextResponse.json({ error: '创建校队失败' }, { status: 500 });
  }
}
