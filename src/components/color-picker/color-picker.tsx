import { Drop, DropFull } from '@nsmr/pixelart-react'
import './color-picker.css'

const PRESET_COLORS = [
  { name: 'green', cssVar: 'var(--color-green-500)' },
  { name: 'lime', cssVar: 'var(--color-lime-400)' },
  { name: 'yellow', cssVar: 'var(--color-yellow-400)' },
  { name: 'emerald', cssVar: 'var(--color-emerald-500)' },
  { name: 'cyan', cssVar: 'var(--color-cyan-500)' },
  { name: 'sky', cssVar: 'var(--color-sky-500)' },
  { name: 'blue', cssVar: 'var(--color-blue-500)' },
  { name: 'violet', cssVar: 'var(--color-violet-500)' },
  { name: 'pink', cssVar: 'var(--color-pink-500)' },
  { name: 'orange', cssVar: 'var(--color-orange-500)' },
  { name: 'amber', cssVar: 'var(--color-amber-500)' },
]

interface ColorPickerProps {
  value: string
  onChange: (color: string) => void
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const handleColorChange = (cssVar: string) => {
    onChange(cssVar)
    document.documentElement.style.setProperty('--accent-color', cssVar)
  }

  return (
    <div className="color-picker">
      {PRESET_COLORS.map((color) => {
        const isActive = value === color.cssVar
        const Icon = isActive ? DropFull : Drop
        return (
          <button
            key={color.name}
            type="button"
            className={`color-picker__preset${isActive ? ' color-picker__preset--active' : ''}`}
            onClick={() => handleColorChange(color.cssVar)}
            aria-label={`Select ${color.name} color`}
          >
            <Icon className="color-picker__preset-icon" style={{ color: color.cssVar }} />
          </button>
        )
      })}
    </div>
  )
}
