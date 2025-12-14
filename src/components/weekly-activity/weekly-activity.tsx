import './weekly-activity.css'

interface WeeklyActivityProps {
  weeklyActivity: number[]
}

export function WeeklyActivity({ weeklyActivity }: WeeklyActivityProps) {
  const maxCount = Math.max(...weeklyActivity)

  return (
    <div className="weekly-activity">
      <span className="weekly-activity__label">WEEKLY ACTIVITY</span>
      <div className="weekly-activity__chart">
        {weeklyActivity.map((count, index) => {
          const height = maxCount > 0 ? (count / maxCount) * 100 : 0
          const intensity = maxCount > 0 ? count / maxCount : 0

          // 5-level intensity scale
          let intensityVar = 'var(--accent-intensity-1)'
          if (intensity > 0.8) {
            intensityVar = 'var(--accent-intensity-5)'
          } else if (intensity > 0.6) {
            intensityVar = 'var(--accent-intensity-4)'
          } else if (intensity > 0.4) {
            intensityVar = 'var(--accent-intensity-3)'
          } else if (intensity > 0.2) {
            intensityVar = 'var(--accent-intensity-2)'
          }

          return (
            <div
              key={index}
              className="weekly-activity__bar"
              style={{
                height: `${Math.max(height, 5)}%`,
                backgroundColor: intensityVar
              }}
            />
          )
        })}
      </div>
      <div className="weekly-activity__months">
        <span>Jan</span>
        <span>Apr</span>
        <span>Jul</span>
        <span>Oct</span>
        <span>Dec</span>
      </div>
    </div>
  )
}
