import { useEffect, useRef, useState, type ComponentType } from 'react'
import {
  ArrowUpRight,
  Box,
  CalendarDays,
  LayoutPanelTop,
  ListFilter,
  MousePointer2,
  PanelBottom,
  PanelRight,
  PlaySquare,
  Tags,
  X,
} from 'lucide-react'
import { BackButton, Button, Dialog, type DismissPolicy } from '@hugo-ui/react'
import { ActionBarExample } from '../examples/ActionBarExample'
import { BatchTagInputExample } from '../examples/BatchTagInputExample'
import { DrawerExample } from '../examples/DrawerExample'
import { GroupedSelectExample } from '../examples/GroupedSelectExample'
import { MediaPlayerExample } from '../examples/MediaPlayerExample'
import { PanelExample } from '../examples/PanelExample'

export interface ComponentDemoProps {
  state: string
  notify: (text: string) => void
}

export const componentIconMap: Record<
  string,
  ComponentType<{ size?: number; className?: string }>
> = {
  calendar: CalendarDays,
  'list-filter': ListFilter,
  tags: Tags,
  dialog: LayoutPanelTop,
  button: MousePointer2,
  'action-bar': PanelBottom,
  drawer: PanelRight,
  'media-player': PlaySquare,
  box: Box,
}

export function resolveComponentIcon(icon?: string) {
  return (icon && componentIconMap[icon]) || Box
}

function LoadingEnd({ onDone }: { onDone: () => void }) {
  const callback = useRef(onDone)
  callback.current = onDone
  useEffect(() => {
    const timer = setTimeout(() => callback.current(), 3000)
    return () => clearTimeout(timer)
  }, [])
  return null
}

function DialogDemo({ state, notify }: ComponentDemoProps) {
  const [policy, setPolicy] = useState<DismissPolicy>('explicit')
  const [open, setOpen] = useState(false)
  return (
    <div className="dialog-demo">
      <div className="dialog-miniature" aria-hidden="true">
        <div>
          <span />
          <X size={12} />
        </div>
        <section>
          <i />
          <i />
        </section>
        <footer>
          <b />
        </footer>
      </div>
      <div className="dialog-demo-controls">
        <label>
          关闭策略
          <select
            aria-label="关闭策略"
            value={policy}
            onChange={(event) => setPolicy(event.target.value as DismissPolicy)}
          >
            <option value="explicit">仅明确按钮（表单默认）</option>
            <option value="escape">按钮 + Esc</option>
            <option value="outside">按钮 + Esc + 空白处（纯查看）</option>
          </select>
        </label>
        <Button variant="primary" onClick={() => setOpen(true)}>
          打开弹窗
          <ArrowUpRight size={15} />
        </Button>
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="修改项目名称"
        dismissPolicy={policy}
        busy={state === '加载中'}
        footer={
          <>
            <Button disabled={state === '加载中'} onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button
              variant="primary"
              loading={state === '加载中'}
              onClick={() => {
                setOpen(false)
                notify('示例名称已确认，未写入业务系统')
              }}
            >
              确认
            </Button>
          </>
        }
      >
        <label className="example-field">
          项目名称
          <input defaultValue="我的组件示例" disabled={state === '加载中'} />
        </label>
        {state === '错误' && (
          <p role="alert" className="example-error">
            示例：名称已存在，请换一个名称。
          </p>
        )}
        {state === '加载中' && <p className="loading-demo-note">加载状态演示，3秒后结束。</p>}
      </Dialog>
      {open && state === '加载中' && (
        <LoadingEnd
          onDone={() => {
            setOpen(false)
            notify('加载状态演示已结束')
          }}
        />
      )}
    </div>
  )
}

function ButtonsDemo({ state, notify }: ComponentDemoProps) {
  return (
    <div className="buttons-demo">
      <div className="example-layout">
        <header>
          <BackButton onClick={() => notify('这是返回操作示例')} />
          <span>示例编辑页</span>
        </header>
        <div className="example-layout-body">
          <div className="example-field">
            <span>名称</span>
            <input aria-label="示例名称" defaultValue="组件示例" disabled={state === '禁用'} />
          </div>
        </div>
        <footer>
          <Button disabled={state !== '默认'} onClick={() => notify('示例已取消')}>
            取消
          </Button>
          <Button
            variant="primary"
            loading={state === '加载中'}
            disabled={state === '禁用'}
            onClick={() => notify('示例已确认')}
          >
            确认
          </Button>
        </footer>
      </div>
      <div className="button-variants">
        <span>语义动作样式（全局统一）</span>
        <Button variant="primary">主确认（确定/保存）</Button>
        <Button>次要（取消/归档）</Button>
        <Button variant="ghost">轻量文字</Button>
        <Button variant="danger">危险（删除/清空）</Button>
      </div>
    </div>
  )
}

/**
 * 通用组件演示注册中心：
 * 后续按模板新增组件时，只需在此登记 1 行 demo 映射 + 在 registry/components.json 登记元数据，
 * 展示馆侧边栏、路由、状态、接入示例、契约与单组件风格实验均自动装配。
 */
export const componentDemoRegistry: Record<string, ComponentType<ComponentDemoProps>> = {
  'grouped-select': ({ state }) => <GroupedSelectExample key={state} state={state} />,
  'batch-tag-input': ({ state }) => <BatchTagInputExample key={state} state={state} />,
  panel: ({ state }) => <PanelExample key={state} state={state} />,
  dialog: DialogDemo,
  drawer: ({ state, notify }) => <DrawerExample key={state} state={state} notify={notify} />,
  button: ButtonsDemo,
  'action-bar': ({ state }) => <ActionBarExample key={state} initialInvalid={state === '错误'} />,
  'media-player': ({ state }) => <MediaPlayerExample key={state} state={state} />,
}
