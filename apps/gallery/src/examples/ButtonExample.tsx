import { BackButton, Button } from '@hugo-ui/react'

export function ButtonExample() {
  return (
    <div className="button-example">
      <BackButton />
      <Button variant="primary">确认</Button>
      <Button>取消</Button>
      <Button loading>保存中</Button>
      <Button disabled>不可用</Button>
    </div>
  )
}
