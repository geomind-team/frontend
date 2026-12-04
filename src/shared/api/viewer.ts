import { useQuery } from "@tanstack/react-query";
import { api, toData } from "./client";
import { meKey, meQuery } from "./me";
import { projectQuery } from "./projects";
import { session } from "./session";
import type { QueryClient } from "@tanstack/react-query";

/** Signs in as the read-only guest, so a visitor without an account browses the showcase. */
export async function startGuest(queryClient: QueryClient): Promise<void> {
  const response = toData(await api.POST("/identity/authn/guest"));
  session.set({
    accessToken: response.access_token,
    refreshToken: response.refresh_token,
    guest: true,
  });
  queryClient.setQueryData(meKey, response.user);
}

/** Who looks at the app: the read-only guest, or a user who may change what they own. */
export function useViewer() {
  const me = useQuery(meQuery());
  const user = me.data;
  const isGuest =
    String(user?.role) === "guest" || (user === undefined && session.get()?.guest === true);
  return { user, isGuest, isAdmin: user?.role === "admin" };
}

/** Whether the viewer may change a project: its owner or an admin; showcase projects are read-only. */
export function useCanChange(projectId: string): boolean {
  const { user, isGuest, isAdmin } = useViewer();
  const project = useQuery(projectQuery(projectId));
  if (isGuest || user === undefined || project.data === undefined) return false;
  return isAdmin || project.data.owner.id === user.id;
}
