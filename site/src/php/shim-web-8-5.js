// Alias target for @php-wasm/web-8-5.
// Forces the Asyncify build (broad browser support) and avoids emitting both
// the jspi and asyncify loaders, which would otherwise collide on the same
// relative `./8_5_12/php_8_5.wasm` path inside the chunks directory.
export { jspi } from "wasm-feature-detect";

export async function getPHPLoaderModule() {
  return await import("../../node_modules/@php-wasm/web-8-5/asyncify/php_8_5.js");
}

export async function getIntlExtensionPath() {
  return "";
}