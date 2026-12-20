import { CloudReveal } from "../ui/CloudReveal";
import { Atlas } from "../ui/Atlas";
export default function Levels() {
  return (
    <CloudReveal>{(onReady) => <Atlas map onReady={onReady} />}</CloudReveal>
  );
}
