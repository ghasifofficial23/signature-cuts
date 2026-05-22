const https = require('https');

const token = process.env.SUPABASE_TOKEN;
const projectRef = process.env.SUPABASE_PROJECT_REF;

const sql = `
  CREATE TABLE IF NOT EXISTS appointments (
    id TEXT PRIMARY KEY,
    client TEXT,
    phone TEXT,
    service TEXT,
    barber TEXT,
    date TEXT,
    time TEXT,
    amount TEXT,
    status TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
  );

  CREATE TABLE IF NOT EXISTS clients (
    id TEXT PRIMARY KEY,
    name TEXT,
    phone TEXT,
    email TEXT,
    type TEXT,
    favorite_service TEXT,
    preferred_barber TEXT,
    notes TEXT,
    total_visits INTEGER DEFAULT 0,
    total_spent INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
  );

  CREATE TABLE IF NOT EXISTS services (
    id TEXT PRIMARY KEY,
    name TEXT,
    category TEXT,
    price INTEGER,
    duration INTEGER,
    description TEXT,
    features TEXT,
    active BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS barbers (
    id TEXT PRIMARY KEY,
    name TEXT,
    nickname TEXT,
    role TEXT,
    experience INTEGER,
    phone TEXT,
    status TEXT,
    specialties TEXT,
    quote TEXT
  );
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
    'Content-Length': data.length
  }
};

const req = https.request(options, (res) => {
  let resData = '';
  res.on('data', (chunk) => {
    resData += chunk;
  });
  res.on('end', () => {
    console.log(`Status: ${res.statusCode}`);
    console.log(`Body: ${resData}`);
  });
});

req.on('error', (error) => {
  console.error(error);
});

req.write(data);
req.end();
