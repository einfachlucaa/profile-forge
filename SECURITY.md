# Security policy

## Supported versions

The latest `v1.x` release receives security fixes.

## Reporting a vulnerability

Please **do not open a public issue**. Use [GitHub's private vulnerability reporting](https://github.com/einfachlucaa/profile-forge/security/advisories/new) instead. You will get an answer within a few days.

## Design notes

- The configuration is validated against a strict schema; unknown keys, unsafe URLs (anything but `http(s)` and `mailto`) and paths outside the repository are rejected.
- All user content is escaped before it is written into SVG or HTML.
- Generated SVGs contain no scripts and no external references.
- The token is only used for read requests against `api.github.com` from within your workflow and is never persisted.
