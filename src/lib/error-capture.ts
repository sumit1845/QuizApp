let lastCapturedError: unknown;

export function captureServerError(error: unknown): void {
  lastCapturedError = error;
}

export function consumeLastCapturedError(): unknown {
  const err = lastCapturedError;
  lastCapturedError = undefined;
  return err;
}

interface NodeLikeProcess {
  on?: (event: string, listener: (reason: unknown) => void) => void;
}

const g = globalThis as Record<string, unknown> & { process?: NodeLikeProcess };
if (g.process && typeof g.process.on === "function") {
  const globalKey = "__quizmaster_error_capture_registered__";
  if (!g[globalKey]) {
    g[globalKey] = true;
    g.process.on("unhandledRejection", (reason: unknown) => {
      lastCapturedError = reason;
    });
  }
}
