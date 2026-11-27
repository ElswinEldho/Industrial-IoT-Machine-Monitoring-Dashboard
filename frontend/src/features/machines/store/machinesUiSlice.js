import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  searchQuery: '',
  floorFilter: 'all',
  statusFilter: 'all',
  selectedMachineId: null,
  currentPage: 1,
  pageSize: 5,
};

const machinesUiSlice = createSlice({
  name: 'machinesUi',
  initialState,
  reducers: {
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
      state.currentPage = 1;
    },
    setFloorFilter(state, action) {
      state.floorFilter = action.payload;
      state.currentPage = 1;
    },
    setStatusFilter(state, action) {
      state.statusFilter = action.payload;
      state.currentPage = 1;
    },
    setCurrentPage(state, action) {
      state.currentPage = Math.max(1, Number(action.payload) || 1);
    },
    setPageSize(state, action) {
      state.pageSize = Number(action.payload) || 5;
      state.currentPage = 1;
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
  setFloorFilter,
  setStatusFilter,
  setCurrentPage,
  setPageSize,
  selectMachine,
  clearSelectedMachine,
} = machinesUiSlice.actions;

export const machinesUiReducer = machinesUiSlice.reducer;
