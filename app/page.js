import { readFileSync } from "node:fs";
import { join } from "node:path";
import SiteContent from "./SiteContent";

const markup = readFileSync(join(process.cwd(), "app/site-content.html"), "utf8");

export default function Home() {
  return <SiteContent markup={markup} />;
}
