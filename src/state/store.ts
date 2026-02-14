import { configureStore } from "@reduxjs/toolkit";
import { directoryReducer } from "./directorySlice";
import { resourceCacheReducer } from "./resourceCacheSlice";

export const makeStore = () =>
  configureStore({
    reducer: {
      directory: directoryReducer,
      resourceCache: resourceCacheReducer,
    },
    devTools: process.env.NODE_ENV !== "production",
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
