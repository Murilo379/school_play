import { Navigate, Route, Routes } from 'react-router-dom'
import { useApp } from './context/AppContext'
import { AppShell } from './components/AppShell'
import { Login } from './pages/Login'
import { Dashboard } from './pages/Dashboard'
import { Agenda } from './pages/Agenda'
import { Tarefas } from './pages/Tarefas'
import { Comunicados } from './pages/Comunicados'
import { Mensagens } from './pages/Mensagens'
import { Calendario } from './pages/Calendario'
import { Desempenho } from './pages/Desempenho'
import { Perfil } from './pages/Perfil'
import { AdminEvents } from './pages/AdminEvents'

export default function App() {
  const { isAuthenticated } = useApp()

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/inicio" replace /> : <Login />}
      />
      <Route
        element={isAuthenticated ? <AppShell /> : <Navigate to="/login" replace />}
      >
        <Route path="/" element={<Navigate to="/inicio" replace />} />
        <Route path="/inicio" element={<Dashboard />} />
        <Route path="/agenda" element={<Agenda />} />
        <Route path="/tarefas" element={<Tarefas />} />
        <Route path="/comunicados" element={<Comunicados />} />
        <Route path="/mensagens" element={<Mensagens />} />
        <Route path="/calendario" element={<Calendario />} />
        <Route
          path="/admin/eventos"
          element={
            isAuthenticated ? <AdminEvents /> : <Navigate to="/login" replace />
          }
        />
        <Route path="/desempenho" element={<Desempenho />} />
        <Route path="/perfil" element={<Perfil />} />
      </Route>
      <Route path="*" element={<Navigate to="/inicio" replace />} />
    </Routes>
  )
}
