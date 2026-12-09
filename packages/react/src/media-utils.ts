export const MEDIA_PLAYBACK_SPEEDS = [0.5, 1, 1.25, 1.5, 2] as const

type PlaybackListener = (activeId: string) => void
const playbackListeners = new Set<PlaybackListener>()

export function claimMediaPlayback(id: string) {
  for (const listener of playbackListeners) {
    listener(id)
  }
}

export function subscribeMediaPlayback(listener: PlaybackListener) {
  playbackListeners.add(listener)
  return () => {
    playbackListeners.delete(listener)
  }
}

export function formatMediaTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00'
  const total = Math.floor(seconds)
  const hrs = Math.floor(total / 3600)
  const mins = Math.floor((total % 3600) / 60)
  const secs = total % 60
  const mm = String(mins).padStart(2, '0')
  const ss = String(secs).padStart(2, '0')
  return hrs > 0 ? `${String(hrs).padStart(2, '0')}:${mm}:${ss}` : `${mm}:${ss}`
}
