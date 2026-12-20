import { Atlas } from "../ui/Atlas";
import { CloudReveal } from "../ui/CloudReveal";
export default function Worlds() {
  return <CloudReveal>{(onReady) => <Atlas onReady={onReady} />}</CloudReveal>;
}
