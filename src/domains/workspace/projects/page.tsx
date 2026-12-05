import { Plus } from "lucide-react";
import { useViewer } from "@/shared/api/viewer";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useRef, useState, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toItems } from "@/shared/api/pagination";
import { PageHeader } from "@/shared/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ArrowUpDown, Search as SearchIcon } from "lucide-react";
import { openMainDialog } from "@/shared/layout/main-dialog";
import type { Project } from "@/shared/api/types";
import { toast } from "sonner";
import { projectsQuery, useImportProject } from "./api";
import { ProjectCard, type ProjectMenuComponent } from "./project-card";
import { Notice } from "@/shared/ui/notice";

function ImportButton() {
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const importZip = useImportProject();

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file === undefined) return;
    importZip.mutate(file, {
      onSuccess: (project) => {
        toast("Project imported");
        void navigate(`/projects/${project.id}`);
      },
    });
  }

  return (
    <>
      <input
        ref={input}
        type="file"
        accept=".zip"
        aria-label="Project zip file"
        className="sr-only"
        tabIndex={-1}
        onChange={handleFile}
      />
      <Button
        disabled={importZip.isPending}
        onClick={() => {
          input.current?.click();
        }}
      >
        Import zip
      </Button>
      {importZip.error === null ? null : <p role="alert">{importZip.error.message}</p>}
    </>
  );
}

type Sort = "updated" | "created" | "name";

const sorts: { value: Sort; label: string }[] = [
  { value: "updated", label: "Last updated" },
  { value: "created", label: "Date created" },
  { value: "name", label: "Alphabetical" },
];

function isSort(value: string): value is Sort {
  return sorts.some((sort) => sort.value === value);
}

const sortKey = "geomind.projects.sort";

function readSort(): Sort {
  try {
    const stored = window.localStorage.getItem(sortKey);
    return stored !== null && isSort(stored) ? stored : "created";
  } catch {
    return "created";
  }
}

function keepSort(sort: Sort): void {
  try {
    window.localStorage.setItem(sortKey, sort);
  } catch {
    return;
  }
}

function toSorted(items: Project[], sort: Sort): Project[] {
  const copy = [...items];
  if (sort === "name") return copy.sort((a, b) => a.name.localeCompare(b.name));
  return copy.sort((a, b) => Date.parse(b[sort]) - Date.parse(a[sort]));
}

function SearchButton() {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Search projects"
      title="Search projects"
      onClick={() => {
        openMainDialog("search");
      }}
    >
      <SearchIcon aria-hidden="true" />
    </Button>
  );
}

function SortMenu({ sort, onSort }: { sort: Sort; onSort: (sort: Sort) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Sort projects" title="Sort projects">
          <ArrowUpDown aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup
          value={sort}
          onValueChange={(value) => {
            if (isSort(value)) onSort(value);
          }}
        >
          {sorts.map((item) => (
            <DropdownMenuRadioItem key={item.value} value={item.value}>
              {item.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The projects home: the Search dialog and sort icons, import zip, New project, and one card per project with the project menu the routes give it. */
export function ProjectsPage({ menu }: { menu: ProjectMenuComponent }) {
  const projects = useInfiniteQuery(projectsQuery(""));
  const [sort, setSort] = useState<Sort>(readSort);
  const items = toSorted(toItems(projects.data?.pages), sort);
  const { user, isGuest, isAdmin } = useViewer();
  // the samples anyone may open; everyone else sees only their own projects
  const isSample = (p: (typeof items)[number]) => "showcase" in p && p.showcase === true;
  const samples = items.filter(isSample);
  const mine = items.filter((p) => !isSample(p));
  const canChange = (p: (typeof items)[number]) =>
    !isGuest && user !== undefined && (isAdmin || p.owner.id === user.id);

  return (
    <div className="mx-auto flex w-[min(1040px,100%)] flex-col">
      <PageHeader
        title="Projects"
        description="Open a project to chat with the assistant or work on its design."
        actions={
          <>
            <SearchButton />
            <SortMenu
              sort={sort}
              onSort={(next) => {
                keepSort(next);
                setSort(next);
              }}
            />
            {isGuest ? null : <ImportButton />}
            {isGuest ? (
              <Button asChild variant="default">
                <Link to="/signin?mode=up">Sign up to create your own</Link>
              </Button>
            ) : (
              <Button
                variant="default"
                onClick={() => {
                  openMainDialog("new");
                }}
              >
                <Plus aria-hidden="true" />
                New project
              </Button>
            )}
          </>
        }
      />
      {projects.isPending ? <Notice status="loading" what="projects" /> : null}
      {projects.isError ? <p role="alert">{projects.error.message}</p> : null}
      {isGuest ? null : (
        <section className="mb-6 flex flex-col gap-3">
          <h2 className="text-base font-semibold">Your projects</h2>
          {projects.isSuccess && mine.length === 0 ? (
            <p className="text-muted">
              No projects yet. Create your first one, or open a sample below.
            </p>
          ) : null}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3">
            {mine.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                menu={menu}
                canChange={canChange(project)}
              />
            ))}
          </div>
        </section>
      )}
      {samples.length > 0 ? (
        <section className="flex flex-col gap-3">
          <div>
            <h2 className="text-base font-semibold">Samples</h2>
            <p className="text-muted">
              Finished designs anyone can open and read. Sign in and start your own project to chat
              with the agents.
            </p>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3">
            {samples.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                menu={menu}
                sample
                canChange={canChange(project)}
              />
            ))}
          </div>
        </section>
      ) : null}
      {projects.hasNextPage ? (
        <Button
          className="mt-3 self-start"
          disabled={projects.isFetchingNextPage}
          onClick={() => void projects.fetchNextPage()}
        >
          Load more
        </Button>
      ) : null}
    </div>
  );
}
