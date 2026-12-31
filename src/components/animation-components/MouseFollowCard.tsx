import React, { useRef, useState, useCallback } from 'react';

interface MouseFollowCardProps {
  children: React.ReactNode;
  className?: string;
  enableMouseShadow?: boolean;
}

export const MouseFollowCard: React.FC<MouseFollowCardProps> = ({
  children,
  className = '',
  enableMouseShadow = true,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [shadowOffset, setShadowOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [glarePosition, setGlarePosition] = useState<{ x: number; y: number; opacity: number }>({
    x: 50,
    y: 50,
    opacity: 0,
  });

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableMouseShadow || !cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const normalizedX = (x - centerX) / centerX;
    const normalizedY = (y - centerY) / centerY;

    const shadowX = Math.round(normalizedX * 22);
    const shadowY = Math.round(normalizedY * 22);

    setIsHovered(true);
    setShadowOffset({ x: shadowX, y: shadowY });
    setGlarePosition({
      x: Math.round((x / rect.width) * 100),
      y: Math.round((y / rect.height) * 100),
      opacity: 0.06,
    });
  }, [enableMouseShadow]);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    setGlarePosition((prev) => ({ ...prev, opacity: 0 }));
  }, []);

  const dynamicVars = {
    '--ss-shadow-x': `${shadowOffset.x}px`,
    '--ss-shadow-y': `${shadowOffset.y}px`,
    '--ss-glare-x': `${glarePosition.x}%`,
    '--ss-glare-y': `${glarePosition.y}%`,
    '--ss-glare-opacity': glarePosition.opacity,
  } as React.CSSProperties;

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={dynamicVars}
      className={`ss-mouse-card ${isHovered ? 'ss-mouse-card--active' : ''} ${className}`}
    >
      {/* Subtle dynamic mouse surface reflection */}
      <div aria-hidden="true" className="ss-mouse-card-glare" />
      <div className="ss-mouse-card-content">{children}</div>
    </div>
  );
};
