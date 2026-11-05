import { useMemo, useState } from 'react'
import {
  CalendarClock,
  Check,
  CheckCheck,
  CircleAlert,
  Clock,
  FileText,
  ListChecks,
  Paperclip,
  Plus,
  Sparkles,
  Timer,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { subjectTone } from '../data/mock'
import { formatShortDate, fromIso, isoDate, relativeDay } from '../lib/date'
import { Modal, ModalHead } from '../components/Modal'
import { EmptyState } from '../components/EmptyState'
import { RingStat } from '../components/RingStat'

const TABS = [
  { id: 'all', label: 'Todas' },
  { id: 'pending', label: 'Pendentes' },
  { id: 'done', label: 'Concluídas' },
]

const SUBJECTS = [
  'Matemática',
  'Português',
  'Ciências',
  'História',
  'Geografia',
  'Inglês',
  'Artes',
  'Educação Física',
]

export function Tarefas() {
  const { tasks, toggleTask, addTask, selectedChild } = useApp()
  const [tab, setTab] = useState('all')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    title: '',
    description: '',
    subject: 'Matemática',
    teacher: 'Prof. Rafael Lima',
    due: isoDate(new Date()),
    priority: 'media' as 'alta' | 'media' | 'baixa',
  })

  const pending = tasks.filter((task) => task.status !== 'done')
  const late = tasks.filter((task) => task.status === 'late')
  const done = tasks.filter((task) => task.status === 'done')

  const filtered = useMemo(() => {
    let list = tasks
    if (tab === 'pending') list = list.filter((task) => task.status !== 'done')
    if (tab === 'done') list = list.filter((task) => task.status === 'done')
    if (subjectFilter !== 'all') list = list.filter((task) => task.subject === subjectFilter)

    return [...list].sort((a, b) => {
      if (a.status === 'done' && b.status !== 'done') return 1
      if (a.status !== 'done' && b.status === 'done') return -1
      return a.due.localeCompare(b.due)
    })
  }, [tasks, tab, subjectFilter])

  const completion = tasks.length ? Math.round((done.length / tasks.length) * 100) : 0

  const subjectStats = useMemo(() => {
    const map = new Map<string, { total: number; done: number }>()
    tasks.forEach((task) => {
      const entry = map.get(task.subject) ?? { total: 0, done: 0 }
      entry.total += 1
      if (task.status === 'done') entry.done += 1
      map.set(task.subject, entry)
    })
    return [...map.entries()]
      .sort((a, b) => b[1].total - a[1].total || b[1].done - a[1].done)
      .slice(0, 4)
  }, [tasks])

  function handleCreate(event: React.FormEvent) {
    event.preventDefault()
    if (!form.title.trim()) return
    addTask({
      title: form.title.trim(),
      description: form.description.trim() || 'Atividade adicionada pelo responsável.',
      subject: form.subject,
      teacher: form.teacher,
      due: form.due,
      priority: form.priority,
    })
    setModalOpen(false)
    setForm({
      title: '',
      description: '',
      subject: 'Matemática',
      teacher: 'Prof. Rafael Lima',
      due: isoDate(new Date()),
      priority: 'media',
    })
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">
            <i className="eyebrow-dot" /> {selectedChild.firstName} · {selectedChild.grade}{' '}
            {selectedChild.className}
          </span>
          <h1 className="page-head__title">
            Tarefas <em>de casa</em>
          </h1>
          <p className="page-head__sub">
            Tudo o que precisa ser entregue, com prazo, disciplina e professor. Marque como
            concluído para acompanhar o ritmo.
          </p>
        </div>
        <div className="page-head__actions">
          <button className="btn btn--primary" onClick={() => setModalOpen(true)}>
            <Plus size={14} />
            Nova tarefa
          </button>
        </div>
      </header>

      <div className="tasks-summary">
        <div className="summary-card">
          <span className="summary-card__icon">
            <ListChecks size={17} />
          </span>
          <span>
            <span className="summary-card__label">Pendentes</span>
            <span className="summary-card__value">
              {pending.length} <small>ativas</small>
            </span>
          </span>
        </div>
        <div className="summary-card">
          <span className="summary-card__icon summary-card__icon--amber">
            <CircleAlert size={17} />
          </span>
          <span>
            <span className="summary-card__label">Em atraso</span>
            <span className="summary-card__value">
              {late.length} <small>para regularizar</small>
            </span>
          </span>
        </div>
        <div className="summary-card">
          <span className="summary-card__icon summary-card__icon--green">
            <CheckCheck size={17} />
          </span>
          <span>
            <span className="summary-card__label">Concluídas</span>
            <span className="summary-card__value">
              {done.length} <small>entregues</small>
            </span>
          </span>
        </div>
      </div>

      <div className="tasks-layout">
        <div>
          <div className="tasks-toolbar">
            <div className="tasks-toolbar__chips">
              {TABS.map((item) => (
                <button
                  key={item.id}
                  className={`chip ${tab === item.id ? 'chip--active' : ''}`}
                  onClick={() => setTab(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="tasks-toolbar__chips">
              <button
                className={`chip ${subjectFilter === 'all' ? 'chip--purple' : ''}`}
                onClick={() => setSubjectFilter('all')}
              >
                Todas as disciplinas
              </button>
              {SUBJECTS.slice(0, 4).map((subject) => (
                <button
                  key={subject}
                  className={`chip ${subjectFilter === subject ? 'chip--purple' : ''}`}
                  onClick={() => setSubjectFilter(subjectFilter === subject ? 'all' : subject)}
                >
                  {subject}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="card">
              <EmptyState
                icon={<CheckCheck size={22} />}
                title="Nenhuma tarefa por aqui"
                description="Não há atividades neste filtro. Que tal comemorar — ou criar uma nova tarefa?"
                action={
                  <button className="btn btn--soft" onClick={() => setModalOpen(true)}>
                    <Plus size={13} /> Criar tarefa
                  </button>
                }
              />
            </div>
          ) : (
            <div className="task-list">
              {filtered.map((task) => {
                const tone = subjectTone(task.subject)
                const isDone = task.status === 'done'
                const isLate = task.status === 'late'
                const dueDate = fromIso(task.due)
                const dueLabel = isLate
                  ? 'Atrasada'
                  : relativeDay(dueDate).toLowerCase()

                return (
                  <article
                    className={`task-card ${isDone ? 'task-card--done' : ''}`}
                    key={task.id}
                    style={{ '--accent': tone.color } as React.CSSProperties}
                  >
                    <button
                      className={`task-check ${isDone ? 'task-check--done' : ''}`}
                      onClick={() => toggleTask(task.id)}
                      aria-label={isDone ? 'Reabrir tarefa' : 'Concluir tarefa'}
                    >
                      <Check size={12} strokeWidth={3} />
                    </button>

                    <div className="task-card__body">
                      <p className="task-card__title">{task.title}</p>
                      <p className="task-card__desc">{task.description}</p>
                      <div className="task-card__meta">
                        <span
                          className="task-subject"
                          style={
                            {
                              '--tone': tone.color,
                              '--tone-soft': tone.soft,
                            } as React.CSSProperties
                          }
                        >
                          {task.subject}
                        </span>
                        <span className="task-meta">
                          <FileText size={10} /> {task.teacher}
                        </span>
                        <span className="task-meta">
                          <CalendarClock size={10} /> {formatShortDate(dueDate)}
                        </span>
                        {task.attachment ? (
                          <span className="task-attach">
                            <Paperclip size={10} /> {task.attachment}
                          </span>
                        ) : null}
                        <span className={`task-priority task-priority--${task.priority}`}>
                          <i />
                          {task.priority === 'media' ? 'Prioridade média' : `Prioridade ${task.priority}`}
                        </span>
                      </div>
                    </div>

                    <div className="task-card__side">
                      <span
                        className={`due-badge ${isLate ? 'due-badge--late' : ''} ${
                          !isLate && dueLabel === 'hoje' ? 'due-badge--today' : ''
                        }`}
                      >
                        <Clock size={10} />
                        {dueLabel}
                      </span>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>

        <aside className="agenda-side">
          <section className="card task-progress-card">
            <div className="progress-focus">
              <RingStat value={completion} label="entregas" suffix="%" size={82} stroke={8} />
              <div className="progress-focus__text">
                <h4>Seu ritmo</h4>
                <p>
                  {done.length} de {tasks.length} tarefas entregues neste bimestre. Continue
                  assim!
                </p>
              </div>
            </div>

            <div className="subject-bars">
              {subjectStats.map(([subject, stats]) => {
                const tone = subjectTone(subject)
                const percent = Math.round((stats.done / stats.total) * 100)
                return (
                  <div key={subject}>
                    <div className="subject-bar__head">
                      <span>{subject}</span>
                      <span>
                        {stats.done}/{stats.total}
                      </span>
                    </div>
                    <div className="progress">
                      <span
                        style={{ width: `${percent}%`, background: tone.color }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="card side-card">
            <div className="section-head" style={{ marginBottom: 10 }}>
              <div>
                <h3>Próximas avaliações</h3>
                <p>Fique de olho nas datas</p>
              </div>
            </div>
            <div className="mini-assessments">
              <div className="mini-assessment">
                <span className="mini-assessment__date">
                  <span>nov</span>
                  <strong>02</strong>
                </span>
                <span>
                  <span className="mini-assessment__title">Simulado interdisciplinar</span>
                  <span className="mini-assessment__meta">Linguagens e Matemática</span>
                </span>
              </div>
              <div className="mini-assessment">
                <span className="mini-assessment__date">
                  <span>nov</span>
                  <strong>18</strong>
                </span>
                <span>
                  <span className="mini-assessment__title">Feira de Ciências</span>
                  <span className="mini-assessment__meta">Apresentação dos grupos</span>
                </span>
              </div>
              <div className="mini-assessment">
                <span className="mini-assessment__date">
                  <span>nov</span>
                  <strong>24</strong>
                </span>
                <span>
                  <span className="mini-assessment__title">Conselho de classe</span>
                  <span className="mini-assessment__meta">Entrega de boletins</span>
                </span>
              </div>
            </div>
          </section>

          <section className="tip-card">
            <span className="tip-card__label">
              <Sparkles size={11} /> Dica
            </span>
            <p>
              Combine a entrega da tarefa com um momento prazeroso — um lanche junto ou um desenho
              na mesa ajuda a criança a querer cumprir o prazo.
            </p>
            <div className="row" style={{ marginTop: 14, gap: 6 }}>
              <span className="chip chip--purple">
                <Timer size={11} /> 20 min por dia
              </span>
            </div>
          </section>
        </aside>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} titleId="nova-tarefa-title">
        <ModalHead
          eyebrow={<span className="chip chip--purple">Nova atividade</span>}
          title="Adicionar tarefa"
          sub="Registre uma atividade para acompanhar a entrega."
          titleId="nova-tarefa-title"
        />
        <form onSubmit={handleCreate}>
          <div className="modal__body">
            <div className="form-grid">
              <div className="field field--full">
                <label htmlFor="task-title">Título da tarefa</label>
                <input
                  id="task-title"
                  className="input"
                  placeholder="Ex.: Lista de frações — capítulo 4"
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="task-subject">Disciplina</label>
                <select
                  id="task-subject"
                  className="select"
                  value={form.subject}
                  onChange={(event) => setForm({ ...form, subject: event.target.value })}
                >
                  {SUBJECTS.map((subject) => (
                    <option key={subject}>{subject}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="task-teacher">Professor</label>
                <input
                  id="task-teacher"
                  className="input"
                  value={form.teacher}
                  onChange={(event) => setForm({ ...form, teacher: event.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="task-due">Data de entrega</label>
                <input
                  id="task-due"
                  type="date"
                  className="input"
                  value={form.due}
                  onChange={(event) => setForm({ ...form, due: event.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="task-priority">Prioridade</label>
                <select
                  id="task-priority"
                  className="select"
                  value={form.priority}
                  onChange={(event) =>
                    setForm({ ...form, priority: event.target.value as 'alta' | 'media' | 'baixa' })
                  }
                >
                  <option value="alta">Alta</option>
                  <option value="media">Média</option>
                  <option value="baixa">Baixa</option>
                </select>
              </div>
              <div className="field field--full">
                <label htmlFor="task-description">Orientações</label>
                <textarea
                  id="task-description"
                  className="textarea"
                  placeholder="Explique o que precisa ser feito…"
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                />
              </div>
            </div>
          </div>
          <div className="modal__footer">
            <button type="button" className="btn btn--soft" onClick={() => setModalOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="btn btn--primary">
              Salvar tarefa
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
