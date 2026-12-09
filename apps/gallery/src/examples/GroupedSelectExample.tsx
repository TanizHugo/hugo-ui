import { useState } from 'react'
import { GroupedSelect, type GroupedSelectGroup } from '@hugo-ui/react'

const sampleGroups: GroupedSelectGroup[] = [
  {
    id: 'common',
    label: '常用',
    description: '免费额度 · 2.0',
    tone: 'emerald',
    options: [
      { value: 'engine-2-fast', label: 'Engine 2.0 Fast', meta: '免费额度' },
      { value: 'engine-2-mini', label: 'Engine 2.0 Mini', meta: '免费额度' },
    ],
  },
  {
    id: 'standard',
    label: '标准 2.5',
    description: '稳定通道 · 均衡',
    tone: 'amber',
    options: [{ value: 'engine-25-std', label: 'Engine 2.5 Standard', meta: '约 ¥0.55/秒' }],
  },
  {
    id: 'api',
    label: '新通道',
    description: '2.5 按量 / 按次',
    tone: 'indigo',
    options: [
      { value: 'engine-25-flash', label: 'Engine 2.5 Flash', meta: '¥0.25/秒' },
      { value: 'engine-25-cap', label: 'Engine 2.5 封顶版', meta: '¥2.8起/条' },
      { value: 'engine-25-pro', label: 'Engine 2.5 Pro', meta: '暂未开放', disabled: true },
    ],
  },
]

const ratioGroups: GroupedSelectGroup[] = [
  {
    id: 'ratio',
    label: '画面比例',
    tone: 'blue',
    options: [
      { value: '9:16', label: '9:16', meta: '竖屏 · 默认' },
      { value: '1:1', label: '1:1', meta: '方形' },
      { value: '4:3', label: '4:3', meta: '横屏' },
    ],
  },
]

export function GroupedSelectExample({ state = '默认' }: { state?: string }) {
  const [model, setModel] = useState(state === '空数据' ? '' : 'engine-25-flash')
  const [ratio, setRatio] = useState('9:16')
  const groups = state === '空数据' ? [] : sampleGroups
  const disabled = state === '禁用'
  const error = state === '错误' ? '当前所选档位暂时不可用，请切换其他档位' : undefined
  const darkFirst = state === '深色浮层'

  return (
    <div className="gselect-demo">
      <div
        className={`gselect-demo-card gselect-demo-card--frosted ${darkFirst ? 'is-focus' : ''}`}
      >
        <div className="gselect-demo-caption">
          <span>深色毛玻璃参数栏（容器 overflow: hidden，弹层独立顶层不裁切）</span>
          <span className="gselect-demo-status">已选：{model || '未选择'}</span>
        </div>
        <div className="gselect-frosted-bar">
          <GroupedSelect
            ariaLabel="画面比例"
            groups={ratioGroups}
            value={ratio}
            onChange={setRatio}
            variant="ghost"
            surface="dark"
            side="top"
            disabled={disabled}
          />
          <span className="gselect-divider" aria-hidden="true" />
          <GroupedSelect
            ariaLabel="深色参数栏模型选择"
            groups={groups}
            value={model}
            onChange={setModel}
            placeholder="选择执行档位"
            variant="ghost"
            surface="dark"
            side="top"
            disabled={disabled}
            error={darkFirst ? error : undefined}
          />
        </div>
      </div>

      <div className="gselect-demo-card gselect-demo-card--light">
        <div className="gselect-demo-caption">
          <span>浅色常规表单入口（共用同一份分组配置）</span>
        </div>
        <div className="gselect-light-row">
          <GroupedSelect
            ariaLabel="浅色表单模型选择"
            groups={groups}
            value={model}
            onChange={setModel}
            placeholder="选择执行档位"
            variant="outline"
            surface="light"
            disabled={disabled}
            error={!darkFirst ? error : undefined}
          />
        </div>
      </div>
    </div>
  )
}
