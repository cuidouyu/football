import Link from 'next/link';
import { Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-dark-300 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pitch-400 to-pitch-600 flex items-center justify-center">
                <span className="text-white font-bold text-sm">F</span>
              </div>
              <span className="text-lg font-bold gradient-text">校园足球</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              发现你身边的足球故事，记录每一段热血青春。
              为校园足球爱好者打造的展示平台。
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">快速链接</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/teams" className="text-gray-400 hover:text-pitch-400 transition-colors text-sm">
                  校队列表
                </Link>
              </li>
              <li>
                <Link href="/teams/new" className="text-gray-400 hover:text-pitch-400 transition-colors text-sm">
                  创建校队
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-gray-400 hover:text-pitch-400 transition-colors text-sm">
                  登录
                </Link>
              </li>
            </ul>
          </div>

          {/* About */}
          <div>
            <h3 className="text-white font-semibold mb-4">关于</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              这是一个为中学生打造的校园足球社区，
              让每一个热爱足球的人都能找到归属。
            </p>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-800 text-center">
          <p className="text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} 校园足球. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
