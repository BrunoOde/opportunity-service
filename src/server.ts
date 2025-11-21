// New Relic debe ser lo primero que se importa
import "newrelic";

import app from "./app";
import dotenv from "dotenv";
import { DatabaseInitializer } from "./infrastructure/database/sequelize/DatabaseInitializer";

dotenv.config();

const PORT = process.env.API_PORT || 3003;

const startServer = async () => {
  try {
    await DatabaseInitializer.initialize();

    app.listen(PORT, () => {
      console.log(`Opportunity Service operativo en el puerto ${PORT}`);
    });
  } catch (error) {
    console.error("Error al iniciar el Opportunity Service: ", error);
    process.exit(1);
  }
};

startServer();


