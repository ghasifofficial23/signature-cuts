const https = require('https');
const token = process.env.SUPABASE_TOKEN;
const projectRef = process.env.SUPABASE_PROJECT_REF;

const sql = `
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS clients CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS barbers CASCADE;

CREATE TABLE appointments (
    id TEXT PRIMARY KEY, client TEXT, phone TEXT, service TEXT, barber TEXT,
    date TEXT, time TEXT, amount TEXT, status TEXT, notes TEXT
);

CREATE TABLE clients (
    id TEXT PRIMARY KEY, name TEXT, phone TEXT, email TEXT, type TEXT,
    "favService" TEXT, "prefBarber" TEXT, visits INTEGER DEFAULT 0,
    "lastVisit" TEXT, "totalSpent" INTEGER DEFAULT 0, notes TEXT
);

CREATE TABLE services (
    id TEXT PRIMARY KEY, name TEXT, cat TEXT, price INTEGER, duration INTEGER,
    description TEXT, features JSONB DEFAULT '[]', active BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 1
);

CREATE TABLE barbers (
    id TEXT PRIMARY KEY, name TEXT, nickname TEXT, role TEXT, experience INTEGER,
    phone TEXT, specs JSONB DEFAULT '[]', quote TEXT,
    status TEXT DEFAULT 'active', rating NUMERIC DEFAULT 4.8, clients_count INTEGER DEFAULT 0
);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE barbers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon_all_appointments" ON appointments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_clients" ON clients FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_services" ON services FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_barbers" ON barbers FOR ALL USING (true) WITH CHECK (true);

GRANT ALL ON appointments TO anon;
GRANT ALL ON clients TO anon;
GRANT ALL ON services TO anon;
GRANT ALL ON barbers TO anon;
`;

const data = JSON.stringify({ query: sql });
const options = {
  hostname: 'api.supabase.com', port: 443,
  path: '/v1/projects/' + projectRef + '/database/query',
  method: 'POST',
  headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }
};
const req = https.request(options, (res) => {
  let r = ''; res.on('data', c => r += c);
  res.on('end', () => console.log('Status:', res.statusCode, 'Body:', r));
});
req.on('error', e => console.error(e));
req.write(data); req.end();
