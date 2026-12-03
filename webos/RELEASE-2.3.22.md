# ILLYRIAN IPTV webOS 2.3.22

- BSD offset fallback when count exceeds returned records and next is missing; repeated-page guard, partial results retained.
- Single unfiltered broadcast lookup, additional pages only when necessary.
- Indexed BSD channel and family matching, prepared competition phrase exclusions, cached channel normalization.
- Progressive results during catalogue scan, cancelled superseded scans, foreground priority.
- Automated tests: 318-record pagination simulation, duplicate-page handling, indexed matching equivalence on representative names, synthetic 50k-channel benchmark, prefetch/cache, progressive rendering data, existing remote navigation. No real BSD API or LG TV validation.
