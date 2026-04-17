import Giscus from '@giscus/react';

interface Props {
  term: string;
}

export default function GiscusThread({ term }: Props) {
  const repo = import.meta.env.VITE_GISCUS_REPO as `${string}/${string}` | undefined;
  const repoId = import.meta.env.VITE_GISCUS_REPO_ID as string | undefined;
  const category = import.meta.env.VITE_GISCUS_CATEGORY as string | undefined;
  const categoryId = import.meta.env.VITE_GISCUS_CATEGORY_ID as string | undefined;

  if (!repo || !repoId || !category || !categoryId) {
    return (
      <div className="card p-6">
        <div className="font-display text-lg font-semibold">Discussion not yet wired up</div>
        <p className="mt-2 text-sm text-muted">
          Set <code className="rounded bg-forest-50 px-1 py-0.5 text-forest-700">VITE_GISCUS_REPO</code>,
          <code className="ml-1 rounded bg-forest-50 px-1 py-0.5 text-forest-700">VITE_GISCUS_REPO_ID</code>,
          <code className="ml-1 rounded bg-forest-50 px-1 py-0.5 text-forest-700">VITE_GISCUS_CATEGORY</code>, and
          <code className="ml-1 rounded bg-forest-50 px-1 py-0.5 text-forest-700">VITE_GISCUS_CATEGORY_ID</code> in
          your <code className="rounded bg-forest-50 px-1 py-0.5 text-forest-700">.env</code> after enabling
          GitHub Discussions + installing the Giscus app on the repo.
        </p>
      </div>
    );
  }

  return (
    <div className="card p-4">
      <Giscus
        repo={repo}
        repoId={repoId}
        category={category}
        categoryId={categoryId}
        mapping="specific"
        term={term}
        reactionsEnabled="1"
        emitMetadata="0"
        inputPosition="top"
        theme="light"
        lang="en"
        loading="lazy"
      />
    </div>
  );
}
