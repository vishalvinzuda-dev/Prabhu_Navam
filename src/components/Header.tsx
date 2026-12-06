import { motion } from 'framer-motion'

interface HeaderProps {
  onNavigate?: (targetId: string) => void
}

const NAV_LINKS = [
  { label: 'Overview', href: '#overview' },
  { label: 'Elevation', href: '#elevation' },
]

export function Header({ onNavigate }: HeaderProps) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!onNavigate) return
    e.preventDefault()
    onNavigate(href)
  }

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-zinc-950/65 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <a
          href="#overview"
          onClick={(e) => handleClick(e, '#overview')}
          aria-label="Prabhu Navam Home"
          className="flex items-center"
        >
          <img
            src="/LOGO.svg"
            alt="Prabhu Navam"
            className="h-11 w-auto object-contain"
          />
        </a>

        <nav aria-label="Primary" className="flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleClick(e, link.href)}
              className="text-xs font-medium tracking-[0.18em] text-zinc-300 uppercase transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </motion.header>
  )
}
