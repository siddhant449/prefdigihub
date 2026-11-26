/**
 * True when WebGL is running on a software rasteriser (SwiftShader, llvmpipe,
 * Microsoft Basic Render): no GPU, so every animated frame costs main-thread
 * time. Machines like that (and headless audit tools) get still frames.
 */
export function isSoftwareGL(gl: WebGLRenderingContext) {
  try {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}

/** Run `cb` when the main thread is idle (falls back to a short timeout). */
export function whenIdle(cb: () => void, timeout = 1200) {
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(cb, { timeout });
    return () => w.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(cb, 200);
  return () => window.clearTimeout(id);
}
