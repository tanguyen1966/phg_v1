import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../constants/colors';

interface InfoItemProps {
  label: string;
  value: string | number | string[];
}

export default function InfoItem({ label, value }: InfoItemProps) {
  const renderValue = () => {
    if (Array.isArray(value)) {
      return value.map((item, index) => (
        <Text key={index} style={styles.valueText}>
          • {item}
        </Text>
      ));
    }
    
    return <Text style={styles.valueText}>{value}</Text>;
  };
  
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.valueContainer}>
        {renderValue()}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignSelf: 'stretch',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 4,
    textAlign: 'left',
  },
  valueContainer: {
    alignSelf: 'stretch',
  },
  valueText: {
    fontSize: 16,
    color: colors.textDark,
    marginBottom: 2,
    textAlign: 'left',
  },
});
