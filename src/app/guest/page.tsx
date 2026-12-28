import { notFound } from "next/navigation";
import { configuredProperty } from "@/lib/property";
import Concierge from "./Concierge";

export const dynamic = "force-dynamic";

export default function GuestPage() {
  const property = configuredProperty();
  if (!property) notFound();
  return <Concierge property={property} />;
}
