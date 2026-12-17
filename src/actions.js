// -----------------------------------------------------------------------------
// Manifest `actions`: buttons of the Configuration screen. The resolved message
// (multi-language) is shown under the button; a thrown error is shown too.
// -----------------------------------------------------------------------------

import { hasCredentials } from './config.js';

export const ACTIONS = {
  async test_connection(gladys, { config, runtime }) {
    if (!hasCredentials(config)) {
      return {
        en: 'Fill in the e-mail and the password of your FranklinWH account first.',
        fr: "Renseignez d'abord l'e-mail et le mot de passe de votre compte FranklinWH.",
        de: 'Geben Sie zuerst E-Mail und Passwort Ihres FranklinWH-Kontos ein.',
        es: 'Primero introduzca el correo y la contraseña de su cuenta FranklinWH.',
      };
    }
    const gateways = await runtime.discover(config);
    const count = gateways.length;
    return {
      en: `Connection OK: ${count} gateway(s) found.`,
      fr: `Connexion réussie : ${count} passerelle(s) trouvée(s).`,
      de: `Verbindung OK: ${count} Gateway(s) gefunden.`,
      es: `Conexión correcta: ${count} pasarela(s) encontrada(s).`,
    };
  },
};
