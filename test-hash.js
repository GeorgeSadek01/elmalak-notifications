// Test password hash verification
const bcrypt = require('bcryptjs');

const password = '5edma1291742';
const hash = '$2b$10$1lR6MWFRisEFs6iHRyEVa.MdaL3TCr0.4yEuG2SSDfdJUGdGrAF12';

console.log('Testing password:', password);
console.log('Against hash:', hash);
console.log('');

bcrypt.compare(password, hash, (err, result) => {
  if (err) {
    console.error('❌ Error:', err);
  } else {
    console.log('✅ Password matches:', result);
  }
});
