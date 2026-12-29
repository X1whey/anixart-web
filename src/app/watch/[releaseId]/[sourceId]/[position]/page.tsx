export function generateStaticParams() {
  return [{ releaseId: "0", sourceId: "0", position: "0" }];
}

import Client from "./client";

export default function Page() {
  return <Client />;
}
