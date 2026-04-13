import { useState } from 'react'
import { Topbar } from '@/components/Topbar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { predictRisk } from '@/services/api'
import { ShieldAlert, Search } from 'lucide-react'
import { Progress } from '@/components/ui/progress'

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
      const res = await predictRisk(studentId.trim())
      setResult(res.data)
    } catch (err) {
      if (err.response?.status === 404) {
        setError('Student records missing or unidentifiable.')
      } else {
        setError('Model inference failed. Check analytical engine.')
      }
    } finally {
      setLoading(false)
    }
  }

  const riskVariant = result?.risk_level === 'High' ? 'danger' : result?.risk_level === 'Medium' ? 'warning' : 'success'
  const probVal = result ? result.risk_probability * 100 : 0
  const barClass = result?.risk_level === 'High' ? 'bg-red-500' : result?.risk_level === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'

  return (
    <>
      <Topbar title="Predictive Analytics" />
      <div className="p-6 md:p-8 space-y-6 max-w-2xl">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Manual Risk Assessment</h2>
          <p className="text-sm text-muted-foreground">Run targeted scikit-learn models directly over isolated records.</p>
        </div>

        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Target Selector</CardTitle>
            <CardDescription>Input definitive numeric identifiers only.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePredict} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="number"
                  min="1"
                  placeholder="Execute prediction on ID..."
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="pl-9 bg-muted/40"
                />
              </div>
              <Button type="submit" disabled={loading || !studentId.trim()} className="w-full sm:w-auto">
                {loading ? <Spinner className="h-4 w-4 text-primary-foreground" /> : 'Run Inference'}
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
          <Card className="border-border/50 shadow-md transform transition-all animate-in fade-in slide-in-from-bottom-4">
            <CardHeader className="bg-muted/20 border-b border-border/50">
              <CardTitle className="text-sm text-muted-foreground">Inference Complete</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div className="flex justify-between items-center bg-card">
                  <div className="text-sm font-medium text-muted-foreground">Determined Baseline Risk</div>
                  <Badge variant={riskVariant} className="text-sm px-3 py-1 font-bold tracking-widest">{result.risk_level.toUpperCase()}</Badge>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between items-end">
                    <span className="text-sm font-medium text-muted-foreground">Failure Confidence Factor</span>
                    <span className="text-3xl font-bold tabular-nums font-mono">{probVal.toFixed(2)}%</span>
                  </div>
                  <Progress value={probVal} barClassName={barClass} className="h-3 shadow-inner" />
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  )
}
