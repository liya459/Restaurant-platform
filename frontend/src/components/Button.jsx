export default function Button({ children, variant = 'primary', className = '', type = 'button', ...props }) {
  const base = 'inline-flex items-center justify-center px-4 py-2 rounded-md font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 transition-transform active:scale-95';
  const variants = {
    primary: 'text-white',
    cta: 'text-white',
    ghost: 'bg-transparent text-primary hover:bg-surface focus:ring-primary',
    success: 'bg-green-500 text-white hover:bg-green-600 focus:ring-green-400',
  };
  const applied = `${base} ${variants[variant] || variants.primary} ${className}`
  // For primary/cta we rely on global .btn-primary styles when className includes it,
  // but also allow inline gradient styles by applying a helper class
  if (variant === 'primary' || variant === 'cta') {
    return (
      <button type={type} className={`${applied} btn-primary`} {...props}>{children}</button>
    )
  }
  return (
    <button type={type} className={applied} {...props}>{children}</button>
  )
}
