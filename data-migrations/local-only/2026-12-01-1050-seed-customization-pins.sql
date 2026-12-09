-- The app pins an added section, and an added question on a funder section, to the funder's
-- published copy (versionedSections.id, versionedQuestions.id). The seed customisations pinned
-- them to the editable section or question instead, so the customisation editor showed them last,
-- and publishing the customisation again dropped them from plans.
--
-- Each pin moves to the copy in the funder version the customisation is on. A pin that already
-- names a copy in that version is left as it is.

UPDATE customSections cs
  JOIN templateCustomizations tc ON tc.id = cs.templateCustomizationId
  JOIN versionedSections vs
    ON vs.versionedTemplateId = tc.currentVersionedTemplateId AND vs.sectionId = cs.pinnedSectionId
SET cs.pinnedSectionId = vs.id
WHERE cs.pinnedSectionType = 'BASE'
  AND NOT EXISTS (
    SELECT 1 FROM versionedSections pinned
    WHERE pinned.id = cs.pinnedSectionId AND pinned.versionedTemplateId = tc.currentVersionedTemplateId
  );

UPDATE customQuestions cq
  JOIN templateCustomizations tc ON tc.id = cq.templateCustomizationId
  JOIN versionedSections vs
    ON vs.versionedTemplateId = tc.currentVersionedTemplateId AND vs.sectionId = cq.sectionId
SET cq.sectionId = vs.id
WHERE cq.sectionType = 'BASE'
  AND NOT EXISTS (
    SELECT 1 FROM versionedSections pinned
    WHERE pinned.id = cq.sectionId AND pinned.versionedTemplateId = tc.currentVersionedTemplateId
  );

UPDATE customQuestions cq
  JOIN templateCustomizations tc ON tc.id = cq.templateCustomizationId
  JOIN versionedQuestions vq
    ON vq.versionedTemplateId = tc.currentVersionedTemplateId AND vq.questionId = cq.pinnedQuestionId
SET cq.pinnedQuestionId = vq.id
WHERE cq.pinnedQuestionType = 'BASE'
  AND NOT EXISTS (
    SELECT 1 FROM versionedQuestions pinned
    WHERE pinned.id = cq.pinnedQuestionId AND pinned.versionedTemplateId = tc.currentVersionedTemplateId
  );
