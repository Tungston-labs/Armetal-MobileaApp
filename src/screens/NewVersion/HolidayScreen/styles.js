import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 14, paddingBottom: 150 }, // room for the floating tab bar

  // Tabs
  tabs: { flexDirection: 'row', marginBottom: 14 },
  tab: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 5,
  },
  tabActive: { backgroundColor: '#EEF1FB', borderColor: '#3453B5' },
  tabText: { fontFamily: 'Poppins_400Regular', fontSize: 13, color: '#333' },
  tabTextActive: { fontFamily: 'Poppins_500Medium', color: '#222' },

  // Stat cards
  statsRow: { flexDirection: 'row', marginBottom: 16 },
  statCard: {
    flex: 1,
    backgroundColor: '#F4F4F4',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  statLabel: { fontFamily: 'Poppins_400Regular', fontSize: 10, color: '#555' },
  statValue: { fontFamily: 'Poppins_500Medium', fontSize: 14, color: '#111', marginTop: 4 },

  listTitle: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 14,
    color: '#111',
    marginBottom: 10,
    marginLeft: 2,
  },

  // List
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F6FB',
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 6,
  },
  itemName: { fontFamily: 'Poppins_500Medium', fontSize: 13, color: '#111' },
  itemDate: { fontFamily: 'Poppins_400Regular', fontSize: 10, color: '#666', marginTop: 2 },
  itemType: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: '#222' },

  placeholder: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 40,
  },
  
    fixedTop: { paddingHorizontal: 14, paddingTop: 14 },
  listContent: { paddingHorizontal: 14, paddingBottom: 150 },
  loader: { marginVertical: 24 },
centerBox: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 20 },
errorText: { fontFamily: 'Poppins_400Regular', fontSize: 13, color: '#D32F2F', textAlign: 'center' },
emptyText: { fontFamily: 'Poppins_400Regular', fontSize: 13, color: '#888' },
retryBtn: {
  marginTop: 12,
  paddingHorizontal: 20,
  paddingVertical: 8,
  borderRadius: 8,
  backgroundColor: '#3250B5',
},
retryText: { fontFamily: 'Poppins_500Medium', fontSize: 13, color: '#fff' },
});