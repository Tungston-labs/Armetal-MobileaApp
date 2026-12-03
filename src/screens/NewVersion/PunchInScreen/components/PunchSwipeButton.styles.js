import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: {
    justifyContent: 'center',
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  label: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    paddingLeft: 24,
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 13,
    letterSpacing: 0.6,
    color: '#FFFFFF',
  },
  successLabel: {
    paddingLeft: 0,
    paddingRight: 20,
    fontFamily: 'Poppins_500Medium',
    fontSize: 14,
    letterSpacing: 0.2,
  },
  thumb: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 5,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
  },
  successThumb: {
    borderWidth: 1.5,
    borderColor: '#18254B',
  },
});
