import { cn } from '@/utils/cn'

export interface BadgeProps {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'gray'
  size?: 'sm' | 'md'
  children: React.ReactNode
  className?: string
}

const Badge = ({ variant = 'gray', size = 'md', children, className }: BadgeProps) => {
  const variants = {
    primary: 'badge-primary',
    secondary: 'bg-secondary-100 text-secondary-800',
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    gray: 'bg-gray-100 text-gray-800',
  }

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-0.5 text-xs',
  }

  return (
    <span
      className={cn(
        'badge',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {children}
    </span>
  )
}

// Status badge with dot indicator
export interface StatusBadgeProps {
  status: 'online' | 'offline' | 'busy' | 'away'
  label?: string
  className?: string
}

const StatusBadge = ({ status, label, className }: StatusBadgeProps) => {
  const colors = {
    online: 'bg-success-500',
    offline: 'bg-gray-400',
    busy: 'bg-danger-500',
    away: 'bg-warning-500',
  }

  const labels = {
    online: 'Online',
    offline: 'Offline',
    busy: 'Busy',
    away: 'Away',
  }

  return (
    <span className={cn('inline-flex items-center gap-1.5 text-sm', className)}>
      <span className={cn('h-2 w-2 rounded-full', colors[status])} />
      <span className="text-gray-600">{label || labels[status]}</span>
    </span>
  )
}

export { Badge, StatusBadge }
