// Button.jsx
import styles from './Button.module.css'

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  full = false,
  iconOnly = false,
  disabled = false,
  onClick,
  type = 'button',
  className = '',
  ...rest
}) => {
  const cls = [
    styles.btn,
    styles[variant],
    styles[size],
    full ? styles.full : '',
    iconOnly ? styles.iconOnly : '',
    className,
  ].filter(Boolean).join(' ')

  return (
    <button
      type={type}
      className={cls}
      disabled={disabled}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  )
}

export default Button
