import { User } from "../model/user.model.js";
import { config } from "../config/env.js";

export const seedAdmin = async () => {
  const existingUser = await User.exists({ email: config.adminEmail });

  if (existingUser) {
    return;
  }

  await User.create({
    name: config.adminName,
    email: config.adminEmail,
    password: config.adminPassword,
  });

  console.log(`Seeded admin account: ${config.adminEmail}`);
};
