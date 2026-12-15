'use client';
// @feature Owner Dashboard (owner-dashboard)
// @feature Public Visual Design (public-visual-design)
// The way back as an icon link. A client component of its own because a server page cannot pass an
// icon component to `IconLink`.
import { ArrowLeft } from 'lucide-react';
import { IconLink } from './icon-button';

export function BackLink({ href, label }: { href: string; label: string }) {
  return <IconLink label={label} icon={ArrowLeft} href={href} />;
}
