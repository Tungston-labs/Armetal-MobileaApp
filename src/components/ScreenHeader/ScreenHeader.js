import React from 'react';
import { View, Text, Image, TouchableOpacity, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './ScreenHeader.styles';

const HEADER_PATTERN = require('../../assets/pattern.png');

/**
 * Variants
 *  1. Title only:            <ScreenHeader title="Daily task update" />
 *  2. Title + extra content: <ScreenHeader title="Leave Request">{stats}{tabs}</ScreenHeader>
 *  3. Tabs on the bottom edge: <ScreenHeader title="Calendar" flushBottom>{yearTabs}</ScreenHeader>
 *  4. Without pattern:       <ScreenHeader title="..." showPattern={false} />
 */
const ScreenHeader = ({
  title,
  showBack = true,
  right = null,
  showPattern = true,
  onBackPress,
  children,
  flushBottom = false, // true when tabs should sit on the bottom edge
}) => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const handleBack = () => (onBackPress ? onBackPress() : navigation.goBack());
  const hasExtra = !!children;

  return (
    <View
      style={[
        styles.header,
        hasExtra
          ? { paddingTop: insets.top + 20 }            // grows with the content
          : { height: insets.top + 85 },               // fixed height for title-only
        flushBottom && { paddingBottom: 0 },
      ]}
    >
      <StatusBar backgroundColor="#3250B5" barStyle="light-content" />

      {showPattern && (
        <Image
          source={HEADER_PATTERN}
          style={styles.pattern}
          resizeMode="cover"
          pointerEvents="none"
        />
      )}

      <View style={styles.row}>
        {showBack && navigation.canGoBack() && (
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="chevron-back" size={22} color="#fff" />
          </TouchableOpacity>
        )}

        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>

        {right}
      </View>

      {hasExtra && <View style={styles.extra}>{children}</View>}
    </View>
  );
};

export default ScreenHeader;