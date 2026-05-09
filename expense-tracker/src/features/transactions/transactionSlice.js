import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../api/axios";

// ✅ FETCH FROM FAKE API
export const fetchTransactions = createAsyncThunk(
  "transactions/fetch",
  async () => {
    const res = await API.get("/posts");

    // convert API data → your format
    return res.data.slice(0, 5).map((item) => ({
      id: item.id,
      text: item.title,
      amount: Math.random() > 0.5 ? 500 : -300,
      category: "General",
      date: new Date().toISOString()
    }));
  }
);

const initialState = {
  list: JSON.parse(localStorage.getItem("transactions")) || [],
  loading: false
};

const transactionSlice = createSlice({
  name: "transactions",
  initialState,
  reducers: {
    addTransaction: (state, action) => {
      state.list.push(action.payload);
      localStorage.setItem("transactions", JSON.stringify(state.list));
    },

    deleteTransaction: (state, action) => {
      state.list = state.list.filter(
        (t) => t.id !== action.payload
      );
      localStorage.setItem("transactions", JSON.stringify(state.list));
    },

    updateTransaction: (state, action) => {
      state.list = state.list.map((t) =>
        t.id === action.payload.id ? action.payload : t
      );
      localStorage.setItem("transactions", JSON.stringify(state.list));
    }
  },

  // ✅ HANDLE API DATA
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.loading = false;

        // 👉 avoid duplicates
        const existingIds = state.list.map((t) => t.id);

        const newData = action.payload.filter(
          (t) => !existingIds.includes(t.id)
        );

        state.list = action.payload;
        localStorage.setItem("transactions", JSON.stringify(state.list));
      });
  }
});

export const {
  addTransaction,
  deleteTransaction,
  updateTransaction
} = transactionSlice.actions;

export default transactionSlice.reducer;