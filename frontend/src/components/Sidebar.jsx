import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, ShieldAlert, BookOpen, GraduationCap, CalendarCheck, MessageSquare, User, FileClock, Upload } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

export function Sidebar() {
  const { role } = useAuth()

  const adminNav = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/students', icon: Users, label: 'Students' },
    { to: '/predictions', icon: ShieldAlert, label: 'Student Analysis' },
    { to: '/exam-schedule', icon: FileClock, label: 'Exam Schedule' },
    { to: '/feedback', icon: MessageSquare, label: 'System Feedback' },
  ]

  const studentNav = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/courses', icon: BookOpen, label: 'Courses' },
    { to: '/grades', icon: GraduationCap, label: 'Grades' },
    { to: '/attendance', icon: CalendarCheck, label: 'Attendance' },
    { to: '/exam-schedule', icon: FileClock, label: 'Exam Schedule' },
    { to: '/feedback', icon: MessageSquare, label: 'Feedback' },
    { to: '/upload-assignment', icon: Upload, label: 'Assignments' },
    { to: '/profile', icon: User, label: 'Profile' },
  ]

  const navItems = role === 'admin' ? adminNav : studentNav

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-56 border-r border-border bg-card flex flex-col">
      <div className="flex h-14 items-center border-b border-border px-5">
        <span className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-2">
          <span className="h-6 w-6 rounded-md bg-primary/20 text-primary flex items-center justify-center font-bold">U</span>
          University Portal
        </span>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-accent text-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              }`
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-border px-5 py-3">
        <p className="text-xs text-muted-foreground">Active Role: {role.toUpperCase()}</p>
      </div>
    </aside>
  )
}
