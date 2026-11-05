import { useMemo, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  GraduationCap,
  ListChecks,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { calendarEvents, scheduleFor, subjectTone } from '../data/mock'
import {
  addDays,
  capitalizeFirst,
  formatMonthYear,
  formatShortDate,
  getWeekDays,
  isoDate,
  relativeDay,
  startOfDay,
  WEEKDAYS_SHORT,
} from '../lib/date'
import { Modal, ModalHead } from '../components/Modal'
import { EmptyState } from '../components/EmptyState'

type Row = {
  id: string
  start: string
  end?: string
  title: string
  subject?: string
  teacher?: string
  room?: string
  kind: 'lesson' | 'break' | 'event'
  status?: 'done' | 'now' | 'next'
}

const FILTERS = [
  { id: 'all', label: 'Tudo' },
  { id: 'lesson', label: 'Aulas' },
  { id: 'break', label: 'Intervalos' },
  { id: 'event', label: 'Eventos' },
]

export function Agenda() {
  const { selectedChild, tasks } = useApp()
  const [weekOffset, setWeekOffset] = useState(0)
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()))
  const [filter, setFilter] = useState('all')
  const [detail, setDetail] = useState<Row | null>(null)

  const weekDays = useMemo(() => {
    const base = getWeekDays(new Date())
    return base.map((day) => addDays(day, weekOffset * 7))
  }, [weekOffset])

  const rows = useMemo<Row[]>(() => {
    const lessons: Row[] = scheduleFor(selectedDate).map((item) => ({
      id: item.id,
      start: item.start,
      end: item.end,
      title: item.title,
      subject: item.subject,
      teacher: item.teacher,
      room: item.room,
      kind: item.kind,
      status: item.status,
    }))

    const events: Row[] = calendarEvents
      .filter((event) => event.date === isoDate(selectedDate))
      .map((event) => ({
        id: event.id,
        start: event.start,
        end: event.end,
        title: event.title,
        subject: event.category,
        room: event.location,
        kind: 'event',
      }))

    return [...lessons, ...events].sort((a, b) => a.start.localeCompare(b.start))
  }, [selectedDate])

  const visibleRows = rows.filter((row) => filter === 'all' || row.kind === filter)

  const weekLabel = `${formatShortDate(weekDays[0])} — ${formatShortDate(weekDays[4])}`

  function changeWeek(direction: number) {
    setWeekOffset((value) => value + direction)
    const base = getWeekDays(new Date())
    setSelectedDate(addDays(base[0], (weekOffset + direction) * 7))
  }

  const dayTasks = tasks.filter((task) => task.status !== 'done')
  const eventsOfDay = rows.filter((row) => row.kind === 'event')
  const lessonsOfDay = rows.filter((row) => row.kind === 'lesson')

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">
            <i className="eyebrow-dot" /> Rotina de {selectedChild.firstName}
          </span>
          <h1 className="page-head__title">
            Agenda <em>escolar</em>
          </h1>
          <p className="page-head__sub">
            Aulas, intervalos e eventos da escola em uma linha do tempo única — com o que já
            aconteceu e o que vem a seguir.
          </p>
        </div>
        <div className="page-head__actions">
          <button
            className="btn btn--soft"
            onClick={() => {
              setWeekOffset(0)
              setSelectedDate(startOfDay(new Date()))
            }}
          >
            Hoje
          </button>
          <button className="btn btn--primary" onClick={() => setFilter('all')}>
            <CalendarClock size={14} />
            Ver programação
          </button>
        </div>
      </header>

      <section className="card agenda-toolbar">
        <div className="week-nav">
          <button className="btn btn--icon" onClick={() => changeWeek(-1)} aria-label="Semana anterior">
            <ChevronLeft size={15} />
          </button>
          <button className="btn btn--icon" onClick={() => changeWeek(1)} aria-label="Próxima semana">
            <ChevronRight size={15} />
          </button>
          <span className="week-nav__label">{weekLabel}</span>
        </div>

        <div className="week-strip">
          {weekDays.map((day) => {
            const isSelected = isoDate(day) === isoDate(selectedDate)
            const isToday = isoDate(day) === isoDate(new Date())
            const lessons = scheduleFor(day).filter((item) => item.kind === 'lesson').length
            const events = calendarEvents.filter((event) => event.date === isoDate(day)).length

            return (
              <button
                key={day.toISOString()}
                className={[
                  'day-btn',
                  isSelected ? 'day-btn--active' : '',
                  !isSelected && isToday ? 'day-btn--today' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => setSelectedDate(day)}
              >
                <span className="day-btn__weekday">
                  {WEEKDAYS_SHORT[day.getDay()]}
                </span>
                <span className="day-btn__number">{day.getDate()}</span>
                <span className="day-btn__dots">
                  {Array.from({ length: Math.min(3, lessons + events) }).map((_, index) => (
                    <i key={index} />
                  ))}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <div className="agenda-layout">
        <div className="agenda-main">
          <section className="card dash-card">
            <div className="section-head">
              <div>
                <h3>
                  {capitalizeFirst(
                    selectedDate.toLocaleDateString('pt-BR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                    }),
                  )}
                </h3>
                <p>
                  {relativeDay(selectedDate)} · {formatMonthYear(selectedDate)}
                </p>
              </div>
              <div className="agenda-filters">
                {FILTERS.map((item) => (
                  <button
                    key={item.id}
                    className={`chip ${filter === item.id ? 'chip--active' : ''}`}
                    onClick={() => setFilter(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {visibleRows.length === 0 ? (
              <EmptyState
                icon={<Coffee size={22} />}
                title="Sem compromissos neste dia"
                description="Não há aulas nem eventos registrados. Aproveite para descansar — ou antecipe as tarefas da semana."
              />
            ) : (
              <div className="schedule-list">
                {visibleRows.map((row) => {
                  const tone =
                    row.kind === 'event'
                      ? { color: 'var(--blue-600)', soft: 'var(--blue-soft)' }
                      : subjectTone(row.subject)

                  return (
                    <div className="schedule-item" key={row.id}>
                      <span className="schedule-item__time">
                        {row.start}
                        {row.end ? <span>{row.end}</span> : null}
                      </span>
                      <button
                        className={[
                          'schedule-block',
                          row.kind === 'break' ? 'schedule-block--break' : '',
                          row.status === 'now' ? 'schedule-block--now' : '',
                          row.status === 'done' ? 'schedule-block--done' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        style={
                          {
                            '--accent': tone.color,
                            '--tone': tone.color,
                            '--tone-soft': tone.soft,
                          } as React.CSSProperties
                        }
                        onClick={() => setDetail(row)}
                      >
                        <span className="schedule-block__icon">
                          {row.kind === 'event' ? (
                            <CalendarClock size={15} />
                          ) : row.kind === 'break' ? (
                            <Coffee size={15} />
                          ) : (
                            <BookOpen size={15} />
                          )}
                        </span>
                        <span className="schedule-block__body">
                          <span className="schedule-block__top">
                            <span className="schedule-block__subject">{row.subject}</span>
                            {row.status === 'now' ? (
                              <span className="schedule-block__status">agora</span>
                            ) : null}
                          </span>
                          <span className="schedule-block__title">{row.title}</span>
                          <span className="schedule-block__meta">
                            {row.teacher ? (
                              <span>
                                <GraduationCap size={10} /> {row.teacher}
                              </span>
                            ) : null}
                            {row.room ? (
                              <span>
                                <MapPin size={10} /> {row.room}
                              </span>
                            ) : null}
                            {row.kind === 'lesson' ? (
                              <span>
                                <Clock size={10} /> {row.start} — {row.end}
                              </span>
                            ) : null}
                          </span>
                        </span>
                        <ArrowRight size={14} className="schedule-block__chevron" />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>

        <aside className="agenda-side">
          <section className="card side-card">
            <div className="section-head" style={{ marginBottom: 14 }}>
              <div>
                <h3>Resumo do dia</h3>
                <p>{selectedDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}</p>
              </div>
            </div>

            <div className="day-summary">
              <div className="summary-line">
                <span className="summary-line__icon">
                  <BookOpen size={14} />
                </span>
                Aulas
                <strong>{lessonsOfDay.length}</strong>
              </div>
              <div className="summary-line">
                <span className="summary-line__icon summary-line__icon--blue">
                  <CalendarClock size={14} />
                </span>
                Eventos
                <strong>{eventsOfDay.length}</strong>
              </div>
              <div className="summary-line">
                <span className="summary-line__icon summary-line__icon--amber">
                  <ListChecks size={14} />
                </span>
                Tarefas em aberto
                <strong>{dayTasks.length}</strong>
              </div>
              <div className="summary-line">
                <span className="summary-line__icon summary-line__icon--green">
                  <Clock size={14} />
                </span>
                  Primeira aula
                <strong>
                  {rows.find((row) => row.kind === 'lesson')?.start ?? '—'}
                </strong>
              </div>
            </div>
          </section>

          <section className="card side-card">
            <div className="section-head" style={{ marginBottom: 12 }}>
              <div>
                <h3>Próximos eventos</h3>
                <p>Reserve a agenda da família</p>
              </div>
            </div>

            {[...calendarEvents]
              .filter((event) => event.date >= isoDate(new Date()))
              .sort((a, b) => a.date.localeCompare(b.date))
              .slice(0, 4)
              .map((event) => {
                const date = new Date(`${event.date}T00:00:00`)
                return (
                  <div className="event-mini" key={event.id}>
                    <span className="event-mini__date">
                      <span>
                        {date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}
                      </span>
                      <strong>{date.getDate()}</strong>
                    </span>
                    <span className="event-mini__body">
                      <span className="event-mini__title">{event.title}</span>
                      <span className="event-mini__meta">
                        <Clock size={9} /> {event.start} · {event.location}
                      </span>
                    </span>
                  </div>
                )
              })}
          </section>

          <section className="tip-card">
            <span className="tip-card__label">
              <Sparkles size={11} /> Dica da agenda
            </span>
            <p>
              A agenda da escola muda com frequência. Confira sempre os recados antes de deixar a
              criança na escola.
            </p>
            <div className="row" style={{ marginTop: 14, gap: 6 }}>
              <span className="chip chip--purple">
                <Users size={11} /> {selectedChild.grade} {selectedChild.className}
              </span>
            </div>
          </section>
        </aside>
      </div>

      <Modal
        open={detail !== null}
        onClose={() => setDetail(null)}
        titleId="agenda-detail-title"
      >
        {detail ? (
          <>
            <ModalHead
              eyebrow={
                <>
                  <span className="chip chip--purple">{detail.subject}</span>
                  <span className="tiny muted">{detail.kind === 'event' ? 'Evento' : 'Aula'}</span>
                </>
              }
              title={detail.title}
              sub={`${detail.start}${detail.end ? ` — ${detail.end}` : ''} · ${
                detail.kind === 'event' ? 'evento escolar' : 'rotina letiva'
              }`}
              titleId="agenda-detail-title"
            />
            <div className="modal__body">
              <div className="detail-grid">
                <div className="detail-box">
                  <p className="detail-box__label">Professor</p>
                  <p className="detail-box__value">
                    <GraduationCap size={13} /> {detail.teacher ?? 'Coordenação'}
                  </p>
                </div>
                <div className="detail-box">
                  <p className="detail-box__label">Local</p>
                  <p className="detail-box__value">
                    <MapPin size={13} /> {detail.room ?? 'Escola'}
                  </p>
                </div>
                <div className="detail-box">
                  <p className="detail-box__label">Horário</p>
                  <p className="detail-box__value">
                    <Clock size={13} /> {detail.start}
                    {detail.end ? ` — ${detail.end}` : ''}
                  </p>
                </div>
                <div className="detail-box">
                  <p className="detail-box__label">Turma</p>
                  <p className="detail-box__value">
                    <Users size={13} /> {selectedChild.grade} {selectedChild.className}
                  </p>
                </div>
              </div>
              <p className="detail-note">
                {detail.kind === 'event'
                  ? 'Eventos com confirmação de presença pedem autorização na secretaria até o dia anterior.'
                  : 'As aulas seguem a grade de horários do bimestre. Alterações são comunicadas pela coordenação.'}
              </p>
            </div>
            <div className="modal__footer">
              <button className="btn btn--soft" onClick={() => setDetail(null)}>
                Fechar
              </button>
              <button
                className="btn btn--primary"
                onClick={() => {
                  setDetail(null)
                }}
              >
                Salvar na agenda
              </button>
            </div>
          </>
        ) : null}
      </Modal>
    </div>
  )
}
