import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Bell,
  CalendarClock,
  Check,
  Clock,
  DoorOpen,
  GraduationCap,
  MapPin,
  MessageCircle,
  Paperclip,
  Sparkles,
  TrendingUp,
  UserRound,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import heroMark from '../assets/logo-icon.png'
import {
  calendarEvents,
  quickTips,
  subjectTone,
  todaySchedule,
  type ScheduleItem,
} from '../data/mock'
import { fromIso, isoDate, relativeDay, capitalizeFirst } from '../lib/date'

export function Dashboard() {
  const navigate = useNavigate()
  const {
    guardian,
    selectedChild,
    tasks,
    pendingTasks,
    announcements,
    unreadAnnouncements,
  } = useApp()

  const focus = useMemo(() => {
    const current = todaySchedule.find((item) => item.status === 'now')
    if (current) return current
    const nextLesson = todaySchedule.find(
      (item) => item.status === 'next' && item.kind === 'lesson',
    )
    return nextLesson ?? todaySchedule[0]
  }, [])

  const upcomingEvents = useMemo(
    () =>
      [...calendarEvents]
        .filter((event) => event.date >= isoDate(new Date()))
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 3),
    [],
  )

  const previewTasks = pendingTasks.slice(0, 3)
  const previewNotices = announcements.slice(0, 3)
  const tip = quickTips[new Date().getDate() % quickTips.length]

  return (
    <div className="page">
      <section className="dash-hero">
        <img className="dash-hero__mark" src={heroMark} alt="" aria-hidden="true" />
        <div>
          <span className="dash-hero__eyebrow">
            <Sparkles size={11} />
            {capitalizeFirst(
              new Date().toLocaleDateString('pt-BR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              }),
            )}
          </span>
          <h1>
            Olá, <em>{guardian.firstName}</em>.
          </h1>
          <p className="dash-hero__sub">
            Hoje é o dia de <strong>{selectedChild.firstName}</strong> — {selectedChild.grade}{' '}
            {selectedChild.className} no Colégio Aurora. Você tem{' '}
            <strong>{pendingTasks.length} tarefas</strong> para acompanhar e{' '}
            <strong>{unreadAnnouncements} comunicados</strong> novos.
          </p>
          <div className="dash-hero__actions">
            <button className="btn btn--white" onClick={() => navigate('/agenda')}>
              Ver agenda de hoje
              <ArrowRight size={14} />
            </button>
            <button className="btn btn--glass" onClick={() => navigate('/mensagens')}>
              <MessageCircle size={14} />
              Falar com a escola
            </button>
          </div>
        </div>

        {focus ? (
          <div className="hero-focus">
            <p className="hero-focus__label">
              <Clock size={10} />
              {focus.status === 'now' ? 'Acontecendo agora' : 'A seguir na escola'}
            </p>
            <p className="hero-focus__time">
              {focus.start}
              <span>— {focus.end}</span>
            </p>
            <p className="hero-focus__subject">
              <i
                className="subject-dot"
                style={{ background: subjectTone(focus.subject).color }}
              />
              {focus.subject}
            </p>
            <p className="hero-focus__title">{focus.title}</p>
            <p className="hero-focus__meta">
              <MapPin size={10} />
              {focus.room} · {focus.teacher}
            </p>
            <div className="hero-focus__foot">
              <span>{focus.kind === 'lesson' ? 'Período letivo' : 'Intervalo'}</span>
              <Link to="/agenda">
                Agenda completa
                <ArrowRight size={11} />
              </Link>
            </div>
          </div>
        ) : null}
      </section>

      <div className="stats-grid">
        <StatCard
          icon={<UserRound size={16} />}
          tone="green"
          label="Frequência"
          value="96%"
          foot="2 faltas no bimestre"
          trend="+2%"
        />
        <StatCard
          icon={<Check size={16} />}
          tone="purple"
          label="Tarefas pendentes"
          value={String(pendingTasks.length)}
          foot={`${tasks.filter((task) => task.status === 'done').length} concluídas no total`}
        />
        <StatCard
          icon={<Bell size={16} />}
          tone="blue"
          label="Comunicados novos"
          value={String(unreadAnnouncements)}
          foot="Último publicado hoje"
        />
        <StatCard
          icon={<TrendingUp size={16} />}
          tone="amber"
          label="Média do bimestre"
          value="8,9"
          foot="Acima da média da turma"
          trend="+0,4"
        />
      </div>

      <div className="dash-grid">
        <div className="dash-col">
          <section className="card dash-card">
            <div className="section-head">
              <div>
                <h3>Hoje na escola</h3>
                <p>Rotina de {selectedChild.firstName} neste dia</p>
              </div>
              <Link className="link-arrow" to="/agenda">
                Ver agenda
                <ArrowRight size={13} />
              </Link>
            </div>

            <div className="timeline">
              {todaySchedule.map((item) => (
                <TimelineItem key={item.id} item={item} />
              ))}
            </div>
          </section>

          <section className="card dash-card">
            <div className="section-head">
              <div>
                <h3>Tarefas para entregar</h3>
                <p>{pendingTasks.length} atividades aguardando a criança</p>
              </div>
              <Link className="link-arrow" to="/tarefas">
                Ver todas
                <ArrowRight size={13} />
              </Link>
            </div>

            {previewTasks.length === 0 ? (
              <p className="timeline__idle">Nenhuma tarefa pendente. Está tudo em dia! 🎉</p>
            ) : (
              previewTasks.map((task) => {
                const tone = subjectTone(task.subject)
                const late = task.status === 'late'
                return (
                  <div className="task-preview" key={task.id}>
                    <span className="task-check" aria-hidden="true" />
                    <span className="task-preview__text">
                      <span className="task-preview__title">{task.title}</span>
                      <span className="task-preview__meta">
                        <i className="subject-dot" style={{ background: tone.color }} />
                        {task.subject} · {task.teacher}
                      </span>
                    </span>
                    <span className={`task-preview__due ${late ? 'task-preview__due--late' : ''}`}>
                      {late ? 'Atrasada' : relativeDay(fromIso(task.due))}
                    </span>
                  </div>
                )
              })
            )}

            <div className="task-progress">
              <div className="task-progress__labels">
                <span>Progresso das entregas</span>
                <span>
                  {tasks.filter((task) => task.status === 'done').length}/{tasks.length} concluídas
                </span>
              </div>
              <div className="progress">
                <span
                  style={{
                    width: `${
                      (tasks.filter((task) => task.status === 'done').length / tasks.length) * 100
                    }%`,
                  }}
                />
              </div>
            </div>
          </section>
        </div>

        <div className="dash-col dash-col--side">
          <section className="card side-card">
            <div className="section-head" style={{ marginBottom: 12 }}>
              <div>
                <h3>Recados da escola</h3>
                <p>{unreadAnnouncements} não lidos</p>
              </div>
              <Link className="link-arrow" to="/comunicados">
                Ver todos
                <ArrowRight size={13} />
              </Link>
            </div>

            {previewNotices.map((notice) => {
              const tone = noticeTone(notice.category)
              return (
                <Link className="announce-mini" to="/comunicados" key={notice.id}>
                  <span className={`announce-mini__icon ${tone.className}`}>
                    {tone.icon}
                  </span>
                  <span className="announce-mini__body">
                    <span className="announce-mini__title">{notice.title}</span>
                    <span className="announce-mini__meta">
                      {notice.unread ? <i className="unread-dot" /> : null}
                      {notice.category} · {notice.author}
                    </span>
                  </span>
                </Link>
              )
            })}
          </section>

          <section className="card side-card">
            <div className="section-head" style={{ marginBottom: 12 }}>
              <div>
                <h3>Próximos eventos</h3>
                <p>Reserve a agenda da família</p>
              </div>
              <Link className="link-arrow" to="/calendario">
                Calendário
                <ArrowRight size={13} />
              </Link>
            </div>

            {upcomingEvents.map((event) => {
              const date = fromIso(event.date)
              return (
                <div className="event-mini" key={event.id}>
                  <span className="event-mini__date">
                    <span>{date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</span>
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
              <Sparkles size={11} /> Dica da semana
            </span>
            <p>{tip}</p>
          </section>
        </div>
      </div>
    </div>
  )
}

function StatCard({
  icon,
  tone,
  label,
  value,
  foot,
  trend,
}: {
  icon: React.ReactNode
  tone: 'purple' | 'blue' | 'green' | 'amber'
  label: string
  value: string
  foot: string
  trend?: string
}) {
  return (
    <article className="stat-card">
      <div className="stat-card__top">
        <span className={`stat-card__icon stat-card__icon--${tone}`}>{icon}</span>
        {trend ? (
          <span className="stat-card__trend">
            <TrendingUp size={9} /> {trend}
          </span>
        ) : null}
      </div>
      <p className="stat-card__label">{label}</p>
      <p className="stat-card__value">{value}</p>
      <p className="stat-card__foot">{foot}</p>
    </article>
  )
}

function TimelineItem({ item }: { item: ScheduleItem }) {
  const tone = subjectTone(item.subject)

  return (
    <div className={`timeline__item timeline__item--${item.status}`}>
      <span className="timeline__time">
        {item.start}
        <span>{item.end}</span>
      </span>
      <span className="timeline__rail">
        <span className="timeline__dot" />
      </span>
      <span className="timeline__content">
        <span className="timeline__title-row">
          <span className="timeline__title">{item.title}</span>
          {item.status === 'now' ? <span className="timeline__now-badge">agora</span> : null}
        </span>
        <span className="timeline__meta">
          <span>
            <i className="subject-dot" style={{ background: tone.color }} />
            {item.subject}
          </span>
          {item.teacher ? (
            <span>
              <GraduationCap size={10} /> {item.teacher}
            </span>
          ) : null}
          {item.room ? (
            <span>
              <MapPin size={10} /> {item.room}
            </span>
          ) : null}
        </span>
      </span>
    </div>
  )
}

function noticeTone(category: string) {
  switch (category) {
    case 'Eventos':
      return { className: 'announce-mini__icon--blue', icon: <CalendarClock size={15} /> }
    case 'Pedagógico':
      return { className: 'announce-mini__icon--amber', icon: <Paperclip size={15} /> }
    case 'Urgente':
      return { className: '', icon: <DoorOpen size={15} /> }
    default:
      return { className: 'announce-mini__icon--green', icon: <Bell size={15} /> }
  }
}
