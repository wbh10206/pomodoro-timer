interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

export function Input({ label, className = '', ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-xs font-medium text-gray-500 px-1">
          {label}
        </label>
      )}
      <input
        className={`
          w-full px-3 py-2 text-sm
          bg-white/50 border border-gray-200/60 rounded-xl
          outline-none focus:border-red-400/60 focus:ring-2 focus:ring-red-400/20
          transition-all duration-200
          placeholder:text-gray-300
          titlebar-no-drag
          ${className}
        `}
        {...props}
      />
    </div>
  )
}
