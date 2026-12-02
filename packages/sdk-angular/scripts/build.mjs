import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const constantsPath = resolve(
  packageRoot,
  "projects/sdk-angular/src/lib/constants.ts"
);
const packageJson = JSON.parse(
  readFileSync(resolve(packageRoot, "package.json"), "utf8")
);
const original = readFileSync(constantsPath, "utf8");
const placeholder = String.raw`"0.0.0-dev"`;

if (!original.includes(placeholder)) {
  throw new Error(`Version placeholder not found in ${constantsPath}`);
}

const npmExecPath = process.env.npm_execpath;
if (!npmExecPath) {
  throw new Error("Run the Angular build through npm.");
}

try {
  writeFileSync(
    constantsPath,
    original.replace(placeholder, JSON.stringify(packageJson.version))
  );
  const result = spawnSync(
    process.execPath,
    [npmExecPath, "run", "ng", "--", "build"],
    { cwd: packageRoot, stdio: "inherit" }
  );
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    process.exitCode = result.status ?? 1;
  }
} finally {
  writeFileSync(constantsPath, original);
}
