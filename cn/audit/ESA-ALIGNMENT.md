# ESA and textbook alignment (December 2026)

Sources: professor's UE25CS243A ESA email and eight original Unit 1–4 slide decks in the student share; project Merged Notes/QA/QB and numerical corrections; Kurose & Ross, Computer Networking: A Top-Down Approach, 8th ed. (Global), §§1.4.2, 2.2.2, 2.7, 3.4.3–3.4.4, 3.8, 4.4, 6.4.1, 6.4.3, 8.6; authoritative clarifications RFC 826, 8446, 9001. Textbook is the conceptual reference; slides determine priority and the prescribed queue approximation, not an instruction to repeat inaccurate statements. Content beyond the indicated depth is retained and signposted, not deleted.

## Changes
- All highlighted topics linked in Learn, with priority labels; full syllabus remains in scope.
- Queue: explicit I=La/R and IL/[R(1−I)] slide estimate, four exact inputs recalculated without early rounding, finite-buffer rounding caveat. Separate deterministic and stochastic models acknowledged.
- ARQ: exact batch model (10 packets, W=10, loss at every fifth data attempt incl. retransmissions): GBN 18, SR 12. Original-only loss variant 16/12 remains under its own assumptions. Two runnable simulator presets and queue slide presets added.
- Network devices: bridge functions, direction-based gateway types, true collision versus broadcast boundaries.
- TLS: chronology, RFC 8446 correction, certificate terminology, early-data caveats and lab code vs. current exam concepts.
- QUIC: encryption levels, Initial public derivation, separate packet and header protection keys, connection ID rotation/path validation.
- ARP: same-LAN and two-subnet cache tables, requester and request target learning, expiry vs. IPv4 TTL, supplementary numerical and historical table question.
- IPv4 classful example, GAIA link and full VLSM checklist; exact lecture HTTP numerical.
- Exam Centre: new current-ESA option selects exactly 25 marks per mapped syllabus unit; historic code-writing questions excluded only from that mode, not erased. Archived questions tagged; older attempts and completion IDs preserved. Random questions remain historical, not predictions.
- No new problem/lesson identifiers; original 70 lessons, 302 numerical problems, 173 PYQ occurrences and 39 labs retained.

## Verification
Run `node build.mjs` then `node audit/test-esa.mjs` from cn. Build validates corrected numeric laboratory presets (GBN 18/SR 12/GBN original-only 16/queue value), inventory, formula links and syntax; the additional test executes actual mock allocation logic repeatedly.

This is a targeted correction, not a new line-by-line textbook/QA/QB certification. A full independent derivation of all 302 numerical answers and all image-only source diagrams remains open.
