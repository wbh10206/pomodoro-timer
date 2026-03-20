interface CardProps {
  children: React.ReactNode
  className?: string
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`
        bg-white/40 border border-white/60 rounded-2xl p-4
        shadow-sm backdrop-blur-sm
        ${className}
      `}
    >
      {children}
    </div>
  )
}
