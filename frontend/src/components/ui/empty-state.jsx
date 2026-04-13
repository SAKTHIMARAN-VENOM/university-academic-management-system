import { AlertTriangle } from 'lucide-react'

export function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      {Icon ? (
        <Icon className="h-10 w-10 text-muted-foreground/50 mb-3" />
      ) : (
        <AlertTriangle className="h-10 w-10 text-muted-foreground/50 mb-3" />
      )}
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description && (
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      )}
    </div>
  )
}
