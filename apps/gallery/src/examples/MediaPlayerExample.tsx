import { useRef, useState } from 'react'
import { MediaPlayerCard } from '@hugo-ui/react'

export function MediaPlayerExample({ state = '默认' }: { state?: string }) {
  const verticalSample = `${import.meta.env.BASE_URL}samples/demo-vertical.webm`
  const landscapeSample = `${import.meta.env.BASE_URL}samples/demo-landscape.webm`
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const baseOffset = useRef({ x: 0, y: 0 })
  const [dragHint, setDragHint] = useState('单击居中按钮起播；按住居中按钮拖动可移动卡片不误播')

  const disabled = state === '禁用'
  const error = state === '错误' ? '示例视频加载失败，请检查文件地址或稍后重试' : undefined

  return (
    <div className="media-demo">
      <div className="media-demo-tip">
        <span>{dragHint}</span>
        <span>双击视频或点右下角放大进入全屏灯箱（进度无缝接续，两张卡片互斥播放）</span>
      </div>

      <div className="media-demo-grid">
        <div
          className="media-demo-slot media-demo-slot--vertical"
          style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
        >
          <div className="media-demo-label">
            <span>9:16 竖屏卡片（可按住播放键拖动）</span>
            {(offset.x !== 0 || offset.y !== 0) && (
              <button
                type="button"
                className="media-demo-reset"
                onClick={() => {
                  setOffset({ x: 0, y: 0 })
                  setDragHint('已复位卡片位置')
                }}
              >
                复位
              </button>
            )}
          </div>
          <MediaPlayerCard
            src={verticalSample}
            originalSrc={verticalSample}
            title="9:16 竖屏演示片段"
            aspectRatio="9 / 16"
            disabled={disabled}
            error={error}
            downloadName="demo-vertical.webm"
            onDragStart={() => {
              baseOffset.current = offset
              setDragHint('正在拖动卡片（居中播放键未误触发播放）')
            }}
            onDragMove={({ dx, dy }) => {
              const clampedX = Math.max(-18, Math.min(18, baseOffset.current.x + dx))
              const clampedY = Math.max(-14, Math.min(14, baseOffset.current.y + dy))
              setOffset({ x: clampedX, y: clampedY })
            }}
            onDragEnd={() => {
              setDragHint('拖动完成：松手未误触起播')
            }}
          />
        </div>

        <div className="media-demo-slot media-demo-slot--landscape">
          <div className="media-demo-label">
            <span>16:9 横屏卡片（点播自动暂停左侧视频）</span>
          </div>
          <MediaPlayerCard
            src={landscapeSample}
            originalSrc={landscapeSample}
            title="16:9 横屏演示片段"
            aspectRatio="16 / 9"
            disabled={disabled}
            downloadName="demo-landscape.webm"
          />
        </div>
      </div>
    </div>
  )
}
