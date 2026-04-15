import { useState } from 'react'
import { Topbar } from '@/components/Topbar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { getStudentAnalysis } from '@/services/api'
import { ShieldAlert, Search, Lightbulb, ClipboardList } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts'

const DONUT_COLORS = ['#3b82f6', '#ef4444']

export default function Predictions() {
  const [studentId, setStudentId] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handlePredict(e) {
    e.preventDefault()
    if (!studentId.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await getStudentAnalysis(studentId.trim())
      setResult(res.data)
    } catch (err) {
      if (err.response?.status === 404) {
        setError('Student records missing or unidentifiable.')
      } else {
        setError('Unable to generate student performance analysis.')
      }
    } finally {
      setLoading(false)
    }
  }

  const attendanceData = result?.attendance || []
  const marksData = result?.marks || []
  const donutData = result ? [
    { name: 'Present Hours', value: result.present_hours },
    { name: 'Absent Hours', value: result.absent_hours },
  ] : []

  return (
    <>
      <Topbar title="Student Performance Analysis" />
      <div className="p-6 md:p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Student Performance Analysis</h2>
          <p className="text-sm text-muted-foreground">Review attendance, marks, and actionable academic insights for an individual student.</p>
        </div>

        <Card className="border-border shadow-sm max-w-2xl">
          <CardHeader>
            <CardTitle className="text-lg">Student Lookup</CardTitle>
            <CardDescription>Enter a valid student ID and run the database-backed analysis.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePredict} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="number"
                  min="1"
                  placeholder="Enter student ID..."
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="pl-9 bg-muted/40"
                />
              </div>
              <Button type="submit" disabled={loading || !studentId.trim()} className="w-full sm:w-auto">
                {loading ? <Spinner className="h-4 w-4 text-primary-foreground" /> : 'Run Analysis'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {error && (
          <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-sm flex items-center gap-2">
            <ShieldAlert className="h-4 w-4" />
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="grid gap-6 xl:grid-cols-2">
              <Card className="border-border/50 shadow-md">
                <CardHeader>
                  <CardTitle>Attendance Chart</CardTitle>
                  <CardDescription>Subject vs attendance percentage.</CardDescription>
                </CardHeader>
                <CardContent>
                  {attendanceData.length === 0 ? (
                    <EmptyState title="No attendance data available" />
                  ) : (
                    <div className="h-[320px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={attendanceData} margin={{ top: 20, right: 20, left: 0, bottom: 10 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" opacity={0.3} vertical={false} />
                          <XAxis dataKey="subject" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }} />
                          <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tickFormatter={(value) => `${value}%`} tick={{ fill: 'var(--color-muted-foreground)' }} />
                          <Tooltip formatter={(value) => [`${value}%`, 'Attendance']} />
                          <Legend />
                          <Bar dataKey="percentage" name="Attendance %" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-border/50 shadow-md">
                <CardHeader>
                  <CardTitle>Marks Chart</CardTitle>
                  <CardDescription>Subject vs marks.</CardDescription>
                </CardHeader>
                <CardContent>
                  {marksData.length === 0 ? (
                    <EmptyState title="No marks data available" />
                  ) : (
                    <div className="h-[320px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={marksData} margin={{ top: 20, right: 20, left: 0, bottom: 10 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" opacity={0.3} vertical={false} />
                          <XAxis dataKey="subject" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }} />
                          <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted-foreground)' }} />
                          <Tooltip formatter={(value) => [`${value}`, 'Marks']} />
                          <Legend />
                          <Bar dataKey="score" name="Marks" fill="#10b981" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
              <Card className="border-border/50 shadow-md">
                <CardHeader>
                  <CardTitle>Present vs Absent Hours</CardTitle>
                  <CardDescription>Overall attendance split for the selected student.</CardDescription>
                </CardHeader>
                <CardContent>
                  {donutData.length === 0 || donutData.every((item) => item.value === 0) ? (
                    <EmptyState title="No attendance hours available" />
                  ) : (
                    <div className="h-[320px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={donutData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={75}
                            outerRadius={110}
                            paddingAngle={3}
                            label={({ name, value }) => `${name}: ${value}h`}
                          >
                            {donutData.map((entry, index) => (
                              <Cell key={entry.name} fill={DONUT_COLORS[index % DONUT_COLORS.length]} />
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

              <div className="grid gap-6">
                <Card className="border-border/50 shadow-md">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ShieldAlert className="h-4 w-4 text-amber-500" />
                      Insights
                    </CardTitle>
                    <CardDescription>Weaknesses detected from attendance, marks, and assignments.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {result.insights.length === 0 ? (
                      <EmptyState title="No weaknesses detected" />
                    ) : (
                      <div className="space-y-3">
                        {result.insights.map((item, index) => (
                          <div key={`${item}-${index}`} className="flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-sm">
                            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="border-border/50 shadow-md">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ClipboardList className="h-4 w-4 text-blue-600" />
                      Suggestions
                    </CardTitle>
                    <CardDescription>Recommended next steps based on the identified issues.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {result.suggestions.length === 0 ? (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Lightbulb className="h-4 w-4 text-emerald-500" />
                        No suggestions generated because no major issues were found.
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {result.suggestions.map((item, index) => (
                          <Badge key={`${item}-${index}`} variant="secondary" className="px-3 py-1 text-sm">
                            {item}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
