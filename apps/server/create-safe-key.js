import crypto from 'crypto';

const encryptionKey = crypto.randomBytes(32).toString('hex'); // 256-bit key
const hmacKey = crypto.randomBytes(32).toString('hex');

console.log(encryptionKey, 'encryptionKey');
console.log(hmacKey, 'hmacKey');
