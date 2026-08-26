import { type ClassValue, clsx } from 'clsx';

// cn - className 合并工具
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

// 日期格式化
export function formatDate(date: Date | string, format: string = 'zh-CN'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString(format, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

// 相对时间
export function timeAgo(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 30) return `${days}天前`;
  return formatDate(d);
}

// 生成6位随机验证码
export function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// 获取图片URL
export function getImageUrl(path: string | null | undefined): string {
  if (!path) return '/images/default-logo.png';
  if (path.startsWith('http')) return path;
  return path;
}

// 解析JSON图片字符串
export function parseImages(imagesStr: string | null | undefined): string[] {
  if (!imagesStr) return [];
  try {
    return JSON.parse(imagesStr);
  } catch {
    return [];
  }
}
