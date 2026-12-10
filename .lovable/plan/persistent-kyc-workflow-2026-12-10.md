# Persistent KYC workflow

## Build
- Additive database fields will link KYC documents to a franchise and retain each document's status, submitter, reviewer, decision time, and review note. Existing KYC rows will be backfilled without changing other document records.
- Add validated database-backed reads and writes for submission and review decisions; record each action in the existing audit log.
- Connect the Directory franchise detail panel and Documents wall to those saved records, with the current permission rules controlling submission and review actions.
- Add an end-to-end regression for submitting a KYC document, recording review decisions, and confirming the saved status is visible again.

## Technical details
- Keep the existing `documents` table and server-function API pattern; do not introduce mock data or a second workflow store.
- Apply the additive migration only after Lovable Cloud reports healthy. It is currently still starting, so database changes are paused until it is ready.