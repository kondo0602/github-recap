import './stat-card.css'

interface StatCardProps {
  label?: string
  value: string | number
  unit?: string
  subLabel?: string
  className?: string
}

export function StatCard({ label, value, unit, subLabel, className = '' }: StatCardProps) {
  return (
    <div className={`stat-card ${className}`}>
      <span className="stat-card__label">{label ?? '\u00A0'}</span>
      <span className="stat-card__value">
        {value}
        {unit && <span className="stat-card__unit">{unit}</span>}
      </span>
      <span className="stat-card__sub-label">{subLabel ?? '\u00A0'}</span>
    </div>
  )
}
