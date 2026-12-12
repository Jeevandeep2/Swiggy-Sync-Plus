import { forwardRef, type HTMLAttributes, type ReactElement, Children, cloneElement, isValidElement } from 'react';
import { cn } from '../../utils/cn';

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'circle' | 'square';
  status?: 'online' | 'offline' | 'busy' | 'away';
}

const sizeClasses = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-16 h-16 text-xl',
};

const statusSize = {
  xs: 'w-1.5 h-1.5',
  sm: 'w-2 h-2',
  md: 'w-2.5 h-2.5',
  lg: 'w-3 h-3',
  xl: 'w-4 h-4',
};

const statusColors = {
  online: 'bg-success',
  offline: 'bg-text-tertiary',
  busy: 'bg-error',
  away: 'bg-warning',
};

const getInitials = (nameStr: string) => {
  return nameStr
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    { className, src, alt, name, size = 'md', shape = 'circle', status, ...props },
    ref
  ) => {
    const shapeClass = shape === 'square' ? 'rounded-lg' : 'rounded-full';

    return (
      <div ref={ref} className={cn('relative inline-flex', className)} {...props}>
        <div
          className={cn(
            'inline-flex items-center justify-center font-semibold overflow-hidden bg-brand-100 text-brand-700',
            sizeClasses[size],
            shapeClass
          )}
        >
          {src ? (
            <img
              src={src}
              alt={alt || name || 'Avatar'}
              className="w-full h-full object-cover"
            />
          ) : name ? (
            <span>{getInitials(name)}</span>
          ) : (
            <svg
              className="w-1/2 h-1/2 text-text-tertiary"
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
            </svg>
          )}
        </div>
        {status && (
          <span
            className={cn(
              'absolute bottom-0 right-0 border-2 border-surface-0',
              statusSize[size],
              'rounded-full',
              statusColors[status]
            )}
            aria-label={`Status: ${status}`}
          />
        )}
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';

export const AvatarGroup = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { max?: number }>(
  ({ className, max = 5, children, ...props }, ref) => {
    const kids = Children.toArray(children);
    const visible = kids.slice(0, max);
    const remaining = kids.length - max;

    return (
      <div ref={ref} className={cn('flex -space-x-2', className)} {...props}>
        {visible.map((child, index) => {
          if (!isValidElement(child)) return null;
          const childProps = child.props as Record<string, unknown>;
          return cloneElement(child as ReactElement<{ className?: string }>, {
            key: child.key ?? index,
            className: cn(childProps.className as string | undefined, 'ring-2 ring-surface-0'),
          });
        })}
        {remaining > 0 && (
          <div
            className={cn(
              'inline-flex items-center justify-center font-medium bg-surface-2 text-text-secondary border-2 border-surface-0 rounded-full',
              sizeClasses.md
            )}
          >
            +{remaining}
          </div>
        )}
      </div>
    );
  }
);

AvatarGroup.displayName = 'AvatarGroup';