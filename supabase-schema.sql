-- ============================================================
-- BloodBridge — Supabase Schema + Seed Data
-- Paste this into Supabase SQL Editor and run
-- ============================================================

-- ── Tables ──

CREATE TABLE IF NOT EXISTS hospitals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    registration_id TEXT,
    address TEXT,
    contact TEXT,
    email TEXT,
    license_number TEXT,
    specialization TEXT DEFAULT 'General Hospital',
    lat DOUBLE PRECISION DEFAULT 12.97,
    lng DOUBLE PRECISION DEFAULT 77.60,
    nearest_blood_bank_id UUID,
    is_verified BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS blood_banks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    registration_id TEXT,
    address TEXT,
    contact TEXT,
    email TEXT,
    license_number TEXT,
    operating_hours TEXT DEFAULT '24/7 Service',
    services_offered TEXT[] DEFAULT '{}',
    lat DOUBLE PRECISION DEFAULT 12.97,
    lng DOUBLE PRECISION DEFAULT 77.60,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    blood_bank_id UUID REFERENCES blood_banks(id) ON DELETE CASCADE,
    blood_group TEXT NOT NULL,
    units INTEGER DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(blood_bank_id, blood_group)
);

CREATE TABLE IF NOT EXISTS donors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    blood_group TEXT NOT NULL,
    hemoglobin DOUBLE PRECISION DEFAULT 14.0,
    age INTEGER DEFAULT 25,
    weight INTEGER DEFAULT 65,
    height INTEGER DEFAULT 170,
    address TEXT,
    city TEXT DEFAULT 'Bengaluru',
    state TEXT DEFAULT 'Karnataka',
    pincode TEXT,
    lat DOUBLE PRECISION,
    lng DOUBLE PRECISION,
    last_donation_date DATE,
    medical_conditions TEXT DEFAULT 'None',
    aadhaar_number TEXT,
    occupation TEXT,
    organization TEXT,
    marital_status TEXT,
    is_available BOOLEAN DEFAULT true,
    total_donations INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_code TEXT NOT NULL,
    hospital_id UUID REFERENCES hospitals(id) ON DELETE SET NULL,
    hospital_name TEXT,
    blood_bank_id UUID REFERENCES blood_banks(id) ON DELETE SET NULL,
    blood_bank_name TEXT,
    blood_group TEXT NOT NULL,
    units_required INTEGER DEFAULT 1,
    urgency TEXT DEFAULT 'medium',
    status TEXT DEFAULT 'pending',
    reject_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID REFERENCES requests(id) ON DELETE SET NULL,
    blood_bank_id UUID REFERENCES blood_banks(id) ON DELETE SET NULL,
    donor_id UUID REFERENCES donors(id) ON DELETE SET NULL,
    blood_group TEXT,
    hospital_name TEXT,
    blood_bank_name TEXT,
    units_required INTEGER DEFAULT 1,
    urgency TEXT DEFAULT 'medium',
    request_code TEXT,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- ── Enable Realtime ──
ALTER PUBLICATION supabase_realtime ADD TABLE requests;
ALTER PUBLICATION supabase_realtime ADD TABLE inventory;
ALTER PUBLICATION supabase_realtime ADD TABLE alerts;

-- ── Disable RLS (demo mode) ──
ALTER TABLE hospitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_banks ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE donors ENABLE ROW LEVEL SECURITY;
ALTER TABLE requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all" ON hospitals FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON blood_banks FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON inventory FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON donors FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON requests FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON alerts FOR ALL USING (true) WITH CHECK (true);

-- ============================================================
-- SEED DATA (all UUIDs use valid hex only)
-- ============================================================

-- Blood Banks
INSERT INTO blood_banks (id, name, registration_id, address, contact, email, license_number, operating_hours, services_offered, lat, lng) VALUES
('aa000001-0000-4000-a000-000000000001', 'Rotary TTK Blood Bank', 'KA-BLR-BB-2015-001', 'New Thippasandra Main Road, HAL 3rd Stage, Bengaluru 560075', '+91 80 2529 3466', 'info@rotaryttkbloodbank.com', 'BLD/KA/2015/001', '24/7 Service', ARRAY['Whole Blood','Platelets','Plasma','Red Cells'], 12.9610, 77.6503),
('aa000002-0000-4000-a000-000000000002', 'Karnataka Red Cross Blood Bank', 'KA-BLR-BB-2016-002', '1/1 KSFC Building, Thimmaiah Road, Vasantha Nagar, Bengaluru 560052', '+91 80 2226 4505', 'info@karnatakarbc.org', 'BLD/KA/2016/002', '24/7 Service', ARRAY['Whole Blood','Platelets','Plasma'], 12.9898, 77.5928),
('aa000003-0000-4000-a000-000000000003', 'Jeeva Voluntary Blood Bank', 'KA-BLR-BB-2017-003', '7, 2nd Main, Chamarajapet, Bengaluru 560018', '+91 80 2667 1234', 'info@jeevabank.org', 'BLD/KA/2017/003', '24/7 Service', ARRAY['Whole Blood','Red Cells'], 12.9596, 77.5698),
('aa000004-0000-4000-a000-000000000004', 'Lions Club Blood Bank', 'KA-BLR-BB-2018-004', 'No. 45, Millers Road, Vasanth Nagar, Bengaluru 560052', '+91 80 2225 4567', 'info@lionsbloodbank.org', 'BLD/KA/2018/004', '10 AM - 8 PM', ARRAY['Whole Blood','Plasma'], 12.9870, 77.5860),
('aa000005-0000-4000-a000-000000000005', 'Bangalore Baptist Blood Bank', 'KA-BLR-BB-2019-005', 'Bellary Road, Hebbal, Bengaluru 560024', '+91 80 2234 5678', 'info@baptistbloodbank.org', 'BLD/KA/2019/005', '24/7 Service', ARRAY['Whole Blood','Platelets','Red Cells'], 13.0350, 77.5965);

-- Hospitals
INSERT INTO hospitals (id, name, registration_id, address, contact, email, license_number, specialization, lat, lng, nearest_blood_bank_id) VALUES
('bb000001-0000-4000-a000-000000000001', 'Fortis Hospital', 'KA-BLR-H-2016-0312', '154/9, Bannerghatta Road, Opposite IIM-B, Bengaluru 560076', '+91 80 6621 4444', 'info@fortishospital.com', 'HOS/KA/2016/312', 'Super Specialty', 12.8901, 77.5973, 'aa000001-0000-4000-a000-000000000001'),
('bb000002-0000-4000-a000-000000000002', 'Manipal Hospital', 'KA-BLR-H-2016-0313', '98, HAL Old Airport Road, Kodihalli, Bengaluru 560017', '+91 80 2502 4444', 'info@manipalhospital.com', 'HOS/KA/2016/313', 'Multi Specialty', 12.9616, 77.6484, 'aa000001-0000-4000-a000-000000000001'),
('bb000003-0000-4000-a000-000000000003', 'Apollo Hospital', 'KA-BLR-H-2017-0415', '154/11, Bannerghatta Road, Panduranga Nagar, Bengaluru 560076', '+91 80 2630 4050', 'info@apollohospital.com', 'HOS/KA/2017/415', 'Multi Specialty', 12.8890, 77.5968, 'aa000001-0000-4000-a000-000000000001'),
('bb000004-0000-4000-a000-000000000004', 'Sakra World Hospital', 'KA-BLR-H-2018-0520', 'Outer Ring Road, Bellandur, Bengaluru 560103', '+91 80 4969 4969', 'info@sakraworldhospital.com', 'HOS/KA/2018/520', 'Multi Specialty', 12.9256, 77.6781, 'aa000001-0000-4000-a000-000000000001'),
('bb000005-0000-4000-a000-000000000005', 'Bangalore Baptist Hospital', 'KA-BLR-H-2015-0210', 'Bellary Road, Hebbal, Bengaluru 560024', '+91 80 2204 0700', 'info@baptisthospital.com', 'HOS/KA/2015/210', 'General Hospital', 13.0358, 77.5970, 'aa000002-0000-4000-a000-000000000002');

-- Inventory (8 blood groups x 5 banks = 40 rows)
INSERT INTO inventory (blood_bank_id, blood_group, units) VALUES
('aa000001-0000-4000-a000-000000000001','A+',16),('aa000001-0000-4000-a000-000000000001','A-',2),('aa000001-0000-4000-a000-000000000001','B+',10),('aa000001-0000-4000-a000-000000000001','B-',2),('aa000001-0000-4000-a000-000000000001','AB+',6),('aa000001-0000-4000-a000-000000000001','AB-',4),('aa000001-0000-4000-a000-000000000001','O+',13),('aa000001-0000-4000-a000-000000000001','O-',11),
('aa000002-0000-4000-a000-000000000002','A+',12),('aa000002-0000-4000-a000-000000000002','A-',3),('aa000002-0000-4000-a000-000000000002','B+',8),('aa000002-0000-4000-a000-000000000002','B-',1),('aa000002-0000-4000-a000-000000000002','AB+',5),('aa000002-0000-4000-a000-000000000002','AB-',2),('aa000002-0000-4000-a000-000000000002','O+',15),('aa000002-0000-4000-a000-000000000002','O-',9),
('aa000003-0000-4000-a000-000000000003','A+',9),('aa000003-0000-4000-a000-000000000003','A-',1),('aa000003-0000-4000-a000-000000000003','B+',7),('aa000003-0000-4000-a000-000000000003','B-',3),('aa000003-0000-4000-a000-000000000003','AB+',4),('aa000003-0000-4000-a000-000000000003','AB-',1),('aa000003-0000-4000-a000-000000000003','O+',11),('aa000003-0000-4000-a000-000000000003','O-',6),
('aa000004-0000-4000-a000-000000000004','A+',14),('aa000004-0000-4000-a000-000000000004','A-',4),('aa000004-0000-4000-a000-000000000004','B+',11),('aa000004-0000-4000-a000-000000000004','B-',5),('aa000004-0000-4000-a000-000000000004','AB+',7),('aa000004-0000-4000-a000-000000000004','AB-',3),('aa000004-0000-4000-a000-000000000004','O+',10),('aa000004-0000-4000-a000-000000000004','O-',8),
('aa000005-0000-4000-a000-000000000005','A+',8),('aa000005-0000-4000-a000-000000000005','A-',2),('aa000005-0000-4000-a000-000000000005','B+',6),('aa000005-0000-4000-a000-000000000005','B-',0),('aa000005-0000-4000-a000-000000000005','AB+',3),('aa000005-0000-4000-a000-000000000005','AB-',1),('aa000005-0000-4000-a000-000000000005','O+',12),('aa000005-0000-4000-a000-000000000005','O-',7);

-- Donors
INSERT INTO donors (id, full_name, phone, email, blood_group, hemoglobin, age, weight, height, address, city, pincode, lat, lng, last_donation_date, medical_conditions, occupation, organization, marital_status, is_available, total_donations) VALUES
('cc000001-0000-4000-a000-000000000001','Arjun Mehta','+91 98765 43210','arjun.mehta@email.com','B+',14.2,28,72,175,'100, Sample Street, Bengaluru','Bengaluru','560017',12.9650,77.6450,CURRENT_DATE - 120,'None','Engineer','TCS','Single',true,6),
('cc000002-0000-4000-a000-000000000002','Priya Sharma','+91 98765 43211','priya.sharma@email.com','O+',13.5,32,58,162,'101, Sample Street, Bengaluru','Bengaluru','560017',12.9550,77.6380,CURRENT_DATE - 45,'None','Doctor','Apollo','Married',true,3),
('cc000003-0000-4000-a000-000000000003','Vikram Reddy','+91 98765 43212','vikram.reddy@email.com','A+',15.0,25,80,180,'102, Sample Street, Bengaluru','Bengaluru','560017',12.9700,77.6550,CURRENT_DATE - 200,'None','Designer','Infosys','Single',true,8),
('cc000004-0000-4000-a000-000000000004','Sneha Patel','+91 98765 43213','sneha.patel@email.com','AB-',12.8,30,55,158,'103, Sample Street, Bengaluru','Bengaluru','560017',12.9850,77.5880,CURRENT_DATE - 95,'None','Teacher','DPS','Married',true,2),
('cc000005-0000-4000-a000-000000000005','Rahul Kumar','+91 98765 43214','rahul.kumar@email.com','O-',14.8,27,75,178,'104, Sample Street, Bengaluru','Bengaluru','560017',12.9500,77.5750,CURRENT_DATE - 30,'None','Analyst','Wipro','Single',true,4),
('cc000006-0000-4000-a000-000000000006','Anjali Nair','+91 98765 43215','anjali.nair@email.com','A-',13.2,35,62,165,'105, Sample Street, Bengaluru','Bengaluru','560017',12.9950,77.5980,CURRENT_DATE - 180,'None','Nurse','Manipal','Married',true,5),
('cc000007-0000-4000-a000-000000000007','Karthik Iyer','+91 98765 43216','karthik.iyer@email.com','B-',14.5,29,78,182,'106, Sample Street, Bengaluru','Bengaluru','560017',12.9630,77.5650,CURRENT_DATE - 60,'None','Developer','Google','Single',true,1),
('cc000008-0000-4000-a000-000000000008','Deepa Rao','+91 98765 43217','deepa.rao@email.com','AB+',13.9,31,60,160,'107, Sample Street, Bengaluru','Bengaluru','560017',12.9300,77.6700,CURRENT_DATE - 150,'None','Manager','Amazon','Single',true,7),
('cc000009-0000-4000-a000-000000000009','Suresh Gowda','+91 98765 43218','suresh.gowda@email.com','O+',15.2,26,82,176,'108, Sample Street, Bengaluru','Bengaluru','560017',13.0300,77.5920,CURRENT_DATE - 10,'None','Student','IISc','Single',true,2),
('cc000010-0000-4000-a000-000000000010','Meera Joshi','+91 98765 43219','meera.joshi@email.com','A+',14.0,33,65,168,'109, Sample Street, Bengaluru','Bengaluru','560017',12.8950,77.6000,CURRENT_DATE - 250,'None','Consultant','Deloitte','Married',true,9);

-- Requests
INSERT INTO requests (id, request_code, hospital_id, hospital_name, blood_bank_id, blood_bank_name, blood_group, units_required, urgency, status, created_at) VALUES
('dd000001-0000-4000-a000-000000000001','REQ-2025-1001','bb000001-0000-4000-a000-000000000001','City Care Hospital','aa000001-0000-4000-a000-000000000001','Rotary TTK Blood Bank','A+',2,'high','pending',now() - interval '0 days'),
('dd000002-0000-4000-a000-000000000002','REQ-2025-1002','bb000002-0000-4000-a000-000000000002','Metro Hospital','aa000002-0000-4000-a000-000000000002','Karnataka Red Cross Blood Bank','A-',1,'medium','approved',now() - interval '1 day'),
('dd000003-0000-4000-a000-000000000003','REQ-2025-1003','bb000003-0000-4000-a000-000000000003','Life Line Hospital','aa000003-0000-4000-a000-000000000003','Jeeva Voluntary Blood Bank','B+',3,'low','completed',now() - interval '2 days'),
('dd000004-0000-4000-a000-000000000004','REQ-2025-1004','bb000004-0000-4000-a000-000000000004','Sunrise Hospital','aa000001-0000-4000-a000-000000000001','Rotary TTK Blood Bank','B-',2,'critical','pending',now() - interval '3 days'),
('dd000005-0000-4000-a000-000000000005','REQ-2025-1005','bb000005-0000-4000-a000-000000000005','Hope Hospital','aa000002-0000-4000-a000-000000000002','Karnataka Red Cross Blood Bank','AB+',1,'medium','completed',now() - interval '4 days'),
('dd000006-0000-4000-a000-000000000006','REQ-2025-1006','bb000001-0000-4000-a000-000000000001','City Care Hospital','aa000003-0000-4000-a000-000000000003','Jeeva Voluntary Blood Bank','AB-',3,'high','approved',now() - interval '5 days'),
('dd000007-0000-4000-a000-000000000007','REQ-2025-1007','bb000002-0000-4000-a000-000000000002','Metro Hospital','aa000001-0000-4000-a000-000000000001','Rotary TTK Blood Bank','O+',2,'low','pending',now() - interval '6 days'),
('dd000008-0000-4000-a000-000000000008','REQ-2025-1008','bb000003-0000-4000-a000-000000000003','Life Line Hospital','aa000002-0000-4000-a000-000000000002','Karnataka Red Cross Blood Bank','O-',1,'medium','completed',now() - interval '7 days');

-- Alerts
INSERT INTO alerts (request_id, blood_bank_id, donor_id, blood_group, hospital_name, blood_bank_name, units_required, urgency, request_code, status) VALUES
('dd000001-0000-4000-a000-000000000001','aa000001-0000-4000-a000-000000000001','cc000003-0000-4000-a000-000000000003','A+','City Care Hospital','Rotary TTK Blood Bank',2,'high','REQ-2025-1001','pending'),
('dd000004-0000-4000-a000-000000000004','aa000001-0000-4000-a000-000000000001','cc000007-0000-4000-a000-000000000007','B-','Sunrise Hospital','Rotary TTK Blood Bank',2,'critical','REQ-2025-1004','pending'),
('dd000007-0000-4000-a000-000000000007','aa000001-0000-4000-a000-000000000001','cc000002-0000-4000-a000-000000000002','O+','Metro Hospital','Rotary TTK Blood Bank',2,'low','REQ-2025-1007','pending');
