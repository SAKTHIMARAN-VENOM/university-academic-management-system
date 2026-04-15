import { useState, useEffect } from 'react'
import { Topbar } from '@/components/Topbar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { PageLoader } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { getStudentFull } from '@/services/api'
import { useAuth } from '@/contexts/AuthContext'
import { BookOpen } from 'lucide-react'

export default function Courses() {
  const { studentId, role } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      if (role !== 'student') {
        setLoading(false)
        return;
      }
      try {
        const res = await getStudentFull(studentId)
        setData(res.data)
      } catch (err) { }
      setLoading(false)
    }
    load()
  }, [studentId, role])

  if (role !== 'student') {
      return (
        <>
            <Topbar title="Enrolled Courses" />
            <div className="p-8">
                <EmptyState title="Not accessible by admins." />
            </div>
        </>
      )
  }

  if (loading) return <><Topbar title="Enrolled Courses" /><PageLoader /></>
  if (!data) return <><Topbar title="Enrolled Courses" /><div className="p-8"><EmptyState title="Records not found." /></div></>

  // Assuming `academic_records` corresponds strongly to courses they're currently enrolled in.
  const courses = data.academic_records || []

  return (
    <>
      <Topbar title="Current Academic Courses" />
      <div className="p-6 md:p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight font-serif text-foreground">Your Registered Courses</h2>
          <p className="text-sm text-muted-foreground">Overview of the current semester's curriculum.</p>
        </div>

        {courses.length === 0 ? (
            <EmptyState title="No active courses found for the current semester." />
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map(course => (
                <Card key={course.course_id} className="shadow hover:shadow-md transition-all border-border">
                <CardHeader className="flex flex-row items-start gap-4 pb-4">
                    <div className="h-10 w-10 min-w-10 bg-blue-500/10 rounded-lg flex items-center justify-center border border-blue-500/20">
                      <BookOpen className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg text-card-foreground">{course.course_name || `Course #${course.course_id}`}</CardTitle>
                      <CardDescription className="uppercase tracking-wider text-xs font-semibold mt-1">Course Code: #{course.course_id}</CardDescription>
                    </div>
                </CardHeader>
                <CardContent className="pt-2 border-t border-border/60 bg-muted/30 rounded-b-xl pb-4">
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground font-medium">Credits:</span>
                        <span className="font-semibold text-foreground">4 Credits</span>
                    </div>
                    <div className="flex justify-between items-center text-sm mt-2">
                        <span className="text-muted-foreground font-medium">Status:</span>
                        <span className="font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full text-xs">Active</span>
                    </div>
                </CardContent>
                </Card>
            ))}
            </div>
        )}
      </div>
    </>
  )
}
