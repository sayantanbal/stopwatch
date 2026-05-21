import { useEffect, useMemo, useState } from 'react'

type Tab = 'stopwatch' | 'timer'
type Theme = 'chrome' | 'neon' | 'sunset'

const pad = (value: number, length = 2) => value.toString().padStart(length, '0')

const formatStopwatch = (ms: number) => {
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  const centiseconds = Math.floor((ms % 1000) / 10)
  return `${pad(minutes)}:${pad(seconds)}.${pad(centiseconds)}`
}

const formatTimer = (seconds: number) => {
  const safeSeconds = Number.isFinite(seconds) ? Math.max(0, seconds) : 0
  const rounded = Math.ceil(safeSeconds)
  const minutes = Math.floor(rounded / 60)
  const remainder = rounded % 60
  return `${pad(minutes)}:${pad(remainder)}`
}

const sanitizeNumber = (value: string, max: number) => {
  const digits = value.replace(/\D/g, '')
  if (digits === '') {
    return ''
  }
  const numeric = Math.min(Number(digits), max)
  return numeric.toString()
}

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('stopwatch')
  const [theme, setTheme] = useState<Theme>('chrome')
  const [elapsedMs, setElapsedMs] = useState(0)
  const [stopwatchRunning, setStopwatchRunning] = useState(false)

  const [minutesInput, setMinutesInput] = useState('1')
  const [secondsInput, setSecondsInput] = useState('30')
  const [remainingSeconds, setRemainingSeconds] = useState(90)
  const [timerRunning, setTimerRunning] = useState(false)
  const [timerFinished, setTimerFinished] = useState(false)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    return () => {
      delete document.documentElement.dataset.theme
    }
  }, [theme])

  const inputTotalSeconds = useMemo(() => {
    const minutes = Number(minutesInput || 0)
    const seconds = Number(secondsInput || 0)
    return Math.max(0, minutes) * 60 + Math.min(Math.max(seconds, 0), 59)
  }, [minutesInput, secondsInput])

  useEffect(() => {
    if (!stopwatchRunning) {
      return
    }
    let previous = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const delta = now - previous
      previous = now
      setElapsedMs((current) => current + delta)
    }, 50)
    return () => window.clearInterval(id)
  }, [stopwatchRunning])

  useEffect(() => {
    if (timerRunning) {
      return
    }
    setRemainingSeconds(inputTotalSeconds)
  }, [inputTotalSeconds, timerRunning])

  useEffect(() => {
    if (!timerRunning) {
      return
    }
    let previous = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const deltaSeconds = (now - previous) / 1000
      previous = now
      setRemainingSeconds((current) => {
        const next = Math.max(0, current - deltaSeconds)
        if (next <= 0.001) {
          setTimerRunning(false)
          setTimerFinished(true)
          return 0
        }
        return next
      })
    }, 200)
    return () => window.clearInterval(id)
  }, [timerRunning])

  const formattedStopwatch = useMemo(() => formatStopwatch(elapsedMs), [elapsedMs])
  const formattedTimer = useMemo(
    () => formatTimer(remainingSeconds),
    [remainingSeconds],
  )

  const handleStopwatchStart = () => setStopwatchRunning(true)
  const handleStopwatchPause = () => setStopwatchRunning(false)
  const handleStopwatchReset = () => {
    setStopwatchRunning(false)
    setElapsedMs(0)
  }

  const handleTimerStart = () => {
    const startValue = remainingSeconds > 0 ? remainingSeconds : inputTotalSeconds
    if (startValue <= 0) {
      return
    }
    setRemainingSeconds(startValue)
    setTimerRunning(true)
    setTimerFinished(false)
  }

  const handleTimerPause = () => setTimerRunning(false)
  const handleTimerReset = () => {
    setTimerRunning(false)
    setRemainingSeconds(inputTotalSeconds)
    setTimerFinished(false)
  }

  const themes: { id: Theme; label: string }[] = [
    { id: 'chrome', label: 'Y2K Chrome' },
    { id: 'neon', label: 'Neon Noir' },
    { id: 'sunset', label: 'Sunset Arcade' },
  ]

  return (
    <div className="page-shell">
      <header className="page-header">
        <div className="flex flex-col gap-3">
          <span className="neon-pill">Y2K Time Lab</span>
          <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
            Stopwatch + Timer Console
          </h1>
          <p className="max-w-2xl text-base text-slate-700 sm:text-lg">
            Razor sharp time controls, wrapped in chrome and neon. Switch modes, hit
            start, and stay in the pocket.
          </p>
        </div>
        <div className="theme-panel">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
            Theme Vibes
          </p>
          <div className="theme-grid">
            {themes.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setTheme(option.id)}
                className={`theme-pill ${
                  theme === option.id ? 'theme-pill-active' : 'theme-pill-inactive'
                }`}
                aria-pressed={theme === option.id}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="page-main">
        <div className="chrome-panel px-6 py-8 sm:px-10">
          <div className="panel-head">
            <div>
              <h2 className="text-2xl font-semibold">Controls</h2>
              <p className="text-sm text-slate-600">
                Toggle between stopwatch and timer modes.
              </p>
            </div>
            <div className="flex rounded-full bg-slate-900/10 p-1">
              <button
                type="button"
                onClick={() => setActiveTab('stopwatch')}
                className={`tab-pill ${
                  activeTab === 'stopwatch'
                    ? 'tab-pill-active'
                    : 'tab-pill-inactive'
                }`}
                aria-selected={activeTab === 'stopwatch'}
              >
                Stopwatch
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('timer')}
                className={`tab-pill ${
                  activeTab === 'timer' ? 'tab-pill-active' : 'tab-pill-inactive'
                }`}
                aria-selected={activeTab === 'timer'}
              >
                Timer
              </button>
            </div>
          </div>

          {activeTab === 'stopwatch' ? (
            <section className="panel-body">
              <div className="chrome-ring">
                <span className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
                  Elapsed
                </span>
                <div className="mt-3 font-display text-5xl text-slate-900 sm:text-6xl">
                  {formattedStopwatch}
                </div>
                <p className="mt-3 text-sm text-slate-600">
                  Centiseconds keep the groove honest.
                </p>
              </div>
              <div className="action-stack">
                <button
                  type="button"
                  onClick={handleStopwatchStart}
                  className="action-button action-start"
                >
                  Start
                </button>
                <button
                  type="button"
                  onClick={handleStopwatchPause}
                  className="action-button action-pause"
                >
                  Pause
                </button>
                <button
                  type="button"
                  onClick={handleStopwatchReset}
                  className="action-button action-reset"
                >
                  Reset
                </button>
              </div>
            </section>
          ) : (
            <section className="panel-body">
              <div className={`chrome-ring ${timerFinished ? 'ring-alert' : ''}`}>
                <span className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
                  Countdown
                </span>
                <div className="mt-3 font-display text-5xl text-slate-900 sm:text-6xl">
                  {formattedTimer}
                </div>
                <p className="mt-3 text-sm text-slate-600">
                  {timerFinished
                    ? "Time's up. Reset or spin again."
                    : 'Set a custom time and go.'}
                </p>
              </div>
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-2 gap-4">
                  <label className="input-shell">
                    <span className="text-xs uppercase tracking-[0.2em] text-slate-500">
                      Minutes
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={minutesInput}
                      onChange={(event) =>
                        setMinutesInput(sanitizeNumber(event.target.value, 999))
                      }
                      disabled={timerRunning}
                      className="input-field"
                    />
                  </label>
                  <label className="input-shell">
                    <span className="text-xs uppercase tracking-[0.2em] text-slate-500">
                      Seconds
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={secondsInput}
                      onChange={(event) =>
                        setSecondsInput(sanitizeNumber(event.target.value, 59))
                      }
                      disabled={timerRunning}
                      className="input-field"
                    />
                  </label>
                </div>
                <div className="action-stack">
                  <button
                    type="button"
                    onClick={handleTimerStart}
                    className="action-button action-start"
                  >
                    Start
                  </button>
                  <button
                    type="button"
                    onClick={handleTimerPause}
                    className="action-button action-pause"
                  >
                    Pause
                  </button>
                  <button
                    type="button"
                    onClick={handleTimerReset}
                    className="action-button action-reset"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  )
}

export default App
