import logoIconDark from '../assets/logo-icon-dark.png'
import logoIconLight from '../assets/logo-icon.png'

type BrandProps = {
  variant?: 'dark' | 'light'
  size?: 'md' | 'lg'
  className?: string
}

export function Brand({ variant = 'dark', size = 'md', className = '' }: BrandProps) {
  return (
    <span className={`brand brand--${variant} ${size === 'lg' ? 'brand--lg' : ''} ${className}`}>
      <img
        className="brand__icon"
        src={variant === 'light' ? logoIconLight : logoIconDark}
        alt=""
        aria-hidden="true"
      />
      <span className="brand__word">
        school<span>play</span>
      </span>
    </span>
  )
}
