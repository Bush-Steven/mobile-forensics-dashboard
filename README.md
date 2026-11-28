# BuchiTech Mobile Forensics Dashboard

A single-file, local-first case workbench for mobile forensics and threat-intelligence work. It organises a case: devices, evidence records, file hashes, IOC inventories, analyst notes and reports. It runs entirely in your browser. Nothing is uploaded anywhere.

> **What it is not:** this tool does not run ADB, scan a phone, or detect malware. Collection and scanning happen in your own tooling (ADB, MVT, etc.). The dashboard documents and verifies that work.

## Features

| Section | What it does |
|---|---|
| Overview | Case summary and counters driven by your records. The activity chart is illustrative sample data. |
| Devices | Device inventory view, connection checklist, session label. |
| Evidence Collection | Track collection records with **custodian and timestamp (chain of custody)**; paste a `sha256sum` manifest; **hash files in-browser (SHA-256)** and **verify files against the manifest**. |
| IOC Intelligence | Load an MVT/STIX-style JSON summary, see category counts, search indicators. |
| Artifact Analysis | Analyst notes with artifact, type and confidence level. |
| Reports | Build a JSON report (records, manifest, notes, audit log, limitations); **download JSON**, **print/export as PDF**, or clear all case data. |
| Lab Assistant | Rule-based guidance on hashing, MVT limits, report structure and IOC interpretation. |

Every meaningful action (adding/removing a record, saving a manifest, adding a note, labeling a device, loading an IOC file, generating a report) is written to an in-session **audit log**, timestamped and shown on the Reports page. The log is included in the JSON report and the printable report.

Case data (records, notes, manifest, report fields) is saved in your browser's `localStorage` and restored on reload. Use **Reports → Clear case data** to wipe it.

## Run it

No build step. Either:

```bash
# open directly
xdg-open index.html            # or just double-click the file

# or serve locally
python3 -m http.server 8000    # then visit http://localhost:8000
```

Hashing uses the Web Crypto API, which works on `localhost`, `https://` and `file://`.

## Test it

Automated smoke tests (jsdom):

```bash
npm install
npm test
```

Manual walkthrough using the bundled samples:

1. **Collection:** add a record, reload the page, and confirm it is still there.
2. **Hashing:** in *Evidence Collection*, choose `samples/evidence_sample.txt` and click *Add to manifest*. Cross-check with `sha256sum samples/evidence_sample.txt`. The values must match.
3. **Verify:** edit one character in the file, re-select it, and click *Verify against manifest*. The result should read `MISMATCH`.
4. **IOC:** in *IOC Intelligence*, click *Load JSON*, pick `samples/sample_iocs.json`, then search for `fakeprocess`. You should see 2 hits. The sample data is synthetic.
5. **Report:** add a note in *Artifact Analysis*, then *Generate report JSON* and download it. Confirm the manifest, note and audit log are included.
6. **PDF:** on the Reports page, click *Print / Save as PDF* and use your browser's print dialog to save it as a PDF. Confirm the custody table and audit log appear.
7. **Reset:** click *Clear case data* and confirm everything, including the audit log, is emptied.

## IOC JSON format

```json
{
  "total_indicators": 6,
  "category_counts": { "domains": 3, "processes": 2 },
  "indicators": [ { "category": "domains", "value": "example.com" } ]
}
```

`counts` / `total` are accepted as alternative key names. Convert MVT output to this shape before loading.

## Known limitations

- Device details (model, address) are **demo values hard-coded in `index.html`**. Edit them before real use, or they will appear in generated reports.
- `localStorage` is per-browser and per-origin, and is not encrypted. Do not treat it as evidence storage. Export reports and keep originals in your case folder.
- Files are hashed in memory, so very large files (multiple GB) may fail. Use `sha256sum` for those and paste the manifest.
- The assistant is rule-based and gives general guidance only.
- A matching IOC is a lead, not proof of compromise; no match does not prove a device is clean.

## Responsible use

Only examine devices and data you are authorised to access. Preserve originals, record your method, tools and versions, and state conclusions with appropriate caution.

## Project layout

```
index.html            the dashboard (HTML, CSS and JS in one file)
samples/              synthetic IOC JSON and a sample evidence file for testing
tests/smoke.test.js   automated smoke tests
README.md
```
