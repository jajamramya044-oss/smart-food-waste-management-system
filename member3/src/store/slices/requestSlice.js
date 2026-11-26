
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  requests: [
    {
      id: 1,
      foodName: "Vegetable Rice",
      restaurant: "Spice Garden",
      quantity: 10,
      status: "Pending"
    },
    {
      id: 2,
      foodName: "Chapati and Curry",
      restaurant: "Green Leaf",
      quantity: 15,
      status: "Approved"
    }
  ]
};

const requestSlice = createSlice({
  name: "requests",
  initialState,

  reducers: {
    addRequest: (state, action) => {
      state.requests.push({
        id: Date.now(),
        ...action.payload,
        status: "Pending"
      });
    },

    updateRequestStatus: (state, action) => {
      const request = state.requests.find(
        item => item.id === action.payload.id
      );

      if (request) {
        request.status = action.payload.status;
      }
    },

    cancelRequest: (state, action) => {
      const request = state.requests.find(
        item => item.id === action.payload
      );

      if (request && request.status === "Pending") {
        request.status = "Cancelled";
      }
    }
  }
});

export const {
  addRequest,
  updateRequestStatus,
  cancelRequest
} = requestSlice.actions;

export default requestSlice.reducer;
