-- ROR's status for the record: active, inactive or withdrawn, or missing when the ROR ID is no longer
-- in ROR. NULL for affiliations that aren't from ROR. Whether the DMP Tool uses the affiliation is
-- `active`.
ALTER TABLE affiliations
  ADD COLUMN rorStatus VARCHAR(16) NULL AFTER provenance;

-- The active ROR record that replaces a withdrawn or inactive one, so that a super admin can move
-- its references there
ALTER TABLE affiliations
  ADD COLUMN successorUri VARCHAR(255) NULL AFTER rorStatus;
