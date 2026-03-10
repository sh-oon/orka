import pkg from 'bonjour-service';
const { Bonjour } = pkg;

const bonjour = new Bonjour();

bonjour.publish({
  name: 'Orka Server',
  type: 'orka',
  port: 80,
  txt: { version: '1.0.0' },
});

console.log('[mDNS] Advertising Orka Server on _orka._tcp, port 80');

process.on('SIGTERM', () => {
  bonjour.unpublishAll();
  bonjour.destroy();
  process.exit(0);
});
