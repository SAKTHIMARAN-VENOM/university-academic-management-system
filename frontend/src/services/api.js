import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const login = (data) => api.post('/login', data)
export const getStats = () => api.get('/stats')
export const getTopStudents = () => api.get('/top-students')
export const getStudents = () => api.get('/students')
export const getStudentPerformance = (id) => api.get(`/student-performance/${id}`)
export const predictRisk = (id) => api.post(`/predict-risk/${id}`)
export const getAttendanceSummary = (id) => api.get(`/attendance/summary/${id}`)
export const getExamSchedule = () => api.get('/exam-schedule')
export const getStudentAnalysis = (id) => api.get(`/student-analysis/${id}`)
export const getStudentProfile = (id) => api.get(`/students/${id}/profile`)
export const getStudentAttendance = (id) => api.get(`/students/${id}/attendance`)
export const getStudentFees = (id) => api.get(`/students/${id}/fees`)
export const getStudentInsights = (id) => api.get(`/students/${id}/insights`)
export const getAllStudentStats = () => api.get('/stats')
export const getStudentFull = (id) => api.get(`/students/${id}/full`)
export const getStudentPrediction = (id) => api.get(`/students/${id}/prediction`)
export const submitFeedback = (data) => api.post('/feedback', data)
export const getFeedbacks = () => api.get('/feedback')
export const getCoreProfile = () => api.get('/profile')
export const updateCoreProfile = (data) => api.put('/profile', data)

// Assignment APIs
export const getAssignmentSubjects = () => api.get('/assignment/subjects')
export const uploadAssignment = (formData) =>
  api.post('/assignment/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
export const getStudentAssignments = (studentId) => api.get(`/assignments/${studentId}`)

export default api
