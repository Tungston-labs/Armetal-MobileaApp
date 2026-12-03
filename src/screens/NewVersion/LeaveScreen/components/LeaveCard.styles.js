import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  card: {
    borderRadius: 6,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    flex: 1,
    marginRight: 8,
  },
  metaLabel: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 10.5,
    color: '#6B7280',
  },
  leaveTypeValue: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 12.5,
    color: '#111827',
    marginLeft: 4,
    marginRight: 10,
  },
  statusBadge: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 1.5,
  },
  statusText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 10.5,
  },
  cancelIconBtn: {
    padding: 2,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  dateValue: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 11.5,
    color: '#1F2937',
    marginLeft: 3,
  },
});
