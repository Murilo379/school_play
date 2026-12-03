import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarCheck,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Brand } from '../components/Brand'

export function Login() {
  const navigate = useNavigate()
  const { login, pushToast, register } = useApp()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (isRegister) {
      if (!name.trim() || !email.trim() || !password.trim()) {
        setError('Preencha todos os campos.')
        return
      }
      const success = register(name, email, password, 'responsavel')
      if (!success) {
        setError('Não foi possível criar a conta. Tente novamente.')
        return
      }
      setIsRegister(false)
      setName('')
      setEmail('')
      setPassword('')
      setError('')
      navigate('/login')
      return
    }
    if (!email.trim() || !password.trim()) {
      setError('Preencha e-mail e senha para continuar.')
      return
    }
    const success = login(email, password)
    if (!success) {
      setError('Não foi possível entrar. Tente novamente.')
      return
    }
    setError('')
    navigate('/inicio')
  }

  return (
    <div className="auth">
      <section className="auth__brand-side">
        <div className="auth__top">
          <Brand variant="light" size="lg" />
          <span className="auth__top-note">
            <Sparkles size={11} /> 2026 · Colégio Aurora
          </span>
        </div>

        <div className="auth__body">
          <h1 className="auth__headline">
            Mais do que uma agenda digital, uma <span className="accent">ponte</span> entre a escola
            e a família.
          </h1>
          <p className="auth__sub">
            Acompanhe a rotina da criança, receba comunicados da escola e converse com os
            professores em um só lugar — com calma e com tempo.
          </p>

          <div className="auth__points">
            <span className="auth__point">
              <ShieldCheck size={13} /> Ambiente seguro para famílias
            </span>
            <span className="auth__point">
              <CalendarCheck size={13} /> Agenda sempre atualizada
            </span>
            <span className="auth__point">
              <MessageCircle size={13} /> Professores a um clique
            </span>
          </div>
        </div>

        <div className="auth__footer">
          <span>
            © 2026 <strong>Schoolplay</strong> ·feito para famílias e escolas
          </span>
          <span>Privacidade · Termos</span>
        </div>

        <div className="auth__float auth__float--agenda">
          <span className="auth__float-icon">
            <CalendarCheck size={16} />
          </span>
          <span>
            <span className="auth__float-title">Agenda de hoje</span>
            <span className="auth__float-meta">4 aulas · 1 entrega</span>
          </span>
        </div>

        <div className="auth__float auth__float--recado">
          <span className="auth__float-icon">
            <MessageCircle size={16} />
          </span>
          <span>
            <span className="auth__float-title">Novo comunicado</span>
            <span className="auth__float-meta">Reunião de pais</span>
          </span>
          <span className="auth__float-badge">NOVO</span>
        </div>
      </section>

      <section className="auth__panel">
        <div className="auth__panel-inner">
          <div className="auth__mobile-logo">
            <Brand size="lg" />
          </div>

          <span className="eyebrow">
            <i className="eyebrow-dot" /> Área do responsável
          </span>
          <h2>Que bom ter você por aqui.</h2>
          <p className="auth__panel-sub">
            Entre com os dados cadastrados na secretaria para acompanhar a rotina da sua criança.
          </p>

          {isRegister ? (
            <form className="auth-form" onSubmit={handleSubmit}>
              {error ? (
                <p className="auth__error">
                  <TriangleAlert size={13} /> {error}
                </p>
              ) : null}

              <div className="field">
                <label htmlFor="name">Nome completo</label>
                <div className="input-wrap">
                  <Mail size={15} />
                  <input
                    id="name"
                    className="input"
                    placeholder="Nome completo"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="email">E-mail</label>
                <div className="input-wrap">
                  <Mail size={15} />
                  <input
                    id="email"
                    className="input"
                    type="email"
                    autoComplete="email"
                    placeholder="seu.email@email.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="password">Senha</label>
                <div className="input-wrap">
                  <Lock size={15} />
                  <input
                    id="password"
                    className="input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    style={{
                      position: 'absolute',
                      right: 12,
                      color: 'var(--ink-400)',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <button className="btn btn--primary auth-form__submit" type="submit">
                Criar conta
              </button>
              <button
                type="button"
                className="btn btn--soft auth-form__submit"
                onClick={() => setIsRegister(false)}
              >
                Já tem conta? Entrar
              </button>
            </form>
          ) : (
            <form className="auth-form" onSubmit={handleSubmit}>
              {error ? (
                <p className="auth__error">
                  <TriangleAlert size={13} /> {error}
                </p>
              ) : null}

              <div className="field">
                <label htmlFor="email">E-mail</label>
                <div className="input-wrap">
                  <Mail size={15} />
                  <input
                    id="email"
                    className="input"
                    type="email"
                    autoComplete="email"
                    placeholder="seu.email@email.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="password">Senha</label>
                <div className="input-wrap">
                  <Lock size={15} />
                  <input
                    id="password"
                    className="input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    style={{
                      position: 'absolute',
                      right: 12,
                      color: 'var(--ink-400)',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className="auth-form__row">
                <label className="check">
                  <input type="checkbox" defaultChecked />
                  Manter conectado neste dispositivo
                </label>
                <button type="button" className="text-link">
                  Esqueci minha senha
                </button>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => setIsRegister(true)}
                >
                  Criar conta
                </button>
              </div>

              <button className="btn btn--primary auth-form__submit" type="submit">
                Entrar na minha conta
              </button>
            </form>
          )}

          <div className="auth__demo">
            <span className="auth__demo-icon">
              <Sparkles size={14} />
            </span>
            <p>
              Demonstração: use um e-mail e senha cadastrados. <br />
              <button
                type="button"
                onClick={() => {
                  setEmail('vinicius.souza@email.com')
                  setPassword('senha123')
                  setError('')
                }}
              >
                Preencher acesso de exemplo
              </button>
            </p>
          </div>
)

          <p className="auth__help">
            Problemas para entrar? Fale com a <a href="mailto:secretaria@colegioaurora.com.br">secretaria</a>{' '}
            do Colégio Aurora.
          </p>

          <div className="auth__copyright">
            <span>Schoolplay · protótipo de front-end</span>
            <span>v0.1</span>
          </div>
        </div>
      </section>
    </div>
  )
}
