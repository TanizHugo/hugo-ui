import { Button, Dialog } from '@hugo-ui/react'
import { useState } from 'react'

export function DialogExample() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>打开弹窗</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="修改名称"
        dismissPolicy="explicit"
        footer={
          <>
            <Button onClick={() => setOpen(false)}>取消</Button>
            <Button variant="primary" onClick={() => setOpen(false)}>
              确认
            </Button>
          </>
        }
      >
        <label className="example-field">
          名称
          <input defaultValue="示例项目" />
        </label>
      </Dialog>
    </>
  )
}
