import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchResourceByUrl, inferResourceType } from "@/services/swapiClient";
import { SwapiResourceType } from "@/types/swapi";
import type { RootState } from "./store";

export type ResourceStatus = "idle" | "loading" | "succeeded" | "failed";

export interface ResourceCacheEntry {
  url: string;
  type: SwapiResourceType | "unknown";
  data?: Record<string, unknown>;
  status: ResourceStatus;
  error?: string;
  fetchedAt?: string;
}

interface ResourceCacheState {
  entries: Record<string, ResourceCacheEntry>;
  lastBatchAt?: string;
}

const initialState: ResourceCacheState = {
  entries: {},
};

export const primeResourceCache = createAsyncThunk<
  ResourceCacheEntry[],
  string[],
  { state: RootState }
>("resourceCache/prime", async (urls, { getState }) => {
  const { resourceCache } = getState();
  const uniqueUrls = Array.from(new Set(urls)).filter((url) => {
    if (!url) return false;
    const entry = resourceCache.entries[url];
    return !entry || entry.status === "failed";
  });

  if (!uniqueUrls.length) {
    return [];
  }

  const settledResults = await Promise.allSettled(
    uniqueUrls.map(async (url) => {
      const data = await fetchResourceByUrl(url);
      return { url, data };
    })
  );

  const timestamp = new Date().toISOString();

  return settledResults.map((result, index) => {
    const targetUrl = uniqueUrls[index];
    if (result.status === "fulfilled") {
      return {
        url: targetUrl,
        data: result.value.data,
        type: inferResourceType(targetUrl),
        status: "succeeded" as const,
        fetchedAt: timestamp,
      };
    }
    return {
      url: targetUrl,
      type: inferResourceType(targetUrl),
      status: "failed" as const,
      error: result.reason?.message ?? "Unable to load resource",
      fetchedAt: timestamp,
    };
  });
});

const resourceCacheSlice = createSlice({
  name: "resourceCache",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(primeResourceCache.pending, (state, action) => {
      state.lastBatchAt = new Date().toISOString();
      action.meta.arg.forEach((url) => {
        if (!url) return;
        state.entries[url] = {
          ...state.entries[url],
          url,
          type: inferResourceType(url),
          status: "loading",
        };
      });
    });
    builder.addCase(primeResourceCache.fulfilled, (state, action) => {
      action.payload.forEach((entry) => {
        if (!entry.url) return;
        state.entries[entry.url] = {
          ...state.entries[entry.url],
          ...entry,
        };
      });
    });
  },
});

export const resourceCacheReducer = resourceCacheSlice.reducer;

export const selectResourceEntry = (state: RootState, url?: string | null) => {
  if (!url) return undefined;
  return state.resourceCache.entries[url];
};
