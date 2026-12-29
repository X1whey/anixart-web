export function generateStaticParams() {
  return [{ id: "0" }];
}

import Client from "./client";

export default function Page() {
  return <Client />;
}
