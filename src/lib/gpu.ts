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

/**
 * True while the first-visit intro still covers the screen. Nothing under it
 * is painted then, so animated canvases can skip their frames.
 */
export function coveredByIntro() {
  const c = document.documentElement.classList;
  return !c.contains("intro-seen") && !c.contains("intro-reveal");
}

/**
 * Compile and link a program without stalling the main thread: with
 * KHR_parallel_shader_compile the driver compiles in the background and we
 * check back each frame instead of blocking on the link status. Calls `done`
 * with the program, or null if it failed. Returns a cancel function.
 */
export function linkProgram(
  gl: WebGLRenderingContext,
  vert: string,
  frag: string,
  done: (prog: WebGLProgram | null) => void,
) {
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog);
  const ext = gl.getExtension("KHR_parallel_shader_compile");
  let raf = 0;
  const check = () => {
    if (gl.isContextLost()) return done(null);
    if (ext && !gl.getProgramParameter(prog, ext.COMPLETION_STATUS_KHR)) {
      raf = requestAnimationFrame(check);
      return;
    }
    done(gl.getProgramParameter(prog, gl.LINK_STATUS) ? prog : null);
  };
  raf = requestAnimationFrame(check);
  return () => cancelAnimationFrame(raf);
}
