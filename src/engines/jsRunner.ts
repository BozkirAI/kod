import type { JsTestRunResult } from '../types';

export const SANDBOX_MSG_TYPE = 'BOZKIREDU_SANDBOX_CONSOLE';

export function buildWebSandboxSrcDoc(html: string, css: string, js: string, runId: string): string {
  const safeJs = js.replace(/<\/script>/gi, '<\\/script>');
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  body { margin: 0; padding: 14px; font-family: system-ui, -apple-system, sans-serif; color: #111; background: #fff; line-height: 1.5; }
  ${css}
</style>
</head>
<body>
${html}
<script>
(function() {
  var RUN_ID = ${JSON.stringify(runId)};
  function fmt(arg) {
    if (typeof arg === 'string') return arg;
    try { return JSON.stringify(arg); } catch (e) { return String(arg); }
  }
  function send(level, args) {
    try {
      parent.postMessage({
        type: ${JSON.stringify(SANDBOX_MSG_TYPE)},
        runId: RUN_ID,
        level: level,
        text: Array.prototype.slice.call(args).map(fmt).join(' ')
      }, '*');
    } catch (e) {}
  }
  ['log', 'warn', 'error', 'info'].forEach(function(lvl) {
    var orig = console[lvl];
    console[lvl] = function() {
      send(lvl, arguments);
      if (orig) orig.apply(console, arguments);
    };
  });
  window.addEventListener('error', function(ev) {
    send('error', ['Hata (Satır ' + (ev.lineno || '?') + '): ' + ev.message]);
  });
  window.addEventListener('unhandledrejection', function(ev) {
    send('error', ['Promise Hatası: ' + (ev.reason && ev.reason.message ? ev.reason.message : String(ev.reason))]);
  });
})();
</script>
<script>
try {
${safeJs}
} catch (err) {
  console.error('Çalıştırma Hatası: ' + (err && err.message ? err.message : String(err)));
}
</script>
</body>
</html>`;
}

function formatJsVal(v: unknown): string {
  if (typeof v === 'string') return v;
  if (v === undefined) return 'undefined';
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
}

export function runJsCodeIsolated(code: string, trailingSnippet = ''): JsTestRunResult {
  const start = performance.now();
  const logs: string[] = [];

  const mockConsole = {
    log: (...args: unknown[]) => logs.push(args.map(formatJsVal).join(' ')),
    info: (...args: unknown[]) => logs.push(args.map(formatJsVal).join(' ')),
    warn: (...args: unknown[]) => logs.push(args.map(formatJsVal).join(' ')),
    error: (...args: unknown[]) => logs.push(args.map(formatJsVal).join(' '))
  };

  try {
    const fullSource = `"use strict";\n${code}\n${trailingSnippet}`;
    // Shadow browser globals so student algorithm code stays pure and safe
    const runner = new Function(
      'console',
      'window',
      'document',
      'fetch',
      'localStorage',
      'sessionStorage',
      fullSource
    );
    const returnValue = runner(mockConsole, undefined, undefined, undefined, undefined, undefined);
    return {
      ok: true,
      logs,
      returnValue,
      durationMs: Math.round((performance.now() - start) * 100) / 100
    };
  } catch (err) {
    return {
      ok: false,
      logs,
      error: err instanceof Error ? err.message : 'JavaScript çalıştırma hatası.',
      durationMs: Math.round((performance.now() - start) * 100) / 100
    };
  }
}
