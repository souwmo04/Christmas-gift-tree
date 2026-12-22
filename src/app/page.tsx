import { connection } from "next/server";
import { TreeExperience } from "@/components/TreeExperience";
import { HOME_TREE_ID, HOME_TREE_NAME, SIGNATURE } from "@/lib/config";
import { loadTree } from "@/lib/server/service";
import { StorageNotConfiguredError } from "@/lib/server/store";
import type { TreeWithGifts } from "@/lib/types";

async function loadHome(): Promise<{ data: TreeWithGifts | null; error: string | null }> {
  try {
    return { data: await loadTree(HOME_TREE_ID), error: null };
  } catch (err) {
    if (err instanceof StorageNotConfiguredError) {
      return { data: null, error: "the gift storage hasn't been connected yet." };
    }
    console.error("home tree failed to load", err);
    return { data: null, error: "we couldn't reach the gift storage. Please refresh in a moment." };
  }
}

export default async function HomePage() {
  await connection(); // always render fresh gifts
  const { data, error } = await loadHome();

  return (
    <TreeExperience
      tree={data?.tree ?? { id: HOME_TREE_ID, name: HOME_TREE_NAME, createdAt: new Date().toISOString() }}
      initialGifts={data?.gifts ?? []}
      isHome
      signature={SIGNATURE}
      storageError={data ? null : (error ?? "the home tree could not be planted.")}
    />
  );
}
