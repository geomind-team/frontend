import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useViewer } from "@/shared/api/viewer";
import { llmQuery, ModelSettings } from "./model";

const laterKey = "geomind.model-later";

function saidLater(): boolean {
  try {
    return window.sessionStorage.getItem(laterKey) === "1";
  } catch {
    return false;
  }
}

/** Right after sign in, a user without a model is asked for one: provider, model and their own
 * API key. "Later" closes it for this browser session; the chat still shows where to add it. */
export function ModelPrompt() {
  const { user, isGuest } = useViewer();
  const llm = useQuery({ ...llmQuery(), enabled: user !== undefined && !isGuest });
  const [closed, setClosed] = useState(saidLater);
  const open = !closed && !isGuest && llm.data !== undefined && !llm.data.has_key;

  function close() {
    try {
      window.sessionStorage.setItem(laterKey, "1");
    } catch {
      /* storage blocked: close for this page only */
    }
    setClosed(true);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) close();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add your model to chat with the agents</DialogTitle>
          <DialogDescription>
            GeoMind does not provide a model. Choose a provider and a model and paste your own API
            key; it is stored encrypted, used only for your chats, and never shown again.
          </DialogDescription>
        </DialogHeader>
        <ModelSettings bare onSaved={() => setClosed(true)} />
        <Button variant="ghost" className="self-start" onClick={close}>
          Later
        </Button>
      </DialogContent>
    </Dialog>
  );
}
