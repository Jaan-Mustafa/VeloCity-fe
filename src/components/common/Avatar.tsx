import { forwardRef, type ImgHTMLAttributes } from 'react'
import { User } from 'lucide-react'
import { cn } from '@/utils/cn'
import { getInitials } from '@/utils/formatters'

export interface AvatarProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'size'> {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  name?: string
  showFallback?: boolean
}

const Avatar = forwardRef<HTMLImageElement, AvatarProps>(
  ({ className, size = 'md', src, alt, name, showFallback = true, ...props }, ref) => {
    const sizes = {
      sm: 'avatar-sm',
      md: 'avatar-md',
      lg: 'avatar-lg',
      xl: 'avatar-xl',
    }

    const iconSizes = {
      sm: 'h-4 w-4',
      md: 'h-5 w-5',
      lg: 'h-6 w-6',
      xl: 'h-8 w-8',
    }

    // If we have a valid src, show the image
    if (src) {
      return (
        <img
          ref={ref}
          src={src}
          alt={alt || name || 'Avatar'}
          className={cn('avatar object-cover', sizes[size], className)}
          {...props}
        />
      )
    }

    // Fallback to initials or icon
    return (
      <div className={cn('avatar', sizes[size], className)}>
        {name ? (
          <span>{getInitials(name)}</span>
        ) : showFallback ? (
          <User className={iconSizes[size]} />
        ) : null}
      </div>
    )
  }
)

Avatar.displayName = 'Avatar'

// Avatar Group
export interface AvatarGroupProps {
  children: React.ReactNode
  max?: number
  size?: 'sm' | 'md' | 'lg'
}

const AvatarGroup = ({ children, max = 4, size = 'md' }: AvatarGroupProps) => {
  const avatars = Array.isArray(children) ? children : [children]
  const visible = avatars.slice(0, max)
  const remaining = avatars.length - max

  return (
    <div className="flex -space-x-2">
      {visible.map((avatar, index) => (
        <div
          key={index}
          className="ring-2 ring-white rounded-full"
          style={{ zIndex: visible.length - index }}
        >
          {avatar}
        </div>
      ))}
      {remaining > 0 && (
        <div
          className={cn(
            'avatar bg-gray-200 text-gray-600 ring-2 ring-white',
            size === 'sm' && 'avatar-sm',
            size === 'md' && 'avatar-md',
            size === 'lg' && 'avatar-lg'
          )}
        >
          <span className="text-xs">+{remaining}</span>
        </div>
      )}
    </div>
  )
}

export { Avatar, AvatarGroup }
