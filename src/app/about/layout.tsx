import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'About the cafe | PLAYAFTR Gurgaon',
  description:
    'PlayAftr is a 24 hour gaming cafe in Sector 5, Gurgaon with PS5 pods, gaming PCs, a racing cockpit, a VR booth and 53 PS4 and PS5 games.',
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
