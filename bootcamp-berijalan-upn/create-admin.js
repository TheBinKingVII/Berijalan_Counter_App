const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function createAdmin() {
  try {
    // Check if admin already exists
    const existingAdmin = await prisma.admin.findFirst({
      where: { username: "admin" },
    });

    if (existingAdmin) {
      console.log("Admin already exists!");
      console.log("Username: admin");
      console.log("Password: password123");
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash("password123", 10);

    // Create admin
    const admin = await prisma.admin.create({
      data: {
        username: "admin",
        email: "admin@example.com",
        name: "Admin",
        password: hashedPassword,
        isActive: true,
      },
    });

    console.log("Admin created successfully!");
    console.log("Username: admin");
    console.log("Password: password123");
    console.log("Admin ID:", admin.id);
  } catch (error) {
    console.error("Error creating admin:", error);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();
