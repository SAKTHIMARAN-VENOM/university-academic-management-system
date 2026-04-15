import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from '@/layouts/AppLayout'
import Dashboard from '@/pages/Dashboard'
import Students from '@/pages/Students'
import StudentDetail from '@/pages/StudentDetail'
import Predictions from '@/pages/Predictions'
import Profile from '@/pages/Profile'
import Academic from '@/pages/Academic'
import Attendance from '@/pages/Attendance'
import ExamSchedule from '@/pages/ExamSchedule'
import Fees from '@/pages/Fees'
import Login from '@/pages/Login'
import Feedback from '@/pages/Feedback'
import Courses from '@/pages/Courses'
import UploadAssignment from '@/pages/UploadAssignment'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { role } = useAuth();
  if (!role) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            
            <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
              {/* Core Root Map */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />

              {/* Shared Component Base */}
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/feedback" element={<Feedback />} />

              {/* Admin Routes */}
              <Route path="/students" element={<ProtectedRoute allowedRoles={['admin']}><Students /></ProtectedRoute>} />
              <Route path="/students/:id" element={<ProtectedRoute allowedRoles={['admin']}><StudentDetail /></ProtectedRoute>} />
              <Route path="/predictions" element={<ProtectedRoute allowedRoles={['admin']}><Predictions /></ProtectedRoute>} />
              <Route path="/exam-schedule" element={<ExamSchedule />} />
              
              {/* Shared or Student-specific Routes */}
              <Route path="/profile" element={<ProtectedRoute allowedRoles={['student']}><Profile /></ProtectedRoute>} />
              <Route path="/courses" element={<ProtectedRoute allowedRoles={['student']}><Courses /></ProtectedRoute>} />
              <Route path="/grades" element={<ProtectedRoute allowedRoles={['student']}><Academic /></ProtectedRoute>} />
              <Route path="/attendance" element={<ProtectedRoute allowedRoles={['student']}><Attendance /></ProtectedRoute>} />
              <Route path="/student-exams" element={<ProtectedRoute allowedRoles={['student']}><Navigate to="/exam-schedule" replace /></ProtectedRoute>} />
              <Route path="/fees" element={<ProtectedRoute allowedRoles={['student']}><Fees /></ProtectedRoute>} />
              <Route path="/upload-assignment" element={<ProtectedRoute allowedRoles={['student']}><UploadAssignment /></ProtectedRoute>} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
