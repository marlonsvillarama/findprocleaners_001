-- Removes every sample business added by sample-listings.sql.
-- Sample rows are the only ones whose website ends in '.example'; their reviews cascade.
delete from fpc_listings where website like '%.example';
