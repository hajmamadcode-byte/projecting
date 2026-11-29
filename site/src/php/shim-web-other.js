// Alias target for every @php-wasm/web-<version> package except 8.5.
// The app only ever requests PHP 8.5, so the other runtimes are stubbed out to
// keep the browser bundle small.
export async function getPHPLoaderModule() {
  throw new Error("Only PHP 8.5 is available in the browser runtime.");
}
export async function getIntlExtensionPath() {
  return "";
}
export async function jspi() {
  return false;
}