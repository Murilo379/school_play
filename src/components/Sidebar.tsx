import { NavLink, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  CalendarDays,
  CalendarRange,
  ChevronRight,
  HeartHandshake,
  Home,
  ListChecks,
  Megaphone,
  MessageCircle,
  UserRound,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { school } from '../data/mock'
import { Brand } from './Brand'

type SidebarProps = {
  open: boolean
  onClose: () => void
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const navigate = useNavigate()
  const { guardian, pendingTasks, unreadAnnouncements, unreadMessages } = useApp()

  const groups = [
    {
      label: 'Principal',
      items: [
        { to: '/inicio', label: 'Início', icon: Home },
        { to: '/agenda', label: 'Agenda', icon: CalendarDays },
        {
          to: '/tarefas',
          label: 'Tarefas',
          icon: ListChecks,
          badge: pendingTasks.length || undefined,
        },
        {
          to: '/comunicados',
          label: 'Comunicados',
          icon: Megaphone,
          badge: unreadAnnouncements || undefined,
        },
        {
          to: '/mensagens',
          label: 'Mensagens',
          icon: MessageCircle,
          badge: unreadMessages || undefined,
        },
      ],
    },
    {
      label: 'Acompanhamento',
      items: [
        { to: '/calendario', label: 'Calendário', icon: CalendarRange },
        { to: '/desempenho', label: 'Desempenho', icon: BarChart3 },
      ],
    },
    {
      label: 'Conta',
      items: [{ to: '/perfil', label: 'Meu perfil', icon: UserRound }],
    },
  ]

  return (
    <aside className={`sidebar ${open ? 'sidebar--open' : ''}`} aria-label="Navegação principal">
      <Brand />

      <div className="school-pill">
        <span className="school-pill__mark">CA</span>
        <span className="stack" style={{ gap: 1, minWidth: 0 }}>
          <span className="school-pill__name">{school.name}</span>
          <span className="school-pill__meta">
            <i className="dot" style={{ width: 5, height: 5 }} />
            Ano letivo {school.year}
          </span>
        </span>
      </div>

      <nav className="nav">
        {groups.map((group) => (
          <div className="nav-group" key={group.label}>
            <p className="nav-group__label">{group.label}</p>
            {group.items.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
                >
                  <Icon />
                  <span>{item.label}</span>
                  {'badge' in item && item.badge ? (
                    <span className="nav-link__badge">{item.badge}</span>
                  ) : null}
                </NavLink>
              )
            })}
          </div>
        ))}
      </nav>

      <div className="support-card">
        <span className="support-card__icon">
          <HeartHandshake size={16} />
        </span>
        <h4>Precisa de uma mãozinha?</h4>
        <p>Nossa equipe responde em até 1 dia útil pelo canal de mensagens.</p>
        <button
          className="btn btn--white"
          onClick={() => {
            navigate('/mensagens')
            onClose()
          }}
        >
          Falar com a escola
        </button>
      </div>

      <button className="sidebar-user" onClick={() => navigate('/perfil')}>
        <span className="avatar avatar--purple">{guardian.initials}</span>
        <span className="sidebar-user__text">
          <span className="sidebar-user__name">{guardian.name}</span>
          <span className="sidebar-user__role">{guardian.role}</span>
        </span>
        <ChevronRight size={14} className="sidebar-user__chevron" />
      </button>
    </aside>
  )
}
