import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  sheet: {
    paddingTop: 10,
    paddingBottom: 6,
  },
  handleRow: {
    alignItems: 'flex-end',
    paddingRight: 52,
    marginBottom: 8,
  },
  handleBar: {
    width: 36,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: '#2D4BA8',
  },
  title: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14.5,
    color: '#111827',
    textAlign: 'center',
  },
  dateTimeText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 11.5,
    color: '#E8641B',
    textAlign: 'center',
    marginTop: 2,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 16,
    marginBottom: 20,
  },
  metricCol: {
    flex: 1,
    alignItems: 'center',
  },
  metricValue: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 13.5,
    color: '#111827',
  },
  metricLabel: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  swipeSection: {
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
});
