import { useId, type TextareaHTMLAttributes } from 'react'
import { cn } from './cn'
import { fieldControl, fieldLabel } from './field'
import { FieldError } from './FieldError'

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string
  error?: string
}

export function TextArea({ label, error, className, ...props }: TextAreaProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className={fieldLabel}>
        {label}
      </label>
      <textarea
        id={id}
        rows={4}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className={fieldControl(error)}
        {...props}
      />
      <FieldError id={errorId} error={error} />
    </div>
  )
}
