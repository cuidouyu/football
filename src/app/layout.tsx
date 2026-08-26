import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/Providers';

export const metadata: Metadata = {
  title: '校园足球 - 发现你身边的足球故事',
  description: '校园足球校队展示平台，查看各个学校的校队活动、队员介绍和比赛动态',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-dark antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
