-- Whether an admin has set the affiliation's display name. The monthly ROR sync regenerates the
-- display name ("Name (domain)", "Name (domain, withdrawn)") only for rows where this is 0. The
-- Rails migration (dmptool-migration) sets it from its affiliation_display_names seed, which
-- records the names admins customised in Rails, so there is no backfill here.
ALTER TABLE affiliations
  ADD COLUMN displayNameIsCustom TINYINT(1) NOT NULL DEFAULT 0 AFTER displayName;
