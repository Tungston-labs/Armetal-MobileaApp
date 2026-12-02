import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#3250B5',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 20,
    overflow: 'hidden',
  },
  // fills the full header height, so it also covers the taller variants
  pattern: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: 160,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  backBtn: { marginRight: 10 },
  title: {
    flex: 1,
    fontFamily: 'Poppins_500Medium',
    fontSize: 14,
    color: '#fff',
  },
  // optional extra content (stats, tabs) under the title
  extra: { marginTop: 12 },
});

export default styles;