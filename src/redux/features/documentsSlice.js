import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getDocumentSummary, getEmployeeDocuments } from '../../services/documentsService'; // adjust path

const errorMessage = (error, fallback) =>
  error?.response?.data?.detail ||
  error?.response?.data?.message ||
  error?.message ||
  fallback;

// GET /employee/document-summary/
export const fetchDocumentSummary = createAsyncThunk(
  'documents/fetchSummary',
  async (_, { rejectWithValue }) => {
    try {
      return await getDocumentSummary();
    } catch (error) {
      return rejectWithValue(errorMessage(error, 'Could not load the document summary'));
    }
  }
);

// GET /employees/:id/documents/
export const fetchEmployeeDocuments = createAsyncThunk(
  'documents/fetchEmployeeDocuments',
  async (employeeId, { rejectWithValue }) => {
    try {
      return await getEmployeeDocuments(employeeId);
    } catch (error) {
      return rejectWithValue(errorMessage(error, 'Could not load the documents'));
    }
  }
);

const initialState = {
  summary: null,
  summaryLoading: false,
  summaryError: null,

  details: null,
  detailsLoading: false,
  detailsError: null,
};

const documentsSlice = createSlice({
  name: 'documents',
  initialState,
  reducers: {
    clearDocumentsError: (state) => {
      state.summaryError = null;
      state.detailsError = null;
    },
    resetDocuments: () => initialState, // call on logout
  },
  extraReducers: (builder) => {
    builder
      // summary
      .addCase(fetchDocumentSummary.pending, (state) => {
        state.summaryLoading = true;
        state.summaryError = null;
      })
      .addCase(fetchDocumentSummary.fulfilled, (state, action) => {
        state.summaryLoading = false;
        state.summary = action.payload;
      })
      .addCase(fetchDocumentSummary.rejected, (state, action) => {
        state.summaryLoading = false;
        state.summaryError = action.payload || 'Something went wrong';
      })

      // employee documents
      .addCase(fetchEmployeeDocuments.pending, (state) => {
        state.detailsLoading = true;
        state.detailsError = null;
      })
      .addCase(fetchEmployeeDocuments.fulfilled, (state, action) => {
        state.detailsLoading = false;
        state.details = action.payload;
      })
      .addCase(fetchEmployeeDocuments.rejected, (state, action) => {
        state.detailsLoading = false;
        state.detailsError = action.payload || 'Something went wrong';
      });
  },
});

export const { clearDocumentsError, resetDocuments } = documentsSlice.actions;
export default documentsSlice.reducer;