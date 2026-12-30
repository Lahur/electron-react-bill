/** The Cognito groups the backend reads as roles; it enforces them, the UI only hides what a user can't use. */
export type Role = "ADMIN" | "ADMINISTRATION" | "MANAGER";

export const ADMINISTRATION_ROLES: Role[] = ["ADMIN", "ADMINISTRATION"];
export const DRAFT_VIEW_ROLES: Role[] = ["ADMIN", "ADMINISTRATION", "MANAGER"];
export const DRAFT_CREATE_ROLES: Role[] = ["ADMIN", "MANAGER"];

export function hasAnyRole(userRoles: string[] | undefined, allowed: Role[]): boolean {
  return allowed.some((role) => userRoles?.includes(role));
}
