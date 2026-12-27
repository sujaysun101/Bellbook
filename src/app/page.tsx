import { configuredProperty } from "@/lib/property";
import Concierge from "./Concierge";

export const dynamic = "force-dynamic";

export default function Home() {
  return <Concierge property={configuredProperty()} />;
}
