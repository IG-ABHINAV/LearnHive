const { readdirSync } = require("node:fs");
const { join } = require("node:path");
const { spawnSync } = require("node:child_process");

function filesIn(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const filePath = join(directory, entry.name);
    if (entry.isDirectory()) {
      return entry.name === "node_modules" ? [] : filesIn(filePath);
    }
    return entry.name.endsWith(".js") ? [filePath] : [];
  });
}

const files = filesIn(join(__dirname, ".."));
const failed = files.some((file) => {
  const result = spawnSync(process.execPath, ["--check", file], { stdio: "inherit" });
  return result.status !== 0;
});

process.exit(failed ? 1 : 0);
