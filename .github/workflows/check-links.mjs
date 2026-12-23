// Local Markdown links only. External link availability requires editorial review.
import fs from "node:fs";
import path from "node:path";
const files = [
  ...fs.readdirSync(".").filter((f) => f.endsWith(".md")),
  ...fs.readdirSync("docs", { recursive: true }).map((f) => "docs/" + f),
].filter((f) => f.endsWith(".md"));
for (const file of files) {
  const markdown = fs.readFileSync(file, "utf8");
  for (const [, target] of markdown.matchAll(/\]\(([^\s)]+)\)/g)) {
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const link = path.join(path.dirname(file), target.split("#")[0]);
    if (!fs.existsSync(link)) {
      console.error("Missing local link", file, target);
      process.exitCode = 1;
    }
  }
}
