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

ALTER TABLE versionedTemplateCustomizations
  MODIFY templateCustomizationId int unsigned NULL;
ALTER TABLE versionedTemplateCustomizations
  DROP FOREIGN KEY fk_vTemplateCust_templateId_cascade;
ALTER TABLE versionedTemplateCustomizations
  ADD CONSTRAINT fk_vTemplateCust_templateId_setnull
    FOREIGN KEY (templateCustomizationId) REFERENCES templateCustomizations(id) ON DELETE SET NULL;

ALTER TABLE versionedSectionCustomizations
  MODIFY sectionCustomizationId int unsigned NULL;
ALTER TABLE versionedSectionCustomizations
  DROP FOREIGN KEY fk_vSectionCust_sectionId_cascade;
ALTER TABLE versionedSectionCustomizations
  ADD CONSTRAINT fk_vSectionCust_sectionId_setnull
    FOREIGN KEY (sectionCustomizationId) REFERENCES sectionCustomizations(id) ON DELETE SET NULL;

ALTER TABLE versionedCustomQuestions
  MODIFY customQuestionId int unsigned NULL;
ALTER TABLE versionedCustomQuestions
  DROP FOREIGN KEY fk_vCustomQs_questionId_cascade;
ALTER TABLE versionedCustomQuestions
  ADD CONSTRAINT fk_vCustomQs_questionId_setnull
    FOREIGN KEY (customQuestionId) REFERENCES customQuestions(id) ON DELETE SET NULL;

ALTER TABLE versionedCustomSections
  DROP FOREIGN KEY fk_vCustomSecs_sectionId_cascade;
