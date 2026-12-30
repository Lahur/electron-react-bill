import {Navigate, Outlet} from "react-router";
import {useAppSelector} from "../../app/hooks";
import {DRAFT_CREATE_ROLES, hasAnyRole, type Role} from "../../app/roles";

/** Renders the nested routes only for the given roles. Users who can only create drafts are sent there instead. */
export default function RequireRole({ roles }: { roles: Role[] }) {
  const userRoles = useAppSelector((state) => state.auth.user?.roles);

  if (hasAnyRole(userRoles, roles)) {
    return <Outlet />;
  }
  if (roles !== DRAFT_CREATE_ROLES && hasAnyRole(userRoles, DRAFT_CREATE_ROLES)) {
    return <Navigate to="/bills/draft/new" replace />;
  }
  return (
    <p role="alert" className="py-10 text-center text-gray-500 dark:text-gray-400">
      Nemate pristup ovoj stranici.
    </p>
  );
}
