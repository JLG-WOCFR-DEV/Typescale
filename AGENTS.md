# Development servers

- Always use Portly (`portly ...`) to start, stop, restart, inspect, or keep local development servers running.
- Start with `portly status --json`. Reuse a healthy managed server; if an in-scope server is running outside Portly, register it and use `portly take-over <project/server> --json`.
- Never launch persistent development servers directly, in the background, or through another supervisor.
- Use `portly temp '<command>' --name '<label>' --path /Volumes/Dev/Code/Typescale_like --timeout 10m --json` for bounded checks and builds, then collect the result with `portly wait <id> --json`.
- On this macOS host, Portly's control API is not reachable from Codex's default sandbox. Request the tool's explicit sandbox permission (`sandbox_permissions: "require_escalated"`, `prefix_rule: ["portly"]`) from the first Portly call, including `status`, `logs`, `temp`, and `wait`. Do not intentionally retry the known-failing default-sandbox invocation before requesting permission. Do not change global sandbox or Gatekeeper settings.
- If the Codex sandbox reports `kLSNoExecutableErr` or cannot reach Portly, retry the same CLI command with the required sandbox permission before diagnosing a broken installation. Do not quit or reinstall Portly while unrelated projects are running.
