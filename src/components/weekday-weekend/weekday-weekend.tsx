import './weekday-weekend.css'

interface WeekdayWeekendProps {
  weekdayContributions: number
  weekendContributions: number
}

export function WeekdayWeekend({ weekdayContributions, weekendContributions }: WeekdayWeekendProps) {
  const total = weekdayContributions + weekendContributions
  const weekdayPercent = total > 0 ? (weekdayContributions / total) * 100 : 50
  const weekendPercent = total > 0 ? (weekendContributions / total) * 100 : 50

  return (
    <div className="weekday-weekend">
      <div className="weekday-weekend__bar">
        <div className="weekday-weekend__bar-label weekday-weekend__bar-label--left">
          <span className="weekday-weekend__bar-label-name">WEEKDAY</span>
          <span className="weekday-weekend__bar-label-value">{weekdayContributions}</span>
        </div>
        <div className="weekday-weekend__bar-graph">
          <div className="weekday-weekend__title" aria-label="WEEKDAY VS WEEKEND">
            <span className="weekday-weekend__title-short" aria-hidden="true">VS</span>
            <span className="weekday-weekend__title-full">WEEKDAY VS WEEKEND</span>
          </div>
          <div className="weekday-weekend__bar-container">
            <div
              className="weekday-weekend__bar-fill weekday-weekend__bar-fill--weekday"
              style={{ width: `${weekdayPercent}%` }}
            />
            <div
              className="weekday-weekend__bar-fill weekday-weekend__bar-fill--weekend"
              style={{ width: `${weekendPercent}%` }}
            />
          </div>
        </div>
        <div className="weekday-weekend__bar-label weekday-weekend__bar-label--right">
          <span className="weekday-weekend__bar-label-name">WEEKEND</span>
          <span className="weekday-weekend__bar-label-value">{weekendContributions}</span>
        </div>
      </div>
    </div>
  )
}
