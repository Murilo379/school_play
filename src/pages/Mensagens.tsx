import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  Info,
  MessageCircle,
  Paperclip,
  Phone,
  Search,
  Send,
  Smile,
  Video,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Modal, ModalHead } from '../components/Modal'
import { EmptyState } from '../components/EmptyState'

const QUICK_REPLIES = [
  'Obrigado pela informação!',
  'Vamos conferir a agenda.',
  'Podemos conversar amanhã?',
  'A Ana está à disposição.',
]

export function Mensagens() {
  const { conversations, markConversationRead, sendMessage, pushToast, selectedChild } = useApp()
  const [selectedId, setSelectedId] = useState(conversations[0]?.id ?? '')
  const [draft, setDraft] = useState('')
  const [search, setSearch] = useState('')
  const [chatOpen, setChatOpen] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)
  const bodyRef = useRef<HTMLDivElement>(null)

  const active = conversations.find((conversation) => conversation.id === selectedId)

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return conversations
    return conversations.filter(
      (conversation) =>
        conversation.name.toLowerCase().includes(term) ||
        conversation.role.toLowerCase().includes(term),
    )
  }, [conversations, search])

  useEffect(() => {
    const element = bodyRef.current
    if (element) element.scrollTop = element.scrollHeight
  }, [selectedId, active?.messages.length])

  function selectConversation(id: string) {
    setSelectedId(id)
    setChatOpen(true)
    markConversationRead(id)
  }

  function handleSend() {
    if (!active || !draft.trim()) return
    sendMessage(active.id, draft)
    setDraft('')
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">
            <i className="eyebrow-dot" /> Canal com a escola
          </span>
          <h1 className="page-head__title">
            Conversas <em>com professores</em>
          </h1>
          <p className="page-head__sub">
            Tire dúvidas sobre aulas, tarefas e rotina. Mensagens enviadas aqui ficam registradas
            para acompanhamento da escola.
          </p>
        </div>
      </header>

      <section className={`card messenger ${chatOpen ? 'messenger--chat-open' : ''}`}>
        <div className="chat-list">
          <div className="chat-list__head">
            <div className="chat-list__title-row">
              <h3 className="chat-list__title">Conversas</h3>
              <span className="tiny muted">{conversations.length} contatos</span>
            </div>
            <div className="chat-list__search">
              <Search size={13} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar contato…"
                aria-label="Buscar contato"
              />
            </div>
          </div>

          <div className="chat-contacts">
            {filtered.map((conversation) => {
              const last = conversation.messages[conversation.messages.length - 1]
              return (
                <button
                  key={conversation.id}
                  className={`chat-contact ${conversation.id === selectedId ? 'chat-contact--active' : ''}`}
                  onClick={() => selectConversation(conversation.id)}
                >
                  <span className={`avatar avatar--${conversation.tone}`}>
                    {conversation.initials}
                  </span>
                  <span className="chat-contact__body">
                    <span className="chat-contact__top">
                      <span className="chat-contact__name">{conversation.name}</span>
                      <span className="chat-contact__time">{conversation.lastTime}</span>
                    </span>
                    <span className="chat-contact__role">{conversation.role}</span>
                    <span className="chat-contact__preview">{last?.text}</span>
                  </span>
                  {conversation.unread > 0 ? (
                    <span className="chat-contact__badge">{conversation.unread}</span>
                  ) : null}
                </button>
              )
            })}
          </div>
        </div>

        <div className="chat-panel">
          {active ? (
            <>
              <div className="chat-head">
                <button
                  className="chat-back"
                  onClick={() => setChatOpen(false)}
                  aria-label="Voltar para conversas"
                >
                  <ArrowLeft size={15} />
                </button>
                <span className={`avatar avatar--${active.tone}`}>{active.initials}</span>
                <span className="chat-head__body">
                  <span className="chat-head__name-row">
                    <span className="chat-head__name">{active.name}</span>
                  </span>
                  <span className="chat-head__status">
                    <i className={`dot ${active.online ? 'dot--live' : ''}`} />
                    {active.online ? 'Online agora' : active.role}
                  </span>
                </span>
                <span className="chat-head__actions">
                  <button
                    className="btn btn--icon"
                    onClick={() => pushToast('Chamada de vídeo disponível na próxima versão.', 'info')}
                    aria-label="Chamada de vídeo"
                  >
                    <Video size={14} />
                  </button>
                  <button
                    className="btn btn--icon"
                    onClick={() => pushToast('Ligação direta disponível na próxima versão.', 'info')}
                    aria-label="Ligar"
                  >
                    <Phone size={14} />
                  </button>
                  <button
                    className="btn btn--icon"
                    onClick={() => setInfoOpen(true)}
                    aria-label="Informações do contato"
                  >
                    <Info size={14} />
                  </button>
                </span>
              </div>

              <div className="chat-body" ref={bodyRef}>
                <p className="chat-day">Hoje</p>
                {active.messages.map((message) => (
                  <div key={message.id} className={`msg ${message.from === 'me' ? 'msg--me' : ''}`}>
                    {message.text}
                    <span className="msg__time">{message.time}</span>
                  </div>
                ))}
              </div>

              <div className="chat-replies">
                {QUICK_REPLIES.map((reply) => (
                  <button
                    key={reply}
                    className="quick-reply"
                    onClick={() => {
                      setDraft(reply)
                    }}
                  >
                    {reply}
                  </button>
                ))}
              </div>

              <form
                className="chat-composer"
                onSubmit={(event) => {
                  event.preventDefault()
                  handleSend()
                }}
              >
                <button
                  type="button"
                  className="btn btn--icon"
                  onClick={() => pushToast('Envio de anexos em breve.', 'info')}
                  aria-label="Anexar arquivo"
                >
                  <Paperclip size={15} />
                </button>
                <textarea
                  className="chat-composer__input"
                  placeholder={`Escreva para ${active.name}…`}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault()
                      handleSend()
                    }
                  }}
                  aria-label="Mensagem"
                />
                <button
                  className="btn btn--icon"
                  type="button"
                  onClick={() => pushToast('Emojis em breve.', 'info')}
                  aria-label="Emoji"
                >
                  <Smile size={15} />
                </button>
                <button
                  className="chat-composer__send"
                  type="submit"
                  disabled={!draft.trim()}
                  aria-label="Enviar mensagem"
                >
                  <Send size={16} />
                </button>
              </form>
            </>
          ) : (
            <EmptyState
              icon={<MessageCircle size={22} />}
              title="Escolha uma conversa"
              description="Selecione um contato para ver o histórico de mensagens."
            />
          )}
        </div>
      </section>

      <Modal open={infoOpen} onClose={() => setInfoOpen(false)} titleId="contact-info-title">
        {active ? (
          <>
            <ModalHead
              eyebrow={<span className="chip chip--purple">{active.role}</span>}
              title={active.name}
              sub="Contato do Colégio Aurora"
              titleId="contact-info-title"
            />
            <div className="modal__body">
              <div className="detail-grid">
                <div className="detail-box">
                  <p className="detail-box__label">Turma</p>
                  <p className="detail-box__value">
                    {selectedChild.grade} {selectedChild.className}
                  </p>
                </div>
                <div className="detail-box">
                  <p className="detail-box__label">Aluno</p>
                  <p className="detail-box__value">{selectedChild.name}</p>
                </div>
                <div className="detail-box">
                  <p className="detail-box__label">Tempo de resposta</p>
                  <p className="detail-box__value">Até 1 dia útil</p>
                </div>
                <div className="detail-box">
                  <p className="detail-box__label">Status</p>
                  <p className="detail-box__value">
                    {active.online ? 'Online agora' : 'Fora do horário'}
                  </p>
                </div>
              </div>
              <p className="detail-note">
                Mensagens trocadas por aqui também ficam registradas no histórico da escola,
                garantindo a segurança dos alunos e das famílias.
              </p>
            </div>
            <div className="modal__footer">
              <button className="btn btn--soft" onClick={() => setInfoOpen(false)}>
                Fechar
              </button>
            </div>
          </>
        ) : null}
      </Modal>
    </div>
  )
}
