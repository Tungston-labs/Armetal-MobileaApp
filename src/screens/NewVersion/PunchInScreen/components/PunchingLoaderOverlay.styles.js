import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  logoWrapper: {
    width: 140,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoImage: {
    width: 90,
    height: 90,
    position: 'absolute',
    zIndex: 2,
  },
  rotatingCircle: {
    width: 136,
    height: 136,
    borderRadius: 68,
    borderWidth: 3,
    borderLeftColor: '#2D4BA8',
    borderRightColor: 'transparent',
    borderTopColor: '#F16611',
    borderBottomColor: 'transparent',
    position: 'absolute',
  },
  statusText: {
    marginTop: 14,
    fontFamily: 'Poppins_500Medium',
    fontSize: 13,
    color: '#1F2937',
  },
});
