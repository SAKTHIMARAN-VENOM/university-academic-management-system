import { Loader2 } from 'lucide-react'

export function Spinner({ className = '' }) {
  return <Loader2 className={`h-5 w-5 animate-spin text-muted-foreground ${className}`} />
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <Spinner className="h-8 w-8" />
    </div>
  )
}
