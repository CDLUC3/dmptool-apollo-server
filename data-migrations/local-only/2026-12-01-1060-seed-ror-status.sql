-- Each seed ROR affiliation's status in ROR data v2.16. All of them are active, so none has a
-- successor.
UPDATE affiliations
SET rorStatus = 'active'
WHERE provenance = 'ROR';
