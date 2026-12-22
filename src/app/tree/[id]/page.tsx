import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { TreeExperience } from "@/components/TreeExperience";
import { HOME_TREE_ID, SIGNATURE } from "@/lib/config";
import { loadTree } from "@/lib/server/service";
import { StorageNotConfiguredError } from "@/lib/server/store";

const getTree = cache(async (id: string) => {
  try {
    return { data: await loadTree(id.toLowerCase()), error: null as string | null };
  } catch (err) {
    if (!(err instanceof StorageNotConfiguredError)) console.error("tree failed to load", err);
    return {
      data: null,
      error:
        err instanceof StorageNotConfiguredError
          ? "the gift storage hasn't been connected yet."
          : "we couldn't reach the gift storage. Please refresh in a moment.",
    };
  }
});

export async function generateMetadata({ params }: PageProps<"/tree/[id]">): Promise<Metadata> {
  const { id } = await params;
  const { data } = await getTree(id);
  if (!data) return { title: "A Christmas tree" };
  const count = data.gifts.length;
  const description = `${count} ${count === 1 ? "gift is" : "gifts are"} waiting under ${data.tree.name}. Come leave a little gift of your own.`;
  return {
    title: data.tree.name,
    description,
    alternates: { canonical: `/tree/${data.tree.id}` },
    openGraph: { title: `${data.tree.name} 🎄`, description, url: `/tree/${data.tree.id}` },
    twitter: { title: `${data.tree.name} 🎄`, description },
  };
}

export default async function TreePage({ params, searchParams }: PageProps<"/tree/[id]">) {
  const { id } = await params;
  const { welcome } = await searchParams;
  const { data, error } = await getTree(id);

  if (error) {
    return (
      <TreeExperience
        tree={{ id: id.toLowerCase(), name: "A Christmas Tree", createdAt: new Date().toISOString() }}
        initialGifts={[]}
        isHome={false}
        signature={SIGNATURE}
        storageError={error}
      />
    );
  }
  if (!data) notFound();

  return (
    <TreeExperience
      tree={data.tree}
      initialGifts={data.gifts}
      isHome={data.tree.id === HOME_TREE_ID}
      welcome={welcome === "1"}
      signature={SIGNATURE}
    />
  );
}
