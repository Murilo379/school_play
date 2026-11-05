import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BellRing,
  CalendarClock,
  CheckCheck,
  ChevronRight,
  Download,
  FileText,
  GraduationCap,
  Megaphone,
  Paperclip,
  Search,
  Sparkles,
  TriangleAlert,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { Announcement, AnnouncementCategory } from '../data/mock'
import { relativeDay, fromIso } from '../lib/date'
import { Modal, ModalHead } from '../components/Modal'
import { EmptyState } from '../components/EmptyState'

const FILTERS: { id: string; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'unread', label: 'Não lidos' },
  { id: 'Eventos', label: 'Eventos' },
  { id: 'Avisos', label: 'Avisos' },
  { id: 'Pedagógico', label: 'Pedagógico' },
]

const CATEGORY_TONE: Record<
  AnnouncementCategory,
  { className: string; icon: React.ReactNode }
> = {
  Eventos: { className: 'notice-card__icon--blue', icon: <CalendarClock size={18} /> },
  Avisos: { className: 'notice-card__icon--rose', icon: <Megaphone size={18} /> },
  Pedagógico: { className: 'notice-card__icon--amber', icon: <GraduationCap size={18} /> },
  Urgente: { className: '', icon: <TriangleAlert size={18} /> },
}

export function Comunicados() {
  const navigate = useNavigate()
  const {
    announcements,
    unreadAnnouncements,
    markAnnouncementRead,
    markAllAnnouncementsRead,
  } = useApp()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState<Announcement | null>(null)

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return announcements.filter((announcement) => {
      if (filter === 'unread' && !announcement.unread) return false
      if (filter !== 'all' && filter !== 'unread' && announcement.category !== filter) return false
      if (!term) return true
      return (
        announcement.title.toLowerCase().includes(term) ||
        announcement.excerpt.toLowerCase().includes(term) ||
        announcement.author.toLowerCase().includes(term)
      )
    })
  }, [announcements, query, filter])

  const categoryStats = useMemo(() => {
    const map = new Map<string, number>()
    announcements.forEach((announcement) => {
      map.set(announcement.category, (map.get(announcement.category) ?? 0) + 1)
    })
    return [...map.entries()]
  }, [announcements])

  function openAnnouncement(announcement: Announcement) {
    setSelected(announcement)
    markAnnouncementRead(announcement.id)
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">
            <i className="eyebrow-dot" /> Comunicação oficial
          </span>
          <h1 className="page-head__title">
            Comunicados e <em>recados</em>
          </h1>
          <p className="page-head__sub">
            Tudo o que a escola publica: avisos, convites, materiais e orientações pedagógicas.
            Fica guardado aqui para você consultar quando quiser.
          </p>
        </div>
        <div className="page-head__actions">
          {unreadAnnouncements > 0 ? (
            <button className="btn btn--soft" onClick={markAllAnnouncementsRead}>
              <CheckCheck size={14} />
              Marcar todos como lidos
            </button>
          ) : null}
        </div>
      </header>

      <div className="notices-layout">
        <div>
          <div className="notices-toolbar">
            <div className="notices-search">
              <Search size={14} />
              <input
                className="input"
                placeholder="Buscar comunicados…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Buscar comunicados"
              />
            </div>
            <div className="tasks-toolbar__chips">
              {FILTERS.map((item) => (
                <button
                  key={item.id}
                  className={`chip ${filter === item.id ? 'chip--active' : ''}`}
                  onClick={() => setFilter(item.id)}
                >
                  {item.label}
                  {item.id === 'unread' && unreadAnnouncements > 0 ? ` ${unreadAnnouncements}` : ''}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="card">
              <EmptyState
                icon={<Megaphone size={22} />}
                title="Nenhum comunicado encontrado"
                description="Tente outro filtro ou busque por outro termo."
              />
            </div>
          ) : (
            <div className="notice-list">
              {filtered.map((announcement) => {
                const tone = CATEGORY_TONE[announcement.category]
                return (
                  <button
                    key={announcement.id}
                    className={`notice-card ${announcement.unread ? 'notice-card--unread' : ''}`}
                    onClick={() => openAnnouncement(announcement)}
                  >
                    <span className={`notice-card__icon ${tone.className}`}>{tone.icon}</span>
                    <span className="notice-card__body">
                      <span className="notice-card__top">
                        {announcement.unread ? <i className="unread-dot" /> : null}
                        <span className="notice-card__title">{announcement.title}</span>
                      </span>
                      <span className="notice-card__excerpt">{announcement.excerpt}</span>
                      <span className="notice-card__meta">
                        <span className="chip chip--purple">{announcement.category}</span>
                        <span>
                          <FileText size={10} /> {announcement.author}
                        </span>
                        <span>
                          <BellRing size={10} /> {relativeDay(fromIso(announcement.date))}
                        </span>
                        {announcement.attachment ? (
                          <span>
                            <Paperclip size={10} /> anexo
                          </span>
                        ) : null}
                      </span>
                    </span>
                    <ChevronRight size={16} className="notice-card__chevron" />
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <aside className="notice-side">
          <section className="card unread-panel">
            <p className="eyebrow">Caixa de entrada</p>
            <p className="unread-panel__number">
              {unreadAnnouncements} <span>não lidos</span>
            </p>
            <p className="small muted" style={{ marginTop: 6 }}>
              Recados importantes aparecem com um pontinho roxo. Assim nada passa batido.
            </p>

            <div className="category-bars">
              {categoryStats.map(([category, total]) => {
                const percent = Math.round((total / announcements.length) * 100)
                return (
                  <div key={category}>
                    <div className="category-bar__head">
                      <span>{category}</span>
                      <span>{total}</span>
                    </div>
                    <div className="progress">
                      <span style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="contact-card">
            <span className="icon-tile" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}>
              <Sparkles size={16} />
            </span>
            <h4>Alguma dúvida sobre um recado?</h4>
            <p>Fale direto com a coordenação. O canal de mensagens é o caminho mais rápido.</p>
            <button className="btn btn--white" onClick={() => navigate('/mensagens')}>
              Abrir mensagens
            </button>
          </section>
        </aside>
      </div>

      <Modal open={selected !== null} onClose={() => setSelected(null)} titleId="notice-detail-title">
        {selected ? (
          <>
            <ModalHead
              eyebrow={
                <>
                  <span className="chip chip--purple">{selected.category}</span>
                  {!selected.unread ? (
                    <span className="tiny muted">
                      <CheckCheck size={11} style={{ display: 'inline' }} /> lido
                    </span>
                  ) : null}
                </>
              }
              title={selected.title}
              sub={`${selected.author} · ${relativeDay(fromIso(selected.date))}`}
              titleId="notice-detail-title"
            />
            <div className="modal__body">
              <div className="notice-detail__meta">
                <span className="chip chip--blue">{selected.category}</span>
                <span>Publicado pela {selected.author}</span>
                <span>·</span>
                <span>{fromIso(selected.date).toLocaleDateString('pt-BR', { dateStyle: 'long' })}</span>
              </div>

              <div className="notice-detail__body">
                {selected.body.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              {selected.attachment ? (
                <div className="attachment-row">
                  <span className="attachment-row__icon">
                    <Paperclip size={14} />
                  </span>
                  <span className="attachment-row__name">{selected.attachment}</span>
                  <span className="attachment-row__meta">PDF · 240 KB</span>
                  <button className="btn btn--soft btn--sm">
                    <Download size={12} /> Baixar
                  </button>
                </div>
              ) : null}
            </div>
            <div className="modal__footer">
              <button className="btn btn--soft" onClick={() => setSelected(null)}>
                Fechar
              </button>
              <button
                className="btn btn--primary"
                onClick={() => {
                  setSelected(null)
                  navigate('/mensagens')
                }}
              >
                Falar com a coordenação
              </button>
            </div>
          </>
        ) : null}
      </Modal>
    </div>
  )
}
