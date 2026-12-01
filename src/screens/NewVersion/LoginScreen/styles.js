import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingTop: 20,
    paddingBottom: 32,
  },

  illustration: {
    width: '100%',
    maxWidth: 300,
    aspectRatio: 300 / 205,
    alignSelf: 'center',
  },

  formContainer: {
    width: '100%',
    marginTop: 40,
  },

  title: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 22,
    color: '#000',
    // fontFamily: 'Poppins_700Bold',
  },

  subtitle: {
    fontSize: 15,
    color: '#222',
    marginTop: 2,
    marginBottom: 22,
    fontFamily: 'Poppins_400Regular',
  },

  label: {
    fontSize: 14,
    color: '#000',
    marginBottom: 8,
    fontFamily: 'Poppins_400Regular',
  },

  input: {
    height: 45,
    backgroundColor: '#F5F5F5',
    borderRadius: 6,
    paddingHorizontal: 12,
    marginBottom: 16,
    fontSize: 13,
    color: '#000',
    fontFamily: 'Poppins_400Regular',
  },

  inputContainer: {
    position: 'relative',
    width: '100%',
  },

  passwordInput: {
    paddingRight: 44,
    marginBottom: 0,
  },

  eyeIcon: {
    position: 'absolute',
    right: 14,
    top: 0,
    height: 45,
    justifyContent: 'center',
  },

  forgotPasswordContainer: {
    alignSelf: 'flex-end',
    marginTop: 10,
  },

  forgotPasswordText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 11,
    color: '#000',
  },

  loginButton: {
    height: 45,
    backgroundColor: '#F16611',
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },

  loginButtonText: {
   fontFamily: 'Poppins_700Bold',
    fontSize: 14,
    color: '#fff',
  },
  linkContainer: {
    alignSelf: 'flex-end',
    marginTop: 10,
  },
  linkText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: '#000',
  },
  loginButtonDisabled: {
    opacity: 0.6,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  otpBox: {
    flex: 1,
    height: 48,
    marginHorizontal: 4,
    backgroundColor: '#F5F5F5',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxActive: {
    borderColor: '#F4690F',
    backgroundColor: '#fff',
  },
  otpDigit: {
    fontSize: 18,
   fontFamily: 'Poppins_600SemiBold',
    color: '#000',
  },
  otpHiddenInput: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0,
  },
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resendingText: {
    marginLeft: 6,
    color: '#9A9A9A',
  },
    backButton: {
    position: 'absolute',
    top: 12,
    left: 12,
    zIndex: 10,
  },
});