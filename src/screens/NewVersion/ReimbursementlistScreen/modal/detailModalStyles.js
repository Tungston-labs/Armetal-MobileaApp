import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)' },

  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 8,
    maxHeight: '85%',
    minHeight: 260,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D9D9D9',
    marginBottom: 12,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: { fontFamily: 'Poppins_600SemiBold', fontSize: 15, color: '#000' },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F2F2F2',
    alignItems: 'center',
    justifyContent: 'center',
  },

  center: { paddingVertical: 50, alignItems: 'center' },
  errorText: { fontFamily: 'Poppins_400Regular', fontSize: 12, color: '#D64545' },

  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 10,
    padding: 14,
    marginBottom: 14,
  },
  summaryLabel: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: '#777' },
  summaryAmount: { fontFamily: 'Poppins_700Bold', fontSize: 20, color: '#111', marginTop: 2 },

  badge: { borderWidth: 1, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 5 },
  badgeText: { fontFamily: 'Poppins_500Medium', fontSize: 11 },

  card: {
    backgroundColor: '#FAFAFA',
    borderRadius: 10,
    paddingHorizontal: 14,
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E3E3E3' },
  rowLabel: { fontFamily: 'Poppins_400Regular', fontSize: 12, color: '#888' },
  rowValue: {
    flex: 1,
    textAlign: 'right',
    marginLeft: 16,
    fontFamily: 'Poppins_500Medium',
    fontSize: 12,
    color: '#222',
  },

  sectionTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 12,
    color: '#222',
    marginTop: 14,
    marginBottom: 8,
  },
  noteBox: { backgroundColor: '#FAFAFA', borderRadius: 10, padding: 12 },
  noteText: { fontFamily: 'Poppins_400Regular', fontSize: 12, lineHeight: 18, color: '#333' },

  thumb: {
    width: 90,
    height: 115,
    borderRadius: 8,
    marginRight: 10,
    backgroundColor: '#F2F2F2',
  },

  cancelBtn: {
    height: 44,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#D64545',
    backgroundColor: '#FEF3F3',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  cancelDisabled: { opacity: 0.6 },
  cancelText: { fontFamily: 'Poppins_600SemiBold', fontSize: 13, color: '#D64545' },

  previewWrap: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.92)' },
  previewImage: { width: '100%', height: '80%' },
  previewClose: {
    position: 'absolute',
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});