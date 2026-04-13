export function Progress({ value, max = 100, className, barClassName }) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-secondary ${className}`}>
      <div
        className={`h-full bg-primary transition-all duration-500 ease-in-out ${barClassName}`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  )
}
