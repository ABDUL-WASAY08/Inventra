import { User } from "../model/user.model.js";
import { config } from "../config/env.js";

export const seedAdmin = async () => {
  const email = config.adminEmail.trim().toLowerCase();
  const existingUser = await User.exists({ email });

  if (existingUser) {
    return;
  }

  try {
    await User.create({
      name: config.adminName,
      email,
      password: config.adminPassword,
    });
    console.log(`Seeded admin account: ${email}`);
  } catch (error) {
    if (error?.code === 11000) {
      return;
    }
    throw error;
  }
};
