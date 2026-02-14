import axios from "axios";
import { SwapiCharacter, SwapiListResponse, SwapiResourceType } from "@/types/swapi";

const API_BASE_URL = "https://swapi.py4e.com/api";

export const swapiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const ensureAbsoluteUrl = (url: string) => {
  if (url.startsWith("http")) {
    return url;
  }
  return `${API_BASE_URL}${url}`;
};

export const fetchPeople = async (
  pageUrl?: string | null,
  search?: string
): Promise<SwapiListResponse<SwapiCharacter>> => {
  if (pageUrl) {
    const { data } = await axios.get<SwapiListResponse<SwapiCharacter>>(ensureAbsoluteUrl(pageUrl));
    return data;
  }

  const params = new URLSearchParams();
  params.set("page", "1");
  if (search) {
    params.set("search", search.trim());
  }

  const { data } = await swapiClient.get<SwapiListResponse<SwapiCharacter>>(
    `/people/?${params.toString()}`
  );
  return data;
};

export const fetchResourceByUrl = async (url: string) => {
  const absoluteUrl = ensureAbsoluteUrl(url);
  const { data } = await axios.get(absoluteUrl);
  return data;
};

export const inferResourceType = (url: string): SwapiResourceType | "unknown" => {
  if (!url) {
    return "unknown";
  }
  const normalized = url.replace(API_BASE_URL, "");
  if (normalized.includes("/people")) return "people";
  if (normalized.includes("/planets")) return "planets";
  if (normalized.includes("/films")) return "films";
  if (normalized.includes("/species")) return "species";
  if (normalized.includes("/vehicles")) return "vehicles";
  if (normalized.includes("/starships")) return "starships";
  return "unknown";
};

export const getPageIndexFromUrl = (url?: string | null): number => {
  if (!url) return 1;
  try {
    const parsed = new URL(url);
    const pageParam = parsed.searchParams.get("page");
    if (!pageParam) return 1;
    const pageNumber = Number(pageParam);
    return Number.isNaN(pageNumber) ? 1 : pageNumber;
  } catch {
    return 1;
  }
};
