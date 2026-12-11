-- Deleting a template, or one of its published versions, no longer deletes the templates copied
-- from it. A copy only loses its record of where it was copied from.
--
-- Note: MariaDB requires DROP and ADD of a foreign key to be in separate ALTER TABLE statements.

ALTER TABLE templates
  DROP FOREIGN KEY templates_ibfk_3;
ALTER TABLE templates
  ADD CONSTRAINT fk_templates_sourceTemplateId_setnull
    FOREIGN KEY (sourceTemplateId) REFERENCES templates(id) ON DELETE SET NULL;

ALTER TABLE templates
  DROP FOREIGN KEY templates_ibfk_5;
ALTER TABLE templates
  ADD CONSTRAINT fk_templates_sourceVersionedTemplateId_setnull
    FOREIGN KEY (sourceVersionedTemplateId) REFERENCES versionedTemplates(id) ON DELETE SET NULL;
