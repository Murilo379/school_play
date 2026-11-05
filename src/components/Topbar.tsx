import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Bell, CalendarRange, Check, ChevronDown, Menu, Search } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useClickOutside } from '../lib/useClickOutside'
import { formatLongDate } from '../lib/date'

const PAGE_TITLES: Record<string, string> = {
  '/inicio': 'Início',
  '/agenda': 'Agenda',
  '/tarefas': 'Tarefas',
  '/comunicados': 'Comunicados',
  '/mensagens': 'Mensagens',
  '/calendario': 'Calendário',
  '/desempenho': 'Desempenho',
  '/perfil': 'Meu perfil',
}

type TopbarProps = {
  onMenu: () => void
  onSearch: () => void
}

export function Topbar({ onMenu, onSearch }: TopbarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const {
    children: schoolChildren,
    selectedChild,
    selectChild,
    notifications,
    unreadNotifications,
    markNotificationsRead,
  } = useApp()

  const [childOpen, setChildOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)

  const childRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)

  useClickOutside(childRef, () => setChildOpen(false), childOpen)
  useClickOutside(notifRef, () => setNotifOpen(false), notifOpen)

  const title = PAGE_TITLES[location.pathname] ?? 'Schoolplay'

  return (
    <header className="topbar">
      <button className="mobile-menu" onClick={onMenu} aria-label="Abrir menu">
        <Menu size={18} />
      </button>

      <div className="topbar__heading">
        <p className="topbar__title">{title}</p>
        <p className="topbar__date">
          <CalendarRange size={11} />
          {formatLongDate(new Date())}
        </p>
      </div>

      <div className="topbar__actions">
        <button className="search-trigger" onClick={onSearch} aria-label="Buscar">
          <Search size={15} />
          <span>Buscar</span>
          <kbd>⌘K</kbd>
        </button>

        <div className="child-switcher" ref={childRef}>
          <button
            className="child-switcher__trigger"
            onClick={() => {
              setChildOpen((value) => !value)
              setNotifOpen(false)
            }}
            aria-expanded={childOpen}
            aria-haspopup="menu"
          >
            <span className={`avatar avatar--sm avatar--${selectedChild.tone}`}>
              {selectedChild.initials}
            </span>
            <span className="child-switcher__who">
              <span className="child-switcher__label">Acompanhando</span>
              <span className="child-switcher__name">{selectedChild.firstName}</span>
            </span>
            <ChevronDown size={14} />
          </button>

          {childOpen ? (
            <div className="popover child-popover" role="menu">
              <div className="popover__head">
                <span className="popover__title">Alunos</span>
                <span className="tiny muted">2 vinculados</span>
              </div>
              <div className="popover__body">
                {schoolChildren.map((child) => (
                  <button
                    key={child.id}
                    className={`popover__item ${child.id === selectedChild.id ? 'popover__item--active' : ''}`}
                    onClick={() => {
                      selectChild(child.id)
                      setChildOpen(false)
                    }}
                    role="menuitem"
                  >
                    <span className={`avatar avatar--sm avatar--${child.tone}`}>
                      {child.initials}
                    </span>
                    <span>
                      <span className="popover__item-name">{child.name}</span>
                      <span className="popover__item-meta">
                        {child.grade} {child.className} · {child.shift}
                      </span>
                    </span>
                    {child.id === selectedChild.id ? (
                      <Check size={14} style={{ marginLeft: 'auto', color: 'var(--purple-600)' }} />
                    ) : null}
                  </button>
                ))}
              </div>
              <div className="popover__foot">
                <Link className="popover__item" to="/perfil" onClick={() => setChildOpen(false)}>
                  <span className="icon-tile icon-tile--blue" style={{ width: 30, height: 30 }}>
                    <UserPlusIcon />
                  </span>
                  <span>
                    <span className="popover__item-name">Gerenciar alunos</span>
                    <span className="popover__item-meta">Vincular ou remover</span>
                  </span>
                </Link>
              </div>
            </div>
          ) : null}
        </div>

        <div ref={notifRef} style={{ position: 'relative' }}>
          <button
            className="quick-btn"
            onClick={() => {
              setNotifOpen((value) => !value)
              setChildOpen(false)
            }}
            aria-label="Notificações"
            aria-expanded={notifOpen}
          >
            <Bell size={16} />
            {unreadNotifications > 0 ? <span className="quick-btn__dot" /> : null}
          </button>

          {notifOpen ? (
            <div className="popover notif-popover">
              <div className="popover__head">
                <span className="popover__title">Notificações</span>
                {unreadNotifications > 0 ? (
                  <button
                    className="text-link"
                    onClick={() => {
                      markNotificationsRead()
                      navigate('/comunicados')
                      setNotifOpen(false)
                    }}
                  >
                    Ver comunicados
                  </button>
                ) : null}
              </div>
              <div className="notif-list">
                {notifications.map((notification) => (
                  <button
                    key={notification.id}
                    className={`notif-item ${notification.read ? 'notif-item--read' : ''}`}
                    onClick={() => {
                      markNotificationsRead()
                      navigate('/comunicados')
                      setNotifOpen(false)
                    }}
                  >
                    <span className={`notif-item__icon notif-item__icon--${notification.tone}`}>
                      <Bell size={14} />
                    </span>
                    <span>
                      <span className="notif-item__title">{notification.title}</span>
                      <span className="notif-item__desc">{notification.description}</span>
                      <span className="notif-item__time">{notification.time}</span>
                    </span>
                  </button>
                ))}
              </div>
              <div className="popover__foot">
                <button
                  className="popover__item"
                  onClick={() => {
                    markNotificationsRead()
                    setNotifOpen(false)
                  }}
                >
                  <span className="popover__item-name">
                    Marcar todas como lidas
                  </span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}

function UserPlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M19 8v6M22 11h-6" />
    </svg>
  )
}
