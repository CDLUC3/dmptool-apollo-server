-- A template link always has a URL: the app refuses to save one without, and a link with no URL
-- can't be shown or edited. Any without one are removed first, so the column can be made NOT NULL.
-- The link text stays optional, as it is in the app.
DELETE FROM templateLinks WHERE url IS NULL;
ALTER TABLE templateLinks
  MODIFY url VARCHAR(255) NOT NULL;

DELETE FROM versionedTemplateLinks WHERE url IS NULL;
ALTER TABLE versionedTemplateLinks
  MODIFY url VARCHAR(255) NOT NULL;

-- Who created and last changed a research output type or a plan's guidance choice is a user, so the
-- columns match users.id and reference it, as the other tables' createdById and modifiedById do.
-- Adding a key stops here if a row names a user who doesn't exist; that row needs looking at.
ALTER TABLE researchOutputTypes
  MODIFY createdById INT UNSIGNED NOT NULL,
  MODIFY modifiedById INT UNSIGNED NOT NULL;
ALTER TABLE researchOutputTypes
  ADD CONSTRAINT fk_researchOutputTypes_createdById FOREIGN KEY (createdById) REFERENCES users (id),
  ADD CONSTRAINT fk_researchOutputTypes_modifiedById FOREIGN KEY (modifiedById) REFERENCES users (id);

ALTER TABLE planGuidance
  MODIFY createdById INT UNSIGNED NOT NULL,
  MODIFY modifiedById INT UNSIGNED NOT NULL;
ALTER TABLE planGuidance
  ADD CONSTRAINT fk_planGuidance_createdById FOREIGN KEY (createdById) REFERENCES users (id),
  ADD CONSTRAINT fk_planGuidance_modifiedById FOREIGN KEY (modifiedById) REFERENCES users (id);

-- The unique key on (emailDomain, affiliationId) covers the same columns in the same order, so this
-- index adds nothing. The foreign key on affiliationId has an index of its own.
ALTER TABLE affiliationEmailDomains
  DROP INDEX affiliations_email_domains_idx;
