'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = [
  { href: '/', label: 'Dashboard', icon: '⚡' },
  { href: '/produto', label: 'Produto', icon: '🚀' },
  { href: '/mercado', label: 'Mercado', icon: '🗺️' },
  { href: '/decisoes', label: 'Decisões', icon: '⚖️' },
  { href: '/conteudo', label: 'Conteúdo', icon: '📝' },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-[#1a1a1a] border-r border-[#2a2a2a] flex flex-col z-50">
      <div className="p-6 border-b border-[#2a2a2a]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#7c3aed] rounded-lg flex items-center justify-center text-sm font-bold">T</div>
          <div>
            <h1 className="font-bold text-[#f5f5f5] text-lg leading-none">Tripply</h1>
            <p className="text-[#a1a1aa] text-xs mt-0.5">Brain</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-sm font-medium ${
                    isActive
                      ? 'bg-[#7c3aed] text-white'
                      : 'text-[#a1a1aa] hover:bg-[#2a2a2a] hover:text-[#f5f5f5]'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-[#2a2a2a]">
        <p className="text-[#a1a1aa] text-xs text-center">v0.1 · Uso interno</p>
      </div>
    </aside>
  )
}
