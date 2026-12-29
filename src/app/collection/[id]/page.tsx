export function generateStaticParams() { return [{ id: "0" }]; }
import Client from "@/app/collections/[id]/client";
export default function Page() { return <Client />; }
