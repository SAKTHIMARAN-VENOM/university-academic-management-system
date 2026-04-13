import { useState, useEffect } from 'react'
import { Topbar } from '@/components/Topbar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageLoader } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { getStudentFull } from '@/services/api'
import { useAuth } from '@/contexts/AuthContext'
import { GraduationCap } from 'lucide-react'

export default function Academic() {
  const { studentId } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const res = await getStudentFull(studentId)
        setData(res.data)
      } catch (err) { }
      setLoading(false)
    }
    load()
  }, [studentId])

  if (loading) return <><Topbar title="Academics" /><PageLoader /></>
  if (!data) return <><Topbar title="Academics" /><div className="p-8"><EmptyState title="Not found." /></div></>

  const recs = data.academic_records || []

  return (
    <>
      <Topbar title="Academics" />
      <div className="p-6 md:p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Academic Records</h2>
          <p className="text-sm text-muted-foreground">Comprehensive component-wise marks layout.</p>
        </div>

        <Card className="shadow-sm border-border">
          <CardHeader className="flex flex-row items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" />
            <CardTitle>Subject Transcripts</CardTitle>
          </CardHeader>
          <CardContent>
             {recs.length === 0 ? <EmptyState title="No grades published yet." /> : (
              <div className="overflow-x-auto border border-border/50 rounded-lg">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Subject</th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">CT1 (20)</th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">CT2 (20)</th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">Assignments (20)</th>
                      <th className="text-right py-3 px-4 font-bold text-foreground">Final Marks (100)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recs.map(r => (
                      <tr key={r.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                        <td className="py-3 px-4 font-medium">{r.course_name || `Course #${r.course_id}`}</td>
                        <td className="py-3 px-4 text-right tabular-nums text-muted-foreground">{r.ct1_marks}</td>
                        <td className="py-3 px-4 text-right tabular-nums text-muted-foreground">{r.ct2_marks}</td>
                        <td className="py-3 px-4 text-right tabular-nums text-muted-foreground">{r.assignment_marks}</td>
                        <td className="py-3 px-4 text-right font-bold tabular-nums">
                          <span className={r.final_marks < 50 ? 'text-red-500' : 'text-emerald-500'}>
                             {r.final_marks}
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
