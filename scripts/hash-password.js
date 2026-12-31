// Usage: npm run hash-password -- "your staff password"
// Paste the printed hash into STAFF_PASSWORD_HASH.
import bcrypt from 'bcryptjs';

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error('Pass a password of at least 10 characters.');
  process.exit(1);
}
console.log(bcrypt.hashSync(password, 12));
