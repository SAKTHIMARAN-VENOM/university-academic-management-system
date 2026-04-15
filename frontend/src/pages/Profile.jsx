import { useState, useEffect } from 'react'
import { Topbar } from '@/components/Topbar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { PageLoader, Spinner } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { getCoreProfile, updateCoreProfile } from '@/services/api'
import { useAuth } from '@/contexts/AuthContext'
import { UserCircle, Save, CheckCircle } from 'lucide-react'

export default function Profile() {
  const { role } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: ''
  })

  useEffect(() => {
    async function load() {
      try {
        const res = await getCoreProfile()
        setData(res.data)
        setFormData({
            name: res.data.name || '',
            email: res.data.email || '',
            department: res.data.department || ''
        })
      } catch (err) { }
      setLoading(false)
    }
    if(role === 'student'){
        load()
    } else {
        setLoading(false)
    }
  }, [role])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setSuccessMsg('')
    try {
      await updateCoreProfile(formData)
      setData(prev => ({...prev, ...formData}))
      setSuccessMsg('Profile updated successfully.')
      setTimeout(() => setSuccessMsg(''), 4000)
    } catch (err) {
      alert("Failed to save changes. Please try again.")
    }
    setSaving(false)
  }

  if (role !== 'student') {
      return (
          <>
            <Topbar title="My Profile" />
            <div className="p-8"><EmptyState title="Administrators do not have a standard profile interface." /></div>
          </>
      )
  }

  if (loading) return <><Topbar title="My Profile" /><PageLoader /></>
  if (!data) return <><Topbar title="My Profile" /><div className="p-8"><EmptyState title="Profile not found." /></div></>

  return (
    <>
      <Topbar title="Identity Management" />
      <div className="p-6 md:p-8 max-w-2xl space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight font-serif text-foreground">My Profile</h2>
          <p className="text-sm text-muted-foreground">View and update your primary student records across the database.</p>
        </div>

        {successMsg && (
            <div className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 p-4 rounded-xl flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-emerald-600" />
                <span className="text-sm font-medium">{successMsg}</span>
            </div>
        )}

        <Card className="border-border shadow-sm">
          <CardHeader className="flex flex-row gap-4 items-center border-b border-border/60 bg-muted/30 pb-5">
            <div className="h-16 w-16 bg-blue-500/10 rounded-full flex items-center justify-center border border-blue-500/20">
              <UserCircle className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-card-foreground">{data.name}</CardTitle>
              <CardDescription className="uppercase tracking-wider text-xs font-semibold mt-1">University ID: #{data.student_id ? data.student_id : data.id}</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Full Name</label>
                <Input 
                   value={formData.name} 
                   onChange={e => setFormData({ ...formData, name: e.target.value })} 
                   placeholder="E.g., John Doe"
                   required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Email Address</label>
                <Input 
                   type="email"
                   value={formData.email} 
                   onChange={e => setFormData({ ...formData, email: e.target.value })} 
                   placeholder="student@university.edu"
                   required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Department</label>
                <Input 
                   value={formData.department} 
                   onChange={e => setFormData({ ...formData, department: e.target.value })} 
                   placeholder="E.g., Computer Science"
                   required
                />
              </div>

              <div className="flex justify-end border-t border-border/60 mt-6 pt-6">
                <Button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white min-w-[140px]">
                  {saving ? <Spinner className="w-4 h-4 text-white" /> : <><Save className="w-4 h-4 mr-2" /> Update Profile</>}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
