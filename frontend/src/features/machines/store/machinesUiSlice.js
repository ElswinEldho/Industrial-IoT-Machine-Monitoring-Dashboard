import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  searchQuery: '',
  statusFilter: 'all',
  selectedMachineId: null,
};

const machinesUiSlice = createSlice({
  name: 'machinesUi',
  initialState,
  reducers: {
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
    },
    setStatusFilter(state, action) {
      state.statusFilter = action.payload;
    },
    selectMachine(state, action) {
      state.selectedMachineId = action.payload;
    },
    clearSelectedMachine(state) {
      state.selectedMachineId = null;
    },
  },
});

export const {
  setSearchQuery,
  setStatusFilter,
  selectMachine,
  clearSelectedMachine,
} = machinesUiSlice.actions;

export const machinesUiReducer = machinesUiSlice.reducer;
