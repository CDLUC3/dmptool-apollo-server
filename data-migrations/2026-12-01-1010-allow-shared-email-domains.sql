-- Different ROR organisations can share a website, and so an email domain: a parent org and its
-- units, a health system and its hospitals. An affiliation still can't list a domain twice.
ALTER TABLE affiliationEmailDomains
  DROP INDEX unique_emailDomain;

ALTER TABLE affiliationEmailDomains
  ADD UNIQUE KEY unique_emailDomain_affiliationId (emailDomain, affiliationId);
