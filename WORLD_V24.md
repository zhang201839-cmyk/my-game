# Public town V24

Authenticated players auto-join QINGCHUAN, with shared presence across instances, global and party chat, opt-in rendezvous and invitations. Private Blob CAS is used when Redis is not configured. The public room supports up to 128 simultaneous residents; 1.5–4 second polling is best-effort, not a WebSocket or unlimited-capacity service. Private scenes show presence but are not publicly joinable. The health probe exercises a separate synthetic room and never enters the live town. Account saves are unchanged.
