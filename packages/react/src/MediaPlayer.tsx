import * as DialogPrimitive from '@radix-ui/react-dialog'
import {
  Download,
  Loader2,
  Maximize,
  Maximize2,
  Minimize,
  Pause,
  Play,
  Repeat,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useThemePresentation } from './Theme'
import {
  MEDIA_PLAYBACK_SPEEDS,
  claimMediaPlayback,
  formatMediaTime,
  subscribeMediaPlayback,
} from './media-utils'

export { MEDIA_PLAYBACK_SPEEDS, claimMediaPlayback, formatMediaTime, subscribeMediaPlayback }

interface VolumeCapsuleProps {
  volume: number
  muted: boolean
  onToggleMute: () => void
  onVolumeChange: (next: number) => void
}

function VolumeCapsule({ volume, muted, onToggleMute, onVolumeChange }: VolumeCapsuleProps) {
  const [open, setOpen] = useState(false)
  const effectiveVolume = muted ? 0 : volume
  const percent = Math.round(effectiveVolume * 100)

  return (
    <div
      className={`hui-media-vol ${open ? 'is-open' : ''}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false)
        }
      }}
    >
      <div className="hui-media-vol-popover" aria-hidden={!open}>
        <span className="hui-media-vol-pct">{percent}%</span>
        <div className="hui-media-vol-track">
          <div className="hui-media-vol-fill" style={{ height: `${percent}%` }} />
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={percent}
            aria-label="音量调节"
            className="hui-media-vol-slider"
            onChange={(event) => onVolumeChange(Number(event.target.value) / 100)}
          />
        </div>
      </div>
      <button
        type="button"
        className="hui-media-icon-btn"
        aria-label={muted || volume === 0 ? '取消静音' : '静音'}
        onClick={(event) => {
          event.stopPropagation()
          onToggleMute()
        }}
      >
        {muted || volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
      </button>
    </div>
  )
}

interface ProgressBarProps {
  currentTime: number
  duration: number
  onSeek: (time: number) => void
  showHoverBubble?: boolean
}

function ProgressBar({ currentTime, duration, onSeek, showHoverBubble = true }: ProgressBarProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [hoverInfo, setHoverInfo] = useState<{ ratio: number; time: number } | null>(null)
  const [dragging, setDragging] = useState(false)

  const ratioFromClientX = useCallback((clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect()
    if (!rect || rect.width <= 0) return 0
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
  }, [])

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    event.stopPropagation()
    if (!duration) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
    const ratio = ratioFromClientX(event.clientX)
    onSeek(ratio * duration)
    setHoverInfo({ ratio, time: ratio * duration })
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!duration) return
    const ratio = ratioFromClientX(event.clientX)
    setHoverInfo({ ratio, time: ratio * duration })
    if (dragging) {
      onSeek(ratio * duration)
    }
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (dragging) {
      setDragging(false)
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label="播放进度"
      aria-valuemin={0}
      aria-valuemax={Math.round(duration || 0)}
      aria-valuenow={Math.round(currentTime)}
      aria-valuetext={`${formatMediaTime(currentTime)} / ${formatMediaTime(duration)}`}
      className={`hui-media-progress ${dragging ? 'is-dragging' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => setDragging(false)}
      onPointerLeave={() => {
        if (!dragging) setHoverInfo(null)
      }}
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        if (!duration) return
        if (event.key === 'ArrowRight') {
          event.preventDefault()
          onSeek(Math.min(duration, currentTime + 5))
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault()
          onSeek(Math.max(0, currentTime - 5))
        }
      }}
    >
      {showHoverBubble && hoverInfo && duration > 0 && (
        <span
          className="hui-media-time-bubble"
          style={{ left: `${hoverInfo.ratio * 100}%` }}
          aria-hidden="true"
        >
          {formatMediaTime(hoverInfo.time)}
        </span>
      )}
      <div className="hui-media-progress-rail">
        <div className="hui-media-progress-fill" style={{ width: `${progress}%` }} />
        <span className="hui-media-progress-thumb" style={{ left: `${progress}%` }} />
      </div>
    </div>
  )
}

export interface VideoLightboxProps {
  open: boolean
  onOpenChange: (open: boolean, currentTime: number) => void
  src: string
  originalSrc?: string
  poster?: string
  title?: string
  initialTime?: number
  initialUseOriginal?: boolean
  initialVolume?: number
  initialMuted?: boolean
  downloadName?: string
}

export function VideoLightbox({
  open,
  onOpenChange,
  src,
  originalSrc,
  poster,
  title = '视频预览',
  initialTime = 0,
  initialUseOriginal = false,
  initialVolume = 0.85,
  initialMuted = false,
  downloadName = 'video-sample.webm',
}: VideoLightboxProps) {
  const theme = useThemePresentation()
  const instanceId = useRef(`lightbox-${Math.random().toString(36).slice(2, 9)}`).current
  const containerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const idleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const [useOriginal, setUseOriginal] = useState(initialUseOriginal)
  const [playing, setPlaying] = useState(false)
  const [buffering, setBuffering] = useState(false)
  const [currentTime, setCurrentTime] = useState(initialTime)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(initialVolume)
  const [muted, setMuted] = useState(initialMuted)
  const [speed, setSpeed] = useState<number>(1)
  const [loop, setLoop] = useState(true)
  const [controlsVisible, setControlsVisible] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const activeSrc = useOriginal && originalSrc ? originalSrc : src

  useEffect(() => {
    if (!open) return
    setUseOriginal(initialUseOriginal)
    setCurrentTime(initialTime)
    setVolume(initialVolume)
    setMuted(initialMuted)
    setControlsVisible(true)
    claimMediaPlayback(instanceId)
  }, [open, initialTime, initialUseOriginal, initialVolume, initialMuted, instanceId])

  const scheduleHide = useCallback(() => {
    clearTimeout(idleTimer.current)
    setControlsVisible(true)
    idleTimer.current = setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) {
        setControlsVisible(false)
      }
    }, 2200)
  }, [])

  useEffect(() => () => clearTimeout(idleTimer.current), [])

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(document.fullscreenElement === containerRef.current)
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !open) return
    video.volume = volume
    video.muted = muted
    video.playbackRate = speed
    video.loop = loop
  }, [open, volume, muted, speed, loop])

  function togglePlay() {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      claimMediaPlayback(instanceId)
      void video.play().catch(() => undefined)
      scheduleHide()
    } else {
      video.pause()
      clearTimeout(idleTimer.current)
      setControlsVisible(true)
    }
  }

  function seekTo(next: number) {
    const video = videoRef.current
    if (!video) return
    const clamped = Math.min(duration || next, Math.max(0, next))
    video.currentTime = clamped
    setCurrentTime(clamped)
    scheduleHide()
  }

  function switchSource(nextOriginal: boolean) {
    const resumeTime = videoRef.current?.currentTime ?? currentTime
    const shouldPlay = videoRef.current ? !videoRef.current.paused : playing
    setUseOriginal(nextOriginal)
    requestAnimationFrame(() => {
      const video = videoRef.current
      if (!video) return
      const restore = () => {
        video.currentTime = resumeTime
        video.playbackRate = speed
        if (shouldPlay) void video.play().catch(() => undefined)
        video.removeEventListener('loadedmetadata', restore)
      }
      video.addEventListener('loadedmetadata', restore)
    })
  }

  function cycleSpeed() {
    const idx = MEDIA_PLAYBACK_SPEEDS.indexOf(speed as (typeof MEDIA_PLAYBACK_SPEEDS)[number])
    const next = MEDIA_PLAYBACK_SPEEDS[(idx + 1) % MEDIA_PLAYBACK_SPEEDS.length]
    setSpeed(next)
    scheduleHide()
  }

  async function toggleFullscreen() {
    if (!containerRef.current) return
    try {
      if (document.fullscreenElement === containerRef.current) {
        await document.exitFullscreen()
      } else {
        await containerRef.current.requestFullscreen()
      }
    } catch {
      // Browser may block fullscreen in headless/restricted context.
    }
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === ' ') {
      event.preventDefault()
      togglePlay()
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      seekTo(currentTime + 5)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      seekTo(currentTime - 5)
    } else if (event.key === 'm' || event.key === 'M') {
      event.preventDefault()
      setMuted((prev) => !prev)
      scheduleHide()
    } else if (event.key === 'f' || event.key === 'F') {
      event.preventDefault()
      void toggleFullscreen()
    }
  }

  function closeLightbox() {
    const finalTime = videoRef.current?.currentTime ?? currentTime
    videoRef.current?.pause()
    onOpenChange(false, finalTime)
  }

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) closeLightbox()
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="hui-lightbox-overlay" />
        <DialogPrimitive.Content
          ref={containerRef}
          aria-describedby={undefined}
          data-hugo-theme={theme.themeId}
          className={`hui-scope hui-lightbox ${controlsVisible ? 'is-controls-visible' : 'is-controls-hidden'} ${theme.className}`}
          style={theme.style}
          onMouseMove={scheduleHide}
          onKeyDown={handleKeyDown}
        >
          <header className="hui-lightbox-top">
            <DialogPrimitive.Title className="hui-lightbox-title">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <button
                type="button"
                className="hui-lightbox-close"
                aria-label="关闭全屏灯箱"
                onClick={closeLightbox}
              >
                <X size={18} />
              </button>
            </DialogPrimitive.Close>
          </header>

          <div className="hui-lightbox-stage" onClick={togglePlay}>
            <video
              ref={videoRef}
              src={activeSrc}
              poster={poster}
              playsInline
              loop={loop}
              className="hui-lightbox-video"
              onLoadedMetadata={(event) => {
                const video = event.currentTarget
                setDuration(video.duration || 0)
                if (initialTime > 0 && video.currentTime < 0.05) {
                  video.currentTime = Math.min(initialTime, video.duration || initialTime)
                }
                video.volume = volume
                video.muted = muted
                video.playbackRate = speed
                void video.play().catch(() => undefined)
              }}
              onPlay={() => {
                setPlaying(true)
                setBuffering(false)
                scheduleHide()
              }}
              onPause={() => {
                setPlaying(false)
                clearTimeout(idleTimer.current)
                setControlsVisible(true)
              }}
              onWaiting={() => setBuffering(true)}
              onCanPlay={() => setBuffering(false)}
              onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
            />
            {(!playing || buffering) && (
              <div className="hui-media-center-btn is-lightbox" aria-hidden="true">
                {buffering ? <Loader2 size={24} className="hui-spin" /> : <Play size={24} />}
              </div>
            )}
          </div>

          <footer className="hui-lightbox-bar" onClick={(event) => event.stopPropagation()}>
            <ProgressBar
              currentTime={currentTime}
              duration={duration}
              onSeek={seekTo}
              showHoverBubble
            />
            <div className="hui-media-bar-row">
              <div className="hui-media-bar-left">
                <button
                  type="button"
                  className="hui-media-icon-btn"
                  aria-label={playing ? '暂停' : '播放'}
                  onClick={togglePlay}
                >
                  {playing ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <span className="hui-media-time">
                  {formatMediaTime(currentTime)} / {formatMediaTime(duration)}
                </span>
              </div>
              <div className="hui-media-bar-right">
                <button
                  type="button"
                  className="hui-media-pill"
                  aria-label={`播放倍速 ${speed}x`}
                  onClick={cycleSpeed}
                >
                  {speed}x
                </button>
                <button
                  type="button"
                  className={`hui-media-icon-btn ${loop ? 'is-active' : ''}`}
                  aria-label={loop ? '关闭循环播放' : '开启循环播放'}
                  aria-pressed={loop}
                  onClick={() => setLoop((prev) => !prev)}
                >
                  <Repeat size={15} />
                </button>
                {originalSrc && (
                  <button
                    type="button"
                    className={`hui-media-pill ${useOriginal ? 'is-active' : ''}`}
                    aria-pressed={useOriginal}
                    onClick={() => switchSource(!useOriginal)}
                  >
                    {useOriginal ? '原片' : '预览'}
                  </button>
                )}
                <VolumeCapsule
                  volume={volume}
                  muted={muted}
                  onToggleMute={() => setMuted((prev) => !prev)}
                  onVolumeChange={(next) => {
                    setVolume(next)
                    if (next > 0 && muted) setMuted(false)
                  }}
                />
                <a
                  href={originalSrc ?? src}
                  download={downloadName}
                  className="hui-media-icon-btn"
                  aria-label="下载视频"
                >
                  <Download size={15} />
                </a>
                <button
                  type="button"
                  className="hui-media-icon-btn"
                  aria-label={isFullscreen ? '退出浏览器全屏' : '浏览器全屏'}
                  onClick={() => void toggleFullscreen()}
                >
                  {isFullscreen ? <Minimize size={15} /> : <Maximize size={15} />}
                </button>
              </div>
            </div>
          </footer>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

export interface MediaPlayerCardProps {
  src: string
  originalSrc?: string
  poster?: string
  title?: string
  aspectRatio?: string
  disabled?: boolean
  error?: string
  enableLightbox?: boolean
  downloadName?: string
  onDragStart?: (event: React.PointerEvent) => void
  onDragMove?: (delta: { dx: number; dy: number }, event: React.PointerEvent) => void
  onDragEnd?: (event: React.PointerEvent) => void
  className?: string
}

export function MediaPlayerCard({
  src,
  originalSrc,
  poster,
  title = '视频预览',
  aspectRatio = '16 / 9',
  disabled = false,
  error,
  enableLightbox = true,
  downloadName,
  onDragStart,
  onDragMove,
  onDragEnd,
  className = '',
}: MediaPlayerCardProps) {
  const instanceId = useRef(`card-${Math.random().toString(36).slice(2, 9)}`).current
  const videoRef = useRef<HTMLVideoElement>(null)
  const dragState = useRef<{
    pointerId: number
    startX: number
    startY: number
    moved: boolean
  } | null>(null)

  const [useOriginal, setUseOriginal] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [buffering, setBuffering] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.85)
  const [muted, setMuted] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const activeSrc = useOriginal && originalSrc ? originalSrc : src

  useEffect(
    () =>
      subscribeMediaPlayback((activeId) => {
        if (activeId !== instanceId && videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause()
        }
      }),
    [instanceId],
  )

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.volume = volume
    video.muted = muted
  }, [volume, muted])

  function togglePlay() {
    if (disabled || error) return
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      claimMediaPlayback(instanceId)
      void video.play().catch(() => undefined)
    } else {
      video.pause()
    }
  }

  function openLightbox() {
    if (!enableLightbox || disabled || error) return
    const video = videoRef.current
    if (video) {
      setCurrentTime(video.currentTime)
      video.pause()
    }
    setLightboxOpen(true)
  }

  function seekTo(next: number) {
    const video = videoRef.current
    if (!video || disabled) return
    const clamped = Math.min(duration || next, Math.max(0, next))
    video.currentTime = clamped
    setCurrentTime(clamped)
  }

  function switchSource(nextOriginal: boolean) {
    const resumeTime = videoRef.current?.currentTime ?? currentTime
    const shouldPlay = videoRef.current ? !videoRef.current.paused : false
    setUseOriginal(nextOriginal)
    requestAnimationFrame(() => {
      const video = videoRef.current
      if (!video) return
      const restore = () => {
        video.currentTime = resumeTime
        if (shouldPlay) void video.play().catch(() => undefined)
        video.removeEventListener('loadedmetadata', restore)
      }
      video.addEventListener('loadedmetadata', restore)
    })
  }

  function handleCenterPointerDown(event: React.PointerEvent<HTMLButtonElement>) {
    if (disabled || error) return
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragState.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    }
  }

  function handleCenterPointerMove(event: React.PointerEvent<HTMLButtonElement>) {
    const state = dragState.current
    if (!state || state.pointerId !== event.pointerId) return
    const dx = event.clientX - state.startX
    const dy = event.clientY - state.startY
    if (!state.moved && Math.hypot(dx, dy) > 5) {
      state.moved = true
      onDragStart?.(event)
    }
    if (state.moved) {
      onDragMove?.({ dx, dy }, event)
    }
  }

  function handleCenterPointerUp(event: React.PointerEvent<HTMLButtonElement>) {
    const state = dragState.current
    if (!state || state.pointerId !== event.pointerId) return
    dragState.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    if (state.moved) {
      onDragEnd?.(event)
    } else {
      togglePlay()
    }
  }

  return (
    <>
      <div
        className={`hui-media-card ${playing ? 'is-playing' : ''} ${disabled ? 'is-disabled' : ''} ${className}`}
        style={{ aspectRatio }}
        data-playing={playing ? 'true' : 'false'}
        onDoubleClick={openLightbox}
      >
        {error ? (
          <div className="hui-media-error" role="alert">
            <span>{error}</span>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              src={activeSrc}
              poster={poster}
              playsInline
              loop
              preload="metadata"
              className="hui-media-video"
              onClick={togglePlay}
              onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)}
              onPlay={() => {
                setPlaying(true)
                setBuffering(false)
              }}
              onPause={() => setPlaying(false)}
              onWaiting={() => setBuffering(true)}
              onCanPlay={() => setBuffering(false)}
              onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
            />

            {(!playing || buffering) && (
              <button
                type="button"
                disabled={disabled}
                aria-label={buffering ? '视频缓冲中' : `播放 ${title}`}
                className="hui-media-center-btn"
                onPointerDown={handleCenterPointerDown}
                onPointerMove={handleCenterPointerMove}
                onPointerUp={handleCenterPointerUp}
                onPointerCancel={() => {
                  dragState.current = null
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    togglePlay()
                  }
                }}
              >
                {buffering ? <Loader2 size={22} className="hui-spin" /> : <Play size={22} />}
              </button>
            )}

            <div className="hui-media-bar" onClick={(event) => event.stopPropagation()}>
              <ProgressBar
                currentTime={currentTime}
                duration={duration}
                onSeek={seekTo}
                showHoverBubble
              />
              <div className="hui-media-bar-row">
                <div className="hui-media-bar-left">
                  <button
                    type="button"
                    disabled={disabled}
                    className="hui-media-icon-btn"
                    aria-label={playing ? '暂停' : '播放'}
                    onClick={togglePlay}
                  >
                    {playing ? <Pause size={14} /> : <Play size={14} />}
                  </button>
                  <span className="hui-media-time">
                    {formatMediaTime(currentTime)} / {formatMediaTime(duration)}
                  </span>
                </div>
                <div className="hui-media-bar-right">
                  {originalSrc && (
                    <button
                      type="button"
                      disabled={disabled}
                      className={`hui-media-pill ${useOriginal ? 'is-active' : ''}`}
                      aria-pressed={useOriginal}
                      onClick={() => switchSource(!useOriginal)}
                    >
                      {useOriginal ? '原片' : '预览'}
                    </button>
                  )}
                  <VolumeCapsule
                    volume={volume}
                    muted={muted}
                    onToggleMute={() => setMuted((prev) => !prev)}
                    onVolumeChange={(next) => {
                      setVolume(next)
                      if (next > 0 && muted) setMuted(false)
                    }}
                  />
                  {enableLightbox && (
                    <button
                      type="button"
                      disabled={disabled}
                      className="hui-media-icon-btn"
                      aria-label={`全屏预览 ${title}`}
                      onClick={openLightbox}
                    >
                      <Maximize2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {enableLightbox && !error && (
        <VideoLightbox
          open={lightboxOpen}
          onOpenChange={(nextOpen, finalTime) => {
            setLightboxOpen(nextOpen)
            if (!nextOpen && videoRef.current) {
              videoRef.current.currentTime = finalTime
              setCurrentTime(finalTime)
            }
          }}
          src={src}
          originalSrc={originalSrc}
          poster={poster}
          title={title}
          initialTime={currentTime}
          initialUseOriginal={useOriginal}
          initialVolume={volume}
          initialMuted={muted}
          downloadName={downloadName}
        />
      )}
    </>
  )
}
