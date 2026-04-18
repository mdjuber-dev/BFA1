import express from "express";
import pkg from "pg";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pkg;

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:3000";

app.use(
  cors({
    origin(origin, callback) {
      const allowedOrigins = new Set([
        CLIENT_ORIGIN,
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
      ]);

      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(express.json());

const pool = new Pool(
  process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : false,
      }
    : {
        user: process.env.DB_USER || "postgres",
        host: process.env.DB_HOST || "localhost",
        database: process.env.DB_NAME || "bfa_db",
        password: process.env.DB_PASSWORD || "1234",
        port: Number(process.env.DB_PORT) || 5432,
      }
);

const sendError = (res, status, error) => {
  res.status(status).json({ success: false, error });
};

const normalizeStatus = (status) => String(status || "").trim().toLowerCase();

async function createTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS applications (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      franchise_name TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      message TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      message TEXT NOT NULL,
      is_read BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await pool.query(`
    ALTER TABLE users ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user';
    ALTER TABLE users ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS franchise_name TEXT;
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS message TEXT;
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
    ALTER TABLE notifications ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT false;
    ALTER TABLE notifications ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
  `);

  await pool.query("UPDATE users SET role = 'user' WHERE role IS NULL");
  await pool.query("UPDATE applications SET status = 'pending' WHERE status IS NULL");
  await pool.query("UPDATE notifications SET is_read = false WHERE is_read IS NULL");
}

async function seedAdminUser() {
  if (process.env.SEED_ADMIN === "false") return;

  const adminName = process.env.ADMIN_NAME || "BFA Admin";
  const adminEmail = process.env.ADMIN_EMAIL || "admin@bfa.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

  await pool.query(
    `
    INSERT INTO users (name, email, password, role)
    VALUES ($1, $2, $3, 'admin')
    ON CONFLICT (email)
    DO UPDATE SET role = 'admin'
    `,
    [adminName, adminEmail, adminPassword]
  );
}

async function initializeDatabase() {
  try {
    await pool.query("SELECT 1");
    await createTables();
    await seedAdminUser();
    console.log("Database connected and tables are ready.");
  } catch (error) {
    console.error("Database initialization failed:", error.message);
  }
}

initializeDatabase();

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "Server is running" });
});

app.post("/api/newsletter", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return sendError(res, 400, "Email is required");
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const result = await pool.query(
      `
      INSERT INTO newsletter_subscribers (email)
      VALUES ($1)
      ON CONFLICT (email)
      DO UPDATE SET email = EXCLUDED.email
      RETURNING id, email, created_at
      `,
      [normalizedEmail]
    );

    res.status(201).json({
      success: true,
      message: "Subscribed successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Newsletter error:", error.message);
    sendError(res, 500, "Failed to subscribe");
  }
});

app.post("/api/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return sendError(res, 400, "Name, email and password are required");
    }

    const result = await pool.query(
      `
      INSERT INTO users (name, email, password, role)
      VALUES ($1, $2, $3, 'user')
      RETURNING id, name, email, role, created_at
      `,
      [name.trim(), email.trim().toLowerCase(), password]
    );

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return sendError(res, 409, "Email already exists");
    }

    console.error("Signup error:", error.message);
    sendError(res, 500, "Failed to create account");
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 400, "Email and password are required");
    }

    const result = await pool.query(
      `
      SELECT id, name, email, role, created_at
      FROM users
      WHERE email = $1 AND password = $2
      `,
      [email.trim().toLowerCase(), password]
    );

    if (result.rows.length === 0) {
      return sendError(res, 401, "Invalid email or password");
    }

    res.json({
      success: true,
      message: "Login successful",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Login error:", error.message);
    sendError(res, 500, "Failed to login");
  }
});

app.get("/api/user/:id", async (req, res) => {
  try {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId)) {
      return sendError(res, 400, "Invalid user id");
    }

    const result = await pool.query(
      `
      SELECT id, name, email, role, created_at
      FROM users
      WHERE id = $1
      `,
      [userId]
    );

    if (result.rows.length === 0) {
      return sendError(res, 404, "User not found");
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error("Get user error:", error.message);
    sendError(res, 500, "Failed to fetch user");
  }
});

app.post("/api/update-user", async (req, res) => {
  try {
    const { id, name, email } = req.body;
    const userId = Number(id);

    if (!Number.isInteger(userId) || !name || !email) {
      return sendError(res, 400, "ID, name and email are required");
    }

    const result = await pool.query(
      `
      UPDATE users
      SET name = $1, email = $2
      WHERE id = $3
      RETURNING id, name, email, role, created_at
      `,
      [name.trim(), email.trim().toLowerCase(), userId]
    );

    if (result.rows.length === 0) {
      return sendError(res, 404, "User not found");
    }

    res.json({
      success: true,
      message: "Profile updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return sendError(res, 409, "Email already taken");
    }

    console.error("Update user error:", error.message);
    sendError(res, 500, "Failed to update profile");
  }
});

app.post("/api/apply", async (req, res) => {
  const client = await pool.connect();

  try {
    const { userId, category, franchise_name, message } = req.body;
    const parsedUserId = Number(userId);

    if (!Number.isInteger(parsedUserId) || !category || !franchise_name) {
      return sendError(res, 400, "User ID, category and franchise name are required");
    }

    await client.query("BEGIN");

    const userResult = await client.query("SELECT id FROM users WHERE id = $1", [parsedUserId]);
    if (userResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return sendError(res, 404, "User not found");
    }

    const applicationResult = await client.query(
      `
      INSERT INTO applications (user_id, category, franchise_name, message, status)
      VALUES ($1, $2, $3, $4, 'pending')
      RETURNING id, user_id, category, franchise_name, status, message, created_at
      `,
      [parsedUserId, category, franchise_name, message || null]
    );

    await client.query(
      `
      INSERT INTO notifications (user_id, message)
      VALUES ($1, $2)
      `,
      [
        parsedUserId,
        `Your application for ${franchise_name} has been submitted and is under review.`,
      ]
    );

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      data: applicationResult.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Apply error:", error.message);
    sendError(res, 500, "Failed to submit application");
  } finally {
    client.release();
  }
});

app.get("/api/applications/:userId", async (req, res) => {
  try {
    const userId = Number(req.params.userId);

    if (!Number.isInteger(userId)) {
      return sendError(res, 400, "Invalid user id");
    }

    const result = await pool.query(
      `
      SELECT id, user_id, category, franchise_name, status, message, created_at
      FROM applications
      WHERE user_id = $1
      ORDER BY created_at DESC, id DESC
      `,
      [userId]
    );

    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error("Get applications error:", error.message);
    sendError(res, 500, "Failed to fetch applications");
  }
});

app.get("/api/admin/applications", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        applications.id,
        applications.user_id,
        applications.category,
        applications.franchise_name,
        applications.status,
        applications.message,
        applications.created_at,
        users.name AS user_name,
        users.email AS user_email
      FROM applications
      INNER JOIN users ON users.id = applications.user_id
      ORDER BY applications.created_at DESC, applications.id DESC
    `);

    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error("Admin applications error:", error.message);
    sendError(res, 500, "Failed to fetch admin applications");
  }
});

app.put("/api/admin/application/:id", async (req, res) => {
  const client = await pool.connect();

  try {
    const applicationId = Number(req.params.id);
    const status = normalizeStatus(req.body.status);

    if (!Number.isInteger(applicationId)) {
      return sendError(res, 400, "Invalid application id");
    }

    if (!["approved", "rejected"].includes(status)) {
      return sendError(res, 400, "Status must be approved or rejected");
    }

    await client.query("BEGIN");

    const updateResult = await client.query(
      `
      UPDATE applications
      SET status = $1
      WHERE id = $2
      RETURNING id, user_id, category, franchise_name, status, message, created_at
      `,
      [status, applicationId]
    );

    if (updateResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return sendError(res, 404, "Application not found");
    }

    const updatedApplication = updateResult.rows[0];
    await client.query(
      `
      INSERT INTO notifications (user_id, message)
      VALUES ($1, $2)
      `,
      [
        updatedApplication.user_id,
        `Your application for ${updatedApplication.franchise_name || updatedApplication.category} has been ${status}.`,
      ]
    );

    await client.query("COMMIT");

    res.json({
      success: true,
      message: `Application ${status}`,
      data: updatedApplication,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Admin update application error:", error.message);
    sendError(res, 500, "Failed to update application");
  } finally {
    client.release();
  }
});

app.get("/api/admin/users", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, name, email, role, created_at
      FROM users
      ORDER BY created_at DESC, id DESC
    `);

    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error("Admin users error:", error.message);
    sendError(res, 500, "Failed to fetch users");
  }
});

app.get("/api/notifications/:userId", async (req, res) => {
  try {
    const userId = Number(req.params.userId);

    if (!Number.isInteger(userId)) {
      return sendError(res, 400, "Invalid user id");
    }

    const result = await pool.query(
      `
      SELECT id, user_id, message, is_read, created_at
      FROM notifications
      WHERE user_id = $1
      ORDER BY created_at DESC, id DESC
      `,
      [userId]
    );

    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error("Notifications error:", error.message);
    sendError(res, 500, "Failed to fetch notifications");
  }
});

app.put("/api/notifications/read/:id", async (req, res) => {
  try {
    const notificationId = Number(req.params.id);

    if (!Number.isInteger(notificationId)) {
      return sendError(res, 400, "Invalid notification id");
    }

    const result = await pool.query(
      `
      UPDATE notifications
      SET is_read = true
      WHERE id = $1
      RETURNING id, user_id, message, is_read, created_at
      `,
      [notificationId]
    );

    if (result.rows.length === 0) {
      return sendError(res, 404, "Notification not found");
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error("Mark notification read error:", error.message);
    sendError(res, 500, "Failed to mark notification as read");
  }
});

app.put("/api/notifications/:userId/read-all", async (req, res) => {
  try {
    const userId = Number(req.params.userId);

    if (!Number.isInteger(userId)) {
      return sendError(res, 400, "Invalid user id");
    }

    await pool.query(
      `
      UPDATE notifications
      SET is_read = true
      WHERE user_id = $1
      `,
      [userId]
    );

    res.json({ success: true, message: "Notifications marked as read" });
  } catch (error) {
    console.error("Mark all notifications read error:", error.message);
    sendError(res, 500, "Failed to mark notifications as read");
  }
});

app.delete("/api/notifications/:id", async (req, res) => {
  try {
    const notificationId = Number(req.params.id);

    if (!Number.isInteger(notificationId)) {
      return sendError(res, 400, "Invalid notification id");
    }

    const result = await pool.query("DELETE FROM notifications WHERE id = $1 RETURNING id", [
      notificationId,
    ]);

    if (result.rows.length === 0) {
      return sendError(res, 404, "Notification not found");
    }

    res.json({ success: true, message: "Notification deleted" });
  } catch (error) {
    console.error("Delete notification error:", error.message);
    sendError(res, 500, "Failed to delete notification");
  }
});

app.use((err, _req, res, _next) => {
  console.error("Server error:", err.message);
  sendError(res, 500, "Server error");
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
