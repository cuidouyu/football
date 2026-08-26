import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { email, code, type } = await request.json();

    if (!email || !code) {
      return NextResponse.json(
        { error: '请输入邮箱和验证码' },
        { status: 400 }
      );
    }

    // 查找验证码
    const verificationCode = await prisma.verificationCode.findFirst({
      where: {
        email,
        code,
        type: type || 'REGISTER',
        used: false,
        expiresAt: {
          gte: new Date(),
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!verificationCode) {
      return NextResponse.json(
        { error: '验证码无效或已过期' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      valid: true,
      message: '验证码验证成功',
    });
  } catch (error) {
    console.error('验证验证码失败:', error);
    return NextResponse.json(
      { error: '验证失败，请稍后重试' },
      { status: 500 }
    );
  }
}
