-- A published section, question or note can outlive the editable one it was published from, for
-- example in versions migrated from the Rails DMP Tool. It keeps a NULL link to it.
ALTER TABLE versionedSections
  MODIFY sectionId int unsigned NULL;

ALTER TABLE versionedQuestions
  MODIFY questionId int unsigned NULL;

ALTER TABLE versionedQuestionCustomizations
  MODIFY questionCustomizationId int unsigned NULL;
