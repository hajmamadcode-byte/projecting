"use client";

// Browser-side PHP runtime backed by php-wasm.
// The interpreter is served as a plain ES module from /php/php-wasm.js (built
// by scripts/build-php-runtime.mjs) and loaded lazily, so no PHP runs on the
// server and no external PHP host is required.

export type PhpFile = { path: string; content: string };

export type PhpRunResult = {
  text: string;
  errors: string;
};

interface PhpStreamResponse {
  stdoutText: Promise<string>;
  stderrText: Promise<string>;
}

interface PhpInstance {
  mkdir(path: string): void;
  writeFile(path: string, content: string | Uint8Array): void;
  runStream(options: { scriptPath: string }): Promise<PhpStreamResponse>;
}

interface PhpRuntimeModule {
  loadWebRuntime(version: string): Promise<unknown>;
  PHP: new (runtime: unknown) => PhpInstance;
}

const RUNTIME_URL = "/php/php-wasm.js";
const PHP_VERSION = "8.5";

let modulePromise: Promise<PhpRuntimeModule> | null = null;
let runtimePromise: Promise<unknown> | null = null;

async function importRuntime(): Promise<PhpRuntimeModule> {
  // The URL is a variable so Turbopack/webpack never try to bundle the runtime.
  const specifier = RUNTIME_URL;
  const mod = (await import(
    /* webpackIgnore: true */ /* turbopackIgnore: true */ specifier
  )) as unknown as PhpRuntimeModule;
  return mod;
}

function getModule(): Promise<PhpRuntimeModule> {
  if (!modulePromise) modulePromise = importRuntime();
  return modulePromise;
}

function getRuntime(): Promise<unknown> {
  if (!runtimePromise) {
    runtimePromise = getModule().then((mod) => mod.loadWebRuntime(PHP_VERSION));
  }
  return runtimePromise;
}

function normalize(path: string): string {
  return path.replace(/^\/+/, "");
}

/** Write every file into a fresh PHP instance rooted at /app. */
function mount(php: PhpInstance, files: PhpFile[]): void {
  const dirs = new Set<string>();
  for (const file of files) {
    const rel = normalize(file.path);
    if (!rel) continue;
    const parts = rel.split("/");
    let acc = "/app";
    for (let i = 0; i < parts.length - 1; i++) {
      acc += "/" + parts[i];
      if (!dirs.has(acc)) {
        dirs.add(acc);
        try {
          php.mkdir(acc);
        } catch {
          /* already exists */
        }
      }
    }
    php.writeFile("/app/" + rel, file.content);
  }
}

/** Execute a PHP script from an in-memory file set and return its output. */
export async function runPhp(files: PhpFile[], scriptPath: string): Promise<PhpRunResult> {
  const [mod, runtime] = await Promise.all([getModule(), getRuntime()]);
  const php = new mod.PHP(runtime);
  mount(php, files);
  const response = await php.runStream({ scriptPath: "/app/" + normalize(scriptPath) });
  const [text, errors] = await Promise.all([response.stdoutText, response.stderrText]);
  return { text, errors };
}

/** True when the given file list contains at least one PHP entry point. */
export function findPhpEntry(files: PhpFile[]): string | null {
  const php = files.find((f) => /\.php$/i.test(f.path));
  return php ? php.path : null;
}