import { useQuery } from "@tanstack/react-query";
import { publicCatalogueApi } from "../services/publicCatalogueApi";

export const websiteSettingsQuery = {
  queryKey: ["public-settings"] as const,
  queryFn: publicCatalogueApi.getSettings,
  staleTime: 30 * 60 * 1000
};

export function useWebsiteSettings() {
  return useQuery(websiteSettingsQuery);
}
