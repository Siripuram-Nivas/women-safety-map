INSERT INTO safe_havens (name, type, address, location)
VALUES
  ('Apollo Hospital Hyderabad', 'Hospital', 'Banjara Hills, Hyderabad', ST_SetSRID(ST_MakePoint(78.4450, 17.4139), 4326)::geography),
  ('Apollo Hospital Karimnagar', 'Hospital', 'Saidapur Road, Karimnagar', ST_SetSRID(ST_MakePoint(79.1288, 18.4386), 4326)::geography),
  ('Apollo Hospital Siddipet', 'Hospital', 'National Highway 365, Siddipet', ST_SetSRID(ST_MakePoint(78.8535, 18.1070), 4326)::geography),
  ('Karimnagar City Police Station', 'Police Station', 'Race Course Road, Karimnagar', ST_SetSRID(ST_MakePoint(79.1410, 18.4445), 4326)::geography),
  ('Hyderabad Central Police Station', 'Police Station', 'Abids, Hyderabad', ST_SetSRID(ST_MakePoint(78.4960, 17.3875), 4326)::geography),
  ('Siddipet Police Station', 'Police Station', 'Market Road, Siddipet', ST_SetSRID(ST_MakePoint(78.8520, 18.1080), 4326)::geography),
  ('24x7 Cafe Jubilee Hills', 'Cafe', 'Jubilee Hills Road No. 36, Hyderabad', ST_SetSRID(ST_MakePoint(78.4050, 17.4240), 4326)::geography),
  ('24x7 Cafe Karimnagar', 'Cafe', 'Near Bus Stand, Karimnagar', ST_SetSRID(ST_MakePoint(79.1280, 18.4400), 4326)::geography),
  ('24x7 Cafe Siddipet', 'Cafe', 'Beside District Court, Siddipet', ST_SetSRID(ST_MakePoint(78.8540, 18.1090), 4326)::geography);

INSERT INTO incidents (type, severity, severity_level, description, location_label, location, reported_by)
VALUES
  ('Harassment', 'High', 80, 'Siri reported harassment near the market area in Secunderabad.', 'Hyderabad', ST_SetSRID(ST_MakePoint(78.4890, 17.4365), 4326)::geography, 'Nihitha Sharanya'),
  ('Poor lighting', 'Medium', 55, 'Madhuri observed poor street lighting on the highway between Hyderabad and Karimnagar.', 'Karimnagar', ST_SetSRID(ST_MakePoint(79.1225, 18.4380), 4326)::geography, 'Suvidha'),
  ('Stalking', 'High', 75, 'Hansika reported suspicious following near the bus depot in Siddipet.', 'Siddipet', ST_SetSRID(ST_MakePoint(78.8530, 18.1090), 4326)::geography, 'Harshavardhi'),
  ('Suspicious activity', 'Medium', 55, 'A group of unknown individuals was seen nearby the metro station in Hyderabad.', 'Hyderabad', ST_SetSRID(ST_MakePoint(78.4875, 17.4390), 4326)::geography, 'Siri');
