// Entry point for the browser PHP runtime bundle.
// Re-exported from @php-wasm/web so the public/php/php-wasm.mjs module can be
// loaded directly by the browser without a bundler.
export { loadWebRuntime } from "@php-wasm/web";
export { PHP, PHPRequestHandler } from "@php-wasm/universal";