// store.js
import { configureStore } from '@reduxjs/toolkit';
import userReducer from './features/userSlice';
import authReducer from './features/authSlice';
import reimbursementReducer from './features/reimbursementSlice';
export const store = configureStore({
  reducer: {
    user: userReducer,
    auth:authReducer,
     reimbursements: reimbursementReducer,
  },
});
