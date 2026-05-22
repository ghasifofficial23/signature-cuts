const https = require('https');

const token = process.env.SUPABASE_TOKEN;
const projectRef = process.env.SUPABASE_PROJECT_REF;

const sql = `
-- Enable RLS on all tables
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE barbers ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any (to avoid duplicates)
DROP POLICY IF EXISTS "Allow all for anon - appointments" ON appointments;
DROP POLICY IF EXISTS "Allow all for anon - clients" ON clients;
DROP POLICY IF EXISTS "Allow all for anon - services" ON services;
DROP POLICY IF EXISTS "Allow all for anon - barbers" ON barbers;

-- Create open policies for anon key (since this is a private admin dashboard)
CREATE POLICY "Allow all for anon - appointments" ON appointments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon - clients" ON clients FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon - services" ON services FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon - barbers" ON barbers FOR ALL USING (true) WITH CHECK (true);

-- Grant permissions to anon role
GRANT ALL ON appointments TO anon;
GRANT ALL ON clients TO anon;
GRANT ALL ON services TO anon;
GRANT ALL ON barbers TO anon;
`;

const data = JSON.stringify({ query: sql });

const options = {
  hostname: 'api.supabase.com',
  port: 443,
  path: `/v1/projects/${projectRef}/database/query`,
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
};

const req = https.request(options, (res) => {
  let resData = '';
  res.on('data', (chunk) => { resData += chunk; });
  res.on('end', () => {
    console.log(`Status: ${res.statusCode}`);
    console.log(`Body: ${resData}`);
  });
});
req.on('error', (error) => { console.error(error); });
req.write(data);
req.end();
