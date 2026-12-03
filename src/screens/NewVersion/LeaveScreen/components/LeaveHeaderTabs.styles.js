import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 22,
  },
  statLabel: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11.5,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  statValue: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 12.5,
    color: '#FFFFFF',
    marginLeft: 10,
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tabButton: {
    paddingBottom: 10,
    paddingHorizontal: 4,
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: '#FFFFFF',
  },
  tabText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.78)',
  },
  tabTextActive: {
    fontFamily: 'Poppins_600SemiBold',
    color: '#FFFFFF',
  },
});
