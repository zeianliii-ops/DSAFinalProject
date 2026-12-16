import dotenv from "dotenv";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
dotenv.config();
const db = await mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "parking_orcajo",
  port: Number(process.env.DB_PORT || 3306)
});
const hash = await bcrypt.hash("password123", 10);
for (const [first, last, email, role] of [
  ["System", "Administrator", "admin@parkease.com", "admin"],
  ["Parking", "Attendant", "attendant@parkease.com", "attendant"]
]) {
  await db.query(
    "INSERT INTO users (first_name,last_name,email,password,role) VALUES (?,?,?,?,?) ON DUPLICATE KEY UPDATE password=VALUES(password)",
    [first,last,email,hash,role]
  );
}
console.log("Admin and attendant demo accounts are ready. Password: password123");
await db.end();
