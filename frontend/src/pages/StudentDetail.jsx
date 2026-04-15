import { useEffect, useState } from 'react'
import { useParams, useNavigate, Navigate } from 'react-router-dom'
import { Topbar } from '@/components/Topbar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PageLoader } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { Progress } from '@/components/ui/progress'
import { getStudentFull } from '@/services/api'
import { useAuth } from '@/contexts/AuthContext'
import {
  ArrowLeft,
  User,
  GraduationCap,
  CalendarCheck,
  CreditCard,
  ShieldAlert,
  Lightbulb,
  AlertTriangle,
  Info,
} from 'lucide-react'

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount ?? 0)

// Render pure student data cleanly, exported so StudentDashboard can reuse it if needed
export function StudentDetailsRenderer({ data, backAction }) {
  const { student, profile, performance, attendance, fees, prediction, insights } = data

  const riskVariant = prediction?.risk_level === 'High' ? 'danger' : prediction?.risk_level === 'Medium' ? 'warning' : 'success'
  const feeVariant = fees?.status === 'PAID' ? 'success' : fees?.status === 'DUE' ? 'danger' : 'warning'
  
  const probVal = prediction?.risk_probability ? prediction.risk_probability * 100 : 0
  const barClass = prediction?.risk_level === 'High' ? 'bg-red-500' : prediction?.risk_level === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'

  return (
    <div className="p-6 md:p-8 space-y-6">
      {backAction && (
        <Button variant="outline" size="sm" onClick={backAction} className="mb-2">
          <ArrowLeft className="h-4 w-4 mr-2" />Back to Students
        </Button>
      )}

      <div className="flex items-center gap-4">
        <div className="h-14 w-14 rounded-full bg-accent text-accent-foreground flex items-center justify-center text-xl font-bold border border-border">
          {student.name.charAt(0)}
        </div>
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">{student.name}</h2>
          <p className="text-sm text-muted-foreground">{student.department} | Class of {student.admission_year}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile */}
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center gap-2 pb-4">
            <User className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Profile & Contact</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-4 text-sm">
              <div className="flex justify-between items-center">
                <dt className="text-muted-foreground">Student ID</dt>
                <dd className="font-medium tabular-nums px-2 py-1 bg-muted rounded-md border border-border/50">#{student.id}</dd>
              </div>
              {profile ? (
                <>
                  <div className="flex justify-between border-t border-border pt-4">
                    <dt className="text-muted-foreground">Email</dt>
                    <dd className="font-medium">{profile.email || '-'}</dd>
                  </div>
                  <div className="flex justify-between border-t border-border pt-4">
                    <dt className="text-muted-foreground">Phone</dt>
                    <dd className="font-medium tabular-nums">{profile.phone || '-'}</dd>
                  </div>
                  <div className="flex justify-between border-t border-border pt-4">
                    <dt className="text-muted-foreground">Address</dt>
                    <dd className="font-medium text-right max-w-[200px]">{profile.address || '-'}</dd>
                  </div>
                </>
              ) : (
                <p className="text-xs text-muted-foreground pt-4 border-t border-border">No advanced profile details found.</p>
              )}
            </dl>
          </CardContent>
        </Card>

        {/* Performance */}
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center gap-2 pb-4">
            <GraduationCap className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Academic Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-4 text-sm">
              <div className="flex justify-between items-center">
                <dt className="text-muted-foreground">Average Marks</dt>
                <dd className="font-bold text-2xl tabular-nums text-foreground">{performance?.average_final_marks?.toFixed(1) || '0.0'}</dd>
              </div>
              <div className="flex justify-between items-center border-t border-border pt-4">
                <dt className="text-muted-foreground">Failed Subjects</dt>
                <dd className="font-bold text-xl tabular-nums">{performance?.failed_subjects || 0}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Prediction & Insights */}
        <Card className="border-border/50 shadow-sm lg:col-span-2">
          <CardHeader className="flex flex-row items-center gap-2 pb-4">
            <ShieldAlert className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">AI Risk Prediction & Intelligence</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-5">
              {!prediction ? (
                 <p className="text-sm text-muted-foreground">Prediction data unavailable.</p>
              ) : (
                <>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-muted-foreground">Calculated Risk Level</span>
                    <Badge variant={riskVariant} className="px-3 py-1 font-bold">{prediction.risk_level}</Badge>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="font-medium">Failure Probability</span>
                      <span className="tabular-nums font-bold text-foreground">{probVal.toFixed(1)}%</span>
                    </div>
                    <Progress value={probVal} max={100} barClassName={barClass} className="h-2" />
                  </div>
                </>
              )}
            </div>

            <div className="border-t md:border-t-0 md:border-l border-border pt-4 md:pt-0 md:pl-6 space-y-3">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-muted-foreground" /> Aggregated Insights
              </h4>
              {!insights || insights.warnings.length === 0 ? (
                <div className="flex items-start gap-2 text-sm text-emerald-600 bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20">
                  <Info className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>Student trajectory is highly positive. No warnings generated.</span>
                </div>
              ) : (
                <div className="space-y-2">
                  {insights.warnings.map((w, i) => {
                    const isCritical = w.includes('CRITICAL') || w.includes('Failed 3+')
                    return (
                      <div
                        key={i}
                        className={`flex items-start gap-2 rounded-lg border p-3 text-sm ${
                          isCritical
                            ? 'border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400'
                            : 'border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                        <span>{w.replace('CRITICAL:', '').replace('WARNING:', '').trim()}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Attendance */}
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center gap-2 pb-4">
            <CalendarCheck className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Attendance Tracker</CardTitle>
          </CardHeader>
          <CardContent>
            {!attendance || attendance.length === 0 ? (
              <p className="text-sm text-muted-foreground">No attendance records.</p>
            ) : (
              <div className="overflow-x-auto rounded-md border border-border/50">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Course ID</th>
                      <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.map((a) => (
                      <tr key={a.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                        <td className="py-2.5 px-3 tabular-nums font-medium text-muted-foreground">#{a.course_id}</td>
                        <td className="py-2.5 px-3 text-right">
                          <span className={`tabular-nums font-bold ${a.attendance_percentage < 75 ? 'text-red-500' : 'text-foreground'}`}>
                            {a.attendance_percentage}%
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

        {/* Fees */}
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center gap-2 pb-4">
            <CreditCard className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Financial Status</CardTitle>
          </CardHeader>
          <CardContent>
            {!fees ? (
              <p className="text-sm text-muted-foreground">No fee records aligned.</p>
            ) : (
              <dl className="space-y-4 text-sm">
                <div className="flex justify-between items-center">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd><Badge variant={feeVariant} className="px-2.5">{fees.status}</Badge></dd>
                </div>
                <div className="flex justify-between border-t border-border pt-4">
                  <dt className="text-muted-foreground">Total Expected</dt>
                  <dd className="font-medium tabular-nums">{formatCurrency(fees.total_fees)}</dd>
                </div>
                <div className="flex justify-between border-t border-border pt-4">
                  <dt className="text-muted-foreground">Amount Paid</dt>
                  <dd className="font-semibold tabular-nums text-emerald-500">{formatCurrency(fees.paid_amount)}</dd>
                </div>
                <div className="flex justify-between border-t border-border pt-4">
                  <dt className="text-muted-foreground">Amount Due</dt>
                  <dd className="font-semibold tabular-nums text-red-500">{formatCurrency(fees.due_amount)}</dd>
                </div>
              </dl>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  )
}


export default function StudentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { role, studentId: authedStudentId } = useAuth()
  
  // Security protection: If logged in as student, prevent viewing other students
  if (role === 'student' && String(id) !== String(authedStudentId)) {
    return <Navigate to="/" replace />
  }

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchFullData() {
      try {
        const res = await getStudentFull(id)
        setData(res.data)
      } catch (err) {
        setError('Student records could not be fetched.')
      } finally {
        setLoading(false)
      }
    }
    fetchFullData()
  }, [id])

  if (loading) return <><Topbar title="Student Dossier" /><PageLoader /></>
  if (error) return (
    <>
      <Topbar title="Student Dossier" />
      <div className="p-8">
        <Button variant="outline" size="sm" onClick={() => navigate('/students')} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />Back
        </Button>
        <EmptyState title={error} />
      </div>
    </>
  )

  return (
    <>
      <Topbar title="Student Dossier" />
      <StudentDetailsRenderer data={data} backAction={role === 'admin' ? () => navigate('/students') : undefined} />
    </>
  )
}


