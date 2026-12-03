import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  children as mockChildren,
  guardian,
  initialAnnouncements,
  initialConversations,
  initialNotifications,
  initialTasks,
  type Announcement,
  type AppNotification,
  type Child,
  type Conversation,
  type Task,
} from '../data/mock'

// Base de dados de usuários validados — apenas responsáveis cadastrados no sistema
export type UserRole = 'responsavel' | 'admin' | 'professor'

type ValidUser = {
  email: string
  password: string
  role: UserRole
  name: string
  firstName: string
}

// Usuários válidos cadastrados no sistema (apenas estes podem logar)
const validUsers: ValidUser[] = [
  {
    email: 'vinicius.souza@email.com',
    password: 'senha123',
    role: 'responsavel',
    name: 'Vinícius Souza',
    firstName: 'Vinícius',
  },
  {
    email: 'maria.silva@colegioaurora.com.br',
    password: 'maria456',
    role: 'responsavel',
    name: 'Maria Silva',
    firstName: 'Maria',
  },
  {
    email: 'professor@colegioaurora.com.br',
    password: 'prof789',
    role: 'professor',
    name: 'Prof. Rafael Lima',
    firstName: 'Rafael',
  },
]

// Usuários registrados via cadastro (armazenados em localStorage)
type RegisteredUser = ValidUser & { id: string }
const REGISTERED_USERS_KEY = 'schoolplay.registeredUsers'

const loadRegisteredUsers = (): RegisteredUser[] => {
  try {
    const stored = window.localStorage.getItem(REGISTERED_USERS_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

const saveRegisteredUsers = (users: RegisteredUser[]) => {
  try {
    window.localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users))
  } catch {
    /* empty */
  }
}

export type ToastTone = 'success' | 'info' | 'error'

type Toast = {
  id: number
  message: string
  tone: ToastTone
}

type AppContextValue = {
  isAuthenticated: boolean
  login: (email: string, password: string) => boolean
  logout: () => void
  register: (name: string, email: string, password: string, role: UserRole) => boolean
  guardian: typeof guardian
  children: Child[]
  selectedChild: Child
  selectChild: (childId: string) => void
  tasks: Task[]
  toggleTask: (taskId: string) => void
  addTask: (task: Omit<Task, 'id' | 'status'>) => void
  pendingTasks: Task[]
  announcements: Announcement[]
  unreadAnnouncements: number
  markAnnouncementRead: (id: string) => void
  markAllAnnouncementsRead: () => void
  conversations: Conversation[]
  unreadMessages: number
  markConversationRead: (id: string) => void
  sendMessage: (conversationId: string, text: string) => void
  notifications: AppNotification[]
  unreadNotifications: number
  markNotificationsRead: () => void
  toasts: Toast[]
  pushToast: (message: string, tone?: ToastTone) => void
  dismissToast: (id: number) => void
}

const AppContext = createContext<AppContextValue | null>(null)

const SESSION_KEY = 'schoolplay.session'

function readSession() {
  try {
    return window.localStorage.getItem(SESSION_KEY) === 'active'
  } catch {
    return false
  }
}

export function AppProvider({ children: node }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(readSession)
  const [selectedChildId, setSelectedChildId] = useState(mockChildren[0].id)
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [announcements, setAnnouncements] = useState<Announcement[]>(initialAnnouncements)
  const [conversations, setConversations] = useState<Conversation[]>(initialConversations)
  const [notifications, setNotifications] = useState<AppNotification[]>(initialNotifications)
  const [toasts, setToasts] = useState<Toast[]>([])

  const selectedChild =
    mockChildren.find((child) => child.id === selectedChildId) ?? mockChildren[0]

  const pushToast = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000)
    setToasts((current) => [...current, { id, message, tone }])
  }, [])

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  useEffect(() => {
    if (toasts.length === 0) return
    const timers = toasts.map((toast) =>
      window.setTimeout(() => dismissToast(toast.id), 4200),
    )
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [toasts, dismissToast])

  const login = useCallback(
    (email: string, password: string) => {
      if (!email.trim() || !password.trim()) return false
      // Primeiro, busca entre usuários válidos (hardcoded)
      let user = validUsers.find(
        (u) => u.email === email && u.password === password,
      )
      // Se não encontrou, busca entre usuários registrados
      if (!user) {
        const registered = loadRegisteredUsers()
        user = registered.find(
          (u) => u.email === email && u.password === password,
        )
      }
      if (!user) {
        pushToast('E-mail ou senha inválidos.', 'error')
        return false
      }
      setIsAuthenticated(true)
      try {
        window.localStorage.setItem(SESSION_KEY, 'active')
      } catch {
        /* empty */
      }
      pushToast(`Bem-vindo de volta, ${user.firstName}!`)
      return true
    },
    [pushToast],
  )

  const register = useCallback(
    (name: string, email: string, password: string, role: UserRole) => {
      if (!name.trim() || !email.trim() || !password.trim()) {
        pushToast('Preencha todos os campos.', 'error')
        return false
      }
      // Verifica se o usuário já existe (entre os hardcoded e os registrados)
      const existingUser = validUsers.find((u) => u.email === email)
      if (existingUser) {
        pushToast('Este e-mail já está cadastrado.', 'error')
        return false
      }
      const registered = loadRegisteredUsers()
      const existingRegistered = registered.find((u) => u.email === email)
      if (existingRegistered) {
        pushToast('Este e-mail já está cadastrado.', 'error')
        return false
      }
      const newUser: RegisteredUser = {
        id: `user-${Date.now()}`,
        email,
        password,
        role,
        name,
        firstName: name.split(' ')[0],
      }
      const updated = [...registered, newUser]
      saveRegisteredUsers(updated)
      pushToast('Conta criada com sucesso! Faça login para continuar.')
      return true
    },
    [pushToast],
  )

  const logout = useCallback(() => {
    setIsAuthenticated(false)
    try {
      window.localStorage.removeItem(SESSION_KEY)
    } catch {
      /* empty */
    }
  }, [])

  const selectChild = useCallback(
    (childId: string) => {
      const child = mockChildren.find((item) => item.id === childId)
      if (!child) return
      setSelectedChildId(childId)
      pushToast(`Agora você está acompanhando ${child.firstName}.`, 'info')
    },
    [pushToast],
  )

  const toggleTask = useCallback(
    (taskId: string) => {
      setTasks((current) =>
        current.map((task) => {
          if (task.id !== taskId) return task
          const nextStatus = task.status === 'done' ? 'pending' : 'done'
          if (nextStatus === 'done') {
            pushToast('Tarefa marcada como concluída. Mandou bem!')
          } else {
            pushToast('Tarefa reaberta.', 'info')
          }
          return { ...task, status: nextStatus }
        }),
      )
    },
    [pushToast],
  )

  const addTask = useCallback(
    (task: Omit<Task, 'id' | 'status'>) => {
      setTasks((current) => [
        {
          ...task,
          id: `task-${Date.now()}`,
          status: 'pending',
        },
        ...current,
      ])
      pushToast('Tarefa criada e adicionada à agenda.')
    },
    [pushToast],
  )

  const markAnnouncementRead = useCallback((id: string) => {
    setAnnouncements((current) =>
      current.map((announcement) =>
        announcement.id === id ? { ...announcement, unread: false } : announcement,
      ),
    )
  }, [])

  const markAllAnnouncementsRead = useCallback(() => {
    setAnnouncements((current) => current.map((item) => ({ ...item, unread: false })))
    pushToast('Todos os comunicados foram marcados como lidos.')
  }, [pushToast])

  const markConversationRead = useCallback((id: string) => {
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === id ? { ...conversation, unread: 0 } : conversation,
      ),
    )
  }, [])

  const sendMessage = useCallback((conversationId: string, text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    const now = new Date()
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              lastTime: 'Agora',
              messages: [
                ...conversation.messages,
                {
                  id: `message-${Date.now()}`,
                  from: 'me',
                  text: trimmed,
                  time,
                },
              ],
            }
          : conversation,
      ),
    )
  }, [])

  const markNotificationsRead = useCallback(() => {
    setNotifications((current) => current.map((item) => ({ ...item, read: true })))
  }, [])

  const pendingTasks = useMemo(
    () => tasks.filter((task) => task.status !== 'done'),
    [tasks],
  )

  const unreadAnnouncements = useMemo(
    () => announcements.filter((announcement) => announcement.unread).length,
    [announcements],
  )

  const unreadMessages = useMemo(
    () => conversations.reduce((total, conversation) => total + conversation.unread, 0),
    [conversations],
  )

  const unreadNotifications = useMemo(
    () => notifications.filter((notification) => !notification.read).length,
    [notifications],
  )

  const value: AppContextValue = {
    isAuthenticated,
    login,
    logout,
    register,
    guardian,
    children: mockChildren,
    selectedChild,
    selectChild,
    tasks,
    toggleTask,
    addTask,
    pendingTasks,
    announcements,
    unreadAnnouncements,
    markAnnouncementRead,
    markAllAnnouncementsRead,
    conversations,
    unreadMessages,
    markConversationRead,
    sendMessage,
    notifications,
    unreadNotifications,
    markNotificationsRead,
    toasts,
    pushToast,
    dismissToast,
  }

  return <AppContext.Provider value={value}>{node}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside AppProvider')
  return context
}