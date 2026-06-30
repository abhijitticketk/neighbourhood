import { createSlice } from '@reduxjs/toolkit';

const neighborhoodSlice = createSlice({
  name: 'neighborhood',
  initialState: {
    current: null, // the user's primary neighbourhood
  },
  reducers: {
    setCurrentNeighborhood: (state, { payload }) => {
      state.current = payload;
    },
    clearNeighborhood: (state) => {
      state.current = null;
    },
  },
});

export const { setCurrentNeighborhood, clearNeighborhood } = neighborhoodSlice.actions;
export default neighborhoodSlice.reducer;
