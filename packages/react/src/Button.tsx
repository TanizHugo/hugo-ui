import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { ArrowLeft, LoaderCircle } from 'lucide-react'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  loading?: boolean
}
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    loading = false,
    disabled,
    className = '',
    children,
    type = 'button',
    ...props
  },
  ref,
) {
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`hui-button hui-button--${variant} ${className}`}
    >
      {loading && <LoaderCircle size={15} className="hui-spin" aria-hidden="true" />}
      {children}
    </button>
  )
})
export function BackButton(props: ButtonProps) {
  return (
    <Button variant="ghost" {...props}>
      <ArrowLeft size={16} aria-hidden="true" />
      {props.children ?? '返回'}
    </Button>
  )
}
