import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [role, setRole] = useState(null)
  const [studentId, setStudentId] = useState(null)
  const [userLoginId, setUserLoginId] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const storedRole = localStorage.getItem('role')
    const storedLoginId = localStorage.getItem('login_id')

    if (token) {
      setRole(storedRole)
      setUserLoginId(storedLoginId)
      
      // If student, attempt to resolve their primary id
      // Since our fake login isn't returning DB id directly mapped on frontend yet
      // We will parse 'student1' -> 1
      if (storedRole === 'student' && storedLoginId) {
        const parsedId = storedLoginId.replace('student', '')
        setStudentId(parseInt(parsedId) || 1)
      }
    }
  }, [])

  const loginUser = (token, userRole, loginId) => {
    localStorage.setItem('token', token)
    localStorage.setItem('role', userRole)
    localStorage.setItem('login_id', loginId)
    setRole(userRole)
    setUserLoginId(loginId)
    if (userRole === 'student') {
        const parsedId = loginId.replace('student', '')
        setStudentId(parseInt(parsedId) || 1)
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    localStorage.removeItem('login_id')
    setRole(null)
    setStudentId(null)
    setUserLoginId(null)
  }

  return (
    <AuthContext.Provider value={{ role, studentId, userLoginId, loginUser, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
