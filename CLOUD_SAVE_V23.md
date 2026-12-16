# S23 server-only saves

- Browser legacy `qingchuan.*` storage is purged on startup. Game runtime uses a volatile memory adapter; progression and quota metadata are persisted only in the private Blob account record.
- Production build performs a targeted, idempotent reset of S22 account saves, retaining account IDs and password hashes. Login also resets any stale record before loading it. Previous season sessions and save payloads are rejected.
- Cloud writes are revision-checked, retried on network errors, and indicate whether the latest snapshot reached the server. Offline changes not yet acknowledged can be lost if the browser is closed.
- The game remains client-simulated; this change does not make every combat or economy operation server-authoritative. Old preview deployments should not be used to play the production season.
