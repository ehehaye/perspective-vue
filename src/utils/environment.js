// Perspective 运行时所需的基础环境前置校验，不满足时抛出可读错误
export function assertEnvironment() {
  if (typeof Worker !== "function") {
    throw new Error("当前浏览器不支持 Web Worker，无法运行 Perspective");
  }
  if (
    typeof WebAssembly !== "object" ||
    typeof WebAssembly.instantiate !== "function" ||
    typeof WebAssembly.validate !== "function"
  ) {
    throw new Error("当前浏览器不支持 WebAssembly，无法运行 Perspective");
  }
  if (typeof WebAssembly.instantiateStreaming !== "function") {
    throw new Error("当前浏览器版本过旧（不支持 WebAssembly.instantiateStreaming），请升级浏览器");
  }
}
