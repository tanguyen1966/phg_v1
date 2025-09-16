import React from 'react';
import { ScrollView as RNScrollView, ScrollViewProps, Platform } from 'react-native';

// This is a wrapper component to handle the ScrollView issue on web
// It's needed because the import in the leads-dashboard.tsx file
export default function ScrollView(props: ScrollViewProps) {
  return <RNScrollView {...props} />;
}