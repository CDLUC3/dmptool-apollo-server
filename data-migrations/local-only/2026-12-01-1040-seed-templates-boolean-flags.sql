-- The seed templates wrote 0 for the options' `selected` and the attributes' `multiple`, where the
-- @dmptool/types schemas expect false. MySQL prints JSON with a space after each colon, which the
-- pattern relies on.
UPDATE questions
SET json = CAST(REGEXP_REPLACE(CAST(json AS CHAR), '"(selected|multiple)": 0([,}])', '"$1": false$2') AS JSON)
WHERE CAST(json AS CHAR) REGEXP '"(selected|multiple)": 0[,}]';

UPDATE versionedQuestions
SET json = CAST(REGEXP_REPLACE(CAST(json AS CHAR), '"(selected|multiple)": 0([,}])', '"$1": false$2') AS JSON)
WHERE CAST(json AS CHAR) REGEXP '"(selected|multiple)": 0[,}]';
