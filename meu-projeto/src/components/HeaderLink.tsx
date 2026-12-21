import type { MouseEvent, ReactNode } from 'react';
import './HeaderLink.css';

export function HeaderLink({
  icon,
  text,
  onClick,
  href
}: {
  icon: string;
  text: ReactNode;
  onClick?: (e: MouseEvent) => void;
  href?: string;
}) {
  return (
    <a
      href={href || '#'}
      onClick={onClick}
      className="header-link-item"
    >
      <img src={icon} alt="" className="header-link-icone" />
      <span>{text}</span>
    </a>
  );
}
