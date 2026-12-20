import { CloudReveal } from "../ui/CloudReveal";
import { lazy, Suspense } from "react";
import { Redirect } from "expo-router";
const Editor = __DEV__ ? lazy(() => import("../editor/Editor")) : null;
export default function EditorRoute() {
  if (!Editor) return <Redirect href="/" />;
  return (
    <CloudReveal>
      {(onReady) => (
        <Suspense fallback={null}>
          <Editor onReady={onReady} />
        </Suspense>
      )}
    </CloudReveal>
  );
}
