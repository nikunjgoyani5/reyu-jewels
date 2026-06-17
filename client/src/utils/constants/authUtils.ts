import { isAdmin as ADMIN_ROLE } from "./commmonConstants";

export const getRoleName = (role: any): string => {
  if (!role) return "";
  if (typeof role === "string") return role;
  if (typeof role === "object" && role.name) return role.name;
  return String(role);
};

export const checkIsAdmin = (role: any): boolean => {
  return getRoleName(role) === ADMIN_ROLE;
};
