import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { buildAuthenticatedImageSource } from '@/src/utils/mediaSource';
import { getGreeting } from '../utils/attendanceHelpers';
import styles from './HeaderBar.styles';

const DEFAULT_AVATAR =
  'https://cdn-icons-png.flaticon.com/512/149/149071.png';
const FALLBACK_LOGO = require('../../../../../assets/images/logo.png');

const HeaderBar = ({
  employee,
  mediaToken,
  companyLogoUri,
  companyLogoSvgXml,
  onLogoError,
  profileImageFailed,
  onProfileImageError,
  onProfilePress,
}) => {
  const greeting = getGreeting();
  const displayName = employee?.name || 'User';

  return (
    <View style={styles.header}>
      <View style={styles.logoWrap}>
        {companyLogoSvgXml ? (
          <SvgXml xml={companyLogoSvgXml} width={105} height={36} />
        ) : companyLogoUri ? (
          <Image
            source={buildAuthenticatedImageSource({
              path: employee?.company_logo,
              token: mediaToken,
            })}
            style={styles.logoImage}
            resizeMode="contain"
            onError={onLogoError}
          />
        ) : (
          <Image
            source={FALLBACK_LOGO}
            style={styles.fallbackLogo}
            resizeMode="contain"
          />
        )}
      </View>

      <View style={styles.rightSection}>
        <View style={styles.greetingCol}>
          <Text style={styles.greetingText} numberOfLines={1}>
            {greeting} {displayName}!
          </Text>
          <Text style={styles.welcomeText} numberOfLines={1}>
            Welcome to REKORY
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.75}
          onPress={onProfilePress}
          style={styles.avatarButton}
        >
          <Image
            source={buildAuthenticatedImageSource({
              path: profileImageFailed ? null : employee?.profile_pic,
              token: mediaToken,
              fallbackUri: DEFAULT_AVATAR,
            })}
            style={styles.avatarImage}
            onError={onProfileImageError}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default HeaderBar;
