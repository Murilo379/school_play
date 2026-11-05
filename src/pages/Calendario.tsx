import { useMemo, useState } from 'react'
import {
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { calendarEvents, type CalendarEvent } from '../data/mock'
import { addMonths, capitalizeFirst, formatMonthYear, getMonthGrid, isoDate, startOfDay } from '../lib/date'
import { EmptyState } from '../components/EmptyState'

const CATEGORY_CLASS: Record<string, string> = {
  Evento: '',
  Reunião: 'cal-event--blue',
  Avaliação: 'cal-event--amber',
  Entrega: 'cal-event--green',
}

const CATEGORY_RAIL: Record<string, string> = {
  Evento: '',
  Reunião: 'cal-event-card__rail--blue',
  Avaliação: 'cal-event-card__rail--amber',
  Entrega: 'cal-event-card__rail--green',
}

const CATEGORY_DOT: Record<string, string> = {
  Evento: '',
  Reunião: 'legend__dot--blue',
  Avaliação: 'legend__dot--amber',
  Entrega: 'legend__dot--green',
}

export function Calendario() {
  const { pushToast, selectedChild } = useApp()
  const [cursor, setCursor] = useState(() => new Date())
  const [selected, setSelected] = useState(() => startOfDay(new Date()))

  const days = useMemo(() => getMonthGrid(cursor), [cursor])

  const eventsOfDay = useMemo(
    () =>
      calendarEvents
        .filter((event) => event.date === isoDate(selected))
        .sort((a, b) => a.start.localeCompare(b.start)),
    [selected],
  )

  const monthEvents = useMemo(
    () =>
      calendarEvents.filter((event) => {
        const date = new Date(`${event.date}T00:00:00`)
        return (
          date.getMonth() === cursor.getMonth() && date.getFullYear() === cursor.getFullYear()
        )
      }),
    [cursor],
  )

  function moveMonth(direction: number) {
    const next = addMonths(cursor, direction)
    setCursor(next)
    setSelected(startOfDay(next))
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">
            <i className="eyebrow-dot" /> {selectedChild.grade} {selectedChild.className}
          </span>
          <h1 className="page-head__title">
            Calendário <em>escolar</em>
          </h1>
          <p className="page-head__sub">
            Reuniões, passeios, feiras e avaliações da escola em um só calendário — para a
            família não perder nenhum prazo.
          </p>
        </div>
        <div className="page-head__actions">
          <button
            className="btn btn--soft"
            onClick={() => {
              setCursor(new Date())
              setSelected(startOfDay(new Date()))
            }}
          >
            Hoje
          </button>
          <button
            className="btn btn--primary"
            onClick={() => pushToast('Criação de lembretes disponível na próxima versão.', 'info')}
          >
            <CalendarPlus size={14} />
            Novo lembrete
          </button>
        </div>
      </header>

      <div className="calendar-layout">
        <section className="card calendar-card">
          <div className="calendar-head">
            <h2 className="calendar-title">
              {formatMonthYear(cursor)}
              <span>
                {monthEvents.length} {monthEvents.length === 1 ? 'evento' : 'eventos'} no mês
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
            {['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="calendar-grid">
            {days.map((day) => {
              const key = isoDate(day)
              const dayEvents = calendarEvents.filter((event) => event.date === key)
              const isCurrentMonth = day.getMonth() === cursor.getMonth()
              const isToday = key === isoDate(new Date())
              const isSelected = key === isoDate(selected)

              return (
                <button
                  key={key}
                  className={[
                    'cal-day',
                    !isCurrentMonth ? 'cal-day--outside' : '',
                    isToday ? 'cal-day--today' : '',
                    isSelected ? 'cal-day--selected' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => setSelected(day)}
                >
                  <span className="cal-day__number">{day.getDate()}</span>
                  <span className="cal-day__events">
                    {dayEvents.slice(0, 2).map((event) => (
                      <span
                        key={event.id}
                        className={`cal-event ${CATEGORY_CLASS[event.category]}`}
                      >
                        {event.start} {event.title}
                      </span>
                    ))}
                    {dayEvents.length > 2 ? (
                      <span className="cal-day__more">+{dayEvents.length - 2} evento(s)</span>
                    ) : null}
                  </span>
                  <span className="cal-day__dot" />
                </button>
              )
            })}
          </div>
        </section>

        <aside className="calendar-side">
          <section className="card selected-day">
            <div className="selected-day__head">
              <p className="selected-day__date">
                {selected.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}
              </p>
              <p className="selected-day__weekday">
                {capitalizeFirst(
                  selected.toLocaleDateString('pt-BR', { weekday: 'long' }),
                )}
                {isoDate(selected) === isoDate(new Date()) ? ' · hoje' : ''}
              </p>
            </div>

            {eventsOfDay.length === 0 ? (
              <EmptyState
                icon={<Sparkles size={22} />}
                title="Dia livre"
                description="Nenhum evento da escola para esta data. Que tal planejar algo em família?"
              />
            ) : (
              eventsOfDay.map((event) => <EventCard key={event.id} event={event} />)
            )}
          </section>

          <section className="card side-card">
            <div className="section-head" style={{ marginBottom: 12 }}>
              <div>
                <h3>Legenda</h3>
                <p>Tipos de evento do calendário</p>
              </div>
            </div>
            <div className="legend">
              {Object.keys(CATEGORY_CLASS).map((category) => (
                <div className="legend__item" key={category}>
                  <span className={`legend__dot ${CATEGORY_DOT[category]}`} />
                  {category}
                </div>
              ))}
            </div>
          </section>

          <section className="tip-card">
            <span className="tip-card__label">
              <Trophy size={11} /> Highlights
            </span>
            <p>
              A Feira de Ciências deste ano tem o tema “Cidade Sustentável”. A inscrição do grupo
              da turma encerra no dia 28.
            </p>
          </section>
        </aside>
      </div>
    </div>
  )
}

function EventCard({ event }: { event: CalendarEvent }) {
  return (
    <div className="cal-event-card">
      <span className={`cal-event-card__rail ${CATEGORY_RAIL[event.category]}`} />
      <span className="cal-event-card__body">
        <span className="cal-event-card__title">{event.title}</span>
        <span className="cal-event-card__meta">
          <span>
            <Clock size={9} /> {event.start}
            {event.end ? ` — ${event.end}` : ''}
          </span>
          <span>
            <MapPin size={9} /> {event.location}
          </span>
          <span className="chip chip--purple">{event.category}</span>
        </span>
      </span>
    </div>
  )
}
