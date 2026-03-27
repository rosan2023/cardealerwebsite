const bcrypt = require('bcryptjs');

async function setup() {
    const hash = await bcrypt.hash('admin123', 10);
    console.log('Generated password hash for admin123:');
    console.log(hash);
    console.log('\nTo reset the admin password, run this SQL:');
    console.log(`UPDATE admins SET password_hash = '${hash}' WHERE username = 'admin';`);
    console.log('\nOr drop and recreate the database:');
    console.log('DROP DATABASE car_dealer;');
    console.log('Then re-run the schema.sql');
}

setup();
