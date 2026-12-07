import { useState, type ReactNode } from 'react'
import { RotateCcw, SlidersHorizontal } from 'lucide-react'
import {
  Button,
  DesignCaseScope,
  getThemePack,
  themePacks,
  type ComponentStyleOverride,
  type ThemeDensity,
  type ThemeId,
  type ThemeTokens,
} from '@hugo-ui/react'

export function GenericComponentStudio({
  globalTheme,
  globalTokens,
  override,
  onOverrideChange,
  children,
}: {
  globalTheme: ThemeId
  globalTokens: ThemeTokens
  override: ComponentStyleOverride & { theme?: ThemeId }
  onOverrideChange: (next: ComponentStyleOverride & { theme?: ThemeId }) => void
  children: ReactNode
}) {
  const [expanded, setExpanded] = useState(false)
  const activeTheme = override.theme ?? globalTheme
  const pack = getThemePack(activeTheme)
  const effectiveAccent =
    override.accent ?? (override.theme ? pack.palette.accent : globalTokens.accent)
  const effectiveRadius =
    override.radius ?? (override.theme ? pack.geometry.radius : globalTokens.radius)
  const effectiveDensity: ThemeDensity =
    override.density ?? (override.theme ? pack.geometry.density : globalTokens.density)
  const effectiveFontSize = override.fontSize ?? pack.geometry.fontSize
  const hasOverride = Object.keys(override).length > 0

  const scopeOverrides: ComponentStyleOverride = {
    accent: effectiveAccent,
    radius: effectiveRadius,
    density: effectiveDensity,
    fontSize: effectiveFontSize,
    font: override.font,
    shadow: override.shadow,
  }

  return (
    <div className="generic-studio">
      <div className="generic-studio-bar">
        <div className="generic-studio-themes" role="group" aria-label="单组件风格切换">
          {themePacks.map((item) => {
            const active = activeTheme === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={`theme-pill ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                onClick={() =>
                  onOverrideChange(
                    item.id === globalTheme && !hasOverride
                      ? {}
                      : {
                          ...override,
                          theme: item.id,
                          accent: undefined,
                          radius: undefined,
                          density: undefined,
                        },
                  )
                }
              >
                <span
                  className="theme-pill-dot"
                  style={{ background: item.palette.accent, borderColor: item.palette.lineStrong }}
                />
                {item.name}
              </button>
            )
          })}
        </div>
        <div className="generic-studio-actions">
          <button
            type="button"
            className={`studio-toggle-btn ${expanded ? 'is-active' : ''}`}
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
          >
            <SlidersHorizontal size={13} />
            微调参数
          </button>
          {hasOverride && (
            <button
              type="button"
              className="studio-toggle-btn"
              onClick={() => onOverrideChange({})}
              title="恢复跟随全局风格"
            >
              <RotateCcw size={13} />
              还原
            </button>
          )}
        </div>
      </div>

      {expanded && (
        <div className="generic-studio-controls" aria-label="单组件独立实验参数">
          <label>
            <span>强调色</span>
            <span className="mini-color">
              <input
                type="color"
                aria-label="实验强调色"
                value={effectiveAccent}
                onChange={(e) => onOverrideChange({ ...override, accent: e.target.value })}
              />
              <code>{effectiveAccent}</code>
            </span>
          </label>
          <label>
            <span>圆角 {effectiveRadius}px</span>
            <input
              type="range"
              aria-label="实验圆角"
              min="0"
              max="16"
              value={effectiveRadius}
              onChange={(e) => onOverrideChange({ ...override, radius: Number(e.target.value) })}
            />
          </label>
          <label>
            <span>密度</span>
            <select
              aria-label="实验密度"
              value={effectiveDensity}
              onChange={(e) =>
                onOverrideChange({ ...override, density: e.target.value as ThemeDensity })
              }
            >
              <option value="dense">高密 · 30px</option>
              <option value="compact">紧凑 · 34px</option>
              <option value="comfortable">舒适 · 40px</option>
            </select>
          </label>
          <label>
            <span>字号 {effectiveFontSize}px</span>
            <input
              type="range"
              aria-label="实验字号"
              min="12"
              max="16"
              value={effectiveFontSize}
              onChange={(e) => onOverrideChange({ ...override, fontSize: Number(e.target.value) })}
            />
          </label>
          <div className="generic-studio-reset">
            <Button variant="ghost" onClick={() => onOverrideChange({})} disabled={!hasOverride}>
              跟随全局
            </Button>
          </div>
        </div>
      )}

      <DesignCaseScope
        theme={activeTheme}
        overrides={scopeOverrides}
        className="generic-studio-stage"
      >
        {children}
      </DesignCaseScope>
    </div>
  )
}
