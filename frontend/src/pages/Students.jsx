import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Topbar } from '@/components/Topbar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { PageLoader } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { Badge } from '@/components/ui/badge'
import { getStudents, getStats } from '@/services/api'
import { Search, Users, ShieldAlert } from 'lucide-react'

export default function Students() {
  const [students, setStudents] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    async function fetchStudents() {
      try {
        const res = await getStudents()
        setStudents(res.data)
      } catch {
        setError('Failed to load students')
      } finally {
        setLoading(false)
      }
    }
    fetchStudents()
  }, [])

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      String(s.id).includes(search)
  )

  if (loading) return <><Topbar title="Students" /><PageLoader /></>

  return (
    <>
      <Topbar title="Students" />
      <div className="p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Student Directory</h2>
            <p className="text-sm text-muted-foreground">Manage and view analytical profiles of all enrolled students.</p>
          </div>
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-card"
            />
          </div>
        </div>

        {error ? (
          <EmptyState title={error} description="Check that the backend is running." />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Users} title="No students found" description={search ? 'Try a different search term.' : 'No student data available.'} />
        ) : (
          <Card className="shadow-none border-border">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-left py-3.5 px-5 font-medium text-muted-foreground w-16">ID</th>
                      <th className="text-left py-3.5 px-5 font-medium text-muted-foreground">Name</th>
                      <th className="text-left py-3.5 px-5 font-medium text-muted-foreground">Department</th>
                      <th className="text-left py-3.5 px-5 font-medium text-muted-foreground">Year</th>
                      <th className="text-right py-3.5 px-5 font-medium text-muted-foreground">Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((s) => (
                      <tr
                        key={s.id}
                        onClick={() => navigate(`/students/${s.id}`)}
                        className="border-b border-border hover:bg-muted/50 cursor-pointer transition-colors"
                      >
                        <td className="py-3.5 px-5 text-muted-foreground tabular-nums">#{s.id}</td>
                        <td className="py-3.5 px-5 font-medium">{s.name}</td>
                        <td className="py-3.5 px-5 text-muted-foreground">{s.department}</td>
                        <td className="py-3.5 px-5 text-muted-foreground tabular-nums">{s.admission_year}</td>
                        <td className="py-3.5 px-5 text-right"><Badge variant="outline">{s.role}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  )
}
