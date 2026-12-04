import { useQuery } from "@tanstack/react-query";
import { KeyRound, LockKeyhole, Sparkles } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { llmQuery } from "@/domains/identity/me/model";

/** Instead of the message box: the guest is asked to sign in, a member on an example project to
 * start their own. */
export function ChatLocked({ guest }: { guest: boolean }) {
  const location = useLocation();
  const next = encodeURIComponent(location.pathname + location.search);
  return (
    <div className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-sunken p-4 sm:flex-row sm:items-center">
      <span className="grid size-9 flex-none place-items-center rounded-full bg-accent-soft text-accent">
        {guest ? (
          <Sparkles aria-hidden="true" className="size-4" />
        ) : (
          <LockKeyhole aria-hidden="true" className="size-4" />
        )}
      </span>
      <div className="flex-1">
        <p className="font-medium">
          {guest ? "You are looking at an example project." : "This example project is read-only."}
        </p>
        <p className="text-muted">
          {guest
            ? "Sign in to chat with the agents, with your own model and API key."
            : "Start your own project to chat with the agents."}
        </p>
      </div>
      {guest ? (
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link to={`/signin?next=${next}`}>Sign in</Link>
          </Button>
          <Button asChild variant="default">
            <Link to={`/signin?mode=up&next=${next}`}>Create account</Link>
          </Button>
        </div>
      ) : (
        <Button asChild variant="default">
          <Link to="/projects">Your projects</Link>
        </Button>
      )}
    </div>
  );
}

/** Above the message box of a user who has no model yet: where to add one. */
export function ModelMissing() {
  const llm = useQuery(llmQuery());
  if (llm.data === undefined || llm.data.has_key) return null;
  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-xl border border-warn bg-warn-soft px-3 py-2"
    >
      <KeyRound aria-hidden="true" className="size-4 flex-none text-warn" />
      <p className="flex-1">
        Add your model to chat: choose a provider and a model and paste your API key.
      </p>
      <Button asChild variant="outline" size="sm">
        <Link to="/account">Add my model</Link>
      </Button>
    </div>
  );
}
