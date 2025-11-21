'use strict'
exports.config = {
  // Nombre de la aplicación en New Relic
  app_name: [process.env.NEW_RELIC_APP_NAME],

  // License key de la cuenta de New Relic que usemos
  license_key: process.env.NEW_RELIC_LICENSE_KEY,

  // Nivel de logging (info, warn, error)
  logging: {
    level: process.env.NEW_RELIC_LOG_LEVEL
  }
}
