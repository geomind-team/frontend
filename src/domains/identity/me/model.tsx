import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState, type SubmitEvent } from "react";
import { toast } from "sonner";
import { api, toData } from "@/shared/api/client";
import { toFieldMessage } from "@/shared/api/errors";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

export const llmKey = ["me", "llm"] as const;

/** The user's own model: provider, model and whether a key is stored. */
export const llmQuery = () => ({
  queryKey: llmKey,
  queryFn: async ({ signal }: { signal: AbortSignal }) =>
    toData(await api.GET("/identity/me/llm", { signal })),
});

/** "Your model": every agent of your runs calls the model you choose, with your own API key.
 * The key is checked by listing the provider's models, which costs no tokens. */
export function ModelSettings({
  onSaved,
  bare = false,
}: {
  onSaved?: () => void;
  bare?: boolean;
} = {}) {
  const queryClient = useQueryClient();
  const settings = useQuery(llmQuery());
  const [provider, setProvider] = useState<string | null>(null);
  const [key, setKey] = useState("");
  const [model, setModel] = useState<string | null>(null);
  const [filter, setFilter] = useState("");

  const current = settings.data;
  const chosen = provider ?? current?.provider ?? "openrouter";
  const sameProvider = current?.provider === chosen && current.has_key;
  const info = current?.providers.find((p) => p.id === chosen);

  const models = useMutation({
    mutationFn: async () =>
      toData(
        await api.POST("/identity/me/llm/models", {
          body: { provider: chosen, api_key: key.trim() === "" ? null : key.trim() },
        }),
      ),
  });
  const save = useMutation({
    mutationFn: async (picked: string) =>
      toData(
        await api.PUT("/identity/me/llm", {
          body: {
            provider: chosen,
            model: picked,
            api_key: key.trim() === "" ? null : key.trim(),
          },
        }),
      ),
    onSuccess: (data) => {
      queryClient.setQueryData(llmKey, data);
      setKey("");
      models.reset();
      toast("Your model is saved. The agents now use it.");
      onSaved?.();
    },
  });
  const clear = useMutation({
    mutationFn: async () => {
      await api.DELETE("/identity/me/llm");
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: llmKey });
      setModel(null);
      toast("Your key is removed.");
    },
  });

  const list = models.data?.models;
  const shown = useMemo(() => {
    const words = filter.toLowerCase().split(/\s+/).filter(Boolean);
    return (list ?? []).filter((m) => words.every((w) => m.toLowerCase().includes(w)));
  }, [list, filter]);
  const picked = model ?? (current?.provider === chosen ? current.model : null);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (picked) save.mutate(picked);
  }

  const error = models.error ?? save.error ?? clear.error;

  const intro = (
    <p className="text-muted">
      GeoMind does not provide a model. Choose a provider and a model, and add your own API key:
      every agent of your chats calls that model, and the provider bills you directly. The key is
      stored encrypted, is used only for your own chats and is never shown again.
    </p>
  );
  const body = (
    <>
      {current?.has_key ? (
        <p className="mb-3 rounded-lg border border-border bg-sunken px-3 py-2">
          In use: <strong>{current.providers.find((p) => p.id === current.provider)?.name}</strong>{" "}
          · <span className="font-mono">{current.model}</span>
          {current.key_hint ? (
            <span className="text-muted"> · key ending in {current.key_hint}</span>
          ) : null}
        </p>
      ) : (
        <p role="status" className="mb-3 rounded-lg border border-warn bg-warn-soft px-3 py-2">
          No model yet: add one to chat with the agents.
        </p>
      )}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <Field className="gap-1.5">
          <FieldLabel htmlFor="llm_provider">Provider</FieldLabel>
          <NativeSelect
            id="llm_provider"
            value={chosen}
            onChange={(event) => {
              setProvider(event.target.value);
              setModel(null);
              models.reset();
            }}
          >
            {(current?.providers ?? []).map((p) => (
              <NativeSelectOption key={p.id} value={p.id}>
                {p.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <Field className="gap-1.5">
          <FieldLabel htmlFor="llm_key">API key</FieldLabel>
          <Input
            id="llm_key"
            type="password"
            autoComplete="off"
            placeholder={sameProvider ? "Stored; leave empty to keep it" : "Paste your key"}
            value={key}
            onChange={(event) => {
              setKey(event.target.value);
            }}
          />
          {info ? (
            <a
              href={info.key_url}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-muted underline-offset-4 hover:underline"
            >
              Get a key from {info.name}
            </a>
          ) : null}
        </Field>
        <Button
          type="button"
          variant="outline"
          className="self-start"
          disabled={models.isPending || (key.trim() === "" && !sameProvider)}
          onClick={() => {
            models.mutate();
          }}
        >
          {models.isPending ? "Checking the key" : "Check the key and list the models"}
        </Button>
        {list ? (
          <Field className="gap-1.5">
            <FieldLabel htmlFor="llm_model">
              Model <span className="text-muted">({list.length} available)</span>
            </FieldLabel>
            <Input
              placeholder="Filter, for example: deepseek, gpt, claude, gemini"
              value={filter}
              onChange={(event) => {
                setFilter(event.target.value);
              }}
            />
            <NativeSelect
              id="llm_model"
              size="default"
              value={picked ?? ""}
              onChange={(event) => {
                setModel(event.target.value);
              }}
            >
              <NativeSelectOption value="" disabled>
                Choose a model
              </NativeSelectOption>
              {shown.slice(0, 400).map((m) => (
                <NativeSelectOption key={m} value={m}>
                  {m}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <p className="text-sm text-muted">
              The agents call tools, so choose a model that supports tool calling.
            </p>
          </Field>
        ) : null}
        {error ? (
          <p role="alert" className="text-bad">
            {toFieldMessage(error)}
          </p>
        ) : null}
        <div className="flex gap-2">
          <Button type="submit" variant="default" disabled={!picked || !list || save.isPending}>
            Save my model
          </Button>
          {current?.has_key ? (
            <Button
              type="button"
              variant="ghost"
              disabled={clear.isPending}
              onClick={() => {
                clear.mutate();
              }}
            >
              Remove my key
            </Button>
          ) : null}
        </div>
      </form>
    </>
  );
  if (bare) return body;
  return (
    <Card>
      <CardHeader>
        <h2>Your model</h2>
        {intro}
      </CardHeader>
      <CardContent>{body}</CardContent>
    </Card>
  );
}
