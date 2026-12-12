-- Sample cleaning businesses for development and demos. NOT real businesses.
-- Every sample row uses a website ending in '.example' (a reserved, non-routable domain),
-- so remove-sample-listings.sql can delete exactly these rows (reviews cascade).
-- Phone numbers are left empty on purpose so no real number is published.
begin;

-- Auckland: 20 businesses, 3 sponsored
with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('North Shore Office Cleaning Co', 'office cleaning service, commercial cleaning service, establishment', '181 Ponsonby Road', null, 'Auckland', '1011', 'www.northshoreofficecleaningco.example', 'hello@northshoreofficecleaningco.example', null, null, null, true, false, 94, 4.6, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-07-14 10:00:00+13', 'Took over our cleaning contract last year. Consistent, well supervised and good communication.', 'Rangi H.', 'sample-northshoreofficecleaningco-0'),
  ('2026-08-04 10:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Aroha P.', 'sample-northshoreofficecleaningco-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Blue Sky Washdowns Auckland', 'pressure washing service', '281 Remuera Road', null, 'Auckland', '1011', 'www.blueskywashdownsauckland.example', 'hello@blueskywashdownsauckland.example', null, null, null, true, false, 132, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-06-16 09:00:00+13', 'Washed the house exterior before we sold. Made a real difference to the photos.', 'Anika S.', 'sample-blueskywashdownsauckland-0'),
  ('2026-05-13 12:00:00+13', 'Our driveway and deck look years younger. Careful around the garden too.', 'Tama R.', 'sample-blueskywashdownsauckland-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Eden Office Cleaning Co', 'office cleaning service, commercial cleaning service, establishment', '25 Te Atatū Road', null, 'Auckland', '1050', 'www.edenofficecleaningco.example', 'hello@edenofficecleaningco.example', null, null, null, true, false, 58, 5.0, false, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-01-20 09:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Jess B.', 'sample-edenofficecleaningco-0'),
  ('2026-02-04 17:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Jess B.', 'sample-edenofficecleaningco-1'),
  ('2026-06-25 01:00:00+13', 'Took over our cleaning contract last year. Consistent, well supervised and good communication.', 'Anika S.', 'sample-edenofficecleaningco-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Eden Pressure Washing', 'pressure washing service, window cleaning service', '147 Mount Eden Road', null, 'Auckland', '0622', 'www.edenpressurewashing.example', 'hello@edenpressurewashing.example', null, null, null, true, false, 64, 5.0, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-11-26 15:00:00+13', 'Washed the house exterior before we sold. Made a real difference to the photos.', 'Tama R.', 'sample-edenpressurewashing-0'),
  ('2026-01-29 17:00:00+13', 'Friendly team, quick job and no streaks. Booked them for every season now.', 'Ben T.', 'sample-edenpressurewashing-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Ponsonby Window Cleaning', 'window cleaning service, pressure washing service', '480 Manukau Road', null, 'Auckland', '1024', 'www.ponsonbywindowcleaning.example', 'hello@ponsonbywindowcleaning.example', null, null, null, true, false, 49, 4.0, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-03-04 07:00:00+13', 'Our driveway and deck look years younger. Careful around the garden too.', 'Hannah W.', 'sample-ponsonbywindowcleaning-0'),
  ('2026-06-14 17:00:00+13', 'Friendly team, quick job and no streaks. Booked them for every season now.', 'Sione V.', 'sample-ponsonbywindowcleaning-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Harbour Upholstery and Carpet', 'upholstery cleaning service, carpet cleaning service', '277 Karangahape Road', null, 'Auckland', '0610', 'www.harbourupholsteryandcarpet.example', 'hello@harbourupholsteryandcarpet.example', null, null, null, true, false, 95, 4.3, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-02-24 15:00:00+13', 'Got a red wine stain out that I thought was permanent. Very happy.', 'Hannah W.', 'sample-harbourupholsteryandcarpet-0'),
  ('2025-12-10 09:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'Chloe D.', 'sample-harbourupholsteryandcarpet-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Gleam Team Auckland', 'house cleaning service, window cleaning service', '104 Lake Road', null, 'Auckland', '1050', 'www.gleamteamauckland.example', 'hello@gleamteamauckland.example', null, null, null, true, true, 127, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-04-22 03:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Emma G.', 'sample-gleamteamauckland-0'),
  ('2026-09-11 05:00:00+13', 'Windows are spotless inside and out, including the hard-to-reach upstairs ones.', 'Aroha P.', 'sample-gleamteamauckland-1'),
  ('2025-12-31 17:00:00+13', 'Friendly team, quick job and no streaks. Booked them for every season now.', 'Chloe D.', 'sample-gleamteamauckland-2'),
  ('2026-01-15 03:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Tama R.', 'sample-gleamteamauckland-3')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Green Leaf Eco Cleaning Auckland', 'house cleaning service', '43 Mount Eden Road', null, 'Auckland', '0622', 'www.greenleafecocleaningauckland.example', 'hello@greenleafecocleaningauckland.example', null, null, null, true, false, 28, 4.7, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-10-30 04:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Hemi W.', 'sample-greenleafecocleaningauckland-0'),
  ('2026-03-27 04:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Priya K.', 'sample-greenleafecocleaningauckland-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Fresh Fern Cleaning Auckland', 'house cleaning service, carpet cleaner', '240 Te Atatū Road', null, 'Auckland', '1050', 'www.freshferncleaningauckland.example', 'hello@freshferncleaningauckland.example', null, null, null, true, false, 96, 4.0, false, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-01-06 15:00:00+13', 'Got a red wine stain out that I thought was permanent. Very happy.', 'Wiremu T.', 'sample-freshferncleaningauckland-0'),
  ('2026-06-03 20:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Sarah M.', 'sample-freshferncleaningauckland-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Fantail Domestic Services Auckland', 'house cleaning service', '133 Karangahape Road', null, 'Auckland', '1024', 'www.fantaildomesticservicesauckland.example', 'hello@fantaildomesticservicesauckland.example', null, null, null, true, false, 136, 4.6, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-09-10 17:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Wiremu T.', 'sample-fantaildomesticservicesauckland-0'),
  ('2026-11-12 12:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Hemi W.', 'sample-fantaildomesticservicesauckland-1'),
  ('2025-12-18 13:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Wiremu T.', 'sample-fantaildomesticservicesauckland-2'),
  ('2026-02-27 16:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Aroha P.', 'sample-fantaildomesticservicesauckland-3')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Eden Carpet Care', 'carpet cleaning service, upholstery cleaning service', '413 Lake Road', null, 'Auckland', '1050', 'www.edencarpetcare.example', 'hello@edencarpetcare.example', null, null, null, true, false, 102, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-07-08 18:00:00+13', 'Got a red wine stain out that I thought was permanent. Very happy.', 'Sarah M.', 'sample-edencarpetcare-0'),
  ('2026-09-18 10:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'Mele F.', 'sample-edencarpetcare-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('All Sorted Cleaning Auckland', 'house cleaning service, commercial cleaning service, establishment', '75 Te Atatū Road', null, 'Auckland', '0622', 'www.allsortedcleaningauckland.example', 'hello@allsortedcleaningauckland.example', null, null, null, true, false, 50, 4.3, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-10-30 01:00:00+13', 'Took over our cleaning contract last year. Consistent, well supervised and good communication.', 'Anika S.', 'sample-allsortedcleaningauckland-0'),
  ('2026-10-19 12:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Jess B.', 'sample-allsortedcleaningauckland-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Hauraki Carpet Care', 'carpet cleaning service, upholstery cleaning service', '53 Queen Street', null, 'Auckland', '0610', 'www.haurakicarpetcare.example', 'hello@haurakicarpetcare.example', null, null, null, true, true, 160, 4.6, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-04-04 12:00:00+13', 'Got a red wine stain out that I thought was permanent. Very happy.', 'Anika S.', 'sample-haurakicarpetcare-0'),
  ('2025-10-30 19:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Wiremu T.', 'sample-haurakicarpetcare-1'),
  ('2026-03-30 23:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'Kate N.', 'sample-haurakicarpetcare-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Ponsonby Spotless Homes', 'house cleaning service', '57 Ponsonby Road', null, 'Auckland', '2025', 'www.ponsonbyspotlesshomes.example', 'hello@ponsonbyspotlesshomes.example', null, null, null, true, false, 88, 4.6, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-01-29 16:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Raj P.', 'sample-ponsonbyspotlesshomes-0'),
  ('2026-07-12 09:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Mele F.', 'sample-ponsonbyspotlesshomes-1'),
  ('2026-11-28 00:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Jess B.', 'sample-ponsonbyspotlesshomes-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Rangitoto Pressure Washing', 'pressure washing service, window cleaning service', '143 Manukau Road', null, 'Auckland', '2025', 'www.rangitotopressurewashing.example', 'hello@rangitotopressurewashing.example', null, null, null, true, true, 115, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-12-24 16:00:00+13', 'Friendly team, quick job and no streaks. Booked them for every season now.', 'Sarah M.', 'sample-rangitotopressurewashing-0'),
  ('2026-10-06 17:00:00+13', 'Our driveway and deck look years younger. Careful around the garden too.', 'Hemi W.', 'sample-rangitotopressurewashing-1'),
  ('2026-06-20 23:00:00+13', 'Washed the house exterior before we sold. Made a real difference to the photos.', 'Ben T.', 'sample-rangitotopressurewashing-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Waitematā Spotless Homes', 'house cleaning service', '461 Great North Road', null, 'Auckland', '2025', 'www.waitemataspotlesshomes.example', 'hello@waitemataspotlesshomes.example', null, null, null, true, false, 107, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-11-11 10:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Mele F.', 'sample-waitemataspotlesshomes-0'),
  ('2025-11-08 06:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Rangi H.', 'sample-waitemataspotlesshomes-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('North Shore Spotless Homes', 'house cleaning service', '263 Remuera Road', null, 'Auckland', '0610', 'www.northshorespotlesshomes.example', 'hello@northshorespotlesshomes.example', null, null, null, true, false, 77, 4.3, false, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-01-08 12:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Olivia C.', 'sample-northshorespotlesshomes-0'),
  ('2026-04-27 13:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'James L.', 'sample-northshorespotlesshomes-1'),
  ('2026-04-20 05:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Jess B.', 'sample-northshorespotlesshomes-2'),
  ('2026-01-22 19:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Raj P.', 'sample-northshorespotlesshomes-3')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Rangitoto Upholstery and Carpet', 'upholstery cleaning service, carpet cleaning service', '422 Dominion Road', null, 'Auckland', '1010', 'www.rangitotoupholsteryandcarpet.example', 'hello@rangitotoupholsteryandcarpet.example', null, null, null, true, false, 35, 4.7, false, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-02-04 19:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'Jess B.', 'sample-rangitotoupholsteryandcarpet-0'),
  ('2026-09-26 11:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Jess B.', 'sample-rangitotoupholsteryandcarpet-1'),
  ('2026-03-06 17:00:00+13', 'Got a red wine stain out that I thought was permanent. Very happy.', 'Ben T.', 'sample-rangitotoupholsteryandcarpet-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Sparkle and Shine Auckland', 'house cleaning service', '463 Queen Street', null, 'Auckland', '1021', 'www.sparkleandshineauckland.example', 'hello@sparkleandshineauckland.example', null, null, null, true, false, 140, 4.0, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-01-27 23:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Emma G.', 'sample-sparkleandshineauckland-0'),
  ('2025-11-11 05:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Ben T.', 'sample-sparkleandshineauckland-1'),
  ('2025-10-27 05:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Ben T.', 'sample-sparkleandshineauckland-2'),
  ('2026-11-01 17:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'James L.', 'sample-sparkleandshineauckland-3')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('North Shore Pressure Washing', 'pressure washing service, window cleaning service', '69 Queen Street', null, 'Auckland', '1050', 'www.northshorepressurewashing.example', 'hello@northshorepressurewashing.example', null, null, null, true, false, 7, 4.8, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-12-10 02:00:00+13', 'Windows are spotless inside and out, including the hard-to-reach upstairs ones.', 'Olivia C.', 'sample-northshorepressurewashing-0'),
  ('2026-05-25 15:00:00+13', 'Washed the house exterior before we sold. Made a real difference to the photos.', 'Hemi W.', 'sample-northshorepressurewashing-1'),
  ('2026-05-15 12:00:00+13', 'Friendly team, quick job and no streaks. Booked them for every season now.', 'Chloe D.', 'sample-northshorepressurewashing-2')
) as v(ts, txt, author, rid);

-- Wellington: 18 businesses, 3 sponsored
with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Capital Home Cleaning', 'house cleaning service, carpet cleaner', '261 Thorndon Quay', null, 'Wellington', '5010', 'www.capitalhomecleaning.example', 'hello@capitalhomecleaning.example', null, null, null, true, false, 75, 4.2, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-11-21 07:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Rangi H.', 'sample-capitalhomecleaning-0'),
  ('2026-08-25 22:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Mele F.', 'sample-capitalhomecleaning-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Windy City Carpet Care', 'carpet cleaning service, upholstery cleaning service', '406 Adelaide Road', null, 'Wellington', '6011', 'www.windycitycarpetcare.example', 'hello@windycitycarpetcare.example', null, null, null, true, false, 77, 4.3, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-07-24 11:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Ben T.', 'sample-windycitycarpetcare-0'),
  ('2025-11-30 08:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'Anika S.', 'sample-windycitycarpetcare-1'),
  ('2025-12-01 10:00:00+13', 'Got a red wine stain out that I thought was permanent. Very happy.', 'Hemi W.', 'sample-windycitycarpetcare-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Harbour City Carpet Care', 'carpet cleaning service, upholstery cleaning service', '101 Lambton Quay', null, 'Wellington', '5010', 'www.harbourcitycarpetcare.example', 'hello@harbourcitycarpetcare.example', null, null, null, true, false, 153, 4.8, false, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-09-14 07:00:00+13', 'Got a red wine stain out that I thought was permanent. Very happy.', 'Kate N.', 'sample-harbourcitycarpetcare-0'),
  ('2026-03-22 15:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Mele F.', 'sample-harbourcitycarpetcare-1'),
  ('2026-09-12 01:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'Liam O.', 'sample-harbourcitycarpetcare-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Oriental Bay Window Cleaning', 'window cleaning service, pressure washing service', '239 The Terrace', null, 'Wellington', '6012', 'www.orientalbaywindowcleaning.example', 'hello@orientalbaywindowcleaning.example', null, null, null, true, false, 33, 5.0, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-10-22 13:00:00+13', 'Our driveway and deck look years younger. Careful around the garden too.', 'Wiremu T.', 'sample-orientalbaywindowcleaning-0'),
  ('2026-10-28 20:00:00+13', 'Friendly team, quick job and no streaks. Booked them for every season now.', 'Sarah M.', 'sample-orientalbaywindowcleaning-1'),
  ('2026-04-17 15:00:00+13', 'Washed the house exterior before we sold. Made a real difference to the photos.', 'Sarah M.', 'sample-orientalbaywindowcleaning-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Steam Team Carpets Wellington', 'carpet cleaning service, upholstery cleaning service', '182 Adelaide Road', null, 'Wellington', '6011', 'www.steamteamcarpetswellington.example', 'hello@steamteamcarpetswellington.example', null, null, null, true, false, 113, 4.8, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-10-01 09:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'Ben T.', 'sample-steamteamcarpetswellington-0'),
  ('2026-07-19 23:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'James L.', 'sample-steamteamcarpetswellington-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Oriental Bay Spotless Homes', 'house cleaning service', '178 Willis Street', null, 'Wellington', '6012', 'www.orientalbayspotlesshomes.example', 'hello@orientalbayspotlesshomes.example', null, null, null, true, false, 68, 4.5, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-10-29 18:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Chloe D.', 'sample-orientalbayspotlesshomes-0'),
  ('2026-02-14 23:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Jess B.', 'sample-orientalbayspotlesshomes-1'),
  ('2026-04-14 10:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Tama R.', 'sample-orientalbayspotlesshomes-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Tidy Tūī Cleaning Wellington', 'house cleaning service', '333 Hutt Road', null, 'Wellington', '6022', 'www.tidytuicleaningwellington.example', 'hello@tidytuicleaningwellington.example', null, null, null, true, false, 96, 4.0, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-11-01 09:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Liam O.', 'sample-tidytuicleaningwellington-0'),
  ('2026-05-15 11:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Jess B.', 'sample-tidytuicleaningwellington-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Capital Carpet Care', 'carpet cleaning service, upholstery cleaning service', '402 Cuba Street', null, 'Wellington', '6035', 'www.capitalcarpetcare.example', 'hello@capitalcarpetcare.example', null, null, null, true, false, 123, 4.2, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-01-18 05:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Jess B.', 'sample-capitalcarpetcare-0'),
  ('2026-02-27 08:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'Rangi H.', 'sample-capitalcarpetcare-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Kelburn Office Cleaning Co', 'office cleaning service, commercial cleaning service, establishment', '275 The Terrace', null, 'Wellington', '5010', 'www.kelburnofficecleaningco.example', 'hello@kelburnofficecleaningco.example', null, null, null, true, false, 70, 4.6, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-11-10 19:00:00+13', 'Took over our cleaning contract last year. Consistent, well supervised and good communication.', 'Jess B.', 'sample-kelburnofficecleaningco-0'),
  ('2025-11-19 16:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Mele F.', 'sample-kelburnofficecleaningco-1'),
  ('2026-06-04 00:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Sione V.', 'sample-kelburnofficecleaningco-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Te Whanganui Office Cleaning Co', 'office cleaning service, commercial cleaning service, establishment', '130 Willis Street', null, 'Wellington', '6021', 'www.tewhanganuiofficecleaningco.example', 'hello@tewhanganuiofficecleaningco.example', null, null, null, true, false, 61, 4.8, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-01-16 23:00:00+13', 'Took over our cleaning contract last year. Consistent, well supervised and good communication.', 'Sarah M.', 'sample-tewhanganuiofficecleaningco-0'),
  ('2026-02-25 13:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Emma G.', 'sample-tewhanganuiofficecleaningco-1'),
  ('2026-08-27 01:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Anika S.', 'sample-tewhanganuiofficecleaningco-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Te Whanganui Carpet Care', 'carpet cleaning service, upholstery cleaning service', '337 Adelaide Road', null, 'Wellington', '6035', 'www.tewhanganuicarpetcare.example', 'hello@tewhanganuicarpetcare.example', null, null, null, true, false, 150, 4.6, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-07-25 07:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Aroha P.', 'sample-tewhanganuicarpetcare-0'),
  ('2026-04-06 06:00:00+13', 'Got a red wine stain out that I thought was permanent. Very happy.', 'Ben T.', 'sample-tewhanganuicarpetcare-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Te Whanganui Commercial Cleaners', 'commercial cleaning service, office cleaning service, establishment', '376 Cuba Street', null, 'Wellington', '6022', 'www.tewhanganuicommercialcleaners.example', 'hello@tewhanganuicommercialcleaners.example', null, null, null, true, false, 6, 4.3, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-11-14 21:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Kate N.', 'sample-tewhanganuicommercialcleaners-0'),
  ('2026-10-16 20:00:00+13', 'Took over our cleaning contract last year. Consistent, well supervised and good communication.', 'Liam O.', 'sample-tewhanganuicommercialcleaners-1'),
  ('2026-10-13 08:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Sarah M.', 'sample-tewhanganuicommercialcleaners-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Harbour City Commercial Cleaners', 'commercial cleaning service, office cleaning service, establishment', '353 Willis Street', null, 'Wellington', '6035', 'www.harbourcitycommercialcleaners.example', 'hello@harbourcitycommercialcleaners.example', null, null, null, true, true, 34, 4.2, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-01-03 01:00:00+13', 'Took over our cleaning contract last year. Consistent, well supervised and good communication.', 'Mele F.', 'sample-harbourcitycommercialcleaners-0'),
  ('2026-06-30 11:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Raj P.', 'sample-harbourcitycommercialcleaners-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Oriental Bay Pressure Washing', 'pressure washing service, window cleaning service', '444 Cuba Street', null, 'Wellington', '6035', 'www.orientalbaypressurewashing.example', 'hello@orientalbaypressurewashing.example', null, null, null, true, false, 81, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-11-11 10:00:00+13', 'Washed the house exterior before we sold. Made a real difference to the photos.', 'Wiremu T.', 'sample-orientalbaypressurewashing-0'),
  ('2025-10-28 01:00:00+13', 'Windows are spotless inside and out, including the hard-to-reach upstairs ones.', 'Liam O.', 'sample-orientalbaypressurewashing-1'),
  ('2026-02-07 02:00:00+13', 'Friendly team, quick job and no streaks. Booked them for every season now.', 'Sarah M.', 'sample-orientalbaypressurewashing-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('All Sorted Cleaning Wellington', 'house cleaning service, commercial cleaning service, establishment', '467 Thorndon Quay', null, 'Wellington', '5010', 'www.allsortedcleaningwellington.example', 'hello@allsortedcleaningwellington.example', null, null, null, true, true, 129, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-07-06 17:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Hemi W.', 'sample-allsortedcleaningwellington-0'),
  ('2026-08-19 03:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Priya K.', 'sample-allsortedcleaningwellington-1'),
  ('2026-07-12 06:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Raj P.', 'sample-allsortedcleaningwellington-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Kelburn Carpet Care', 'carpet cleaning service, upholstery cleaning service', '109 Willis Street', null, 'Wellington', '6035', 'www.kelburncarpetcare.example', 'hello@kelburncarpetcare.example', null, null, null, true, true, 70, 4.5, false, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-11-01 04:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'Ben T.', 'sample-kelburncarpetcare-0'),
  ('2025-12-11 17:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Chloe D.', 'sample-kelburncarpetcare-1'),
  ('2026-10-06 16:00:00+13', 'Got a red wine stain out that I thought was permanent. Very happy.', 'Liam O.', 'sample-kelburncarpetcare-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Sparkle and Shine Wellington', 'house cleaning service', '140 Adelaide Road', null, 'Wellington', '6035', 'www.sparkleandshinewellington.example', 'hello@sparkleandshinewellington.example', null, null, null, true, false, 123, 4.2, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-04-01 16:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Chloe D.', 'sample-sparkleandshinewellington-0'),
  ('2026-06-28 04:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Anika S.', 'sample-sparkleandshinewellington-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Kōwhai Clean Co Wellington', 'house cleaning service, window cleaning service', '188 Lambton Quay', null, 'Wellington', '6011', 'www.kowhaicleancowellington.example', 'hello@kowhaicleancowellington.example', null, null, null, true, false, 110, 4.7, false, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-04-29 20:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Anika S.', 'sample-kowhaicleancowellington-0'),
  ('2025-12-23 01:00:00+13', 'Windows are spotless inside and out, including the hard-to-reach upstairs ones.', 'Anika S.', 'sample-kowhaicleancowellington-1')
) as v(ts, txt, author, rid);

-- Christchurch: 18 businesses, 3 sponsored
with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Sparkle and Shine Christchurch', 'house cleaning service', '25 Colombo Street', null, 'Christchurch', '8053', 'www.sparkleandshinechristchurch.example', 'hello@sparkleandshinechristchurch.example', null, null, null, true, true, 35, 4.2, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-08-04 00:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Kate N.', 'sample-sparkleandshinechristchurch-0'),
  ('2025-11-20 07:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Hemi W.', 'sample-sparkleandshinechristchurch-1'),
  ('2025-11-19 04:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Priya K.', 'sample-sparkleandshinechristchurch-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Shipshape Cleaning Christchurch', 'house cleaning service, commercial cleaning service, establishment', '316 Riccarton Road', null, 'Christchurch', '8053', 'www.shipshapecleaningchristchurch.example', 'hello@shipshapecleaningchristchurch.example', null, null, null, true, false, 150, 4.6, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-04-27 01:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Ben T.', 'sample-shipshapecleaningchristchurch-0'),
  ('2026-06-08 02:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Mele F.', 'sample-shipshapecleaningchristchurch-1'),
  ('2026-03-26 22:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Sione V.', 'sample-shipshapecleaningchristchurch-2'),
  ('2026-03-16 19:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Hemi W.', 'sample-shipshapecleaningchristchurch-3')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Canterbury Office Cleaning Co', 'office cleaning service, commercial cleaning service, establishment', '236 Riccarton Road', null, 'Christchurch', '8041', 'www.canterburyofficecleaningco.example', 'hello@canterburyofficecleaningco.example', null, null, null, true, false, 120, 4.0, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-07-05 05:00:00+13', 'Took over our cleaning contract last year. Consistent, well supervised and good communication.', 'Jess B.', 'sample-canterburyofficecleaningco-0'),
  ('2026-07-19 03:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Aroha P.', 'sample-canterburyofficecleaningco-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Southern Alps Pressure Washing', 'pressure washing service, window cleaning service', '141 Ferry Road', null, 'Christchurch', '8011', 'www.southernalpspressurewashing.example', 'hello@southernalpspressurewashing.example', null, null, null, true, false, 107, 4.2, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-11-21 01:00:00+13', 'Windows are spotless inside and out, including the hard-to-reach upstairs ones.', 'Chloe D.', 'sample-southernalpspressurewashing-0'),
  ('2026-05-17 03:00:00+13', 'Washed the house exterior before we sold. Made a real difference to the photos.', 'Emma G.', 'sample-southernalpspressurewashing-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Tidy Tūī Cleaning Christchurch', 'house cleaning service', '299 Hagley Avenue', null, 'Christchurch', '8011', 'www.tidytuicleaningchristchurch.example', 'hello@tidytuicleaningchristchurch.example', null, null, null, true, false, 26, 4.8, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-08-24 22:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Anika S.', 'sample-tidytuicleaningchristchurch-0'),
  ('2026-02-19 00:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Hemi W.', 'sample-tidytuicleaningchristchurch-1'),
  ('2026-07-01 12:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Ben T.', 'sample-tidytuicleaningchristchurch-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Move Out Masters Christchurch', 'house cleaning service, carpet cleaner', '445 Cashel Street', null, 'Christchurch', '8011', 'www.moveoutmasterschristchurch.example', 'hello@moveoutmasterschristchurch.example', null, null, null, true, false, 58, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-10-28 09:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Ben T.', 'sample-moveoutmasterschristchurch-0'),
  ('2026-01-16 09:00:00+13', 'Got a red wine stain out that I thought was permanent. Very happy.', 'Sione V.', 'sample-moveoutmasterschristchurch-1'),
  ('2026-06-08 14:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Ben T.', 'sample-moveoutmasterschristchurch-2'),
  ('2026-01-23 00:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Sione V.', 'sample-moveoutmasterschristchurch-3')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Port Hills Commercial Cleaners', 'commercial cleaning service, office cleaning service, establishment', '282 Lincoln Road', null, 'Christchurch', '8011', 'www.porthillscommercialcleaners.example', 'hello@porthillscommercialcleaners.example', null, null, null, true, false, 80, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-11-25 12:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Aroha P.', 'sample-porthillscommercialcleaners-0'),
  ('2026-06-29 06:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Ben T.', 'sample-porthillscommercialcleaners-1'),
  ('2026-06-22 06:00:00+13', 'Took over our cleaning contract last year. Consistent, well supervised and good communication.', 'Ben T.', 'sample-porthillscommercialcleaners-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Ōtautahi Upholstery and Carpet', 'upholstery cleaning service, carpet cleaning service', '49 Colombo Street', null, 'Christchurch', '8011', 'www.otautahiupholsteryandcarpet.example', 'hello@otautahiupholsteryandcarpet.example', null, null, null, true, false, 101, 4.2, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-12-04 01:00:00+13', 'Got a red wine stain out that I thought was permanent. Very happy.', 'Chloe D.', 'sample-otautahiupholsteryandcarpet-0'),
  ('2026-03-28 10:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Liam O.', 'sample-otautahiupholsteryandcarpet-1'),
  ('2026-04-24 18:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'Jess B.', 'sample-otautahiupholsteryandcarpet-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Avon Commercial Cleaners', 'commercial cleaning service, office cleaning service, establishment', '431 Memorial Avenue', null, 'Christchurch', '8011', 'www.avoncommercialcleaners.example', 'hello@avoncommercialcleaners.example', null, null, null, true, false, 92, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-10-30 12:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Hannah W.', 'sample-avoncommercialcleaners-0'),
  ('2025-12-24 21:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Jess B.', 'sample-avoncommercialcleaners-1'),
  ('2026-09-09 05:00:00+13', 'Took over our cleaning contract last year. Consistent, well supervised and good communication.', 'Jess B.', 'sample-avoncommercialcleaners-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Canterbury Spotless Homes', 'house cleaning service', '424 Ferry Road', null, 'Christchurch', '8011', 'www.canterburyspotlesshomes.example', 'hello@canterburyspotlesshomes.example', null, null, null, true, false, 38, 4.0, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-06-06 22:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'James L.', 'sample-canterburyspotlesshomes-0'),
  ('2026-09-18 13:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Liam O.', 'sample-canterburyspotlesshomes-1'),
  ('2026-11-10 05:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Raj P.', 'sample-canterburyspotlesshomes-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Garden City Carpet Care', 'carpet cleaning service, upholstery cleaning service', '139 Ferry Road', null, 'Christchurch', '8053', 'www.gardencitycarpetcare.example', 'hello@gardencitycarpetcare.example', null, null, null, true, true, 156, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-06-21 06:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Sione V.', 'sample-gardencitycarpetcare-0'),
  ('2026-06-09 11:00:00+13', 'Got a red wine stain out that I thought was permanent. Very happy.', 'Wiremu T.', 'sample-gardencitycarpetcare-1'),
  ('2026-10-26 04:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'Emma G.', 'sample-gardencitycarpetcare-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Southern Alps Commercial Cleaners', 'commercial cleaning service, office cleaning service, establishment', '185 Ferry Road', null, 'Christchurch', '8011', 'www.southernalpscommercialcleaners.example', 'hello@southernalpscommercialcleaners.example', null, null, null, true, false, 76, 4.3, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-11-22 17:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Anika S.', 'sample-southernalpscommercialcleaners-0'),
  ('2026-09-23 10:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Aroha P.', 'sample-southernalpscommercialcleaners-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Avon Spotless Homes', 'house cleaning service', '425 Ferry Road', null, 'Christchurch', '8022', 'www.avonspotlesshomes.example', 'hello@avonspotlesshomes.example', null, null, null, true, false, 107, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-02-10 18:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Jess B.', 'sample-avonspotlesshomes-0'),
  ('2026-06-10 05:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Liam O.', 'sample-avonspotlesshomes-1'),
  ('2026-09-11 06:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Hemi W.', 'sample-avonspotlesshomes-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Weekly Wipe Christchurch', 'house cleaning service', '389 Riccarton Road', null, 'Christchurch', '8011', 'www.weeklywipechristchurch.example', 'hello@weeklywipechristchurch.example', null, null, null, true, false, 11, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-12-09 15:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Kate N.', 'sample-weeklywipechristchurch-0'),
  ('2026-01-09 06:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Sarah M.', 'sample-weeklywipechristchurch-1'),
  ('2026-02-16 00:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'James L.', 'sample-weeklywipechristchurch-2'),
  ('2026-06-28 20:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Emma G.', 'sample-weeklywipechristchurch-3')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Ōtautahi Commercial Cleaners', 'commercial cleaning service, office cleaning service, establishment', '186 Cashel Street', null, 'Christchurch', '8041', 'www.otautahicommercialcleaners.example', 'hello@otautahicommercialcleaners.example', null, null, null, true, false, 60, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-10-19 12:00:00+13', 'Took over our cleaning contract last year. Consistent, well supervised and good communication.', 'Sione V.', 'sample-otautahicommercialcleaners-0'),
  ('2025-11-02 14:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Mele F.', 'sample-otautahicommercialcleaners-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Green Leaf Eco Cleaning Christchurch', 'house cleaning service', '9 Papanui Road', null, 'Christchurch', '8022', 'www.greenleafecocleaningchristchurch.example', 'hello@greenleafecocleaningchristchurch.example', null, null, null, true, false, 67, 4.7, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-03-14 04:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Sione V.', 'sample-greenleafecocleaningchristchurch-0'),
  ('2026-07-19 17:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Raj P.', 'sample-greenleafecocleaningchristchurch-1'),
  ('2026-11-20 19:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Anika S.', 'sample-greenleafecocleaningchristchurch-2'),
  ('2025-11-17 19:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Hannah W.', 'sample-greenleafecocleaningchristchurch-3')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Port Hills Office Cleaning Co', 'office cleaning service, commercial cleaning service, establishment', '12 Riccarton Road', null, 'Christchurch', '8041', 'www.porthillsofficecleaningco.example', 'hello@porthillsofficecleaningco.example', null, null, null, true, true, 160, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-07-15 22:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Hemi W.', 'sample-porthillsofficecleaningco-0'),
  ('2026-04-17 13:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Sione V.', 'sample-porthillsofficecleaningco-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Pure Kiwi Clean Christchurch', 'house cleaning service, carpet cleaner', '132 Papanui Road', null, 'Christchurch', '8053', 'www.purekiwicleanchristchurch.example', 'hello@purekiwicleanchristchurch.example', null, null, null, true, false, 151, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-03-21 07:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Anika S.', 'sample-purekiwicleanchristchurch-0'),
  ('2026-08-31 23:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Hannah W.', 'sample-purekiwicleanchristchurch-1'),
  ('2026-04-29 15:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Raj P.', 'sample-purekiwicleanchristchurch-2')
) as v(ts, txt, author, rid);

-- Hamilton: 16 businesses, 3 sponsored
with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Blue Sky Washdowns Hamilton', 'pressure washing service', '223 Ulster Street', null, 'Hamilton', '3214', 'www.blueskywashdownshamilton.example', 'hello@blueskywashdownshamilton.example', null, null, null, true, false, 26, 4.3, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-08-14 21:00:00+13', 'Our driveway and deck look years younger. Careful around the garden too.', 'Priya K.', 'sample-blueskywashdownshamilton-0'),
  ('2026-08-27 08:00:00+13', 'Washed the house exterior before we sold. Made a real difference to the photos.', 'Hemi W.', 'sample-blueskywashdownshamilton-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Waikato Office Cleaning Co', 'office cleaning service, commercial cleaning service, establishment', '8 Victoria Street', null, 'Hamilton', '3200', 'www.waikatoofficecleaningco.example', 'hello@waikatoofficecleaningco.example', null, null, null, true, false, 81, 4.2, false, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-10-11 07:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Anika S.', 'sample-waikatoofficecleaningco-0'),
  ('2025-10-28 11:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Emma G.', 'sample-waikatoofficecleaningco-1'),
  ('2026-07-04 06:00:00+13', 'Took over our cleaning contract last year. Consistent, well supervised and good communication.', 'Olivia C.', 'sample-waikatoofficecleaningco-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Spick and Span Services Hamilton', 'house cleaning service, office cleaning service, establishment', '290 Victoria Street', null, 'Hamilton', '3206', 'www.spickandspanserviceshamilton.example', 'hello@spickandspanserviceshamilton.example', null, null, null, true, false, 151, 4.5, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-12-24 20:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Sarah M.', 'sample-spickandspanserviceshamilton-0'),
  ('2025-11-15 17:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Hemi W.', 'sample-spickandspanserviceshamilton-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Waikato Home Cleaning', 'house cleaning service, carpet cleaner', '413 Victoria Street', null, 'Hamilton', '3214', 'www.waikatohomecleaning.example', 'hello@waikatohomecleaning.example', null, null, null, true, false, 73, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-09-28 09:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Wiremu T.', 'sample-waikatohomecleaning-0'),
  ('2026-01-29 07:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Aroha P.', 'sample-waikatohomecleaning-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Crystal Clear Windows Hamilton', 'window cleaning service', '340 Ulster Street', null, 'Hamilton', '3216', 'www.crystalclearwindowshamilton.example', 'hello@crystalclearwindowshamilton.example', null, null, null, true, false, 135, 5.0, false, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-10-24 09:00:00+13', 'Friendly team, quick job and no streaks. Booked them for every season now.', 'Kate N.', 'sample-crystalclearwindowshamilton-0'),
  ('2025-12-29 13:00:00+13', 'Windows are spotless inside and out, including the hard-to-reach upstairs ones.', 'Chloe D.', 'sample-crystalclearwindowshamilton-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Sparkle and Shine Hamilton', 'house cleaning service', '279 Te Rapa Road', null, 'Hamilton', '3214', 'www.sparkleandshinehamilton.example', 'hello@sparkleandshinehamilton.example', null, null, null, true, false, 6, 4.2, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-01-11 03:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Anika S.', 'sample-sparkleandshinehamilton-0'),
  ('2026-06-10 09:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Olivia C.', 'sample-sparkleandshinehamilton-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Fantail Domestic Services Hamilton', 'house cleaning service', '434 Grey Street', null, 'Hamilton', '3210', 'www.fantaildomesticserviceshamilton.example', 'hello@fantaildomesticserviceshamilton.example', null, null, null, true, false, 14, 4.0, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-11-04 00:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Ben T.', 'sample-fantaildomesticserviceshamilton-0'),
  ('2026-03-26 16:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Raj P.', 'sample-fantaildomesticserviceshamilton-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Hamilton East Pressure Washing', 'pressure washing service, window cleaning service', '355 Te Rapa Road', null, 'Hamilton', '3216', 'www.hamiltoneastpressurewashing.example', 'hello@hamiltoneastpressurewashing.example', null, null, null, true, false, 159, 4.5, false, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-11-10 16:00:00+13', 'Our driveway and deck look years younger. Careful around the garden too.', 'Liam O.', 'sample-hamiltoneastpressurewashing-0'),
  ('2026-10-25 03:00:00+13', 'Windows are spotless inside and out, including the hard-to-reach upstairs ones.', 'Hannah W.', 'sample-hamiltoneastpressurewashing-1'),
  ('2026-09-06 08:00:00+13', 'Friendly team, quick job and no streaks. Booked them for every season now.', 'Hannah W.', 'sample-hamiltoneastpressurewashing-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Gleam Team Hamilton', 'house cleaning service, window cleaning service', '292 River Road', null, 'Hamilton', '3214', 'www.gleamteamhamilton.example', 'hello@gleamteamhamilton.example', null, null, null, true, true, 9, 4.6, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-10-05 07:00:00+13', 'Friendly team, quick job and no streaks. Booked them for every season now.', 'Tama R.', 'sample-gleamteamhamilton-0'),
  ('2026-04-10 08:00:00+13', 'Windows are spotless inside and out, including the hard-to-reach upstairs ones.', 'Hannah W.', 'sample-gleamteamhamilton-1'),
  ('2026-11-24 00:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Tama R.', 'sample-gleamteamhamilton-2'),
  ('2026-07-09 09:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Sione V.', 'sample-gleamteamhamilton-3')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Hillcrest Commercial Cleaners', 'commercial cleaning service, office cleaning service, establishment', '112 River Road', null, 'Hamilton', '3214', 'www.hillcrestcommercialcleaners.example', 'hello@hillcrestcommercialcleaners.example', null, null, null, true, false, 114, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-11-12 14:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Priya K.', 'sample-hillcrestcommercialcleaners-0'),
  ('2025-12-13 03:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Anika S.', 'sample-hillcrestcommercialcleaners-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Hamilton East Commercial Cleaners', 'commercial cleaning service, office cleaning service, establishment', '49 Te Rapa Road', null, 'Hamilton', '3216', 'www.hamiltoneastcommercialcleaners.example', 'hello@hamiltoneastcommercialcleaners.example', null, null, null, true, true, 30, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-11-03 12:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Liam O.', 'sample-hamiltoneastcommercialcleaners-0'),
  ('2026-09-15 06:00:00+13', 'Took over our cleaning contract last year. Consistent, well supervised and good communication.', 'Rangi H.', 'sample-hamiltoneastcommercialcleaners-1'),
  ('2026-02-16 07:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Tama R.', 'sample-hamiltoneastcommercialcleaners-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('River City Window Cleaning', 'window cleaning service, pressure washing service', '468 Grey Street', null, 'Hamilton', '3204', 'www.rivercitywindowcleaning.example', 'hello@rivercitywindowcleaning.example', null, null, null, true, true, 29, 4.3, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-12-09 09:00:00+13', 'Windows are spotless inside and out, including the hard-to-reach upstairs ones.', 'Rangi H.', 'sample-rivercitywindowcleaning-0'),
  ('2026-06-22 15:00:00+13', 'Friendly team, quick job and no streaks. Booked them for every season now.', 'Aroha P.', 'sample-rivercitywindowcleaning-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Move Out Masters Hamilton', 'house cleaning service, carpet cleaner', '436 Peachgrove Road', null, 'Hamilton', '3214', 'www.moveoutmastershamilton.example', 'hello@moveoutmastershamilton.example', null, null, null, true, false, 84, 4.8, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-07-23 22:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Mele F.', 'sample-moveoutmastershamilton-0'),
  ('2025-12-16 04:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Chloe D.', 'sample-moveoutmastershamilton-1'),
  ('2026-04-01 02:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Chloe D.', 'sample-moveoutmastershamilton-2'),
  ('2026-08-19 05:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'Jess B.', 'sample-moveoutmastershamilton-3')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Kōwhai Clean Co Hamilton', 'house cleaning service, window cleaning service', '271 Peachgrove Road', null, 'Hamilton', '3204', 'www.kowhaicleancohamilton.example', 'hello@kowhaicleancohamilton.example', null, null, null, true, false, 49, 4.2, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-08-29 10:00:00+13', 'Friendly team, quick job and no streaks. Booked them for every season now.', 'Aroha P.', 'sample-kowhaicleancohamilton-0'),
  ('2026-07-22 11:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Emma G.', 'sample-kowhaicleancohamilton-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Kirikiriroa Spotless Homes', 'house cleaning service', '16 Grey Street', null, 'Hamilton', '3206', 'www.kirikiriroaspotlesshomes.example', 'hello@kirikiriroaspotlesshomes.example', null, null, null, true, false, 61, 4.8, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-01-29 20:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Priya K.', 'sample-kirikiriroaspotlesshomes-0'),
  ('2025-11-27 08:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Anika S.', 'sample-kirikiriroaspotlesshomes-1'),
  ('2026-02-19 00:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Emma G.', 'sample-kirikiriroaspotlesshomes-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Hillcrest End of Tenancy Cleans', 'house cleaning service, carpet cleaner', '49 Victoria Street', null, 'Hamilton', '3204', 'www.hillcrestendoftenancycleans.example', 'hello@hillcrestendoftenancycleans.example', null, null, null, true, false, 56, 5.0, false, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-01-21 22:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Raj P.', 'sample-hillcrestendoftenancycleans-0'),
  ('2026-03-18 16:00:00+13', 'Got a red wine stain out that I thought was permanent. Very happy.', 'Aroha P.', 'sample-hillcrestendoftenancycleans-1'),
  ('2026-05-02 22:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Emma G.', 'sample-hillcrestendoftenancycleans-2')
) as v(ts, txt, author, rid);

-- Tauranga: 16 businesses, 3 sponsored
with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Pōhutukawa Property Care Tauranga', 'house cleaning service, pressure washing service', '249 Devonport Road', null, 'Tauranga', '3116', 'www.pohutukawapropertycaretauranga.example', 'hello@pohutukawapropertycaretauranga.example', null, null, null, true, true, 14, 4.9, false, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-06-01 07:00:00+13', 'Our driveway and deck look years younger. Careful around the garden too.', 'Priya K.', 'sample-pohutukawapropertycaretauranga-0'),
  ('2026-05-24 18:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Sarah M.', 'sample-pohutukawapropertycaretauranga-1'),
  ('2026-07-23 00:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Ben T.', 'sample-pohutukawapropertycaretauranga-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Matakana Carpet Care', 'carpet cleaning service, upholstery cleaning service', '25 Maunganui Road', null, 'Tauranga', '3110', 'www.matakanacarpetcare.example', 'hello@matakanacarpetcare.example', null, null, null, true, true, 44, 4.0, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-06-14 23:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'Raj P.', 'sample-matakanacarpetcare-0'),
  ('2025-10-31 20:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Tama R.', 'sample-matakanacarpetcare-1'),
  ('2026-06-11 13:00:00+13', 'Got a red wine stain out that I thought was permanent. Very happy.', 'Rangi H.', 'sample-matakanacarpetcare-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Bay of Plenty Upholstery and Carpet', 'upholstery cleaning service, carpet cleaning service', '443 Maunganui Road', null, 'Tauranga', '3175', 'www.bayofplentyupholsteryandcarpet.example', 'hello@bayofplentyupholsteryandcarpet.example', null, null, null, true, false, 120, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-08-14 04:00:00+13', 'Got a red wine stain out that I thought was permanent. Very happy.', 'Anika S.', 'sample-bayofplentyupholsteryandcarpet-0'),
  ('2025-10-31 20:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Raj P.', 'sample-bayofplentyupholsteryandcarpet-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('All Sorted Cleaning Tauranga', 'house cleaning service, commercial cleaning service, establishment', '176 Devonport Road', null, 'Tauranga', '3175', 'www.allsortedcleaningtauranga.example', 'hello@allsortedcleaningtauranga.example', null, null, null, true, false, 106, 4.8, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-05-11 05:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Anika S.', 'sample-allsortedcleaningtauranga-0'),
  ('2026-10-20 19:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Rangi H.', 'sample-allsortedcleaningtauranga-1'),
  ('2026-01-02 08:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Liam O.', 'sample-allsortedcleaningtauranga-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Matakana Upholstery and Carpet', 'upholstery cleaning service, carpet cleaning service', '119 Maunganui Road', null, 'Tauranga', '3110', 'www.matakanaupholsteryandcarpet.example', 'hello@matakanaupholsteryandcarpet.example', null, null, null, true, false, 54, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-02-09 16:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'Chloe D.', 'sample-matakanaupholsteryandcarpet-0'),
  ('2025-12-04 10:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Kate N.', 'sample-matakanaupholsteryandcarpet-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Papamoa Home Cleaning', 'house cleaning service, carpet cleaner', '336 Welcome Bay Road', null, 'Tauranga', '3118', 'www.papamoahomecleaning.example', 'hello@papamoahomecleaning.example', null, null, null, true, false, 63, 4.8, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-05-12 07:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'James L.', 'sample-papamoahomecleaning-0'),
  ('2025-12-03 07:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Mele F.', 'sample-papamoahomecleaning-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Mount Office Cleaning Co', 'office cleaning service, commercial cleaning service, establishment', '304 Maunganui Road', null, 'Tauranga', '3175', 'www.mountofficecleaningco.example', 'hello@mountofficecleaningco.example', null, null, null, true, false, 68, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-08-08 09:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Jess B.', 'sample-mountofficecleaningco-0'),
  ('2026-02-08 11:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Chloe D.', 'sample-mountofficecleaningco-1'),
  ('2026-03-29 18:00:00+13', 'Took over our cleaning contract last year. Consistent, well supervised and good communication.', 'Wiremu T.', 'sample-mountofficecleaningco-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Clean Slate Services Tauranga', 'commercial cleaning service, house cleaning service, establishment', '375 Welcome Bay Road', null, 'Tauranga', '3112', 'www.cleanslateservicestauranga.example', 'hello@cleanslateservicestauranga.example', null, null, null, true, false, 47, 4.0, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-01-17 01:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Raj P.', 'sample-cleanslateservicestauranga-0'),
  ('2025-12-26 08:00:00+13', 'Took over our cleaning contract last year. Consistent, well supervised and good communication.', 'Anika S.', 'sample-cleanslateservicestauranga-1'),
  ('2025-12-31 02:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Emma G.', 'sample-cleanslateservicestauranga-2'),
  ('2026-04-18 13:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Raj P.', 'sample-cleanslateservicestauranga-3')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Tidy Tūī Cleaning Tauranga', 'house cleaning service', '337 Devonport Road', null, 'Tauranga', '3175', 'www.tidytuicleaningtauranga.example', 'hello@tidytuicleaningtauranga.example', null, null, null, true, false, 96, 4.7, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-01-08 02:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Hemi W.', 'sample-tidytuicleaningtauranga-0'),
  ('2025-12-27 01:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Kate N.', 'sample-tidytuicleaningtauranga-1'),
  ('2026-01-23 04:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Liam O.', 'sample-tidytuicleaningtauranga-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Matakana End of Tenancy Cleans', 'house cleaning service, carpet cleaner', '272 Cameron Road', null, 'Tauranga', '3175', 'www.matakanaendoftenancycleans.example', 'hello@matakanaendoftenancycleans.example', null, null, null, true, false, 64, 4.8, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-09-20 03:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Sione V.', 'sample-matakanaendoftenancycleans-0'),
  ('2026-04-20 12:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Wiremu T.', 'sample-matakanaendoftenancycleans-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Bay of Plenty Pressure Washing', 'pressure washing service, window cleaning service', '23 Chapel Street', null, 'Tauranga', '3112', 'www.bayofplentypressurewashing.example', 'hello@bayofplentypressurewashing.example', null, null, null, true, false, 40, 4.8, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-11-13 21:00:00+13', 'Our driveway and deck look years younger. Careful around the garden too.', 'James L.', 'sample-bayofplentypressurewashing-0'),
  ('2026-06-06 20:00:00+13', 'Friendly team, quick job and no streaks. Booked them for every season now.', 'Ben T.', 'sample-bayofplentypressurewashing-1'),
  ('2026-09-02 00:00:00+13', 'Washed the house exterior before we sold. Made a real difference to the photos.', 'Aroha P.', 'sample-bayofplentypressurewashing-2'),
  ('2026-07-12 15:00:00+13', 'Windows are spotless inside and out, including the hard-to-reach upstairs ones.', 'Aroha P.', 'sample-bayofplentypressurewashing-3')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Papamoa Upholstery and Carpet', 'upholstery cleaning service, carpet cleaning service', '34 Welcome Bay Road', null, 'Tauranga', '3116', 'www.papamoaupholsteryandcarpet.example', 'hello@papamoaupholsteryandcarpet.example', null, null, null, true, false, 109, 4.6, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-10-15 14:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'Sione V.', 'sample-papamoaupholsteryandcarpet-0'),
  ('2026-10-27 17:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Emma G.', 'sample-papamoaupholsteryandcarpet-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Kōwhai Clean Co Tauranga', 'house cleaning service, window cleaning service', '18 Cameron Road', null, 'Tauranga', '3110', 'www.kowhaicleancotauranga.example', 'hello@kowhaicleancotauranga.example', null, null, null, true, false, 52, 4.8, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-03-09 11:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Hannah W.', 'sample-kowhaicleancotauranga-0'),
  ('2026-07-08 20:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Hemi W.', 'sample-kowhaicleancotauranga-1'),
  ('2026-06-11 20:00:00+13', 'Windows are spotless inside and out, including the hard-to-reach upstairs ones.', 'Aroha P.', 'sample-kowhaicleancotauranga-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Coastal Pressure Washing', 'pressure washing service, window cleaning service', '419 Welcome Bay Road', null, 'Tauranga', '3116', 'www.coastalpressurewashing.example', 'hello@coastalpressurewashing.example', null, null, null, true, false, 39, 4.0, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-09-03 07:00:00+13', 'Windows are spotless inside and out, including the hard-to-reach upstairs ones.', 'Tama R.', 'sample-coastalpressurewashing-0'),
  ('2026-02-04 06:00:00+13', 'Washed the house exterior before we sold. Made a real difference to the photos.', 'Emma G.', 'sample-coastalpressurewashing-1'),
  ('2026-04-13 00:00:00+13', 'Our driveway and deck look years younger. Careful around the garden too.', 'Liam O.', 'sample-coastalpressurewashing-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Fresh Fern Cleaning Tauranga', 'house cleaning service, carpet cleaner', '359 Fifteenth Avenue', null, 'Tauranga', '3118', 'www.freshferncleaningtauranga.example', 'hello@freshferncleaningtauranga.example', null, null, null, true, true, 120, 4.0, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-08-05 01:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Hemi W.', 'sample-freshferncleaningtauranga-0'),
  ('2026-06-25 16:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Raj P.', 'sample-freshferncleaningtauranga-1'),
  ('2026-10-30 22:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Raj P.', 'sample-freshferncleaningtauranga-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Coastal Home Cleaning', 'house cleaning service, carpet cleaner', '187 Devonport Road', null, 'Tauranga', '3110', 'www.coastalhomecleaning.example', 'hello@coastalhomecleaning.example', null, null, null, true, false, 10, 4.8, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-03-07 08:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Emma G.', 'sample-coastalhomecleaning-0'),
  ('2026-07-09 17:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Liam O.', 'sample-coastalhomecleaning-1'),
  ('2026-10-31 12:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Sione V.', 'sample-coastalhomecleaning-2')
) as v(ts, txt, author, rid);

-- Dunedin: 15 businesses, 3 sponsored
with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Southern Window Cleaning', 'window cleaning service, pressure washing service', '348 Stuart Street', null, 'Dunedin', '9011', 'www.southernwindowcleaning.example', 'hello@southernwindowcleaning.example', null, null, null, true, false, 24, 4.9, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-10-25 17:00:00+13', 'Friendly team, quick job and no streaks. Booked them for every season now.', 'Hannah W.', 'sample-southernwindowcleaning-0'),
  ('2026-07-20 20:00:00+13', 'Windows are spotless inside and out, including the hard-to-reach upstairs ones.', 'Ben T.', 'sample-southernwindowcleaning-1'),
  ('2026-03-04 05:00:00+13', 'Washed the house exterior before we sold. Made a real difference to the photos.', 'James L.', 'sample-southernwindowcleaning-2'),
  ('2026-02-22 13:00:00+13', 'Our driveway and deck look years younger. Careful around the garden too.', 'Jess B.', 'sample-southernwindowcleaning-3')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Peninsula Commercial Cleaners', 'commercial cleaning service, office cleaning service, establishment', '327 Great King Street', null, 'Dunedin', '9016', 'www.peninsulacommercialcleaners.example', 'hello@peninsulacommercialcleaners.example', null, null, null, true, false, 80, 4.0, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-02-23 12:00:00+13', 'Took over our cleaning contract last year. Consistent, well supervised and good communication.', 'Kate N.', 'sample-peninsulacommercialcleaners-0'),
  ('2026-05-03 19:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Sione V.', 'sample-peninsulacommercialcleaners-1'),
  ('2025-11-20 05:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Mele F.', 'sample-peninsulacommercialcleaners-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Southern Commercial Cleaners', 'commercial cleaning service, office cleaning service, establishment', '80 Princes Street', null, 'Dunedin', '9011', 'www.southerncommercialcleaners.example', 'hello@southerncommercialcleaners.example', null, null, null, true, true, 6, 4.6, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-05-17 17:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Liam O.', 'sample-southerncommercialcleaners-0'),
  ('2026-04-02 06:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Hannah W.', 'sample-southerncommercialcleaners-1'),
  ('2025-11-22 04:00:00+13', 'Took over our cleaning contract last year. Consistent, well supervised and good communication.', 'Mele F.', 'sample-southerncommercialcleaners-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Crystal Clear Windows Dunedin', 'window cleaning service', '122 Great King Street', null, 'Dunedin', '9012', 'www.crystalclearwindowsdunedin.example', 'hello@crystalclearwindowsdunedin.example', null, null, null, true, false, 58, 4.5, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-05-29 17:00:00+13', 'Friendly team, quick job and no streaks. Booked them for every season now.', 'Mele F.', 'sample-crystalclearwindowsdunedin-0'),
  ('2026-03-02 16:00:00+13', 'Windows are spotless inside and out, including the hard-to-reach upstairs ones.', 'James L.', 'sample-crystalclearwindowsdunedin-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Edinburgh of the South Commercial Cleaners', 'commercial cleaning service, office cleaning service, establishment', '456 Kaikorai Valley Road', null, 'Dunedin', '9016', 'www.edinburghofthesouthcommercialcleaners.example', 'hello@edinburghofthesouthcommercialcleaners.example', null, null, null, true, false, 128, 4.0, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-01-06 13:00:00+13', 'Did the builders clean on our new fit-out at short notice. Ready for opening day.', 'Chloe D.', 'sample-edinburghofthesouthcommercialcleaners-0'),
  ('2026-09-10 00:00:00+13', 'Took over our cleaning contract last year. Consistent, well supervised and good communication.', 'Kate N.', 'sample-edinburghofthesouthcommercialcleaners-1'),
  ('2026-08-21 08:00:00+13', 'They clean our office every evening and we never have to chase anything. Highly recommend.', 'Kate N.', 'sample-edinburghofthesouthcommercialcleaners-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Ōtepoti Pressure Washing', 'pressure washing service, window cleaning service', '99 George Street', null, 'Dunedin', '9012', 'www.otepotipressurewashing.example', 'hello@otepotipressurewashing.example', null, null, null, true, false, 95, 4.3, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-08-18 03:00:00+13', 'Friendly team, quick job and no streaks. Booked them for every season now.', 'Ben T.', 'sample-otepotipressurewashing-0'),
  ('2026-08-05 18:00:00+13', 'Washed the house exterior before we sold. Made a real difference to the photos.', 'James L.', 'sample-otepotipressurewashing-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Move Out Masters Dunedin', 'house cleaning service, carpet cleaner', '3 Stuart Street', null, 'Dunedin', '9012', 'www.moveoutmastersdunedin.example', 'hello@moveoutmastersdunedin.example', null, null, null, true, false, 64, 4.3, false, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-05-06 03:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Sarah M.', 'sample-moveoutmastersdunedin-0'),
  ('2026-09-08 15:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Anika S.', 'sample-moveoutmastersdunedin-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Octagon Spotless Homes', 'house cleaning service', '260 Princes Street', null, 'Dunedin', '9013', 'www.octagonspotlesshomes.example', 'hello@octagonspotlesshomes.example', null, null, null, true, false, 75, 5.0, false, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-05-19 01:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Emma G.', 'sample-octagonspotlesshomes-0'),
  ('2026-01-26 17:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Sarah M.', 'sample-octagonspotlesshomes-1'),
  ('2026-04-15 14:00:00+13', 'Turned up on time, did a thorough job on the whole house and left everything spotless. Would book again.', 'Sione V.', 'sample-octagonspotlesshomes-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Edinburgh of the South Upholstery and Carpet', 'upholstery cleaning service, carpet cleaning service', '138 Highgate', null, 'Dunedin', '9010', 'www.edinburghofthesouthupholsteryandcarpet.example', 'hello@edinburghofthesouthupholsteryandcarpet.example', null, null, null, true, false, 133, 4.7, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-11-26 19:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Liam O.', 'sample-edinburghofthesouthupholsteryandcarpet-0'),
  ('2026-09-19 09:00:00+13', 'Got a red wine stain out that I thought was permanent. Very happy.', 'Mele F.', 'sample-edinburghofthesouthupholsteryandcarpet-1'),
  ('2026-01-25 22:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'Wiremu T.', 'sample-edinburghofthesouthupholsteryandcarpet-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Southern Upholstery and Carpet', 'upholstery cleaning service, carpet cleaning service', '479 Stuart Street', null, 'Dunedin', '9011', 'www.southernupholsteryandcarpet.example', 'hello@southernupholsteryandcarpet.example', null, null, null, true, true, 20, 4.5, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-08-16 05:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Ben T.', 'sample-southernupholsteryandcarpet-0'),
  ('2026-02-04 17:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'Anika S.', 'sample-southernupholsteryandcarpet-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Otago Home Cleaning', 'house cleaning service, carpet cleaner', '121 Kaikorai Valley Road', null, 'Dunedin', '9012', 'www.otagohomecleaning.example', 'hello@otagohomecleaning.example', null, null, null, true, false, 55, 4.0, false, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-06-19 09:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Jess B.', 'sample-otagohomecleaning-0'),
  ('2026-08-07 12:00:00+13', 'Got a red wine stain out that I thought was permanent. Very happy.', 'Jess B.', 'sample-otagohomecleaning-1'),
  ('2026-10-02 18:00:00+13', 'Oven and bathrooms came up like new. Fair price and easy to book.', 'Kate N.', 'sample-otagohomecleaning-2'),
  ('2026-04-21 21:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'Mele F.', 'sample-otagohomecleaning-3')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Octagon Upholstery and Carpet', 'upholstery cleaning service, carpet cleaning service', '468 George Street', null, 'Dunedin', '9012', 'www.octagonupholsteryandcarpet.example', 'hello@octagonupholsteryandcarpet.example', null, null, null, true, false, 125, 4.6, false, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2025-11-15 08:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Olivia C.', 'sample-octagonupholsteryandcarpet-0'),
  ('2026-04-22 03:00:00+13', 'Carpets look brand new after years of kids and a dog. Dried quickly too.', 'James L.', 'sample-octagonupholsteryandcarpet-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Octagon Home Cleaning', 'house cleaning service, carpet cleaner', '434 Andersons Bay Road', null, 'Dunedin', '9013', 'www.octagonhomecleaning.example', 'hello@octagonhomecleaning.example', null, null, null, true, false, 32, 4.3, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-11-25 16:00:00+13', 'Cleaned our couch and two rugs. Professional, careful and good value.', 'Olivia C.', 'sample-octagonhomecleaning-0'),
  ('2026-03-02 11:00:00+13', 'Great end-of-tenancy clean. The property manager signed off first time and we got our full bond back.', 'Hemi W.', 'sample-octagonhomecleaning-1'),
  ('2026-09-03 08:00:00+13', 'We use them every fortnight now. Reliable, friendly and they remember the little things.', 'Hannah W.', 'sample-octagonhomecleaning-2')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Blue Sky Washdowns Dunedin', 'pressure washing service', '342 Highgate', null, 'Dunedin', '9011', 'www.blueskywashdownsdunedin.example', 'hello@blueskywashdownsdunedin.example', null, null, null, true, true, 37, 4.0, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-08-01 12:00:00+13', 'Washed the house exterior before we sold. Made a real difference to the photos.', 'James L.', 'sample-blueskywashdownsdunedin-0'),
  ('2026-01-22 22:00:00+13', 'Our driveway and deck look years younger. Careful around the garden too.', 'Mele F.', 'sample-blueskywashdownsdunedin-1')
) as v(ts, txt, author, rid);

with l as (
  insert into fpc_listings (name, types, address_1, address_2, city, zip, website, email_1, email_2, phone_1, phone_2, is_active, is_featured, review_count, rating_ave, area_service, image_path)
  values ('Ōtepoti Window Cleaning', 'window cleaning service, pressure washing service', '318 Kaikorai Valley Road', null, 'Dunedin', '9012', 'www.otepotiwindowcleaning.example', 'hello@otepotiwindowcleaning.example', null, null, null, true, false, 23, 4.3, true, null)
  returning id
)
insert into fpc_reviews (listing_id, review_timestamp, review_text, author_title, review_id)
select l.id, v.ts::timestamptz, v.txt, v.author, v.rid from l, (values
  ('2026-04-09 06:00:00+13', 'Our driveway and deck look years younger. Careful around the garden too.', 'Aroha P.', 'sample-otepotiwindowcleaning-0'),
  ('2026-04-22 13:00:00+13', 'Washed the house exterior before we sold. Made a real difference to the photos.', 'Mele F.', 'sample-otepotiwindowcleaning-1')
) as v(ts, txt, author, rid);

commit;
