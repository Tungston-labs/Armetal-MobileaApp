import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  section: {
    marginTop: 18,
    paddingHorizontal: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexShrink: 1,
  },
  title: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 13.5,
    color: '#111827',
  },
  subTitle: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11.5,
    color: '#374151',
    marginLeft: 3,
  },
  hoursText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 10.5,
    color: '#DC2626',
    marginLeft: 6,
  },
  cardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: -4,
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 4,
    marginHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  cardLabel: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 10,
    color: '#1F2937',
    textAlign: 'center',
  },
  cardValue: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: '#111827',
    marginTop: 5,
  },
});
