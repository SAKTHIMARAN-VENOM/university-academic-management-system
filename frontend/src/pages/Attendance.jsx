import { useState, useEffect } from 'react'
import { Topbar } from '@/components/Topbar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { PageLoader } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { getStudentFull } from '@/services/api'
import { useAuth } from '@/contexts/AuthContext'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

export default function Attendance() {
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

  if (loading) return <><Topbar title="Attendance Overview" /><PageLoader /></>
  if (!data) return <><Topbar title="Attendance Overview" /><div className="p-8"><EmptyState title="Not found." /></div></>

  const att = data.attendance || []
  let totalPres = 0
  let totalAbs = 0
  
  // Create mapped data for stacked BarChart highlighting percentage cleanly.
  const barData = att.map(a => {
    totalPres += a.present_hours
    totalAbs += a.absent_hours
    const present_percentage = Number(a.attendance_percentage.toFixed(1));
    const absent_percentage = Number((100 - present_percentage).toFixed(1));
    
    return {
      subject: a.course_name || `Course #${a.course_id}`,
      Present: present_percentage,
      Absent: absent_percentage,
    }
  })

  return (
    <>
      <Topbar title="Attendance Dashboard" />
      <div className="p-6 md:p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight font-serif text-slate-800">Attendance Analytics</h2>
          <p className="text-sm text-slate-500">Subject-wise tracking of your physical participation ratio metrics.</p>
        </div>

        <Card className="shadow hover:shadow-md transition-shadow border-slate-200">
          <CardHeader>
            <CardTitle className="text-slate-700">Course-wise Distribution Matrix</CardTitle>
            <CardDescription>Hover over the columns to view your specific percentage ratio blocks.</CardDescription>
          </CardHeader>
          <CardContent>
            {att.length === 0 ? <EmptyState title="No Records Available" /> : (
              <div className="h-[350px] w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 20, right: 30, left: 0, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} vertical={false} />
                    <XAxis 
                      dataKey="subject" 
                      tick={{ fill: '#64748b', fontSize: 13 }} 
                      axisLine={false} 
                      tickLine={false}
                      dy={10}
                    />
                    <YAxis 
                      domain={[0, 100]} 
                      tick={{ fill: '#64748b' }} 
                      axisLine={false} 
                      tickLine={false}
                      tickFormatter={(val) => `${val}%`}
                    />
                    <Tooltip 
                      cursor={{ fill: '#f1f5f9' }}
                      contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                      formatter={(value, name) => [`${value}%`, name]}
                    />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                    <Bar dataKey="Present" stackId="a" fill="#3b82f6" />
                    <Bar dataKey="Absent" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow hover:shadow-md transition-shadow border-slate-200 mt-6">
          <CardHeader>
            <CardTitle className="text-slate-700">Tabular Records</CardTitle>
          </CardHeader>
          <CardContent>
            {att.length === 0 ? <EmptyState title="No Records" /> : (
              <div className="overflow-x-auto rounded-lg border border-slate-100">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-600 font-medium">
                    <tr>
                      <th className="py-3 px-4">Subject</th>
                      <th className="py-3 px-4 text-center">Present (Hours)</th>
                      <th className="py-3 px-4 text-center">Absent (Hours)</th>
                      <th className="py-3 px-4 text-right">Attendance Percentage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {att.map(a => (
                      <tr key={a.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4 font-medium text-slate-800">{a.course_name || `Course #${a.course_id}`}</td>
                        <td className="py-3 px-4 text-center tabular-nums text-blue-600 bg-blue-50/20">{a.present_hours}h</td>
                        <td className="py-3 px-4 text-center tabular-nums text-red-600 bg-red-50/20">{a.absent_hours}h</td>
                        <td className="py-3 px-4 text-right font-bold tabular-nums">
                           <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${a.attendance_percentage < 75 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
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
