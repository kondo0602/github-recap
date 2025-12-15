import { useState, useRef, useEffect, useCallback } from 'react'
import { toPng, toBlob, getFontEmbedCSS } from 'html-to-image'
import { Download, Clipboard, Github, Forward, ArrowRight, Loader, Check } from '@nsmr/pixelart-react'
import { fetchGitHubRecap, type GitHubRecap } from './services/github'
import { formatDateShort } from './utils/date'
import { StatCard } from './components/stat-card/stat-card'
import { TopRepositories } from './components/top-repositories/top-repositories'
import { UserHeader } from './components/user-header/user-header'
import { WeeklyActivity } from './components/weekly-activity/weekly-activity'
import { WeekdayWeekend } from './components/weekday-weekend/weekday-weekend'
import { ColorPicker } from './components/color-picker/color-picker'
import './App.css'

const DEFAULT_ACCENT_COLOR = 'var(--color-green-500)'
const EXPORT_WIDTH = 1200
const EXPORT_HEIGHT = 628

function App() {
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [recap, setRecap] = useState<GitHubRecap | null>(null)
  const [copied, setCopied] = useState(false)
  const [accentColor, setAccentColor] = useState(DEFAULT_ACCENT_COLOR)
  const cardRef = useRef<HTMLDivElement>(null)
  const mobileCardRef = useRef<HTMLDivElement>(null)

  const withExportCardClone = useCallback(async <T,>(
    source: HTMLElement,
    fn: (target: HTMLElement) => Promise<T>,
  ): Promise<T> => {
    const wrapper = document.createElement('div')
    wrapper.className = 'recap-card-container'
    Object.assign(wrapper.style, {
      position: 'fixed',
      left: '-100000px',
      top: '0',
      width: `${EXPORT_WIDTH}px`,
      maxWidth: `${EXPORT_WIDTH}px`,
      pointerEvents: 'none',
      opacity: '0',
      zIndex: '-1',
    } as Partial<CSSStyleDeclaration>)

    const clone = source.cloneNode(true) as HTMLElement
    clone.style.width = `${EXPORT_WIDTH}px`
    clone.style.height = `${EXPORT_HEIGHT}px`

    wrapper.appendChild(clone)
    document.body.appendChild(wrapper)

    try {
      // Let layout settle so container queries apply in the offscreen wrapper.
      await new Promise(requestAnimationFrame)
      return await fn(clone)
    } finally {
      wrapper.remove()
    }
  }, [])

  const ensurePressStartFontLoaded = useCallback(async () => {
    const fonts = (document as unknown as { fonts?: FontFaceSet }).fonts
    if (!fonts?.ready || !fonts?.load) return
    await fonts.ready
    await fonts.load("12px 'Press Start 2P'")
  }, [])

  const fetchRecap = useCallback(async (id: string) => {
    setLoading(true)
    setError(null)

    try {
      const recapData = await fetchGitHubRecap(id)
      setRecap(recapData)
      window.history.pushState({}, '', `/${id}`)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred'
      setError(message)
      console.error('Error fetching recap:', message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const path = window.location.pathname
    const id = path.slice(1)
    if (id) {
      setUsername(id)
      fetchRecap(id)
    }
  }, [fetchRecap])

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname
      const id = path.slice(1)
      if (id) {
        setUsername(id)
        fetchRecap(id)
      } else {
        setRecap(null)
        setUsername('')
      }
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [fetchRecap])

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim()) return
    fetchRecap(username.trim())
  }

  const handleDownload = async () => {
    if (!cardRef.current || !recap) return

    try {
      await ensurePressStartFontLoaded()
      const dataUrl = await withExportCardClone(cardRef.current, async (exportNode) => {
        return await toPng(exportNode, {
          backgroundColor: '#161b22',
          pixelRatio: 1,
        })
      })

      const link = document.createElement('a')
      link.download = `github-recap-${recap.user.login}-2025.png`
      link.href = dataUrl
      link.click()
    } catch (err) {
      console.error('Failed to download image:', err)
    }
  }

  const handleCopy = async () => {
    if (!cardRef.current) return

    try {
      await ensurePressStartFontLoaded()
      const blob = await withExportCardClone(cardRef.current, async (exportNode) => {
        return await toBlob(exportNode, {
          backgroundColor: '#161b22',
          pixelRatio: 1,
        })
      })

      if (blob) {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ])
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    } catch (err) {
      console.error('Failed to copy image:', err)
    }
  }

  const handleShare = async () => {
    if (!mobileCardRef.current || !recap) return

    try {
      const targetElement = mobileCardRef.current

      // Ensure font is loaded before capturing (some mobile browsers may not fully support document.fonts)
      await ensurePressStartFontLoaded()
      await new Promise(requestAnimationFrame)

      // Create embedded (data-URL) font CSS once, then force html-to-image to use it.
      // Note: option name is `fontEmbedCSS` (not fontEmbedCss).
      const fontEmbedCSS = await getFontEmbedCSS(targetElement, {
        preferredFontFormat: 'woff2',
      })

      const blob = await toBlob(targetElement, {
        backgroundColor: '#161b22',
        pixelRatio: 2,
        preferredFontFormat: 'woff2',
        fontEmbedCSS,
        style: {
          border: 'none',
        },
      })

      if (blob) {
        const file = new File([blob], `github-recap-${recap.user.login}-2025.png`, { type: 'image/png' })
        await navigator.share({
          files: [file],
          title: 'GitHub Recap 2025',
          text: `Check out my GitHub Recap 2025!`,
        })
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        console.error('Failed to share:', err)
      }
    }
  }

  const isMobile = typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
  const canShare = isMobile && 'share' in navigator && 'canShare' in navigator

  return (
    <div className={`container${!recap ? ' centered' : ''}`}>
      <h1 className="title">GitHub Recap 2025</h1>
      {!recap && (
        <>
          <p className="description">Enter GitHub username.<br />Let's see your GitHub Journey!</p>
          <form onSubmit={handleSearch} className="search-form">
            <label htmlFor="username" className="visually-hidden">GitHub Username</label>
            <input
              id="username"
              type="text"
              className="search-form__input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              placeholder="username"
            />
            <button type="submit" className="search-form__button" disabled={loading || !username.trim()}>
              {loading ? <Loader className="search-form__icon search-form__icon--loading" /> : <ArrowRight className="search-form__icon" />}
            </button>
          </form>
          <a href="https://github.com/kondo0602/github-recap" target="_blank" rel="noopener noreferrer" className="github-link">
            <Github className="github-link__icon" /> GitHub Repository
          </a>
        </>
      )}

      {error && <p className="error">{error}</p>}

      {recap && (
        <div key={recap.user.login} className="fade-in-up recap-card-container">
          <div className="recap-card" ref={(el) => { cardRef.current = el; mobileCardRef.current = el; }}>
            <div className="recap-card__header">
              <UserHeader
                avatarUrl={recap.user.avatarUrl}
                name={recap.user.name}
                login={recap.user.login}
              />
              <WeeklyActivity weeklyActivity={recap.weeklyActivity} />
            </div>

            <div className="recap-card__left">
              <div className="recap-card__stats-row">
                <StatCard
                  label="CONTRIBUTIONS"
                  value={recap.totalContributions}
                  subLabel={recap.worldRankingPercent ? `TOP ${recap.worldRankingPercent}%` : undefined}
                  className="stat-card--green-1"
                />
                <StatCard
                  label="MOST ACTIVE DAY"
                  value={recap.bestDay.contributions > 0 ? recap.bestDay.contributions : '-'}
                  subLabel={recap.bestDay.contributions > 0 ? formatDateShort(recap.bestDay.date) : undefined}
                  className="stat-card--green-2"
                />
              </div>
              <div className="recap-card__stats-row">
                <StatCard
                  label="LONGEST STREAK"
                  value={recap.longestStreak.days}
                  subLabel={recap.longestStreak.days > 0 ? `${formatDateShort(recap.longestStreak.startDate)} – ${formatDateShort(recap.longestStreak.endDate)}` : undefined}
                  className="stat-card--green-3"
                />
                <StatCard
                  label="TOP LANGUAGE"
                  value={recap.languages[0]?.name ?? '-'}
                  subLabel={recap.languages[0] ? `${recap.languages[0].percentage}% of all` : undefined}
                  className="stat-card--green-4"
                />
              </div>
            </div>

            <div className="recap-card__right">
              <TopRepositories repositories={recap.topRepositories} />
            </div>

            <div className="recap-card__bottom">
              <WeekdayWeekend
                weekdayContributions={recap.weekdayVsWeekend.weekdayContributions}
                weekendContributions={recap.weekdayVsWeekend.weekendContributions}
              />
            </div>

            <footer className="recap-card__footer">
              <Github className="recap-card__branding-icon" />
              github-recap.app
            </footer>
          </div>
        </div>
      )}

      {recap && (
        <div className="action-buttons fade-in-up" style={{ animationDelay: '0.1s' }}>
          <ColorPicker value={accentColor} onChange={setAccentColor} />
          <div className="action-buttons__row">
            {canShare ? (
              <button
                className="action-buttons__button"
                onClick={handleShare}
              >
                <Forward className="action-buttons__icon" /> SHARE
              </button>
            ) : (
              <>
                <button
                  className="action-buttons__button"
                  onClick={handleDownload}
                >
                  <Download className="action-buttons__icon" /> PNG
                </button>
                <button
                  className={`action-buttons__button${copied ? ' action-buttons__button--copied' : ''}`}
                  onClick={handleCopy}
                  disabled={copied}
                >
                  {copied ? (
                    <><Check className="action-buttons__icon" /> Copied!</>
                  ) : (
                    <><Clipboard className="action-buttons__icon" /> COPY</>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      )}

    </div>
  )
}

export default App
