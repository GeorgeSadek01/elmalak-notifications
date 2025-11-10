// Setup script to generate password hash and session secret
// Run with: node setup.js YOUR_PASSWORD

const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const password = process.argv[2];

if (!password) {
  console.log('❌ Usage: node setup.js YOUR_PASSWORD');
  process.exit(1);
}

console.log('\n🔐 Generating credentials for El Malak Notification Dashboard\n');

const passwordHash = bcrypt.hashSync(password, 10);
const sessionSecret = crypto.randomBytes(32).toString('hex');

// Also provide a base64-encoded version of the password hash so it can be
// safely stored in environments that treat "$" specially (for example
// some hosting panels or Appwrite). Users can set ADMIN_PASSWORD_HASH_B64
// to this value and the app will decode it at runtime.
const passwordHashB64 = Buffer.from(passwordHash).toString('base64');

console.log('✅ Password Hash (add to ADMIN_PASSWORD_HASH):');
console.log(passwordHash);
console.log('\n✅ Session Secret (add to SESSION_SECRET):');
console.log(sessionSecret);

console.log('\n✅ Password Hash (base64) (add to ADMIN_PASSWORD_HASH_B64):');
console.log(passwordHashB64);

console.log('\n📝 Copy these values to your .env.local file\n');
