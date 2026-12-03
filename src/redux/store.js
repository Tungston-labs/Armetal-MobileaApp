// store.js
import { configureStore } from '@reduxjs/toolkit';
import userReducer from './features/userSlice';
import authReducer from './features/authSlice';
import reimbursementReducer from './features/reimbursementSlice';
import holidayReducer from './features/holidaySlice';
import taskReducer from './features/taskSlice';  
import profileReducer from './features/profileSlice'; 
import documentsReducer from './features/documentsSlice';
import attendanceHistory from './features/attendanceHistorySlice';
import teamReducer from './features/teamSlice';
export const store = configureStore({
  reducer: {
    user: userReducer,
    auth:authReducer,
     reimbursements: reimbursementReducer,
     holidays: holidayReducer,
       tasks: taskReducer,    
        profile: profileReducer,  
          documents: documentsReducer, 
          attendanceHistory,
           team: teamReducer,
  },
});
