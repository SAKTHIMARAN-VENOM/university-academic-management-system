import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Topbar } from '@/components/Topbar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { PageLoader, Spinner } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { getStats, getTopStudents, getStudentFull } from '@/services/api'
import { useAuth } from '@/contexts/AuthContext'
import { Users, TrendingUp, Trophy, Activity, ShieldAlert } from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Legend
} from 'recharts'
function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [topStudents, setTopStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsRes, topRes] = await Promise.all([getStats(), getTopStudents()])
        setStats(statsRes.data)
        setTopStudents(topRes.data)
      } catch (err) {
        setError('Failed to load analytical data')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) return <PageLoader />
  if (error) return <div className="p-8"><EmptyState title={error} description="Check your backend connection." /></div>

  const chartData = topStudents.map((s) => ({
    name: s.name.split(' ')[0],
    marks: parseFloat(s.average_marks.toFixed(1)),
  }))

  const barColors = ['var(--color-primary)', '#38bdf8', '#818cf8', '#c084fc', '#e879f9']

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Platform Overview</h2>
        <p className="text-sm text-muted-foreground">Key performance indicators across all departments.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-sm border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Enrolled</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tabular-nums">{stats?.total_students ?? 0}</div>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Global Avg Marks</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tabular-nums">{stats?.average_marks?.toFixed(1) ?? '0.0'}</div>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-border bg-gradient-to-br from-card to-muted/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Courses</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tabular-nums text-muted-foreground">24</div>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Critical Cases</CardTitle>
            <ShieldAlert className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tabular-nums text-red-500 flex items-baseline gap-2">
              4 <span className="text-sm font-normal text-muted-foreground">identified</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-3 shadow-sm border-border">
          <CardHeader>
            <CardTitle>Top Performer Metrics</CardTitle>
            <CardDescription>Average standard scores mapped against standard deviation limiters.</CardDescription>
          </CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <EmptyState title="No chart data" />
            ) : (
              <div className="h-[280px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorMarks" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: 'var(--color-muted-foreground)' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'var(--color-muted-foreground)' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)', borderRadius: '8px' }}
                      itemStyle={{ color: 'var(--color-foreground)' }}
                    />
                    <Area type="monotone" dataKey="marks" stroke="var(--color-primary)" fillOpacity={1} fill="url(#colorMarks)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 shadow-sm border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-500" /> Leaderboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topStudents.length === 0 ? (
              <EmptyState title="No data yet" description="Add students to see rankings." />
            ) : (
              <div className="space-y-4">
                {topStudents.map((s, idx) => (
                  <div key={s.student_id} className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-muted/20">
                    <div className="flex items-center gap-3">
                      <span className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${idx === 0 ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400' : 'bg-secondary text-secondary-foreground'}`}>
                        {s.rank}
                      </span>
                      <span className="font-medium text-sm">{s.name}</span>
                    </div>
                    <span className="text-sm font-bold tabular-nums">{s.average_marks.toFixed(1)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function StudentDashboard() {
  const { studentId } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadSelf() {
      try {
        const res = await getStudentFull(studentId)
        setData(res.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadSelf()
  }, [studentId])

  if (loading) return <PageLoader />
  if (!data) return <div className="p-8"><EmptyState title="Unable to retrieve your records." /></div>

  const perf = data.performance
  const att = data.attendance || []
  const acc = data.academic_records || []

  // Metrics requested
  const totalCourses = acc.length || att.length || 0;
  let pres = 0, abs = 0;
  att.forEach(a => { pres += a.present_hours; abs += a.absent_hours });
  const totalHours = pres + abs;
  const attendancePercentage = totalHours > 0 ? ((pres / totalHours) * 100).toFixed(1) : '0.0';
  const sgpa = perf?.average_final_marks ? (perf.average_final_marks / 10).toFixed(2) : '0.00';

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight font-serif text-foreground">
          Welcome back, {data.student.name.split(' ')[0]}!
        </h2>
        <p className="text-muted-foreground mt-1">Here is your quick academic summary for the semester.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="shadow hover:shadow-md transition-shadow border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm uppercase tracking-wider font-semibold text-muted-foreground">Total Courses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl justify-center font-bold text-blue-600">{totalCourses}</div>
          </CardContent>
        </Card>

        <Card className="shadow hover:shadow-md transition-shadow border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm uppercase tracking-wider font-semibold text-muted-foreground">Attendance %</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-4xl font-bold ${Number(attendancePercentage) < 75 ? 'text-red-500' : 'text-emerald-500'}`}>
              {attendancePercentage}%
            </div>
          </CardContent>
        </Card>

        <Card className="shadow hover:shadow-md transition-shadow border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm uppercase tracking-wider font-semibold text-muted-foreground">Predicted SGPA</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-4xl font-bold ${Number(sgpa) < 5.0 ? 'text-red-500' : 'text-blue-600'}`}>
              {sgpa}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <h3 className="text-xl font-semibold mb-4 text-foreground">Quick Navigation</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/courses" className="flex items-center justify-center p-6 bg-card border border-border rounded-xl shadow-sm hover:shadow-md hover:border-blue-300 hover:text-blue-600 transition-all font-medium text-card-foreground">
            Current Courses
          </Link>
          <Link to="/grades" className="flex items-center justify-center p-6 bg-card border border-border rounded-xl shadow-sm hover:shadow-md hover:border-blue-300 hover:text-blue-600 transition-all font-medium text-card-foreground">
            Grades & Records
          </Link>
          <Link to="/attendance" className="flex items-center justify-center p-6 bg-card border border-border rounded-xl shadow-sm hover:shadow-md hover:border-blue-300 hover:text-blue-600 transition-all font-medium text-card-foreground">
            Attendance Insights
          </Link>
          <Link to="/feedback" className="flex items-center justify-center p-6 bg-card border border-border rounded-xl shadow-sm hover:shadow-md hover:border-blue-300 hover:text-blue-600 transition-all font-medium text-card-foreground">
            Submit Feedback
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { role } = useAuth()
  return (
    <>
      <Topbar title="Dashboard" />
      {role === 'admin' ? <AdminDashboard /> : <StudentDashboard />}
    </>
  )
}
