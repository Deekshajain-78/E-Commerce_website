export default function Button({ children, variant = 'primary', className = '', ...props }) {
  const variants = {
    primary: 'bg-brand text-white hover:bg-indigo-700',
    secondary: 'border border-slate-200 bg-white text-ink hover:bg-slate-50',
    danger: 'bg-red-50 text-red-700 hover:bg-red-100',
  }
  return (
    <button className={`inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  )
}
