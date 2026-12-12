-- Overall review rating = the average of the four category ratings, kept to
-- one decimal (5, 4, 5, 4 -> 4.5). Plus the date the job was done.
-- Run after 2026-12-profile-details.sql. Safe to re-run.
begin;

alter table fpc_reviews alter column rating type numeric(2,1) using rating::numeric(2,1);
alter table fpc_reviews add column if not exists job_date date;

commit;
