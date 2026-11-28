# Mobile Forensics Dashboard

A fully client-side, offline-first case workbench for documenting authorized defensive mobile forensic investigations. Open `offline-workbench.html` in a modern browser, or serve this directory locally with `python3 -m http.server 8000` and visit `http://localhost:8000/offline-workbench.html`. No build, external libraries, accounts, API keys, or network services are required.

## Included investigation tools

- **Multi-case management:** create, switch, edit, delete, export, and restore cases. Case records autosave to this browser's local storage.
- **Evidence inventory:** register evidence metadata, acquisition method/time, source, tool notes, and SHA-256 digests.
- **Local file hashing:** calculate SHA-256 for user-selected files in the browser; file bytes are not uploaded.
- **Custody & timeline:** record custody transfers and analyst timeline notes; view chronological activity.
- **Audit chain:** case actions are linked with SHA-256 digests; the verification tool checks local chain consistency.
- **IOC/STIX/MVT import:** best-effort parsing of common indicator arrays, STIX 2.x equality patterns, and nested MVT-style JSON findings, with search, category filtering, and candidate matching against evidence metadata.
- **Portable exports:** full case JSON backup/restore, evidence CSV, and audit CSV.

## Offline and safety boundaries

The web app is deliberately documentation and triage software. It does **not** connect to a phone, invoke ADB/MVT, acquire device data, bypass protections, scan device contents, or detect Pegasus/spyware. Run separately approved tools in a controlled lab and import a copy of their output. Only use this app for data and devices you are authorized to examine.

Browser local storage is unencrypted, editable, origin-specific, quota-limited, and not a backup or evidence vault. The audit chain is not immutable, digitally signed, or independently timestamped. Browser hashes identify selected bytes but do not establish acquisition provenance. IOC parsing and metadata matching are best-effort analyst triage: a candidate match is not proof of compromise, and no match does not establish a clean device. Keep originals and authoritative records in approved, access-controlled storage, and regularly export backups.

`forensics-workbench.html` and `index.html` are retained as earlier dashboard versions. The current multi-case implementation is `offline-workbench.html` with `workbench.js`.
