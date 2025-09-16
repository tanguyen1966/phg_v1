import React from 'react';
import { View, Image, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../constants/colors';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  onPress?: () => void;
  showText?: boolean;
}

export default function Logo({ size = 'medium', onPress, showText = true }: LogoProps) {
  const navigation = useNavigation();
  
  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      navigation.navigate('Home');
    }
  };
  
  const getSize = () => {
    switch (size) {
      case 'small':
        return 40;
      case 'large':
        return 80;
      case 'medium':
      default:
        return 60;
    }
  };
  
  const logoSize = getSize();
  
  return (
    <TouchableOpacity 
      style={styles.container}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      <View style={[styles.logoContainer, { width: logoSize, height: logoSize }]}>
        <Image 
          source={{ uri: 'https://www.pophealthgenius.com/static/images/pophealthgenius.png?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60' }}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>
      {showText && (
        <Text style={styles.logoText}></Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    backgroundColor: '#734f96',
    overflow: 'hidden',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  logoText: {
    marginTop: 8,
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  }
});
