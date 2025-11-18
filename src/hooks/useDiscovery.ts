import { useQuery } from "@tanstack/react-query";
import { discoveryApi } from "../api/discovery";
import { DiscoveryParams } from "../types";

export const useDiscovery = (params?: DiscoveryParams) => {
  return useQuery({
    queryKey: ["discovery", params],
    queryFn: () => discoveryApi.getUsers(params),
  });
};
