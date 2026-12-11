-- The plan's id in the Rails DMP Tool, for plans migrated from it. NULL for a plan made in the
-- Rebuild. Kept so that an old link or support ticket can be traced to the plan.
ALTER TABLE plans
  ADD COLUMN oldPlanId INT UNSIGNED NULL,
  ADD KEY plans_oldPlanId_idx (oldPlanId);
