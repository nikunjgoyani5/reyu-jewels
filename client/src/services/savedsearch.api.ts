// const BASE_URL = "http://192.168.1.9:5000/api";
import { API_BASE_URL } from "./baseurl";

const defaultHeaders = {
  "Content-Type": "application/json",
};

// --- MAPPING LOGIC ---
const FRONTEND_TO_BACKEND_MAP: Record<string, string> = {
  minTotalPrice: "priceMin",
  maxTotalPrice: "priceMax",
  minCarat: "caratMin",
  maxCarat: "caratMax",
  minDepth: "depthMin",
  maxDepth: "depthMax",
  minTable: "tableMin",
  maxTable: "tableMax",
  minRatio: "ratioMin",
  maxRatio: "ratioMax",
  minMeasLength: "measLengthMin",
  maxMeasLength: "measLengthMax",
  minMeasWidth: "measWidthMin",
  maxMeasWidth: "measWidthMax",
  minMeasHeight: "measHeightMin",
  maxMeasHeight: "measHeightMax",
  minGirdle: "girdleMin",
  maxGirdle: "girdleMax",
  minCrownAngle: "crownAngleMin",
  maxCrownAngle: "crownAngleMax",
  minCrownHeight: "crownHeightMin",
  maxCrownHeight: "crownHeightMax",
  minPavilionAngle: "pavilionAngleMin",
  maxPavilionAngle: "pavilionAngleMax",
  minPavilionHeight: "pavilionHeightMin",
  maxPavilionHeight: "pavilionHeightMax",
  minStarLength: "starLengthMin",
  maxStarLength: "starLengthMax",
  minLowerHalfLength: "lowerHalfLengthMin",
  maxLowerHalfLength: "lowerHalfLengthMax",
  fluorIntensity: "fluorescenceIntensity",
  intensity: "fancyIntensity",
  color: "whiteColor",
  fancyColor: "fancyPrimaryColor",
};

const NUMERIC_FIELDS = [
  "priceMin", "priceMax", "caratMin", "caratMax", "depthMin", "depthMax",
  "tableMin", "tableMax", "ratioMin", "ratioMax", "measLengthMin", "measLengthMax",
  "measWidthMin", "measWidthMax", "measHeightMin", "measHeightMax", "girdleMin", "girdleMax",
  "crownAngleMin", "crownAngleMax", "crownHeightMin", "crownHeightMax",
  "pavilionAngleMin", "pavilionAngleMax", "pavilionHeightMin", "pavilionHeightMax",
  "starLengthMin", "starLengthMax", "lowerHalfLengthMin", "lowerHalfLengthMax"
];

const BACKEND_TO_FRONTEND_MAP: Record<string, string> = Object.entries(
  FRONTEND_TO_BACKEND_MAP
).reduce((acc, [fe, be]) => {
  acc[be] = fe;
  return acc;
}, {} as Record<string, string>);

const ARRAY_FIELDS = [
  "shape", "clarity", "color", "fancyColor", "fancySecondaryColor", "fancyIntensity", "overtone",
  "cut", "polish", "symmetry", "fluorescenceIntensity", "fluorescenceColor", "growthType", "lab",
  "treat", "location", "girdleCondition", "culet", "shade", "blackInclusion", "showOnly",
  "colorType", "colorOption", "certificate", "whiteColor", "fancyPrimaryColor",
  "fluorIntensity", "intensity", "fancyIntensity", "fluorescenceIntensity"
];

const normalizeFiltersForSavedSearch = (filters: any) => {
  if (!filters) return filters;
  const normalized: any = {};
  Object.entries(filters).forEach(([key, value]) => {
    // Basic formatting: remove undefined or null
    if (value === undefined || value === null) return;
    
    // Convert numeric fields if they are strings
    if (NUMERIC_FIELDS.includes(key) || NUMERIC_FIELDS.includes(FRONTEND_TO_BACKEND_MAP[key])) {
      if (value === "") return; // Skip empty strings for optional numeric fields
      normalized[key] = Number(value);
    } else {
      normalized[key] = value;
    }
  });
  return normalized;
};

const mapToBackend = (filters: any) => {
  if (!filters) return filters;
  const result: any = {};
  Object.entries(filters).forEach(([key, value]) => {
    const backendKey = FRONTEND_TO_BACKEND_MAP[key] || key;

    // Always wrap in array if it's an array field and not already an array
    if (ARRAY_FIELDS.includes(backendKey) || ARRAY_FIELDS.includes(key)) {
      if (!Array.isArray(value) && value !== null && value !== undefined && value !== "") {
        result[backendKey] = [value];
      } else {
        result[backendKey] = value;
      }
    } else {
      // For numeric/range fields, ensure they are numbers or strings as appropriate
      result[backendKey] = value;
    }
  });
  return result;
};

const mapToFrontend = (filters: any) => {
  if (!filters) return filters;
  const result: any = {};
  Object.entries(filters).forEach(([key, value]) => {
    const frontendKey = BACKEND_TO_FRONTEND_MAP[key] || key;
    result[frontendKey] = value;
  });
  return result;
};

const transformSavedSearchResponse = (data: any) => {
  if (!data) return data;
  if (data.data) {
    if (Array.isArray(data.data)) {
      data.data = data.data.map((item: any) => ({
        ...item,
        filters: mapToFrontend(item.filters)
      }));
    } else if (data.data.filters) {
      data.data.filters = mapToFrontend(data.data.filters);
    }
  } else if (data.savedSearches && Array.isArray(data.savedSearches)) {
    data.savedSearches = data.savedSearches.map((item: any) => ({
      ...item,
      filters: mapToFrontend(item.filters)
    }));
  }
  return data;
};
// --- END MAPPING LOGIC ---

const handleResponse = async (response: Response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Something went wrong with Saved Searches");
  }
  return transformSavedSearchResponse(data);
};

// CREATE
export const createSavedSearchApi = async (data: any, token?: string) => {
  const normalizedData = {
    ...data,
    filters: normalizeFiltersForSavedSearch(data.filters)
  };
  const processedData = {
    ...normalizedData,
    filters: mapToBackend(normalizedData.filters)
  };
  const response = await fetch(`${API_BASE_URL}/saved-searches/`, {
    method: "POST",
    headers: {
      ...defaultHeaders,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(processedData),
    credentials: "include",
  });
  return handleResponse(response);
};

// LIST
export const listSavedSearchesApi = async (params: { page?: number; limit?: number; search?: string } = {}, token?: string) => {
  const query = new URLSearchParams();
  if (params.page) query.append("page", params.page.toString());
  if (params.limit) query.append("limit", params.limit.toString());
  if (params.search) query.append("search", params.search);

  const response = await fetch(`${API_BASE_URL}/saved-searches/?${query.toString()}`, {
    method: "GET",
    headers: {
      ...defaultHeaders,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    credentials: "include",
  });
  return handleResponse(response);
};

// GET BY ID
export const getSavedSearchByIdApi = async (id: string, token?: string) => {
  const response = await fetch(`${API_BASE_URL}/saved-searches/${id}`, {
    method: "GET",
    headers: {
      ...defaultHeaders,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    credentials: "include",
  });
  return handleResponse(response);
};

// UPDATE
export const updateSavedSearchApi = async (id: string, data: any, token?: string) => {
  const normalizedData = {
    ...data,
    filters: normalizeFiltersForSavedSearch(data.filters)
  };
  const processedData = {
    ...normalizedData,
    filters: mapToBackend(normalizedData.filters)
  };
  const response = await fetch(`${API_BASE_URL}/saved-searches/${id}`, {
    method: "PATCH",
    headers: {
      ...defaultHeaders,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(processedData),
    credentials: "include",
  });
  return handleResponse(response);
};

// DELETE
export const deleteSavedSearchApi = async (id: string, token?: string) => {
  const response = await fetch(`${API_BASE_URL}/saved-searches/${id}`, {
    method: "DELETE",
    headers: {
      ...defaultHeaders,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    credentials: "include",
  });
  return handleResponse(response);
};
