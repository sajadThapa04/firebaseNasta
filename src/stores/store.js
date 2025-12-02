// src/store/store.js
import { configureStore } from "@reduxjs/toolkit";
import rootReducer from "./rootReducers/rootReducers";

export const store = configureStore({
  reducer: rootReducer,
  devTools: import.meta.env.MODE !== "production"
});
