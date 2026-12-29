import React from 'react';
import { cn } from '../../utils/cn';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  soft?: boolean;
  children: React.ReactNode;
}

export const GlassCard: React.FC<GlassCardProps> = ({ soft, className, children, ...rest }) => {
  return (
    <div className={cn(soft ? 'mv-panel-soft' : 'mv-panel', 'rounded-2xl p-4 sm:p-5', className)} {...rest}>
      {children}
    </div>
  );
};
