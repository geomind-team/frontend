import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { meQuery } from "@/shared/api/me";
import { useSession } from "@/shared/api/session";
import { startGuest } from "@/shared/api/viewer";
import { ModelPrompt } from "@/domains/identity/me/model-prompt";

/** Layout route: without a session the visitor browses as the read-only guest; sign in is asked
 * only to change something. If the guest cannot start, the sign in page opens. */
export function AuthGuard() {
  const tokens = useSession();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (tokens !== null || failed) return;
    startGuest(queryClient).catch(() => {
      setFailed(true);
    });
  }, [tokens, failed, queryClient]);

  if (tokens !== null)
    return (
      <>
        <Outlet />
        <ModelPrompt />
      </>
    );
  if (!failed) return <p className="p-6 text-muted">Loading</p>;
  const next = encodeURIComponent(location.pathname + location.search);
  return <Navigate to={`/signin?next=${next}`} replace />;
}

/** Layout route: only admins see the pages inside; everyone else gets a permission message. */
export function AdminGuard() {
  const me = useQuery(meQuery());
  if (me.isPending) return <p className="p-6 text-muted">Loading</p>;
  if (me.isError)
    return (
      <p role="alert" className="p-6 text-bad">
        {me.error.message}
      </p>
    );
  if (me.data.role !== "admin") {
    return (
      <div role="alert" className="p-6">
        <h1>No permission</h1>
        <p className="mt-1 text-muted">Only admins can open this page.</p>
      </div>
    );
  }
  return <Outlet />;
}
