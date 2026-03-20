interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
}

const variants = {
  primary: 'bg-red-500 hover:bg-red-600 text-white shadow-sm',
  secondary: 'bg-white/60 hover:bg-white/80 text-gray-700 border border-gray-200/60',
  ghost: 'bg-transparent hover:bg-black/5 text-gray-600',
  danger: 'bg-red-500/10 hover:bg-red-500/20 text-red-600',
}

const sizes = {
  sm: 'px-3 py-1 text-xs rounded-lg',
  md: 'px-4 py-2 text-sm rounded-xl',
  lg: 'px-6 py-2.5 text-base rounded-xl',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`
        inline-flex items-center justify-center font-medium
        transition-all duration-200 ease-out
        active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none
        titlebar-no-drag cursor-default
        ${variants[variant]} ${sizes[size]} ${className}
      `}
      {...props}
    >
      {children}
    </button>
  )
}
