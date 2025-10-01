// store/slices/locksmithSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface LocksmithState {
    details: Record<string, any> | null;
}

const initialState: LocksmithState = {
    details: null,
};

const locksmithSlice = createSlice({
    name: 'locksmith',
    initialState,
    reducers: {
        setLocksmithDetails: (state, action: PayloadAction<Record<string, any>>) => {
            state.details = action.payload;
        },
        clearLocksmithDetails: (state) => {
            state.details = null;
        },
    },
});

export const { setLocksmithDetails, clearLocksmithDetails } = locksmithSlice.actions;
export default locksmithSlice.reducer;
