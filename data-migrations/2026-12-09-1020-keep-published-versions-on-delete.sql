-- Published versions are kept when the template, guidance or customization they were published
-- from is deleted, as published sections and questions already are. The link back to the original
-- becomes NULL.
--
-- A published custom section also keeps its customSectionId, with no foreign key: plans find the
-- published section by that id.
--
-- Note: MariaDB requires DROP and ADD of a foreign key to be in separate ALTER TABLE statements.

ALTER TABLE versionedTemplates
  MODIFY templateId int unsigned NULL;
ALTER TABLE versionedTemplates
  DROP FOREIGN KEY versionedtemplates_ibfk_3;
ALTER TABLE versionedTemplates
  ADD CONSTRAINT fk_vTemplates_templateId_setnull
    FOREIGN KEY (templateId) REFERENCES templates(id) ON DELETE SET NULL;

ALTER TABLE versionedGuidanceGroups
  MODIFY guidanceGroupId int unsigned NULL;
ALTER TABLE versionedGuidanceGroups
  DROP FOREIGN KEY fk_vgg_guidanceGroupId;
ALTER TABLE versionedGuidanceGroups
  ADD CONSTRAINT fk_vgg_guidanceGroupId_setnull
    FOREIGN KEY (guidanceGroupId) REFERENCES guidanceGroups(id) ON DELETE SET NULL;

ALTER TABLE versionedGuidance
  MODIFY guidanceId int unsigned NULL;
ALTER TABLE versionedGuidance
  DROP FOREIGN KEY fk_vg_guidanceId;
ALTER TABLE versionedGuidance
  ADD CONSTRAINT fk_vg_guidanceId_setnull
    FOREIGN KEY (guidanceId) REFERENCES guidance(id) ON DELETE SET NULL;
