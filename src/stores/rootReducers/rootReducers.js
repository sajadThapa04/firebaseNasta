// src/store/rootReducer.js
import {combineReducers} from "@reduxjs/toolkit";
import authReducer from "../slices/auth.slice";
import storageReducer from "../slices/storage.slice";
// Combine multiple slices into a root reducer
const rootReducer = combineReducers({
  auth: authReducer, storage: storageReducer
  // You can add other slices here, e.g.:
  // storage: storageReducer,
  // settings: settingsReducer
});

export default rootReducer;
