import app from "./app.js";
import { config } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { seedAdmin } from "./utils/seedAdmin.js";

const start = async () => {
  try {
    await connectDB();
    await seedAdmin();

    app.listen(config.port, () => {
      console.log(`Inventtra API listening on http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error(`Unable to start Inventtra API: ${error?.message || error}`);
    process.exit(1);
  }
};

start();
