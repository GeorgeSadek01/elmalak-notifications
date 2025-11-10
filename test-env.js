// Test environment variables
require('dotenv').config({ path: '.env.local' });

console.log('ADMIN_PASSWORD_HASH from env:', process.env.ADMIN_PASSWORD_HASH);
console.log('');
console.log('Expected hash: $2b$10$1lR6MWFRisEFs6iHRyEVa.MdaL3TCr0.4yEuG2SSDfdJUGdGrAF12');
console.log('Match:', process.env.ADMIN_PASSWORD_HASH === '$2b$10$1lR6MWFRisEFs6iHRyEVa.MdaL3TCr0.4yEuG2SSDfdJUGdGrAF12');
