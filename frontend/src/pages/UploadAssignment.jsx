import { useState, useEffect, useRef } from 'react'
import { Topbar } from '@/components/Topbar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PageLoader } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { getAssignmentSubjects, uploadAssignment, getStudentAssignments } from '@/services/api'
import { useAuth } from '@/contexts/AuthContext'
import { Upload, FileText, CheckCircle, AlertCircle, RefreshCw, FileUp } from 'lucide-react'

const ALLOWED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
]
const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.ppt', '.pptx']
const MAX_SIZE = 5 * 1024 * 1024 // 5MB

export default function UploadAssignment() {
  const { studentId, role } = useAuth()
  const fileInputRef = useRef(null)

  const [subjects, setSubjects] = useState([])
  const [selectedSubject, setSelectedSubject] = useState('')
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState(null) // { type: 'success' | 'error', text: '' }
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      if (role !== 'student') {
        setLoading(false)
        return
      }
      try {
        const [subRes, assRes] = await Promise.all([
          getAssignmentSubjects(),
          getStudentAssignments(studentId),
        ])
        setSubjects(subRes.data || [])
        setAssignments(assRes.data || [])
      } catch (err) {
        console.error('Failed to load assignment data:', err)
      }
      setLoading(false)
    }
    load()
  }, [studentId, role])

  const validateFile = (f) => {
    if (!f) return 'Please select a file'
    const ext = '.' + f.name.split('.').pop().toLowerCase()
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return `Invalid file type. Allowed: PDF, DOCX, PPT, PPTX`
    }
    if (f.size > MAX_SIZE) {
      return `File size exceeds 5MB limit (${(f.size / 1024 / 1024).toFixed(1)}MB)`
    }
    return null
  }

  const handleFileChange = (e) => {
    const f = e.target.files?.[0] || null
    setFile(f)
    setMessage(null)
  }

  const handleUpload = async () => {
    if (!selectedSubject) {
      setMessage({ type: 'error', text: 'Please select a subject' })
      return
    }

    const validationError = validateFile(file)
    if (validationError) {
      setMessage({ type: 'error', text: validationError })
      return
    }

    setUploading(true)
    setMessage(null)

    try {
      const formData = new FormData()
      formData.append('student_id', studentId)
      formData.append('subject', selectedSubject)
      formData.append('file', file)

      const res = await uploadAssignment(formData)
      const action = res.data.action === 'updated' ? 'updated' : 'uploaded'
      setMessage({
        type: 'success',
        text: `Assignment ${action} successfully for "${selectedSubject}"`,
      })

      // Reset form
      setFile(null)
      setSelectedSubject('')
      if (fileInputRef.current) fileInputRef.current.value = ''

      // Refresh assignments list
      const assRes = await getStudentAssignments(studentId)
      setAssignments(assRes.data || [])
    } catch (err) {
      const detail = err.response?.data?.detail || 'Upload failed. Please try again.'
      setMessage({ type: 'error', text: detail })
    }

    setUploading(false)
  }

  if (role !== 'student') {
    return (
      <>
        <Topbar title="Upload Assignment" />
        <div className="p-8">
          <EmptyState title="Not accessible by admins." />
        </div>
      </>
    )
  }

  if (loading)
    return (
      <>
        <Topbar title="Upload Assignment" />
        <PageLoader />
      </>
    )

  const existingForSubject = selectedSubject
    ? assignments.find((a) => a.subject === selectedSubject)
    : null

  return (
    <>
      <Topbar title="Upload Assignment" />
      <div className="p-6 md:p-8 space-y-8">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-semibold tracking-tight font-serif text-foreground">
            Assignment Submission
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Upload your assignment files. Re-uploading for the same subject will replace the
            previous submission.
          </p>
        </div>

        {/* Upload Form Card */}
        <Card className="shadow-lg border-border overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-blue-500/5 to-violet-500/5 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-blue-500/10 rounded-lg flex items-center justify-center border border-blue-500/20">
                <FileUp className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-lg text-card-foreground">Upload Assignment</CardTitle>
                <CardDescription>Accepted: PDF, DOCX, PPT/PPTX • Max 5MB</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-5">
            {/* Subject Dropdown */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground" htmlFor="subject-select">
                Subject
              </label>
              <select
                id="subject-select"
                value={selectedSubject}
                onChange={(e) => {
                  setSelectedSubject(e.target.value)
                  setMessage(null)
                }}
                className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
              >
                <option value="">Select a subject...</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
              {existingForSubject && (
                <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1">
                  <RefreshCw className="h-3 w-3" />
                  You already submitted for this subject. Uploading will replace the previous file.
                </p>
              )}
            </div>

            {/* File Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground" htmlFor="file-input">
                Assignment File
              </label>
              <div className="relative">
                <input
                  ref={fileInputRef}
                  id="file-input"
                  type="file"
                  accept=".pdf,.docx,.ppt,.pptx"
                  onChange={handleFileChange}
                  className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm text-foreground file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary/10 file:text-primary hover:file:bg-primary/20 focus:outline-none focus:ring-2 focus:ring-ring transition-colors cursor-pointer"
                />
              </div>
              {file && (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  {file.name} ({(file.size / 1024).toFixed(1)} KB)
                </p>
              )}
            </div>

            {/* Status Message */}
            {message && (
              <div
                className={`flex items-center gap-2 rounded-md px-4 py-3 text-sm font-medium ${
                  message.type === 'success'
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20'
                    : 'bg-red-500/10 text-red-700 dark:text-red-400 border border-red-500/20'
                }`}
              >
                {message.type === 'success' ? (
                  <CheckCircle className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                {message.text}
              </div>
            )}

            {/* Upload Button */}
            <Button
              onClick={handleUpload}
              disabled={uploading || !selectedSubject || !file}
              className="w-full h-11 text-sm font-semibold gap-2"
            >
              {uploading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  {existingForSubject ? 'Re-Upload Assignment' : 'Upload Assignment'}
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Previously Uploaded Assignments */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Your Submissions</h3>
          {assignments.length === 0 ? (
            <Card className="border-border">
              <CardContent className="py-10 text-center">
                <FileText className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-sm text-muted-foreground">
                  No assignments submitted yet. Upload your first one above!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {assignments.map((a) => (
                <Card key={a.id} className="shadow hover:shadow-md transition-all border-border">
                  <CardHeader className="flex flex-row items-start gap-4 pb-3">
                    <div className="h-10 w-10 min-w-10 bg-violet-500/10 rounded-lg flex items-center justify-center border border-violet-500/20">
                      <FileText className="h-5 w-5 text-violet-600" />
                    </div>
                    <div className="min-w-0">
                      <CardTitle className="text-base text-card-foreground truncate">
                        {a.subject}
                      </CardTitle>
                      <CardDescription className="text-xs mt-1">
                        Submitted:{' '}
                        {a.uploaded_at
                          ? new Date(a.uploaded_at).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'N/A'}
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-2 border-t border-border/60 bg-muted/30 rounded-b-xl pb-4">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground font-medium">Status:</span>
                      <span className="font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full text-xs">
                        Submitted
                      </span>
                    </div>
                    {a.updated_at && a.updated_at !== a.uploaded_at && (
                      <div className="flex justify-between items-center text-sm mt-2">
                        <span className="text-muted-foreground font-medium">Last Updated:</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(a.updated_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
