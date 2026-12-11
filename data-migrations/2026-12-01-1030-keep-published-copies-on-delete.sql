-- Deleting a section, question or note in the editor keeps it in the versions already published,
-- and on the plans written with them. They only lose their link to it.
--
-- Note: MariaDB requires DROP and ADD of a foreign key to be in separate ALTER TABLE statements.

ALTER TABLE versionedSections
  DROP FOREIGN KEY versionedsections_ibfk_3;
ALTER TABLE versionedSections
  ADD CONSTRAINT fk_vSections_sectionId_setnull
    FOREIGN KEY (sectionId) REFERENCES sections(id) ON DELETE SET NULL;

ALTER TABLE versionedQuestions
  DROP FOREIGN KEY versionedquestions_ibfk_5;
ALTER TABLE versionedQuestions
  ADD CONSTRAINT fk_vQuestions_questionId_setnull
    FOREIGN KEY (questionId) REFERENCES questions(id) ON DELETE SET NULL;

ALTER TABLE versionedQuestionCustomizations
  DROP FOREIGN KEY fk_vQCust_questionId_cascade;
ALTER TABLE versionedQuestionCustomizations
  ADD CONSTRAINT fk_vQCust_questionId_setnull
    FOREIGN KEY (questionCustomizationId) REFERENCES questionCustomizations(id) ON DELETE SET NULL;
