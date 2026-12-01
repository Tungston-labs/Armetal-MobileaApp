import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  header: {
    height: 125,
    backgroundColor: '#3453B5',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 25,
  },
  headerTitle: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 14,
    color: '#fff',
  },

  listContent: {
    padding: 16,
    paddingBottom: 150, // room for the floating tab bar
  },

  card: {
    borderRadius: 6,
    padding: 12,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },

  statusBadge: {
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 10,
  },

  amount: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 12,
    color: '#222',
  },
  fieldLabel: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 10,
    color: '#999',
  },
  fieldValue: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 12,
    color: '#333',
    marginTop: 1,
  },
  noteLabel: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: '#999',
    marginTop: 5,
  },
  noteText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 12,
    lineHeight: 16,
    color: '#222',
    marginTop: 3,
  },
    listContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 150, // room for the floating tab bar
  },
  centerBox: {
    paddingTop: 60,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: '#999',
  },
});