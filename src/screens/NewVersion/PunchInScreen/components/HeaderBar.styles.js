import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14,
  },
  logoWrap: {
    justifyContent: 'center',
    alignItems: 'flex-start',
    maxWidth: 120,
  },
  logoImage: {
    width: 105,
    height: 36,
  },
  fallbackLogo: {
    width: 32,
    height: 34,
    tintColor: '#2D4BA8',
  },
  rightSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginLeft: 10,
  },
  greetingCol: {
    flexShrink: 1,
    alignItems: 'flex-end',
    marginRight: 10,
  },
  greetingText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 12.5,
    color: '#111827',
    lineHeight: 17,
  },
  welcomeText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 10.5,
    color: '#4B5563',
    lineHeight: 15,
  },
  avatarButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#F3F4F6',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
});
