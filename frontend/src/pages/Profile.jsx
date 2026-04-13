import { useState, useEffect } from 'react'
import { Topbar } from '@/components/Topbar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { PageLoader, Spinner } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import api, { getStudentFull } from '@/services/api'
import { useAuth } from '@/contexts/AuthContext'
import { UserCircle, Save } from 'lucide-react'

export default function Profile() {
  const { studentId, role } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({})

  useEffect(() => {
    async function load() {
      try {
        const res = await getStudentFull(studentId)
        setData(res.data)
        setFormData(res.data.profile || {})
      } catch (err) { }
      setLoading(false)
    }
    load()
  }, [studentId])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      // Direct axios call or add export to api.js (but we can use api instance)
      await api.put(`/students/${studentId}/profile`, formData)
      alert("Profile updated successfully")
    } catch (err) {
      alert("Failed to save")
    }
    setSaving(false)
  }

  if (loading) return <><Topbar title="My Profile" /><PageLoader /></>
  if (!data) return <><Topbar title="My Profile" /><div className="p-8"><EmptyState title="Profile not found." /></div></>

  return (
    <>
      <Topbar title="My Profile" />
      <div className="p-6 md:p-8 max-w-3xl space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Personal Details</h2>
          <p className="text-sm text-muted-foreground">Manage your identity and contact information.</p>
        </div>

        <Card className="border-border">
          <CardHeader className="flex flex-row gap-4 items-center border-b border-border bg-muted/20 pb-4">
            <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center border border-primary/20">
              <UserCircle className="h-8 w-8 text-primary" />
            </div>
            <div>
              <CardTitle>{data.student.name}</CardTitle>
              <CardDescription>University ID: #{data.student.id} | {data.student.department}</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Email Address</label>
                <Input value={formData.email || ''} onChange={e => setFormData({ ...formData, email: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Phone Number</label>
                <Input value={formData.phone || ''} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium">Physical Address</label>
                <Input value={formData.address || ''} onChange={e => setFormData({ ...formData, address: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Date of Birth</label>
                <Input value={formData.dob || ''} onChange={e => setFormData({ ...formData, dob: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Blood Group</label>
                <Input value={formData.blood_group || ''} onChange={e => setFormData({ ...formData, blood_group: e.target.value })} />
              </div>

              <div className="md:col-span-2 pt-4 flex justify-end">
                <Button type="submit" disabled={saving || role !== 'student'}>
                  {saving ? <Spinner className="w-4 h-4" /> : <><Save className="w-4 h-4 mr-2" /> Save Profile</>}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
