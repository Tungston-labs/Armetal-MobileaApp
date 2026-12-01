import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  header: {
    height: 125,
    backgroundColor: '#3250B5',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 25,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 14,
    color: '#fff',
    marginLeft: 12,
  },

  content: { padding: 16, paddingBottom: 40 },

  label: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: '#000',
    marginBottom: 6,
  },

  inputBox: {
    height: 40,
    backgroundColor: '#F2F2F2',
    borderRadius: 4,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  inputText: {
    flex: 1,
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: '#000',
    padding: 0,
  },

  uploadButton: {
    height: 40,
    backgroundColor: '#3453B5',
    borderRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  uploadText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 12,
    color: '#fff',
    marginLeft: 6,
  },

  thumbStrip: {
    backgroundColor: '#F2F2F2',
    borderRadius: 4,
    padding: 8,
    marginBottom: 14,
  },
  thumbWrap: { marginRight: 8 },
  thumb: { width: 62, height: 78, borderRadius: 2, backgroundColor: '#fff' },
  thumbRemove: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#fff',
    borderRadius: 10,
  },

  noteBox: {
    height: 80,
    backgroundColor: '#F2F2F2',
    borderRadius: 4,
    padding: 12,
    marginBottom: 14,
  },
  noteInput: {
    flex: 1,
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: '#000',
    textAlignVertical: 'top',
    padding: 0,
  },

  row: { flexDirection: 'row' },
  col: { flex: 1 },
  colGap: { marginRight: 12 },

  submitButton: {
    height: 45,
    backgroundColor: '#3453B5',
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  submitDisabled: { opacity: 0.6 },
  submitText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
    color: '#fff',
  },
    modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingVertical: 12,
    maxHeight: '60%',
  },
  modalTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
    color: '#000',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  modalItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalItemText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    color: '#000',
  },
  modalItemActive: {
    fontFamily: 'Poppins_600SemiBold',
    color: '#3453B5',
  },
});