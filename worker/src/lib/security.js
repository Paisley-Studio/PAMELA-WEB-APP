// Site security switches (settings/security), set by administrators in Admin → Site security.
//   setupDisabled         /setup (create the first administrator) is switched off
//   registrationDisabled  new client portals can no longer be created at /register
export async function securitySettings(db) {
  const s = await db.get('settings/security').catch(() => null);
  return { setupDisabled: s?.setupDisabled === true, registrationDisabled: s?.registrationDisabled === true };
}
