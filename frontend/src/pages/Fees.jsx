import { useState, useEffect } from 'react'
import { Topbar } from '@/components/Topbar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageLoader } from '@/components/ui/spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { getStudentFull } from '@/services/api'
import { useAuth } from '@/contexts/AuthContext'
import { History } from 'lucide-react'

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount ?? 0)

export default function Fees() {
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

  if (loading) return <><Topbar title="Financial" /><PageLoader /></>
  if (!data) return <><Topbar title="Financial" /><div className="p-8"><EmptyState title="Not found." /></div></>

  const f = data.fees
  const variant = f?.status === 'PAID' ? 'success' : f?.status === 'DUE' ? 'danger' : 'warning'

  return (
    <>
      <Topbar title="Financial" />
      <div className="p-6 md:p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Bursar & Accounts</h2>
          <p className="text-sm text-muted-foreground">Manage fee payments and financial timelines.</p>
        </div>

        {!f ? <EmptyState title="No Fee Structures Aligned" /> : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="border-border shadow-sm bg-gradient-to-br from-card to-muted/20">
              <CardHeader>
                <CardTitle className="text-base flex items-center justify-between">
                  Fee Status <Badge variant={variant}>{f.status}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                 <div>
                   <p className="text-sm text-muted-foreground">Total Billed</p>
                   <p className="text-2xl font-bold tabular-nums">{formatCurrency(f.total_fees)}</p>
                 </div>
                 <div className="flex justify-between border-t border-border pt-4">
                   <div>
                     <p className="text-xs text-emerald-500 uppercase font-semibold">Cleared</p>
                     <p className="text-lg font-medium tabular-nums">{formatCurrency(f.paid_amount)}</p>
                   </div>
                   <div className="text-right">
                     <p className="text-xs text-red-500 uppercase font-semibold">Remaining</p>
                     <p className="text-lg font-medium tabular-nums">{formatCurrency(f.due_amount)}</p>
                   </div>
                 </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2 shadow-sm border-border">
              <CardHeader className="flex flex-row items-center gap-2">
                <History className="h-5 w-5 text-muted-foreground" />
                <CardTitle>Transaction History</CardTitle>
              </CardHeader>
              <CardContent>
                {!f.history || f.history.length === 0 ? <p className="text-sm text-muted-foreground">No recent transactions.</p> : (
                  <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/40">
                        <th className="text-left py-2 px-3 font-medium text-muted-foreground">ID</th>
                        <th className="text-left py-2 px-3 font-medium text-muted-foreground">Date</th>
                        <th className="text-left py-2 px-3 font-medium text-muted-foreground">Type</th>
                        <th className="text-right py-2 px-3 font-medium text-muted-foreground">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {f.history.map(h => (
                        <tr key={h.id} className="border-b border-border last:border-0 hover:bg-muted/10">
                          <td className="py-2.5 px-3 font-mono text-xs">TXN-{h.id}</td>
                          <td className="py-2.5 px-3">{new Date(h.date).toLocaleDateString()}</td>
                          <td className="py-2.5 px-3"><Badge variant="outline">{h.payment_method}</Badge></td>
                          <td className="py-2.5 px-3 text-right font-medium text-emerald-500">+ {formatCurrency(h.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </>
  )
}

