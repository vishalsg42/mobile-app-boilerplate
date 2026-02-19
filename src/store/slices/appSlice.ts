import {createSlice, PayloadAction} from '@reduxjs/toolkit';

type AppState = {
  isOnboarded: boolean;
  accessToken: string | null;
};

const initialState: AppState = {
  isOnboarded: false,
  accessToken: null,
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    completeOnboarding(state) {
      state.isOnboarded = true;
    },
    resetOnboarding(state) {
      state.isOnboarded = false;
    },
    setAccessToken(state, action: PayloadAction<string | null>) {
      state.accessToken = action.payload;
    },
    logout(state) {
      state.accessToken = null;
      state.isOnboarded = false;
    },
  },
});

export const {completeOnboarding, resetOnboarding, setAccessToken, logout} = appSlice.actions;
export default appSlice.reducer;
