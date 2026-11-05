import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bell,
  Camera,
  KeyRound,
  LogOut,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  Smartphone,
  UserRound,
  Users,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { school } from '../data/mock'

export function Perfil() {
  const navigate = useNavigate()
  const { guardian, children, logout, pushToast } = useApp()
  const [form, setForm] = useState({
    name: guardian.name,
    email: guardian.email,
    phone: guardian.phone,
    relation: 'Responsável legal',
  })
  const [preferences, setPreferences] = useState({
    push: true,
    email: true,
    weekly: true,
    digest: false,
  })

  function toggle(key: keyof typeof preferences) {
    setPreferences((current) => ({ ...current, [key]: !current[key] }))
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">
            <i className="eyebrow-dot" /> Conta da família
          </span>
          <h1 className="page-head__title">
            Meu <em>perfil</em>
          </h1>
          <p className="page-head__sub">
            Mantenha seus dados atualizados para que a escola consiga entrar em contato e
            encontrar você rapidamente.
          </p>
        </div>
      </header>

      <section className="card profile-hero">
        <div className="profile-hero__avatar">
          <span className="avatar avatar--xl avatar--purple">{guardian.initials}</span>
          <button
            className="profile-hero__camera"
            onClick={() => pushToast('Upload de foto disponível na próxima versão.', 'info')}
            aria-label="Alterar foto"
          >
            <Camera size={13} />
          </button>
        </div>

        <div className="profile-hero__body">
          <h2 className="profile-hero__name">{guardian.name}</h2>
          <p className="profile-hero__email">
            <Mail size={12} /> {guardian.email}
          </p>
          <div className="profile-hero__chips">
            <span className="chip chip--purple">
              <UserRound size={11} /> {guardian.role}
            </span>
            <span className="chip chip--blue">{school.name}</span>
            <span className="chip">Ano letivo {school.year}</span>
          </div>
        </div>

        <div className="profile-hero__actions">
          <button
            className="btn btn--soft"
            onClick={() => pushToast('Enviamos um link de redefinição para o seu e-mail.', 'info')}
          >
            <KeyRound size={14} />
            Alterar senha
          </button>
        </div>
      </section>

      <div className="profile-layout">
        <div>
          <section className="card settings-card">
            <div className="settings-card__head">
              <span className="settings-icon">
                <UserRound size={16} />
              </span>
              <div>
                <h3>Dados do responsável</h3>
                <p>Informações usadas pela secretaria</p>
              </div>
            </div>

            <form
              className="settings-form"
              onSubmit={(event) => {
                event.preventDefault()
                pushToast('Dados atualizados com sucesso.')
              }}
            >
              <div className="field field--full">
                <label htmlFor="profile-name">Nome completo</label>
                <input
                  id="profile-name"
                  className="input"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="profile-email">E-mail</label>
                <input
                  id="profile-email"
                  className="input"
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="profile-phone">Telefone</label>
                <input
                  id="profile-phone"
                  className="input"
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                />
              </div>
              <div className="field field--full">
                <label htmlFor="profile-relation">Relação com a criança</label>
                <select
                  id="profile-relation"
                  className="select"
                  value={form.relation}
                  onChange={(event) => setForm({ ...form, relation: event.target.value })}
                >
                  <option>Responsável legal</option>
                  <option>Pai ou mãe</option>
                  <option>Avô ou avó</option>
                  <option>Responsável financeiro</option>
                </select>
              </div>
              <button className="btn btn--primary" type="submit">
                <Save size={14} />
                Salvar alterações
              </button>
            </form>
          </section>

          <section className="card settings-card">
            <div className="settings-card__head">
              <span className="settings-icon" style={{ background: 'var(--blue-soft)', color: 'var(--blue-600)' }}>
                <Users size={16} />
              </span>
              <div>
                <h3>Alunos vinculados</h3>
                <p>{children.length} crianças acompanhadas por esta conta</p>
              </div>
            </div>

            {children.map((child) => (
              <div className="child-link-card" key={child.id}>
                <span className={`avatar avatar--${child.tone}`}>{child.initials}</span>
                <span className="child-link-card__body">
                  <span className="child-link-card__name">{child.name}</span>
                  <span className="child-link-card__meta">
                    {child.grade} {child.className} · {child.shift} · {child.school}
                  </span>
                </span>
                <span className="chip chip--green">Ativo</span>
              </div>
            ))}

            <button
              className="btn btn--soft"
              style={{ marginTop: 12 }}
              onClick={() => pushToast('Vínculo de novos alunos será liberado pela secretaria.', 'info')}
            >
              Vincular outro aluno
            </button>
          </section>
        </div>

        <aside>
          <section className="card settings-card">
            <div className="settings-card__head">
              <span className="settings-icon" style={{ background: 'var(--amber-soft)', color: 'var(--amber-600)' }}>
                <Bell size={16} />
              </span>
              <div>
                <h3>Notificações</h3>
                <p>Escolha como quer ser avisado</p>
              </div>
            </div>

            <div className="pref-row">
              <span className="icon-tile icon-tile--blue" style={{ width: 32, height: 32 }}>
                <Smartphone size={14} />
              </span>
              <span className="pref-row__body">
                <span className="pref-row__title">Push no celular</span>
                <span className="pref-row__desc">Avisos urgentes e recados novos</span>
              </span>
              <button
                className={`switch ${preferences.push ? 'switch--on' : ''}`}
                onClick={() => toggle('push')}
                role="switch"
                aria-checked={preferences.push}
                aria-label="Notificações push"
              />
            </div>

            <div className="pref-row">
              <span className="icon-tile" style={{ width: 32, height: 32 }}>
                <Mail size={14} />
              </span>
              <span className="pref-row__body">
                <span className="pref-row__title">Resumo por e-mail</span>
                <span className="pref-row__desc">Uma mensagem por semana com a agenda</span>
              </span>
              <button
                className={`switch ${preferences.email ? 'switch--on' : ''}`}
                onClick={() => toggle('email')}
                role="switch"
                aria-checked={preferences.email}
                aria-label="Resumo por e-mail"
              />
            </div>

            <div className="pref-row">
              <span className="icon-tile icon-tile--green" style={{ width: 32, height: 32 }}>
                <Users size={14} />
              </span>
              <span className="pref-row__body">
                <span className="pref-row__title">Convites de reuniões</span>
                <span className="pref-row__desc">Confirmação de presença na agenda</span>
              </span>
              <button
                className={`switch ${preferences.weekly ? 'switch--on' : ''}`}
                onClick={() => toggle('weekly')}
                role="switch"
                aria-checked={preferences.weekly}
                aria-label="Convites de reuniões"
              />
            </div>

            <div className="pref-row">
              <span className="icon-tile icon-tile--ink" style={{ width: 32, height: 32 }}>
                <Smartphone size={14} />
              </span>
              <span className="pref-row__body">
                <span className="pref-row__title">Modo economia de dados</span>
                <span className="pref-row__desc">Baixa imagens no tráfego de celular</span>
              </span>
              <button
                className={`switch ${preferences.digest ? 'switch--on' : ''}`}
                onClick={() => toggle('digest')}
                role="switch"
                aria-checked={preferences.digest}
                aria-label="Modo economia de dados"
              />
            </div>
          </section>

          <section className="card session-card" style={{ marginTop: 16 }}>
            <div className="settings-card__head" style={{ marginBottom: 4 }}>
              <span className="settings-icon" style={{ background: 'var(--green-soft)', color: 'var(--green-600)' }}>
                <ShieldCheck size={16} />
              </span>
              <div>
                <h3>Segurança</h3>
                <p>Sessão atual: este dispositivo</p>
              </div>
            </div>

            <p className="session-card__line">
              <Phone size={12} /> {guardian.phone}
            </p>
            <p className="session-card__line">
              <ShieldCheck size={12} /> Acesso protegido com senha e verificação em duas etapas.
            </p>

            <button
              className="btn btn--danger"
              style={{ width: '100%' }}
              onClick={() => {
                logout()
                navigate('/login')
              }}
            >
              <LogOut size={14} />
              Sair da conta
            </button>
          </section>
        </aside>
      </div>
    </div>
  )
}
