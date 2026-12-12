import { WireframeNotFound } from "@portfolio/wireframe/wireframe-not-found";

export default function NotFound() {
  return (
    <WireframeNotFound
      title="Post not found"
      description="Couldn't find this post — it may have moved, been unpublished, or doesn't exist."
      backLabel="← back to the blog"
    />
  );
}
