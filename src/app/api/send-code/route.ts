import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateCode } from '@/lib/utils';
import { VERIFICATION_CODE_EXPIRY_MINUTES } from '@/lib/constants';

export async function POST(request: Request) {
  try {
    const { email, type } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: '请输入邮箱地址' },
        { status: 400 }
      );
    }

    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: '邮箱格式不正确' },
        { status: 400 }
      );
    }

    // 注册时检查邮箱是否已注册
    if (type === 'REGISTER') {
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        return NextResponse.json(
          { error: '该邮箱已被注册' },
          { status: 400 }
        );
      }
    }

    // 找回密码时检查邮箱是否已注册
    if (type === 'RESET_PASSWORD') {
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (!existingUser) {
        return NextResponse.json(
          { error: '该邮箱未注册' },
          { status: 400 }
        );
      }
    }

    // 检查冷却时间（60秒内不能重复发送）
    const recentCode = await prisma.verificationCode.findFirst({
      where: {
        email,
        type,
        createdAt: {
          gte: new Date(Date.now() - 60 * 1000),
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (recentCode) {
      return NextResponse.json(
        { error: '发送过于频繁，请60秒后再试' },
        { status: 429 }
      );
    }

    // 生成验证码
    const code = generateCode();
    const expiresAt = new Date(Date.now() + VERIFICATION_CODE_EXPIRY_MINUTES * 60 * 1000);

    // 存储验证码
    await prisma.verificationCode.create({
      data: {
        email,
        code,
        type: type || 'REGISTER',
        expiresAt,
      },
    });

    // 模拟发送邮件 - 打印到终端
    console.log(`\n${'='.repeat(50)}`);
    console.log(`  验证码发送至: ${email}`);
    console.log(`  验证码: ${code}`);
    console.log(`  类型: ${type || 'REGISTER'}`);
    console.log(`  有效期至: ${expiresAt.toLocaleString('zh-CN')}`);
    console.log(`${'='.repeat(50)}\n`);

    return NextResponse.json({
      success: true,
      message: '验证码已发送，请查看终端输出',
    });
  } catch (error) {
    console.error('发送验证码失败:', error);
    return NextResponse.json(
      { error: '发送验证码失败，请稍后重试' },
      { status: 500 }
    );
  }
}
