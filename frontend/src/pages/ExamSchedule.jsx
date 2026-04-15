import { useEffect, useState } from 'react'
import { Topbar } from '@/components/Topbar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { PageLoader } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { getExamSchedule } from '@/services/api'

function formatMonthYear(dateValue) {
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateValue))
}

function formatExamDate(dateValue) {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateValue))
}

export default function ExamSchedule() {
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    async function loadExamSchedule() {
      try {
        const res = await getExamSchedule()
        setExams(res.data || [])
      } catch (err) {
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    loadExamSchedule()
  }, [])

  if (loading) return <><Topbar title="Exam Schedule" /><PageLoader /></>
  if (error) return <><Topbar title="Exam Schedule" /><div className="p-8"><EmptyState title="Unable to load exam schedule." /></div></>

  return (
    <>
      <Topbar title="Exam Schedule" />
      <div className="p-6 md:p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Exam Schedule</h2>
          <p className="text-sm text-muted-foreground">Upcoming examinations fetched directly from the academic database.</p>
        </div>

        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle>Semester Examination Plan</CardTitle>
            <CardDescription>Records are sorted by date in ascending order.</CardDescription>
          </CardHeader>
          <CardContent>
            {exams.length === 0 ? (
              <EmptyState title="No exam schedule available" />
            ) : (
              <div className="overflow-x-auto rounded-lg border border-border/60">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted/50 text-muted-foreground font-medium">
                    <tr>
                      <th className="py-3 px-4">S.No</th>
                      <th className="py-3 px-4">Month/Year</th>
                      <th className="py-3 px-4">Semester</th>
                      <th className="py-3 px-4">Subject Code</th>
                      <th className="py-3 px-4">Subject Name</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Session</th>
                      <th className="py-3 px-4">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60 bg-card">
                    {exams.map((exam, index) => (
                      <tr key={exam.id} className="hover:bg-muted/40 transition-colors">
                        <td className="py-3 px-4 tabular-nums">{index + 1}</td>
                        <td className="py-3 px-4">{formatMonthYear(exam.date)}</td>
                        <td className="py-3 px-4">{exam.semester}</td>
                        <td className="py-3 px-4 font-medium">{exam.subject_code}</td>
                        <td className="py-3 px-4">{exam.subject_name}</td>
                        <td className="py-3 px-4">{formatExamDate(exam.date)}</td>
                        <td className="py-3 px-4">{exam.session}</td>
                        <td className="py-3 px-4">{exam.time}</td>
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
