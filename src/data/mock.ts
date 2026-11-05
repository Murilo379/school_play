import { addDays, isoDate, startOfDay } from '../lib/date'

export type Child = {
  id: string
  name: string
  firstName: string
  grade: string
  className: string
  school: string
  shift: string
  initials: string
  tone: 'purple' | 'blue'
}

export const guardian = {
  name: 'Vinícius Souza',
  firstName: 'Vinícius',
  initials: 'VS',
  role: 'Responsável',
  email: 'vinicius.souza@email.com',
  phone: '(11) 98765-4321',
}

export const children: Child[] = [
  {
    id: 'ana',
    name: 'Ana Beatriz Souza',
    firstName: 'Ana Beatriz',
    grade: '7º ano',
    className: 'B',
    school: 'Colégio Aurora',
    shift: 'Manhã',
    initials: 'AB',
    tone: 'purple',
  },
  {
    id: 'lucas',
    name: 'Lucas Souza',
    firstName: 'Lucas',
    grade: '3º ano',
    className: 'A',
    school: 'Colégio Aurora',
    shift: 'Tarde',
    initials: 'LS',
    tone: 'blue',
  },
]

export const school = {
  name: 'Colégio Aurora',
  year: '2026',
  coordination: 'Coordenação Pedagógica',
  phone: '(11) 3456-7890',
  email: 'secretaria@colegioaurora.com.br',
}

export type SubjectTone = {
  color: string
  soft: string
}

const SUBJECT_TONES: Record<string, SubjectTone> = {
  Português: { color: '#A23E6B', soft: '#FBEAF1' },
  Matemática: { color: '#6D28E8', soft: '#F1EAFF' },
  Ciências: { color: '#1D6FE0', soft: '#E9F2FF' },
  História: { color: '#B8772A', soft: '#FBF1E2' },
  Geografia: { color: '#1F8A70', soft: '#E7F5F1' },
  Inglês: { color: '#7A4BD6', soft: '#F2ECFF' },
  Artes: { color: '#D14C7A', soft: '#FDEBF2' },
  'Educação Física': { color: '#D97706', soft: '#FEF3E2' },
  'Projeto de Vida': { color: '#4F6B8A', soft: '#EDF2F7' },
  Música: { color: '#9C5BD6', soft: '#F5EDFF' },
  Acolhida: { color: '#756E80', soft: '#F2EFE9' },
  Intervalo: { color: '#8A8170', soft: '#F3EFE7' },
  Almoço: { color: '#B8772A', soft: '#FBF1E2' },
  Saída: { color: '#756E80', soft: '#F2EFE9' },
}

export function subjectTone(subject?: string): SubjectTone {
  if (!subject) return { color: '#756E80', soft: '#F2EFE9' }
  return SUBJECT_TONES[subject] ?? { color: '#6D28E8', soft: '#F1EAFF' }
}

export type ScheduleStatus = 'done' | 'now' | 'next'

export type ScheduleItem = {
  id: string
  start: string
  end: string
  title: string
  subject?: string
  teacher?: string
  room?: string
  kind: 'lesson' | 'break' | 'event'
  status: ScheduleStatus
}

type LessonTemplate = {
  subject: string
  title: string
  teacher: string
  room: string
}

const WEEK_TEMPLATES: Record<number, LessonTemplate[]> = {
  1: [
    { subject: 'Português', title: 'Leitura e produção textual', teacher: 'Prof.ª Helena Prado', room: 'Sala 12' },
    { subject: 'Matemática', title: 'Frações e números decimais', teacher: 'Prof. Rafael Lima', room: 'Sala 12' },
    { subject: 'Ciências', title: 'Ecossistemas brasileiros', teacher: 'Prof.ª Camila Reis', room: 'Lab. 02' },
    { subject: 'Educação Física', title: 'Circuito de habilidades', teacher: 'Prof. Bruno Sá', room: 'Quadra' },
  ],
  2: [
    { subject: 'Matemática', title: 'Expressões numéricas', teacher: 'Prof. Rafael Lima', room: 'Sala 12' },
    { subject: 'Inglês', title: 'Reading: daily routines', teacher: 'Prof.ª Sarah Collins', room: 'Sala 08' },
    { subject: 'Geografia', title: 'Formações vegetais', teacher: 'Prof. Diego Matos', room: 'Sala 12' },
    { subject: 'Artes', title: 'Cores e texturas', teacher: 'Prof.ª Luiza Braga', room: 'Ateliê' },
  ],
  3: [
    { subject: 'Ciências', title: 'Experimento: circuito elétrico', teacher: 'Prof.ª Camila Reis', room: 'Lab. 02' },
    { subject: 'Português', title: 'Gêneros jornalísticos', teacher: 'Prof.ª Helena Prado', room: 'Sala 12' },
    { subject: 'História', title: 'Brasil República', teacher: 'Prof. André Costa', room: 'Sala 12' },
    { subject: 'Projeto de Vida', title: 'Mapa de sonhos', teacher: 'Prof.ª Nina Alves', room: 'Sala 04' },
  ],
  4: [
    { subject: 'Matemática', title: 'Frações e números decimais', teacher: 'Prof. Rafael Lima', room: 'Sala 12' },
    { subject: 'Ciências', title: 'Experimento: circuito elétrico', teacher: 'Prof.ª Camila Reis', room: 'Lab. 02' },
    { subject: 'História', title: 'Brasil República', teacher: 'Prof. André Costa', room: 'Sala 12' },
    { subject: 'Inglês', title: 'Vocabulary: school life', teacher: 'Prof.ª Sarah Collins', room: 'Sala 08' },
  ],
  5: [
    { subject: 'Português', title: 'Roda de leitura', teacher: 'Prof.ª Helena Prado', room: 'Biblioteca' },
    { subject: 'Geografia', title: 'Mapas e territórios', teacher: 'Prof. Diego Matos', room: 'Sala 12' },
    { subject: 'Matemática', title: 'Revisão para o simulado', teacher: 'Prof. Rafael Lima', room: 'Sala 12' },
    { subject: 'Música', title: 'Ritmos e percussão', teacher: 'Prof. Caio Nunes', room: 'Sala de música' },
  ],
}

const today = startOfDay(new Date())

export function scheduleFor(date: Date): ScheduleItem[] {
  const day = date.getDay()
  const templates = WEEK_TEMPLATES[day]
  if (!templates) return []

  const reference = startOfDay(date).getTime()
  const todayTime = today.getTime()

  // For today, the status is resolved against the real clock so the dashboard
  // always highlights what is actually happening.
  const now = new Date()
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const toMinutes = (value: string) => {
    const [hours, minutes] = value.split(':').map(Number)
    return hours * 60 + minutes
  }

  const statusFor = (start: string, end: string, index: number): ScheduleStatus => {
    if (reference > todayTime) return 'next'
    if (reference < todayTime) return 'done'
    const startMinutes = toMinutes(start)
    const endMinutes = toMinutes(end)
    if (nowMinutes >= endMinutes) return 'done'
    if (nowMinutes >= startMinutes) return 'now'
    return index === 0 ? 'next' : 'next'
  }

  const lessonTimes = [
    ['08:00', '09:30'],
    ['09:50', '11:20'],
    ['12:00', '13:30'],
    ['13:40', '14:30'],
  ]

  const items: ScheduleItem[] = [
    {
      id: 'acolhida',
      start: '07:30',
      end: '08:00',
      title: 'Acolhida e roda de conversa',
      subject: 'Acolhida',
      room: 'Pátio coberto',
      kind: 'break',
      status: statusFor('07:30', '08:00', 0),
    },
  ]

  templates.forEach((template, index) => {
    const [start, end] = lessonTimes[index]
    items.push({
      id: `lesson-${index}`,
      start,
      end,
      title: template.title,
      subject: template.subject,
      teacher: template.teacher,
      room: template.room,
      kind: 'lesson',
      status: statusFor(start, end, index + 1),
    })

    if (index === 1) {
      items.push({
        id: 'intervalo-1',
        start: '09:30',
        end: '09:50',
        title: 'Intervalo',
        subject: 'Intervalo',
        room: 'Pátio coberto',
        kind: 'break',
        status: statusFor('09:30', '09:50', 2),
      })
    }

    if (index === 2) {
      items.push({
        id: 'almoco',
        start: '11:20',
        end: '12:00',
        title: 'Almoço no refeitório',
        subject: 'Almoço',
        room: 'Refeitório',
        kind: 'break',
        status: statusFor('11:20', '12:00', 3),
      })
    }

    if (index === 3) {
      items.push({
        id: 'intervalo-2',
        start: '13:30',
        end: '13:40',
        title: 'Intervalo',
        subject: 'Intervalo',
        room: 'Pátio coberto',
        kind: 'break',
        status: statusFor('13:30', '13:40', 4),
      })
    }
  })

  items.push({
    id: 'saida',
    start: '14:30',
    end: '14:45',
    title: 'Saída — portão principal',
    subject: 'Saída',
    room: 'Portão principal',
    kind: 'break',
    status: statusFor('14:30', '14:45', 5),
  })

  return items.sort((a, b) => a.start.localeCompare(b.start))
}

export const todaySchedule = scheduleFor(today)

export type Task = {
  id: string
  title: string
  description: string
  subject: string
  teacher: string
  due: string
  priority: 'alta' | 'media' | 'baixa'
  status: 'pending' | 'done' | 'late'
  attachment?: string
}

export const initialTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Lista de frações — capítulo 4',
    description:
      'Resolver os exercícios 1 a 12 da lista impressa. Revisar a simplificação de frações antes de entregar.',
    subject: 'Matemática',
    teacher: 'Prof. Rafael Lima',
    due: isoDate(addDays(today, 1)),
    priority: 'alta',
    status: 'pending',
    attachment: 'lista-fracoes-4.pdf',
  },
  {
    id: 'task-2',
    title: 'Relatório do experimento de ciências',
    description:
      'Descrever o passo a passo do circuito elétrico e trazer as observações do grupo em uma página.',
    subject: 'Ciências',
    teacher: 'Prof.ª Camila Reis',
    due: isoDate(addDays(today, 2)),
    priority: 'media',
    status: 'pending',
    attachment: 'roteiro-experimento.pdf',
  },
  {
    id: 'task-3',
    title: 'Linha do tempo — Brasil República',
    description:
      'Organizar os principais acontecimentos de 1889 a 1930 em uma linha do tempo ilustrada.',
    subject: 'História',
    teacher: 'Prof. André Costa',
    due: isoDate(addDays(today, 4)),
    priority: 'media',
    status: 'pending',
  },
  {
    id: 'task-4',
    title: 'Resumo do livro “O Cortiço”',
    description: 'Ficha de leitura com personagens principais, conflitos e trecho favorito.',
    subject: 'Português',
    teacher: 'Prof.ª Helena Prado',
    due: isoDate(addDays(today, -1)),
    priority: 'alta',
    status: 'late',
  },
  {
    id: 'task-5',
    title: 'Vocabulary journal — unit 6',
    description: 'Registrar 15 palavras novas e escrever uma frase para cada uma.',
    subject: 'Inglês',
    teacher: 'Prof.ª Sarah Collins',
    due: isoDate(addDays(today, -3)),
    priority: 'baixa',
    status: 'done',
  },
  {
    id: 'task-6',
    title: 'Mapa das formações vegetais',
    description: 'Colorir o mapa e identificar os biomas brasileiros com a legenda.',
    subject: 'Geografia',
    teacher: 'Prof. Diego Matos',
    due: isoDate(addDays(today, -5)),
    priority: 'media',
    status: 'done',
  },
  {
    id: 'task-7',
    title: 'Autorretrato em aquarela',
    description: 'Finalizar o autorretrato iniciado em sala e entregar no ateliê.',
    subject: 'Artes',
    teacher: 'Prof.ª Luiza Braga',
    due: isoDate(addDays(today, -7)),
    priority: 'baixa',
    status: 'done',
  },
  {
    id: 'task-8',
    title: 'Revisão da tabela de sempre — números decimais',
    description:
      'Reescrever no caderno a tabela de sempre com conversões de fração e decimal, página 42.',
    subject: 'Matemática',
    teacher: 'Prof. Rafael Lima',
    due: isoDate(addDays(today, -2)),
    priority: 'media',
    status: 'done',
  },
  {
    id: 'task-9',
    title: 'Questionário do experimento',
    description: 'Responder o questionário de observação do circuito elétrico.',
    subject: 'Ciências',
    teacher: 'Prof.ª Camila Reis',
    due: isoDate(addDays(today, -4)),
    priority: 'baixa',
    status: 'done',
  },
  {
    id: 'task-10',
    title: 'Fichamento de José de Alencar',
    description: 'Trazer o fichamento com tema, autor, obra e personagem principal.',
    subject: 'Português',
    teacher: 'Prof.ª Helena Prado',
    due: isoDate(addDays(today, 3)),
    priority: 'media',
    status: 'pending',
    attachment: 'modelo-fichamento.pdf',
  },
]

export type AnnouncementCategory = 'Eventos' | 'Avisos' | 'Pedagógico' | 'Urgente'

export type Announcement = {
  id: string
  title: string
  excerpt: string
  body: string[]
  category: AnnouncementCategory
  date: string
  author: string
  unread: boolean
  attachment?: string
}

export const initialAnnouncements: Announcement[] = [
  {
    id: 'notice-1',
    title: 'Reunião de pais e mestres',
    excerpt:
      'No dia 25 de outubro, às 19h, no Auditório. Vamos conversar sobre o 4º bimestre, rotinas de estudo e projetos da turma.',
    body: [
      'Olá, famílias! A reunião de pais e mestres do 4º bimestre acontecerá no dia 25 de outubro, às 19h, no Auditório do Colégio Aurora.',
      'Na pauta: apresentação do calendário do bimestre, combinados sobre tarefas e avaliações, projetos interdisciplinares e um espaço aberto para perguntas.',
      'A presença de pelo menos um responsável é muito importante. Caso não possa comparecer, avise a coordenação pelo canal de mensagens.',
    ],
    category: 'Eventos',
    date: isoDate(today),
    author: 'Coordenação Pedagógica',
    unread: true,
    attachment: 'pauta-reuniao-4bimestre.pdf',
  },
  {
    id: 'notice-2',
    title: 'Campanha do agasalho 2026',
    excerpt:
      'Até 30 de outubro, estamos arrecadando roupas e cobertores em bom estado. A caixa de doações fica na portaria.',
    body: [
      'A nossa campanha do agasalho começou! Até o dia 30 de outubro, receberemos roupas, cobertores e meias em bom estado de conservação.',
      'As doações serão destinadas a famílias acompanhadas pelo projeto social do bairro. A caixa está disponível na portaria, das 7h às 18h.',
      'Convide sua família e seus vizinhos a participar. Cada gesto aquece uma história.',
    ],
    category: 'Avisos',
    date: isoDate(addDays(today, -1)),
    author: 'Serviço Social',
    unread: true,
  },
  {
    id: 'notice-3',
    title: 'Novo cardápio do 4º bimestre',
    excerpt:
      'O cardápio da merenda foi atualizado com opções vegetarianas e mais frutas da estação. Confira os detalhes.',
    body: [
      'O novo cardápio da merenda já está disponível para consulta. A partir desta semana, teremos uma opção vegetariana todos os dias e frutas da estação nas sobremesas.',
      'A nutricionista responsável reforça que restrições alimentares devem ser comunicadas à secretaria com antecedência de 48 horas.',
      'O cardápio completo pode ser retirado na secretaria ou solicitado pelo canal de mensagens.',
    ],
    category: 'Avisos',
    date: isoDate(addDays(today, -2)),
    author: 'Secretaria Escolar',
    unread: true,
  },
  {
    id: 'notice-4',
    title: 'Simulado interdisciplinar — 2 de novembro',
    excerpt:
      'As turmas do 7º ano farão um simulado com 30 questões de Linguagens e Matemática. Veja como se preparar.',
    body: [
      'No dia 2 de novembro, as turmas do 7º ano participarão do simulado interdisciplinar, com 30 questões de Linguagens e Matemática.',
      'O simulado começa às 8h e tem duração de 2 horas. Os estudantes devem trazer lápis, borracha e caneta preta.',
      'A atividade compõe a nota do 4º bimestre e é uma boa oportunidade para identificar pontos de revisão. O gabarito será discutido em sala na semana seguinte.',
    ],
    category: 'Pedagógico',
    date: isoDate(addDays(today, -3)),
    author: 'Coordenação Pedagógica',
    unread: true,
    attachment: 'conteudos-simulado.pdf',
  },
  {
    id: 'notice-5',
    title: 'Feira de Ciências: inscrições abertas',
    excerpt:
      'Os grupos do 7º ano podem inscrever seus projetos até 28 de outubro. O tema deste ano é “Cidade Sustentável”.',
    body: [
      'Estão abertas as inscrições para a Feira de Ciências 2026, com o tema “Cidade Sustentável”. Cada grupo deve ter de 3 a 4 integrantes.',
      'Os projetos serão apresentados no dia 5 de novembro, na quadra da escola, das 9h às 12h, com visitação das famílias.',
      'A inscrição deve ser feita com a Prof.ª Camila Reis até 28 de outubro. Bons projetos para todo mundo!',
    ],
    category: 'Eventos',
    date: isoDate(addDays(today, -5)),
    author: 'Prof.ª Camila Reis',
    unread: false,
  },
  {
    id: 'notice-6',
    title: 'Ajuste no horário da saída',
    excerpt:
      'Durante a semana de avaliações, a saída do período da manhã será às 12h30. Confira as datas e combine a rotina com a criança.',
    body: [
      'Durante a semana de avaliações, entre os dias 3 e 6 de novembro, a saída do período da manhã será antecipada para 12h30.',
      'O acolhimento permanece disponível para quem precisa esperar até o horário habitual, mediante comunicação prévia.',
      'Pedimos que as famílias reforcem a rotina de chegada e saída com as crianças. Qualquer dúvida, fale com a secretaria.',
    ],
    category: 'Avisos',
    date: isoDate(addDays(today, -8)),
    author: 'Secretaria Escolar',
    unread: false,
  },
]

export type CalendarEvent = {
  id: string
  title: string
  date: string
  start: string
  end?: string
  location: string
  category: 'Evento' | 'Reunião' | 'Avaliação' | 'Entrega'
  description: string
}

export const calendarEvents: CalendarEvent[] = [
  {
    id: 'event-0',
    title: 'Aula de reforço — Français',
    date: isoDate(today),
    start: '11:20',
    end: '12:00',
    location: 'Sala 04',
    category: 'Evento',
    description:
      'Atendimento opcional de reforço no horário do almoço. Inscrições na secretaria até sexta-feira.',
  },
  {
    id: 'event-1',
    title: 'Reunião de pais e mestres',
    date: isoDate(addDays(today, 3)),
    start: '19:00',
    end: '20:30',
    location: 'Auditório',
    category: 'Reunião',
    description:
      'Encontro com a coordenação e professores do 7º ano para conversar sobre o 4º bimestre.',
  },
  {
    id: 'event-2',
    title: 'Passeio ao Museu da Língua Portuguesa',
    date: isoDate(addDays(today, 7)),
    start: '08:30',
    end: '12:30',
    location: 'Museu da Língua Portuguesa',
    category: 'Evento',
    description:
      'Saída da escola às 8h30, com retorno previsto para as 12h30. Autorização já entregue na agenda.',
  },
  {
    id: 'event-3',
    title: 'Simulado interdisciplinar',
    date: isoDate(addDays(today, 10)),
    start: '08:00',
    end: '10:00',
    location: 'Salas do 7º ano',
    category: 'Avaliação',
    description:
      '30 questões de Linguagens e Matemática. Trazer lápis, borracha e caneta preta.',
  },
  {
    id: 'event-4',
    title: 'Feira de Ciências 2026',
    date: isoDate(addDays(today, 14)),
    start: '09:00',
    end: '12:00',
    location: 'Quadra',
    category: 'Evento',
    description:
      'Apresentação dos projetos com o tema “Cidade Sustentável”. Visitação aberta às famílias.',
  },
  {
    id: 'event-5',
    title: 'Entrega dos boletins',
    date: isoDate(addDays(today, 18)),
    start: '17:00',
    end: '19:00',
    location: 'Secretaria',
    category: 'Entrega',
    description:
      'Retirada do boletim do 4º bimestre e devolutiva individual com a coordenação.',
  },
  {
    id: 'event-6',
    title: 'Festa da Primavera',
    date: isoDate(addDays(today, 5)),
    start: '15:00',
    end: '18:00',
    location: 'Pátio coberto',
    category: 'Evento',
    description:
      'Apresentações musicais e feira de artesanato das turmas. Trazer uma camiseta branca para a oficina de tie-dye.',
  },
  {
    id: 'event-7',
    title: 'Conselho de classe',
    date: isoDate(addDays(today, 21)),
    start: '14:00',
    end: '17:00',
    location: 'Sala dos professores',
    category: 'Reunião',
    description:
      'Encontro interno dos educadores para avaliação do bimestre. Não há atividade para os estudantes.',
  },
]

export type Grade = {
  subject: string
  teacher: string
  grade: number
  previous: number
  note?: string
}

export const grades: Grade[] = [
  {
    subject: 'Português',
    teacher: 'Prof.ª Helena Prado',
    grade: 8.5,
    previous: 8.0,
    note: 'Evolução consistente na produção textual. Continue praticando a revisão dos próprios textos.',
  },
  {
    subject: 'Matemática',
    teacher: 'Prof. Rafael Lima',
    grade: 7.8,
    previous: 7.2,
    note: 'Bom avanço em frações. Vale reforçar a resolução de problemas com mais etapas.',
  },
  {
    subject: 'Ciências',
    teacher: 'Prof.ª Camila Reis',
    grade: 9.2,
    previous: 8.8,
    note: 'Participação excelente nos experimentos e nos registros do caderno.',
  },
  {
    subject: 'História',
    teacher: 'Prof. André Costa',
    grade: 8.7,
    previous: 8.9,
    note: 'Leitura atenta e boas conexões entre os períodos históricos.',
  },
  {
    subject: 'Geografia',
    teacher: 'Prof. Diego Matos',
    grade: 8.4,
    previous: 8.1,
    note: 'Evolução na leitura de mapas. Atenção à organização das respostas dissertativas.',
  },
  {
    subject: 'Inglês',
    teacher: 'Prof.ª Sarah Collins',
    grade: 9.0,
    previous: 8.6,
    note: 'Ampliou o repertório de vocabulário e participa com segurança das atividades orais.',
  },
  {
    subject: 'Artes',
    teacher: 'Prof.ª Luiza Braga',
    grade: 9.5,
    previous: 9.4,
    note: 'Criatividade e cuidado com os detalhes. Os autorretratos ficaram incríveis!',
  },
  {
    subject: 'Educação Física',
    teacher: 'Prof. Bruno Sá',
    grade: 9.8,
    previous: 9.6,
    note: 'Excelente espírito de equipe e participação nas atividades coletivas.',
  },
]

export const bimesters = [
  { label: '1º bim.', average: 7.6 },
  { label: '2º bim.', average: 8.1 },
  { label: '3º bim.', average: 8.5 },
  { label: '4º bim.', average: 8.9 },
]

export type ChatMessage = {
  id: string
  from: 'me' | 'them'
  text: string
  time: string
}

export type Conversation = {
  id: string
  name: string
  role: string
  initials: string
  tone: 'purple' | 'blue' | 'green' | 'amber'
  online: boolean
  unread: number
  lastTime: string
  messages: ChatMessage[]
}

export const initialConversations: Conversation[] = [
  {
    id: 'camila',
    name: 'Camila Reis',
    role: 'Professora de Ciências',
    initials: 'CR',
    tone: 'purple',
    online: true,
    unread: 1,
    lastTime: '09:12',
    messages: [
      {
        id: 'm1',
        from: 'them',
        text: 'Oi, Vinícius! Tudo bem? A Ana Beatriz mandou muito bem no experimento de hoje. 💜',
        time: '08:58',
      },
      {
        id: 'm2',
        from: 'them',
        text: 'Ela liderou o grupo com bastante cuidado e ainda ajudou os colegas a montarem o circuito.',
        time: '08:59',
      },
      {
        id: 'm3',
        from: 'me',
        text: 'Que alegria ler isso, professora! Ela estava ansiosa para essa aula.',
        time: '09:10',
      },
      {
        id: 'm4',
        from: 'them',
        text: 'Ficou linda a apresentação! Vou guardar o relatório dela como exemplo para as outras turmas. 😊',
        time: '09:12',
      },
    ],
  },
  {
    id: 'rafael',
    name: 'Rafael Lima',
    role: 'Professor de Matemática',
    initials: 'RL',
    tone: 'blue',
    online: false,
    unread: 0,
    lastTime: 'Ontem',
    messages: [
      {
        id: 'm1',
        from: 'them',
        text: 'Oi, Vinícius! A Ana entregou a lista de frações na semana passada e o resultado foi muito bom.',
        time: '15:40',
      },
      {
        id: 'm2',
        from: 'me',
        text: 'Boa notícia! Ela comentou que teve dúvida em algumas questões. Vale a pena reforçar algo em casa?',
        time: '16:02',
      },
      {
        id: 'm3',
        from: 'them',
        text: 'Só os problemas com mais etapas. Deixei três exercícios extras na agenda dela. Qualquer coisa, me chame por aqui.',
        time: '16:15',
      },
    ],
  },
  {
    id: 'mariana',
    name: 'Mariana Alves',
    role: 'Coordenação Pedagógica',
    initials: 'MA',
    tone: 'green',
    online: true,
    unread: 2,
    lastTime: '2h',
    messages: [
      {
        id: 'm1',
        from: 'them',
        text: 'Bom dia, Vinícius! Tudo bem? Passando para confirmar sua presença na reunião de pais do dia 25.',
        time: '07:50',
      },
      {
        id: 'm2',
        from: 'them',
        text: 'Também queria combinar um horário para conversar sobre o projeto de vida da Ana Beatriz. Pode ser depois da reunião?',
        time: '07:52',
      },
    ],
  },
  {
    id: 'secretaria',
    name: 'Secretaria Escolar',
    role: 'Atendimento · Colégio Aurora',
    initials: 'SE',
    tone: 'amber',
    online: false,
    unread: 0,
    lastTime: 'Seg',
    messages: [
      {
        id: 'm1',
        from: 'them',
        text: 'Olá! O boletim do 3º bimestre já está disponível na área de desempenho. Qualquer dúvida, estamos à disposição.',
        time: '09:20',
      },
      {
        id: 'm2',
        from: 'me',
        text: 'Obrigado! Já conferimos por aqui. 👌',
        time: '09:32',
      },
    ],
  },
]

export type AppNotification = {
  id: string
  title: string
  description: string
  time: string
  tone: 'purple' | 'blue' | 'amber'
  read: boolean
}

export const initialNotifications: AppNotification[] = [
  {
    id: 'n1',
    title: 'Novo comunicado da coordenação',
    description: 'Reunião de pais em 25 de outubro, às 19h.',
    time: 'há 10 min',
    tone: 'purple',
    read: false,
  },
  {
    id: 'n2',
    title: 'Tarefa corrigida em Ciências',
    description: 'Relatório do experimento recebeu nota 9,2.',
    time: 'há 1 h',
    tone: 'blue',
    read: false,
  },
  {
    id: 'n3',
    title: 'Não esqueça: lista de frações',
    description: 'Entrega prevista para amanhã.',
    time: 'há 3 h',
    tone: 'amber',
    read: false,
  },
]

export const quickTips = [
  'Separar 20 minutos no fim da tarde para revisar a agenda ajuda a criança a criar autonomia.',
  'Perguntar “o que você aprendeu hoje?” abre mais conversas do que “como foi a prova?”.',
  'Deixar o material organizado na noite anterior deixa as manhãs mais leves para todo mundo.',
]
