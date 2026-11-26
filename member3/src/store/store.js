
import { configureStore } from "@reduxjs/toolkit";
import requestReducer from "./slices/requestSlice";

const store = configureStore({
  reducer: {
    requests: requestReducer
  }
});

export default store;
