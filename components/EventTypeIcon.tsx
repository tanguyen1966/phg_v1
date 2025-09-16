import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Dumbbell, Stethoscope, User, Users } from 'lucide-react-native';
import { EventType } from '../types/calendar';
import { colors } from '../constants/colors';

interface EventTypeIconProps {
  type: EventType;
  size?: number;
  color?: string;
}

export default function EventTypeIcon({ type, size = 20, color }: EventTypeIconProps) {
  const getIconColor = () => {
    if (color) return color;
    
    switch (type) {
      case 'fitness':
        return colors.primary;
      case 'doctor':
        return '#E91E63'; // Pink
      case 'personal':
        return '#FF9800'; // Orange
      case 'meeting':
        return colors.secondary;
      default:
        return colors.primary;
    }
  };
  
  const renderIcon = () => {
    const iconColor = getIconColor();
    
    switch (type) {
      case 'fitness':
        return <Dumbbell size={size} color={iconColor} />;
      case 'doctor':
        return <Stethoscope size={size} color={iconColor} />;
      case 'personal':
        return <User size={size} color={iconColor} />;
      case 'meeting':
        return <Users size={size} color={iconColor} />;
      default:
        return <Dumbbell size={size} color={iconColor} />;
    }
  };
  
  return (
    <View style={styles.container}>
      {renderIcon()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
