-- The ROR record's status: active, inactive or withdrawn, or missing when the ROR ID is no longer in
-- ROR. NULL for affiliations that aren't from ROR.
ALTER TABLE affiliations
  ADD COLUMN status VARCHAR(16) NULL AFTER provenance;

-- The active ROR record that replaces a withdrawn or inactive one, so that a super admin can move
-- its references there
ALTER TABLE affiliations
  ADD COLUMN successorUri VARCHAR(255) NULL AFTER status;
