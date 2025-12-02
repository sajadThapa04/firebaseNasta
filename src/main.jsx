// src/main.jsx or src/index.jsx
import React from "react";
import { createRoot } from "react-dom/client";
import { Provider  } from "react-redux";
import App from "./App.jsx";
import { store } from "./stores/store.js";
import "./index.css";

const container = document.getElementById("root");
const root = createRoot(container);

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);
