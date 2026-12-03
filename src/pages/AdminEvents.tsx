import { useMemo, useState } from 'react'
import {
  Calendar,
  CalendarX,
  ChevronLeft,
  ChevronRight,
  Delete,
  Edit,
  Folder,
  Loader2,
  Moon,
  Save,
  Search,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import {
  calendarEvents,
  type CalendarEvent,
  type UserRole,
} from '../data/mock'
import { addMonths, capitalizeFirst, formatMonthYear, isoDate } from '../lib/date'

const CATEGORY_STYLES: Record<string, {
  class: string
  rail: string
  dot: string
}> = {
  Evento: {
    class: 'cal-event--amber',
    rail: 'cal-event-card__rail--amber',
    dot: 'legend__dot--amber',
  },
  Reunião: {
    class: 'cal-event--blue',
    rail: 'cal-event-card__rail--blue',
    dot: 'legend__dot--blue',
  },
  Avaliação: {
    class: 'cal-event--amber',
    rail: 'cal-event-card__rail--amber',
    dot: 'legend__dot--amber',
  },
  Entrega: {
    class: 'cal-event--green',
    rail: 'cal-event-card__rail--green',
    dot: 'legend__dot--green',
  },
}

// Tipos para formulário de evento
type FormMode = 'create' | 'edit'

export function AdminEvents() {
  const { userRole, pushToast, logout } = useApp()

  // Verifica se o usuário tem perfil de professor/admin
  if (userRole !== 'professor' && userRole !== 'admin') {
    return null // ou poderia redirect
  }

  const [cursor, setCursor] = useState(() => new Date())
  const [selected, setSelected] = useState(() => startOfDay(new Date()))
  const [mode, setMode] = useState<FormMode>('create')
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null)
  const [formTitle, setFormTitle] = useState('')
  const [formCategory, setFormCategory] = useState<'Evento' | 'Reunião' | 'Avaliação' | 'Entrega'>('Evento')
  const [formDate, setFormDate] = useState(isoDate(new Date()))
  const [formStart, setFormStart] = useState('08:00')
  const [formEnd, setFormEnd] = useState('09:00')
  const [formLocation, setFormLocation] = useState('')
  const [formDescription, setFormDescription] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const days = useMemo(() => {
    // Simples grid do mês atual
    const firstDay = new Date(cursor.getFullYear(), cursor.getMonth(), 1)
    const lastDay = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0)
    const days: Date[] = []
    const startOffset = firstDay.getDay() // 0 = dom, 1 = seg, etc.
    const paddingDays = startOffset === 0 ? 6 : startOffset - 1

    // Days do mês anterior para preencher
    const prevMonthLastDay = new Date(cursor.getFullYear(), cursor.getMonth(), 0).getDate()
    for (let i = paddingDays; i > 0; i--) {
      days.push(new Date(cursor.getFullYear(), cursor.getMonth() - 1, prevMonthLastDay - i + 1))
    }
    for (let i = 1; i <= lastDay; i++) {
      days.push(new Date(cursor.getFullYear(), cursor.getMonth(), i))
    }
    // Days do mês seguinte para completar
    const totalNeeded = 42 - days.length // 6 semanas * 7 dias
    for (let i = 1; i <= totalNeeded; i++) {
      days.push(new Date(cursor.getFullYear(), cursor.getMonth() + 1, i))
    }
    return days
  }, [cursor])

  const filteredEvents = useMemo(() => {
    return calendarEvents.filter((event) => {
      const matchesDate = !formDate || event.date === formDate
      const matchesCategory = !formCategory || event.category === formCategory
      const matchesSearch = !searchTerm ||
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.location.toLowerCase().includes(searchTerm.toLowerCase())
      return matchesDate && matchesCategory && matchesSearch
    })
  }, [formDate, formCategory, searchTerm])

  const eventsOfDay = useMemo(() => {
    return calendarEvents.filter((event) => event.date === isoDate(selected)).sort(
      (a, b) => a.start.localeCompare(b.start),
    )
  }, [selected])

  // Abrir formulário de criação
  const openCreate = () => {
    setMode('create')
    setFormTitle('')
    setFormCategory('Evento')
    setFormDate(isoDate(new Date()))
    setFormStart('08:00')
    setFormEnd('09:00')
    setFormLocation('')
    setFormDescription('')
  }

  // Abrir formulário de edição
  const openEdit = (event: CalendarEvent) => {
    setMode('edit')
    setEditingEvent(event)
    setFormTitle(event.title)
    setFormCategory(event.category)
    setFormDate(event.date)
    setFormStart(event.start)
    setFormEnd(event.end || '09:00')
    setFormLocation(event.location || '')
    setFormDescription(event.body?.[0] || '')
  }

  // Fechar formulário
  const closeForm = () => {
    setMode('create')
    setEditingEvent(null)
  }

  // Salvar evento (criar ou editar)
  const saveEvent = async () => {
    if (!formTitle.trim()) {
      pushToast('Título é obrigatório.', 'error')
      return
    }

    setIsLoading(true)
    
    const newEvent: CalendarEvent = {
      id: editingEvent?.id || `event-${Date.now()}`,
      title: formTitle,
      date: formDate,
      start: formStart,
      end: formEnd,
      location: formLocation,
      category: formCategory,
      description: formDescription.split('\n') || [],
    }

    // Se estiver editando, substituir o evento existente
    if (editingEvent) {
      // Substituir no array (em um sistema real, seria PUT API)
      const index = calendarEvents.findIndex((e) => e.id === editingEvent.id)
      if (index !== -1) {
        calendarEvents[index] = newEvent
      }
      pushToast('Evento atualizado com sucesso!', 'success')
    } else {
      // Adicionar novo evento
      calendarEvents.push(newEvent)
      pushToast('Evento criado com sucesso!', 'success')
    }

    setIsLoading(false)
    closeForm()
  }

  // Excluir evento
  const deleteEvent = (eventId: string) => {
    if (confirm('Tem certeza que deseja excluir este evento?')) {
      const index = calendarEvents.findIndex((e) => e.id === eventId)
      if (index !== -1) {
        calendarEvents.splice(index, 1)
        pushToast('Evento excluído com sucesso!', 'success')
      }
    }
    closeForm()
  }

  // Navegar mês
  const moveMonth = (direction: number) => {
    const next = addMonths(cursor, direction)
    setCursor(next)
    setSelected(startOfDay(next))
  }

  return (
    <div className="page">
      {/* Header with logout button for professor */}
      <header className="page-head">
        <div>
          <span className="eyebrow">
            <i className="eyebrow-dot" />{' '}
            {userRole === 'professor' ? 'Prof.' : 'Admin'}
          </span>
          <h1 className="page-head__title">
            Administração de Eventos
          </h1>
          <p className="page-head__sub">
            Gerencie o calendário escolar: criar, editar e excluir eventos
          </p>
        </div>
        <div className="page-head__actions">
          <button
            className="btn btn--soft"
            onClick={() => setCursor(new Date())}
            title="Ver mês atual"
          >
            Hoje
          </button>
          {/* Botão de logout apenas para professor */}
          {userRole === 'professor' && (
            <button
              className="btn btn--danger"
              onClick={logout}
              title="Sair do perfil de professor"
            >
              <i className="log-out" /> Sair
            </button>
          )}
        </div>
      </header>

      <div className="admin-layout">
        {/* Painel lateral esquerdo - Formulário */}
        <div className="admin-sidebar">
          {mode === 'create' ? (
            <section className="card create-event-card">
              <h3>Criar Novo Evento</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  saveEvent()
                }}
              >
                <div className="form-group">
                  <label htmlFor="event-title">Título</label>
                  <input
                    id="event-title"
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    required
                    placeholder="Ex: Reunião de pais..."
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="event-category">Categoria</label>
                  <select
                    id="event-category"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                  >
                    <option value="Evento">Evento</option>
                    <option value="Reunião">Reunião</option>
                    <option value="Avaliação">Avaliação</option>
                    <option value="Entrega">Entrega</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="event-date">Data</label>
                  <input
                    id="event-date"
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="event-start">Hora início</label>
                  <input
                    id="event-start"
                    type="time"
                    value={formStart}
                    onChange={(e) => setFormStart(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="event-end">Hora fim</label>
                  <input
                    id="event-end"
                    type="time"
                    value={formEnd}
                    onChange={(e) => setFormEnd(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="event-local">Local</label>
                  <input
                    id="event-local"
                    type="text"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    placeholder="Ex: Auditório, Quadra, Sala 01"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="event-desc">Descrição</label>
                  <textarea
                    id="event-desc"
                    rows={3}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Detalhes adicionais sobre o evento..."
                  ></textarea>
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn--primary">
                    <i className={mode === 'create' ? 'Save' : 'Save'} /> {mode === 'create' ? 'Criar Evento' : 'Atualizar'}
                  </button>
                  <button
                    type="button"
                    className="btn btn--soft"
                    onClick={closeForm}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </section>
          ) : mode === 'edit' && (
            <section className="card create-event-card">
              <h3>Editar Evento</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  saveEvent()
                }}
              >
                <input
                  type="hidden"
                  value={editingEvent?.id || ''}
                  name="event-id"
                />
                <div className="form-group">
                  <label htmlFor="event-title">Título</label>
                  <input
                    id="event-title"
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="event-category">Categoria</label>
                  <select
                    id="event-category"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                  >
                    <option value="Evento">Evento</option>
                    <option value="Reunião">Reunião</option>
                    <option value="Avaliação">Avaliação</option>
                    <option value="Entrega">Entrega</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="event-date">Data</label>
                  <input
                    id="event-date"
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="event-start">Hora início</label>
                  <input
                    id="event-start"
                    type="time"
                    value={formStart}
                    onChange={(e) => setFormStart(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="event-end">Hora fim</label>
                  <input
                    id="event-end"
                    type="time"
                    value={formEnd}
                    onChange={(e) => setFormEnd(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="event-local">Local</label>
                  <input
                    id="event-local"
                    type="text"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    placeholder={editingEvent?.location || ''}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="event-desc">Descrição</label>
                  <textarea
                    id="event-desc"
                    rows={3}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                  ></textarea>
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn--primary">
                    <i className="Save" /> Atualizar Evento
                  </button>
                  <button
                    type="button"
                    className="btn btn--soft"
                    onClick={closeForm}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Área de estatísticas/resumo */}
          {mode === 'create' && (
            <section className="card stats-summary">
              <h3>Resumo do Mês</h3>
              <p>{calendarEvents.length} eventos no calendário</p>
              <p>
                {calendarEvents.filter((e) => e.category === 'Evento').length} Eventos
              </p>
              <p>
                {calendarEvents.filter((e) => e.category === 'Reunião').length} Reuniões
              </p>
              <p>
                {calendarEvents.filter((e) => e.category === 'Avaliação').length} Avaliações
              </p>
              <p>
                {calendarEvents.filter((e) => e.category === 'Entrega').length} Entregas
              </p>
            </section>
          )}
        </div>

        {/* Painel central - Calendário e lista de eventos */}
        <div className="admin-main">
          {/* Barra de ferramentas */}
          <div className="toolbar">
            <button
              className="btn btn--icon"
              onClick={openCreate}
              title="Criar novo evento"
            >
              <i className="Folder" /> Novo
            </button>
            <button
              className="btn btn--icon"
              onClick={openEdit}
              title="Editar evento selecionado"
              disabled={!editingEvent}
            >
              <i className="Edit" /> Editar
            </button>
            <button
              className="btn btn--icon btn--danger"
              onClick={() => {
                if (editingEvent) {
                  if (confirm('Tem certeza que deseja excluir este evento?')) {
                    deleteEvent(editingEvent.id)
                  }
                }
              }}
              title="Excluir evento"
              disabled={!editingEvent}
            >
              <i className="Delete" /> Excluir
            </button>
          </div>

          {/* Calendário de navegação */}
          <section className="card calendar-card">
            <div className="calendar-head">
              <h2 className="calendar-title">
                {formatMonthYear(cursor)}
                <span>
                  {filteredEvents.length} {filteredEvents.length === 1 ? 'evento' : 'eventos'} no mês
                </span>
              </h2>
              <div className="calendar-nav">
                <button
                  className="btn btn--icon"
                  onClick={() => moveMonth(-1)}
                  aria-label="Mês anterior"
                >
                  <ChevronLeft size={15} />
                </button>
                <button className="btn btn--icon" onClick={() => moveMonth(1)} aria-label="Próximo mês">
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>

            <div className="calendar-weekdays">
              {['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'].map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>

            <div className="calendar-grid">
              {days.map((day) => {
                const key = isoDate(day)
                const dayEvents = calendarEvents.filter((event) => event.date === key)
                const isToday = key === isoDate(new Date())
                const isSelected = key === isoDate(selected)
                const hasEvents = dayEvents.length > 0

                return (
                  <button
                    key={key}
                    className={[
                      'cal-day',
                      !isToday ? 'cal-day--outside' : '',
                      isToday ? 'cal-day--today' : '',
                      isSelected ? 'cal-day--selected' : '',
                      hasEvents ? 'cal-day--has-events' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => setSelected(day)}
                  >
                    <span className="cal-day__number">
                      {day.getDate()}
                      {isToday && ' · hoje'}
                    </span>
                    <span className="cal-day__events">
                      {dayEvents
                        .filter((event) =>
                          searchTerm
                            ? event.title.toLowerCase().includes(searchTerm.toLowerCase())
                            : true,
                        )
                        .slice(0, 3)
                        .map((event) => (
                          <span
                            key={event.id}
                            className={`cal-event ${CATEGORY_STYLES[event.category].class}`}
                          >
                            {event.start}
                          </span>
                        ))}
                      {dayEvents.length > 3 ? (
                        <span className="cal-day__more">+{dayEvents.length - 3}</span>
                      ) : null}
                    </span>
                    <span className="cal-day__dot" />
                  </button>
                )
              })}
            </div>
          </section>

          {/* Lado direito - Detalhes do dia selecionado e lista */}
          <div className="admin-side">
            {/* Detalhes do dia */}
            <section className="card selected-day">
              <div className="selected-day__head">
                <p className="selected-day__date">
                  {selected.toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: 'long',
                  })}
                </p>
                <p className="selected-day__weekday">
                  {capitalizeFirst(
                    selected.toLocaleDateString('pt-BR', { weekday: 'long' }),
                  )}
                  {isoDate(selected) === isoDate(new Date()) ? ' · hoje' : ''}
                </p>
              </div>

              {eventsOfDay.length === 0 ? (
                <div className="empty-state-small">
                  <i className="CalendarX" /> Nenhum evento neste dia
                </div>
              ) : (
                eventsOfDay.map((event) => (
                  <div
                    key={event.id}
                    className="event-item"
                    onClick={() => openEdit(event)}
                  >
                    <span className={`event-rail ${CATEGORY_STYLES[event.category].rail}`} />
                    <div className="event-content">
                      <span className="event-title">{event.title}</span>
                      <span className="event-meta">
                        <Clock size={9} /> {event.start}
                        {event.end ? ` — ${event.end}` : ''}
                        <MapPin size={9} /> {event.location}
                        <span className="chip chip--purple">{event.category}</span>
                      </span>
                    </div>
                  </div>
                ))
              )}
            </section>

            {/* Lista de eventos filtrados */}
            <section className="card event-list">
              <div className="section-head">
                <div>
                  <h3>Eventos ({filteredEvents.length})</h3>
                  <p>Filtrados para o mês atual</p>
                </div>
                <div className="search-box">
                  <input
                    type="text"
                    placeholder="Buscar eventos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <i className="Search" />
                </div>
              </div>

              {filteredEvents.length === 0 ? (
                <p className="empty-list">Nenhum evento encontrado com esses critérios.</p>
              ) : (
                <ul>
                  {filteredEvents.map((event) => (
                    <li key={event.id} className="event-list-item">
                      <span className={`list-rail ${CATEGORY_STYLES[event.category].rail}`} />
                      <div className="list-content">
                        <span className="list-title">{event.title}</span>
                        <span className="list-meta">
                          <Clock size={8} /> {event.start}
                          {event.end ? ` — ${event.end}` : ''}
                          <MapPin size={8} /> {event.location}
                          <span className="list-category chip chip--purple">{event.category}</span>
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}