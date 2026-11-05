import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  CalendarRange,
  Home,
  ListChecks,
  Megaphone,
  MessageCircle,
  Search,
  UserRound,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { calendarEvents } from '../data/mock'
import { formatShortDate, fromIso } from '../lib/date'

type PaletteItem = {
  id: string
  group: string
  title: string
  meta: string
  icon: React.ReactNode
  action: () => void
}

type CommandPaletteProps = {
  open: boolean
  onClose: () => void
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate()
  const { tasks, announcements } = useApp()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIndex(0)
      window.setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [open])

  const items = useMemo<PaletteItem[]>(() => {
    const pages: PaletteItem[] = [
      {
        id: 'page-inicio',
        group: 'Ir para',
        title: 'Início',
        meta: 'Resumo do dia e avisos da escola',
        icon: <Home size={15} />,
        action: () => navigate('/inicio'),
      },
      {
        id: 'page-agenda',
        group: 'Ir para',
        title: 'Agenda',
        meta: 'Aulas e rotina da semana',
        icon: <CalendarDays size={15} />,
        action: () => navigate('/agenda'),
      },
      {
        id: 'page-tarefas',
        group: 'Ir para',
        title: 'Tarefas',
        meta: 'Atividades para entregar',
        icon: <ListChecks size={15} />,
        action: () => navigate('/tarefas'),
      },
      {
        id: 'page-comunicados',
        group: 'Ir para',
        title: 'Comunicados',
        meta: 'Recados e avisos da escola',
        icon: <Megaphone size={15} />,
        action: () => navigate('/comunicados'),
      },
      {
        id: 'page-mensagens',
        group: 'Ir para',
        title: 'Mensagens',
        meta: 'Conversas com professores',
        icon: <MessageCircle size={15} />,
        action: () => navigate('/mensagens'),
      },
      {
        id: 'page-calendario',
        group: 'Ir para',
        title: 'Calendário',
        meta: 'Eventos do mês',
        icon: <CalendarRange size={15} />,
        action: () => navigate('/calendario'),
      },
      {
        id: 'page-desempenho',
        group: 'Ir para',
        title: 'Desempenho',
        meta: 'Notas e frequência',
        icon: <BarChart3 size={15} />,
        action: () => navigate('/desempenho'),
      },
      {
        id: 'page-perfil',
        group: 'Ir para',
        title: 'Perfil',
        meta: 'Dados e preferências',
        icon: <UserRound size={15} />,
        action: () => navigate('/perfil'),
      },
    ]

    const taskItems: PaletteItem[] = tasks.map((task) => ({
      id: task.id,
      group: 'Tarefas',
      title: task.title,
      meta: `${task.subject} · ${task.teacher}`,
      icon: <ListChecks size={15} />,
      action: () => navigate('/tarefas'),
    }))

    const noticeItems: PaletteItem[] = announcements.map((announcement) => ({
      id: announcement.id,
      group: 'Comunicados',
      title: announcement.title,
      meta: announcement.category,
      icon: <Megaphone size={15} />,
      action: () => navigate('/comunicados'),
    }))

    const eventItems: PaletteItem[] = calendarEvents.map((event) => ({
      id: event.id,
      group: 'Eventos',
      title: event.title,
      meta: `${formatShortDate(fromIso(event.date))} · ${event.start}`,
      icon: <CalendarRange size={15} />,
      action: () => navigate('/calendario'),
    }))

    return [...pages, ...taskItems, ...noticeItems, ...eventItems]
  }, [tasks, announcements, navigate])

  const results = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return items
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(term) || item.meta.toLowerCase().includes(term),
    )
  }, [items, query])

  useEffect(() => {
    if (!open) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setActiveIndex((index) => Math.min(index + 1, results.length - 1))
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        setActiveIndex((index) => Math.max(index - 1, 0))
      }
      if (event.key === 'Enter') {
        const item = results[activeIndex]
        if (item) {
          item.action()
          onClose()
        }
      }
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, results, activeIndex, onClose])

  if (!open) return null

  const groups = results.reduce<Record<string, PaletteItem[]>>((accumulator, item) => {
    accumulator[item.group] = [...(accumulator[item.group] ?? []), item]
    return accumulator
  }, {})

  let runningIndex = -1

  return (
    <div
      className="modal-backdrop palette-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="palette" role="dialog" aria-modal="true" aria-label="Busca rápida">
        <div className="palette__search">
          <Search size={16} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
            }}
            placeholder="Buscar tarefas, comunicados, eventos…"
          />
          <span className="palette__esc">ESC</span>
        </div>

        <div className="palette__body">
          {results.length === 0 ? (
            <p className="palette__empty">Nada encontrado para “{query}”.</p>
          ) : (
            Object.entries(groups).map(([group, groupItems]) => (
              <div key={group}>
                <p className="palette__group-label">{group}</p>
                {groupItems.map((item) => {
                  runningIndex += 1
                  const index = runningIndex
                  return (
                    <button
                      key={item.id}
                      className={`palette__item ${index === activeIndex ? 'palette__item--active' : ''}`}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => {
                        item.action()
                        onClose()
                      }}
                    >
                      <span className="palette__item-icon">{item.icon}</span>
                      <span className="palette__item-text">
                        <span className="palette__item-title">{item.title}</span>
                        <span className="palette__item-meta">{item.meta}</span>
                      </span>
                      <ArrowRight size={14} />
                    </button>
                  )
                })}
              </div>
            ))
          )}
        </div>

        <div className="palette__foot">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> navegar
          </span>
          <span>
            <kbd>↵</kbd> abrir
          </span>
          <span>
            <kbd>esc</kbd> fechar
          </span>
        </div>
      </div>
    </div>
  )
}
