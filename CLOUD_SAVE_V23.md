# S23 server-only saves

- Browser legacy `qingchuan.*` storage is purged on startup. Game runtime uses a volatile memory adapter; progression and quota metadata are persisted only in the private Blob account record.
- Production login ignores all previous-season progress without rewriting the account record. Current-season saves use separate private objects keyed by immutable account ID; existing S23 progress is preserved until the first new save. The separate `scripts/reset-old-saves.cjs` is an operator-only bulk reset for inactive accounts; run it in an authorized production environment with private Blob access. A failed bulk reset must not block deploying the save epoch gate. Previous season sessions and save payloads are rejected.
- Cloud writes are revision-checked, retried on network errors, and indicate whether the latest snapshot reached the server. Offline changes not yet acknowledged can be lost if the browser is closed.
- The game remains client-simulated; this change does not make every combat or economy operation server-authoritative. Old preview deployments should not be used to play the production season.
