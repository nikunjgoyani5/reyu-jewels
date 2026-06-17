import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { BrowserRouter } from "react-router-dom";   
import { store, persistor } from "./redux/store";
import App from "./App";
import { Toaster } from "react-hot-toast";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <App />
        <Toaster 
          position="top-center" 
          toastOptions={{
            style: {
              zIndex: 9999,
            },
          }}
        />
      </PersistGate>
    </Provider>
  </BrowserRouter>
);