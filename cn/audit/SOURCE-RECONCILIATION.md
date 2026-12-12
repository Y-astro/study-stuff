# Source reconciliation — pass 1

Baseline: 70 Learn lessons, 140 active-recall blocks, 302 rewritten numerical cards. Source reconciliation supplements are separate from the bank so that existing IDs, filters, progress and build invariants remain intact.

## Inspected source inventory
- UE25CS243A_Merged_Notes.pdf (304 PDF pages): existing lesson page mappings reviewed, with pp. 178–194 specifically reopened; handwritten pages 180–181, 184–187, 192–194 visually inspected. Pages 178–185 include subnet examples (N3.44–47, N3.49, N3.52, N3.57–59); pp. 186–187 are an additional VLSM exercise; pp. 188–191 are an IPv6 tunnel exercise; p. 192 is IPv6 notation; pp. 193–194 are longest-prefix and fragmentation exercises. Map these by topic rather than by physical location in the merged PDF. Existing Unit 3 data-center mapping extended through p. 177.
- UE25CS243A_Merged_QA.pdf (143 PDF pages): section boundaries and question headings inspected; targeted Unit IV source/GATE examples compared against N4 numerical cards.
- UE25CS243A_Merged_QB.pdf (100 PDF pages): unit boundaries and headings inspected; targeted Unit I/II/IV questions reopened, compared to existing related numerical cards.
- CN_Delay_Problems_updated.pdf (7 pages): reviewed questions and corrections against N1 source labels; explicit exact-value and time-origin clarifications added.
- CN_End_to_End_Delay_Problems_updated.pdf (2 pages): correction-only sheet, Q3/Q9/Q10 already represented by N1.29/N1.30/N1.24. These are model-sensitive; the corrected sheet is not evidence for every unstated topology or packet-size interpretation.
- CN_Throughput_Problems_Updated.pdf (1 page): correction-only sheet, Q7; exact corrected path-capacity result added.
- Kurose/Ross, 8th ed. Global (797 PDF pages): source identified and text extracted; not yet reconciled chapter/problem by chapter/problem. The course's scope, rather than the full textbook, should govern mandatory coverage.
- pyqs.zip: four PDFs identified. Paper content extraction and integration intentionally deferred to the PYQ pass.

## Implemented
21 source-specific supplement blocks distributed across 15 lessons. Each has the source location, a paraphrased prompt, conceptual trace, revealable worked table, and explicit assumption or correction. The existing 302 cards are preserved. Multiple source variants can share a supplement; count is not a question coverage percentage.

## Confirmed discrepancies
- Notes p. 194: first two fragment data lengths are 552 bytes; complete IP lengths are 572 bytes.
- QB Unit IV Q27 p. 68: remainder for data 1101 and G=101 is 10, not 00; correct codeword 110110. Already correctly implemented in N4.50; source discrepancy now explicit.
- Delay sheet Q5: define time origin; first service start to last arrival = 75 s, first car departure to last arrival = 70 s.
- Throughput correction Q7: 150 Mb/s path throughput, not sum over nodes.
- Notes pp. 178–179 contain copied address/host-count typos; existing N3.44, N3.47, N3.52 compute correct ranges and counts (e.g. /18 has 16,382 usable hosts).

## Open audit work (do not claim exhaustive coverage)
- Create a row-level ledger for every QA/QB question, separating exact, equivalent, missing, ambiguous and out-of-scope. Include repeated numbering and topic mismatches across merged sections. This pass is a targeted reconciliation, not that exhaustive ledger.
- Inspect remaining image-only diagrams and verify source solution errors, including every QA/QB numerical not matched by exact statement.
- Cross-check in-syllabus textbook sections and exercises, including distinguishing enrichment from course requirements.
- Extract all four PYQ papers and match to existing topics and source questions.
- Interactive browser, mobile, light/dark and navigation regression tests.
