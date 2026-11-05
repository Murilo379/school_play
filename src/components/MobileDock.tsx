import { NavLink } from 'react-router-dom'
import { CalendarDays, Home, ListChecks, Megaphone, MessageCircle } from 'lucide-react'
import { useApp } from '../context/AppContext'

const ITEMS = [
  { to: '/inicio', label: 'Início', icon: Home, badge: undefined as number | undefined },
  { to: '/agenda', label: 'Agenda', icon: CalendarDays, badge: undefined },
  { to: '/tarefas', label: 'Tarefas', icon: ListChecks, badge: undefined },
  { to: '/comunicados', label: 'Recados', icon: Megaphone, badge: undefined },
  { to: '/mensagens', label: 'Mensagens', icon: MessageCircle, badge: undefined },
]

export function MobileDock() {
  const { pendingTasks, unreadAnnouncements, unreadMessages } = useApp()

  const badges: Record<string, number | undefined> = {
    '/tarefas': pendingTasks.length || undefined,
    '/comunicados': unreadAnnouncements || undefined,
    '/mensagens': unreadMessages || undefined,
  }

  return (
    <nav className="mobile-dock" aria-label="Navegação rápida">
      {ITEMS.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `mobile-dock__item ${isActive ? 'mobile-dock__item--active' : ''}`
            }
          >
            <Icon />
            <span>{item.label}</span>
            {badges[item.to] ? <span className="mobile-dock__badge">{badges[item.to]}</span> : null}
          </NavLink>
        )
      })}
    </nav>
  )
}
