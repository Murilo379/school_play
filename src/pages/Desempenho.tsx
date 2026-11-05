import { useMemo, useState } from 'react'
import {
  Award,
  CalendarClock,
  Download,
  Quote,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { bimesters, grades, subjectTone } from '../data/mock'
import { RingStat } from '../components/RingStat'

const CHART = { width: 480, height: 170, left: 28, right: 452, top: 24, bottom: 140 }

export function Desempenho() {
  const { selectedChild, pushToast } = useApp()
  const [period, setPeriod] = useState('4º bimestre')

  const average = useMemo(
    () => grades.reduce((total, grade) => total + grade.grade, 0) / grades.length,
    [],
  )

  const points = useMemo(
    () =>
      bimesters.map((bimester, index) => {
        const x =
          CHART.left +
          (index * (CHART.right - CHART.left)) / (bimesters.length - 1)
        const y = CHART.bottom - (bimester.average - 7) * 40
        return { x, y, ...bimester }
      }),
    [],
  )

  const linePath = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
    .join(' ')
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${CHART.bottom} L ${
    points[0].x
  } ${CHART.bottom} Z`

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">
            <i className="eyebrow-dot" /> {selectedChild.name}
          </span>
          <h1 className="page-head__title">
            Desempenho <em>escolar</em>
          </h1>
          <p className="page-head__sub">
            Acompanhe a evolução por disciplina, a frequência e as observações dos professores ao
            longo do ano.
          </p>
        </div>
        <div className="page-head__actions">
          <select
            className="select period-select"
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
            aria-label="Selecionar período"
          >
            <option>4º bimestre</option>
            <option>3º bimestre</option>
            <option>2º bimestre</option>
            <option>1º bimestre</option>
          </select>
          <button
            className="btn btn--soft"
            onClick={() => pushToast('Boletim disponível para download na próxima versão.', 'info')}
          >
            <Download size={14} />
            Baixar boletim
          </button>
        </div>
      </header>

      <section className="card perf-hero">
        <div className="perf-hero__main">
          <div>
            <p className="perf-hero__label">Média geral · {period}</p>
            <p className="perf-hero__value">
              {average.toFixed(1).replace('.', ',')}
              <span>/10</span>
            </p>
          </div>
          <div>
            <p className="perf-hero__text">
              Evolução de 0,4 pontos em relação ao bimestre anterior. A criança está acima da
              média da turma em 5 das 8 disciplinas.
            </p>
            <div className="perf-hero__badges">
              <span className="chip chip--green">
                <TrendingUp size={11} /> +0,4 no bimestre
              </span>
              <span className="chip chip--purple">
                <Award size={11} /> 6 disciplines acima da média
              </span>
            </div>
          </div>
        </div>

        <div className="chart-wrap">
          <svg className="chart-svg" viewBox={`0 0 ${CHART.width} ${CHART.height}`}>
            <defs>
              <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7C24FA" stopOpacity="0.26" />
                <stop offset="100%" stopColor="#7C24FA" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#2A67F8" />
                <stop offset="50%" stopColor="#5B2BF7" />
                <stop offset="100%" stopColor="#9A2BFA" />
              </linearGradient>
            </defs>

            {[7, 8, 9, 10].map((value) => {
              const y = CHART.bottom - (value - 7) * 40
              return (
                <g key={value}>
                  <line
                    x1={CHART.left}
                    x2={CHART.right}
                    y1={y}
                    y2={y}
                    stroke="rgba(23,19,31,0.07)"
                    strokeWidth="1"
                    strokeDasharray={value === 7 ? '0' : '3 5'}
                  />
                  <text
                    x={CHART.left - 10}
                    y={y + 3}
                    textAnchor="end"
                    fontSize="8"
                    fill="rgba(117,110,128,0.9)"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontWeight="700"
                  >
                    {value}
                  </text>
                </g>
              )
            })}

            <path d={areaPath} fill="url(#areaGradient)" />
            <path
              d={linePath}
              fill="none"
              stroke="url(#lineGradient)"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {points.map((point) => (
              <g key={point.label}>
                <circle cx={point.x} cy={point.y} r="6" fill="#fff" opacity="0.9" />
                <circle cx={point.x} cy={point.y} r="4" fill="#6D28E8" />
                <text
                  x={point.x}
                  y={point.y - 13}
                  textAnchor="middle"
                  fontSize="9.5"
                  fill="#17131F"
                  fontFamily="Fraunces, serif"
                  fontWeight="600"
                >
                  {point.average.toFixed(1).replace('.', ',')}
                </text>
              </g>
            ))}
          </svg>
          <div className="chart-labels">
            {bimesters.map((bimester) => (
              <span key={bimester.label}>{bimester.label}</span>
            ))}
          </div>
        </div>
      </section>

      <div className="perf-layout">
        <div>
          <div className="section-head">
            <div>
              <h3>Notas por disciplina</h3>
              <p>{period} · média da turma ao lado</p>
            </div>
          </div>

          <div className="grades-grid">
            {grades.map((grade) => {
              const tone = subjectTone(grade.subject)
              const diff = grade.grade - grade.previous
              return (
                <article
                  className="grade-card"
                  key={grade.subject}
                  style={{ '--tone': tone.color } as React.CSSProperties}
                >
                  <div className="grade-card__head">
                    <div>
                      <p className="grade-card__subject">{grade.subject}</p>
                      <p className="grade-card__teacher">{grade.teacher}</p>
                    </div>
                    <p className="grade-card__grade">
                      {grade.grade.toFixed(1).replace('.', ',')}
                    </p>
                  </div>
                  <div className="grade-card__bar">
                    <div className="progress">
                      <span style={{ width: `${grade.grade * 10}%`, background: tone.color }} />
                    </div>
                  </div>
                  <p className={`grade-card__trend ${diff < 0 ? 'grade-card__trend--down' : ''}`}>
                    {diff >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                    {diff >= 0 ? '+' : ''}
                    {diff.toFixed(1).replace('.', ',')} vs. bimestre anterior
                  </p>
                </article>
              )
            })}
          </div>

          <div className="section-head" style={{ marginTop: 22 }}>
            <div>
              <h3>Observações dos professores</h3>
              <p>Feedback registrado no bimestre</p>
            </div>
          </div>

          <div className="notes-list">
            {grades
              .filter((grade) => grade.note)
              .slice(0, 4)
              .map((grade) => (
                <article className="note-card" key={grade.subject}>
                  <p>{grade.note}</p>
                  <p className="note-card__author">
                    <Quote size={11} />
                    {grade.teacher} · {grade.subject}
                  </p>
                </article>
              ))}
          </div>
        </div>

        <aside className="perf-side">
          <section className="card attendance-card">
            <RingStat value={96} label="frequência" suffix="%" size={92} stroke={9} />
            <div className="attendance-card__text">
              <h4>Frequência</h4>
              <p>
                2 faltas no bimestre, ambas justificadas. A presença está acima da média da escola
                (93%).
              </p>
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
                  <span className="mini-assessment__meta">Apresentação oral</span>
                </span>
              </div>
              <div className="mini-assessment">
                <span className="mini-assessment__date">
                  <span>nov</span>
                  <strong>24</strong>
                </span>
                <span>
                  <span className="mini-assessment__title">Conselho de classe</span>
                  <span className="mini-assessment__meta">Devolutiva do bimestre</span>
                </span>
              </div>
            </div>
          </section>

          <section className="card side-card">
            <div className="section-head" style={{ marginBottom: 12 }}>
              <div>
                <h3>Resumo do ano</h3>
                <p>Indicadores do ciclo 2026</p>
              </div>
            </div>
            <div className="day-summary">
              <div className="summary-line">
                <span className="summary-line__icon">
                  <Users size={14} />
                </span>
                Turmas com 100% de presença
                <strong>7</strong>
              </div>
              <div className="summary-line">
                <span className="summary-line__icon summary-line__icon--green">
                  <CalendarClock size={14} />
                </span>
                Atividades extracurriculares
                <strong>3</strong>
              </div>
              <div className="summary-line">
                <span className="summary-line__icon summary-line__icon--amber">
                  <Sparkles size={14} />
                </span>
                  Disciplinas com nota 9+
                <strong>4</strong>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
