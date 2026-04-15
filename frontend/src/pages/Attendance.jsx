import { useState, useEffect } from 'react'
import { Topbar } from '@/components/Topbar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { PageLoader } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { getAttendanceSummary } from '@/services/api'
import { useAuth } from '@/contexts/AuthContext'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts'

const ATTENDANCE_COLORS = ['#3b82f6', '#ef4444']

export default function Attendance() {
  const { studentId } = useAuth()
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const res = await getAttendanceSummary(studentId)
        setSummary(res.data)
      } catch (err) {
        setSummary(null)
      } finally {
        setLoading(false)
      }
    }

    if (studentId) {
      load()
    }
  }, [studentId])

  if (loading) return <><Topbar title="Attendance Overview" /><PageLoader /></>
  if (!summary) return <><Topbar title="Attendance Overview" /><div className="p-8"><EmptyState title="Not found." /></div></>

  const att = summary.subject_wise_attendance || []
  const donutData = [
    { name: 'Present Hours', value: summary.total_present_hours },
    { name: 'Absent Hours', value: summary.total_absent_hours },
  ]
  const courseWiseData = att.map((item) => ({
    subject: item.subject,
    attendance: item.attendance_percentage,
  }))

  return (
    <>
      <Topbar title="Attendance Dashboard" />
      <div className="p-6 md:p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight font-serif text-foreground">Attendance Analytics</h2>
          <p className="text-sm text-muted-foreground">Subject-wise tracking of your physical participation ratio metrics.</p>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
          <Card className="shadow hover:shadow-md transition-shadow border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">Overall Attendance Percentage</CardTitle>
              <CardDescription>Computed from your total present and absent hours in PostgreSQL.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-border/60 bg-muted/20 p-4">
                <p className="text-sm text-muted-foreground">Overall Percentage</p>
                <p className={`mt-2 text-3xl font-bold tabular-nums ${summary.overall_percentage < 75 ? 'text-red-500' : 'text-emerald-500'}`}>
                  {summary.overall_percentage.toFixed(1)}%
                </p>
              </div>
              <div className="rounded-lg border border-border/60 bg-muted/20 p-4">
                <p className="text-sm text-muted-foreground">Present Hours</p>
                <p className="mt-2 text-2xl font-semibold tabular-nums text-blue-600">{summary.total_present_hours}h</p>
              </div>
              <div className="rounded-lg border border-border/60 bg-muted/20 p-4">
                <p className="text-sm text-muted-foreground">Absent Hours</p>
                <p className="mt-2 text-2xl font-semibold tabular-nums text-red-600">{summary.total_absent_hours}h</p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow hover:shadow-md transition-shadow border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">Present vs Absent Hours</CardTitle>
              <CardDescription>Donut chart showing your total attendance split.</CardDescription>
            </CardHeader>
            <CardContent>
              {summary.total_present_hours + summary.total_absent_hours === 0 ? (
                <EmptyState title="No attendance summary available" />
              ) : (
                <div className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={70}
                        outerRadius={100}
                        paddingAngle={3}
                        label={({ name, value }) => `${name}: ${value}h`}
                      >
                        {donutData.map((entry, index) => (
                          <Cell key={entry.name} fill={ATTENDANCE_COLORS[index % ATTENDANCE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value}h`, 'Hours']} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="shadow hover:shadow-md transition-shadow border-border">
          <CardHeader>
            <CardTitle className="text-card-foreground">Course-wise Attendance Chart</CardTitle>
            <CardDescription>Attendance percentage by subject using backend summary data.</CardDescription>
          </CardHeader>
          <CardContent>
            {att.length === 0 ? <EmptyState title="No Records Available" /> : (
              <div className="h-[350px] w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={courseWiseData} margin={{ top: 20, right: 30, left: 0, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" opacity={0.3} vertical={false} />
                    <XAxis
                      dataKey="subject"
                      tick={{ fill: 'var(--color-muted-foreground)', fontSize: 13 }}
                      axisLine={false}
                      tickLine={false}
                      dy={10}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: 'var(--color-muted-foreground)' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(val) => `${val}%`}
                    />
                    <Tooltip
                      cursor={{ fill: 'var(--color-muted)' }}
                      contentStyle={{ backgroundColor: 'var(--color-card)', borderRadius: '8px', border: '1px solid var(--color-border)', color: 'var(--color-foreground)' }}
                      formatter={(value) => [`${value}%`, 'Attendance']}
                    />
                    <Legend />
                    <Bar dataKey="attendance" name="Attendance %" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow hover:shadow-md transition-shadow border-border mt-6">
          <CardHeader>
            <CardTitle className="text-card-foreground">Tabular Records</CardTitle>
          </CardHeader>
          <CardContent>
            {att.length === 0 ? <EmptyState title="No Records" /> : (
              <div className="overflow-x-auto rounded-lg border border-border/60">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted/50 text-muted-foreground font-medium">
                    <tr>
                      <th className="py-3 px-4">Subject</th>
                      <th className="py-3 px-4 text-center">Present (Hours)</th>
                      <th className="py-3 px-4 text-center">Absent (Hours)</th>
                      <th className="py-3 px-4 text-right">Attendance Percentage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60 bg-card">
                    {att.map((a, index) => (
                      <tr key={`${a.subject}-${index}`} className="hover:bg-muted/40 transition-colors">
                        <td className="py-3 px-4 font-medium text-card-foreground">{a.subject}</td>
                        <td className="py-3 px-4 text-center tabular-nums text-blue-600 bg-blue-500/10">{a.present_hours}h</td>
                        <td className="py-3 px-4 text-center tabular-nums text-red-600 bg-red-500/10">{a.absent_hours}h</td>
                        <td className="py-3 px-4 text-right font-bold tabular-nums">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${a.attendance_percentage < 75 ? 'bg-red-500/10 text-red-700 dark:text-red-300' : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'}`}>
                            {a.attendance_percentage.toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
