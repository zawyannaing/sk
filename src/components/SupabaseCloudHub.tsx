import React from 'react';
import { UserProfile } from '../types';

interface SupabaseCloudHubProps {
  currentUser: UserProfile;
  onUserChange: (user: UserProfile) => void;
  children: React.ReactNode;
  isPortal?: boolean;
  onNavigateToSection?: (section: any) => void;
  onSignOut?: () => void;
}

// Local-only pass-through wrapper (all Supabase cloud overlays & modals removed)
export const SupabaseCloudHub: React.FC<SupabaseCloudHubProps> = ({ children }) => {
  return <>{children}</>;
};
