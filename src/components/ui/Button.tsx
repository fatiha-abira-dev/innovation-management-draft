import type { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'quiet' | 'danger' };
export function Button({ variant = 'primary', type = 'button', ...props }: Props) {
  return <button type={type} className={`button ${variant}`} {...props} />;
}
