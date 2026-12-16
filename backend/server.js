import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

dotenv.config();

const app = express();

const allowedOrigins = new Set([
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...(process.env.FRONTEND_URLS || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean),
]);

app.use(
  cors({
    origin(origin, callback) {
      // Requests without an Origin header include local scripts and health checks.
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      return callback(
        new Error("This origin is not allowed by the ParkEase API."),
      );
    },
    credentials: true,
  }),
);

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

app.use(express.json({ limit: "1mb" }));

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "parking_orcajo",
  port: Number(process.env.DB_PORT || 3306),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

// =====================================================
// HELPER FUNCTIONS
// =====================================================

const asyncRoute = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const validId = (value) => Number.isInteger(Number(value)) && Number(value) > 0;

const validDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""));

const validTime = (value) => /^\d{2}:\d{2}(:\d{2})?$/.test(String(value || ""));

function isFutureSchedule(date, time) {
  const scheduled = new Date(`${date}T${String(time).slice(0, 5)}:00`);

  return (
    !Number.isNaN(scheduled.getTime()) &&
    scheduled.getTime() >= Date.now() - 60000
  );
}

// Check logged-in user
async function currentUser(req, res, next) {
  try {
    const id = Number(req.header("x-user-id"));

    if (!validId(id)) {
      return res.status(401).json({
        message: "Please log in first.",
      });
    }

    const [rows] = await pool.query(
      `SELECT user_id, first_name, last_name, email, role
             FROM users
             WHERE user_id = ?`,
      [id],
    );

    if (!rows.length) {
      return res.status(401).json({
        message: "Account not found. Please log in again.",
      });
    }

    req.user = rows[0];
    next();
  } catch (error) {
    next(error);
  }
}

// Check user role
const allow =
  (...roles) =>
  (req, res, next) =>
    roles.includes(req.user.role)
      ? next()
      : res.status(403).json({
          message: "You do not have permission for this action.",
        });

// Release parking slot if no active reservations remain
async function releaseSlotIfNoActiveReservations(connection, slotId) {
  const [active] = await connection.query(
    `SELECT reservation_id
         FROM reservations
         WHERE slot_id = ?
           AND archived_at IS NULL
           AND status IN ('Pending', 'Confirmed')
         LIMIT 1`,
    [slotId],
  );

  if (!active.length) {
    await connection.query(
      `UPDATE parking_slots
             SET status = 'Available'
             WHERE slot_id = ?
               AND status = 'Reserved'`,
      [slotId],
    );
  }
}

// Record important workspace actions for the activity feed.
async function recordActivity(req, action, description) {
  await pool.query(
    `INSERT INTO activity_logs
       (user_id, actor_name, actor_role, action, description)
     VALUES (?, ?, ?, ?, ?)`,
    [
      req.user?.user_id || null,
      req.user ? `${req.user.first_name} ${req.user.last_name}` : "System",
      req.user?.role || "system",
      action,
      description,
    ],
  );
}

// =====================================================
// HEALTH CHECK
// =====================================================

app.get(
  "/api/health",
  asyncRoute(async (_req, res) => {
    await pool.query("SELECT 1");

    const requiredColumns = {
      users: [
        "user_id",
        "first_name",
        "last_name",
        "email",
        "password",
        "role",
      ],
      parking_slots: [
        "slot_id",
        "slot_number",
        "location",
        "slot_type",
        "status",
      ],
      reservations: [
        "reservation_id",
        "user_id",
        "slot_id",
        "reservation_date",
        "reservation_time",
        "duration_hours",
        "amount",
        "status",
        "archived_at",
      ],
      payments: [
        "payment_id",
        "reservation_id",
        "amount",
        "payment_method",
        "payment_status",
        "created_at",
      ],
      payment_history_archive: [
        "payment_id",
        "original_reservation_id",
        "reservation_reference",
        "customer_name",
        "slot_number",
        "reservation_date",
        "reservation_time",
        "amount",
        "payment_method",
        "payment_status",
        "payment_created_at",
        "archived_at",
      ],
      activity_logs: [
        "log_id",
        "user_id",
        "actor_name",
        "actor_role",
        "action",
        "description",
        "created_at",
      ],
    };

    const tableNames = Object.keys(requiredColumns);
    const [columnRows] = await pool.query(
      `SELECT TABLE_NAME, COLUMN_NAME
       FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME IN (${tableNames.map(() => "?").join(", ")})`,
      tableNames,
    );

    const existing = new Map();
    for (const row of columnRows) {
      if (!existing.has(row.TABLE_NAME))
        existing.set(row.TABLE_NAME, new Set());
      existing.get(row.TABLE_NAME).add(row.COLUMN_NAME);
    }

    const missing = [];
    for (const [table, columns] of Object.entries(requiredColumns)) {
      for (const column of columns) {
        if (!existing.get(table)?.has(column))
          missing.push(`${table}.${column}`);
      }
    }

    const schemaReady = missing.length === 0;

    res.json({
      status: schemaReady ? "ok" : "warning",
      service: "ParkEase API",
      database: "connected",
      schema_ready: schemaReady,
      missing,
      checked_at: new Date().toISOString(),
      uptime_seconds: Math.floor(process.uptime()),
    });
  }),
);

// =====================================================
// REGISTER
// =====================================================

app.post(
  "/api/register",
  asyncRoute(async (req, res) => {
    const { first_name, last_name, email, password } = req.body;

    if (
      !first_name?.trim() ||
      !last_name?.trim() ||
      !email?.trim() ||
      !password ||
      password.length < 8
    ) {
      return res.status(400).json({
        message: "Complete all fields. Password must be at least 8 characters.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const [exists] = await pool.query(
      "SELECT user_id FROM users WHERE email = ?",
      [cleanEmail],
    );

    if (exists.length) {
      return res.status(409).json({
        message: "That email is already registered.",
      });
    }

    const hash = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      `INSERT INTO users
             (first_name, last_name, email, password, role)
             VALUES (?, ?, ?, ?, 'user')`,
      [first_name.trim(), last_name.trim(), cleanEmail, hash],
    );

    const [rows] = await pool.query(
      `SELECT user_id, first_name, last_name, email, role
             FROM users
             WHERE user_id = ?`,
      [result.insertId],
    );

    res.status(201).json({
      user: rows[0],
    });
  }),
);

// =====================================================
// LOGIN
// =====================================================

app.post(
  "/api/login",
  asyncRoute(async (req, res) => {
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";

    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [
      email,
    ]);

    if (!rows.length || !(await bcrypt.compare(password, rows[0].password))) {
      return res.status(401).json({
        message: "Incorrect email or password.",
      });
    }

    const { password: _password, ...user } = rows[0];

    res.json({ user });
  }),
);

// =====================================================
// DASHBOARD SUMMARY
// =====================================================

app.get(
  "/api/dashboard",
  currentUser,
  asyncRoute(async (_req, res) => {
    const [[slotStats]] = await pool.query(`
            SELECT
                COUNT(*) AS total,
                COALESCE(SUM(status = 'Available'), 0) AS available,
                COALESCE(SUM(status = 'Reserved'), 0) AS reserved,
                COALESCE(SUM(status = 'Occupied'), 0) AS occupied
            FROM parking_slots
        `);

    const [[reservationStats]] = await pool.query(`
            SELECT
                COUNT(*) AS total_reservations,
                COALESCE(SUM(status = 'Pending'), 0) AS pending,
                COALESCE(SUM(status = 'Confirmed'), 0) AS confirmed
            FROM reservations
            WHERE archived_at IS NULL
        `);

    const [[paymentStats]] = await pool.query(`
            SELECT COALESCE(SUM(p.amount), 0) AS revenue
            FROM payments p
            JOIN reservations r
                ON r.reservation_id = p.reservation_id
            WHERE p.payment_status = 'Paid'
              AND r.archived_at IS NULL
        `);

    const [[archiveStats]] = await pool.query(`
            SELECT COUNT(*) AS archived_reservations
            FROM reservations
            WHERE archived_at IS NOT NULL
        `);

    res.json({
      slots: slotStats,
      reservations: reservationStats,
      revenue: paymentStats.revenue || 0,
      archived: archiveStats.archived_reservations || 0,
    });
  }),
);

// =====================================================
// GET PARKING SLOTS
// =====================================================

app.get(
  "/api/slots",
  currentUser,
  asyncRoute(async (_req, res) => {
    const [rows] = await pool.query(
      `SELECT *
             FROM parking_slots
             ORDER BY location, slot_number`,
    );

    res.json(rows);
  }),
);

// =====================================================
// ADD PARKING SLOT
// =====================================================

app.post(
  "/api/slots",
  currentUser,
  allow("admin"),
  asyncRoute(async (req, res) => {
    const { slot_number, location, slot_type } = req.body;

    if (!slot_number?.trim() || !location?.trim()) {
      return res.status(400).json({
        message: "Slot number and location are required.",
      });
    }

    const allowedTypes = ["Regular", "PWD", "VIP", "Motorcycle"];

    const type = slot_type || "Regular";

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        message: "Invalid parking slot type.",
      });
    }

    await pool.query(
      `INSERT INTO parking_slots
             (slot_number, location, slot_type)
             VALUES (?, ?, ?)`,
      [slot_number.trim(), location.trim(), type],
    );

    await recordActivity(
      req,
      "Parking slot added",
      `Added parking slot ${slot_number.trim()} at ${location.trim()}.`,
    );
    res.status(201).json({
      message: "Parking slot added.",
    });
  }),
);

// =====================================================
// UPDATE PARKING SLOT STATUS
// =====================================================

app.patch(
  "/api/slots/:id",
  currentUser,
  allow("admin", "attendant"),
  asyncRoute(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid parking slot ID.",
      });
    }

    const { status } = req.body;

    if (
      !["Available", "Reserved", "Occupied", "Maintenance"].includes(status)
    ) {
      return res.status(400).json({
        message: "Invalid parking status.",
      });
    }

    const [result] = await pool.query(
      `UPDATE parking_slots
             SET status = ?
             WHERE slot_id = ?`,
      [status, req.params.id],
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        message: "Parking slot not found.",
      });
    }

    await recordActivity(
      req,
      "Parking slot updated",
      `Changed slot ${req.params.id} status to ${status}.`,
    );
    res.json({
      message: "Slot status updated.",
    });
  }),
);

// =====================================================
// DELETE PARKING SLOT
// =====================================================

app.delete(
  "/api/slots/:id",
  currentUser,
  allow("admin"),
  asyncRoute(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid parking slot ID.",
      });
    }

    const [used] = await pool.query(
      `SELECT reservation_id
             FROM reservations
             WHERE slot_id = ?
             LIMIT 1`,
      [req.params.id],
    );

    if (used.length) {
      return res.status(409).json({
        message:
          "This slot has reservation history and cannot be deleted. Set it to Maintenance instead.",
      });
    }

    const [result] = await pool.query(
      "DELETE FROM parking_slots WHERE slot_id = ?",
      [req.params.id],
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        message: "Parking slot not found.",
      });
    }

    res.json({
      message: "Parking slot deleted.",
    });
  }),
);

// =====================================================
// GET ACTIVE OR ARCHIVED RESERVATIONS
// =====================================================

app.get(
  "/api/reservations",
  currentUser,
  asyncRoute(async (req, res) => {
    const archived = req.query.archived === "1";

    if (archived && req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only administrators can view archived reservations.",
      });
    }

    let sql = `
            SELECT
                r.*,
                s.slot_number,
                s.location,
                s.slot_type,
                u.first_name,
                u.last_name,
                u.email,
                EXISTS (
                    SELECT 1
                    FROM payments p
                    WHERE p.reservation_id = r.reservation_id
                      AND p.payment_status = 'Paid'
                ) AS has_payment
            FROM reservations r
            JOIN parking_slots s
                ON s.slot_id = r.slot_id
            JOIN users u
                ON u.user_id = r.user_id
        `;

    const params = [];

    if (archived) {
      sql += " WHERE r.archived_at IS NOT NULL";
    } else {
      sql += " WHERE r.archived_at IS NULL";

      if (req.user.role === "user") {
        sql += " AND r.user_id = ?";
        params.push(req.user.user_id);
      }
    }

    sql += " ORDER BY r.created_at DESC";

    const [rows] = await pool.query(sql, params);

    res.json(rows);
  }),
);

// =====================================================
// CREATE RESERVATION
// =====================================================

app.post(
  "/api/reservations",
  currentUser,
  allow("user"),
  asyncRoute(async (req, res) => {
    const { slot_id, reservation_date, reservation_time, duration_hours } =
      req.body;

    const hours = Number(duration_hours);

    if (
      !validId(slot_id) ||
      !validDate(reservation_date) ||
      !validTime(reservation_time)
    ) {
      return res.status(400).json({
        message: "Choose a valid parking slot, date, and time.",
      });
    }

    if (!Number.isInteger(hours) || hours < 1 || hours > 12) {
      return res.status(400).json({
        message: "Duration must be between 1 and 12 hours.",
      });
    }

    if (!isFutureSchedule(reservation_date, reservation_time)) {
      return res.status(400).json({
        message: "Please choose a future date and time.",
      });
    }

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [slots] = await connection.query(
        `SELECT *
                 FROM parking_slots
                 WHERE slot_id = ?
                 FOR UPDATE`,
        [slot_id],
      );

      if (!slots.length || slots[0].status !== "Available") {
        await connection.rollback();

        return res.status(409).json({
          message: "That parking slot is no longer available.",
        });
      }

      const amount = hours * 50;

      const [result] = await connection.query(
        `INSERT INTO reservations
                 (
                    user_id,
                    slot_id,
                    reservation_date,
                    reservation_time,
                    duration_hours,
                    amount,
                    status
                 )
                 VALUES (?, ?, ?, ?, ?, ?, 'Pending')`,
        [
          req.user.user_id,
          slot_id,
          reservation_date,
          reservation_time,
          hours,
          amount,
        ],
      );

      await connection.query(
        `UPDATE parking_slots
                 SET status = 'Reserved'
                 WHERE slot_id = ?`,
        [slot_id],
      );

      await connection.commit();
      await recordActivity(
        req,
        "Reservation created",
        `Created reservation RES-${result.insertId} for slot ${slots[0].slot_number}.`,
      );

      res.status(201).json({
        message: "Reservation created. Please complete the demo payment.",
        reservation_id: result.insertId,
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

// =====================================================
// EDIT RESERVATION (ADMIN ONLY)
// =====================================================

app.put(
  "/api/reservations/:id",
  currentUser,
  allow("admin"),
  asyncRoute(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid reservation ID.",
      });
    }

    const { reservation_date, reservation_time, duration_hours } = req.body;

    const hours = Number(duration_hours);

    if (
      !validDate(reservation_date) ||
      !validTime(reservation_time) ||
      !Number.isInteger(hours) ||
      hours < 1 ||
      hours > 12
    ) {
      return res.status(400).json({
        message:
          "Please provide a valid date, time, and duration (1–12 hours).",
      });
    }

    if (!isFutureSchedule(reservation_date, reservation_time)) {
      return res.status(400).json({
        message: "Please choose a future reservation date and time.",
      });
    }

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [rows] = await connection.query(
        `SELECT *
                 FROM reservations
                 WHERE reservation_id = ?
                   AND archived_at IS NULL
                 FOR UPDATE`,
        [req.params.id],
      );

      if (!rows.length) {
        await connection.rollback();

        return res.status(404).json({
          message: "Active reservation not found.",
        });
      }

      const reservation = rows[0];

      if (!["Pending", "Confirmed"].includes(reservation.status)) {
        await connection.rollback();

        return res.status(409).json({
          message: "Only pending or confirmed reservations can be edited.",
        });
      }

      const [paymentRows] = await connection.query(
        `SELECT payment_id
                 FROM payments
                 WHERE reservation_id = ?
                   AND payment_status = 'Paid'
                 LIMIT 1`,
        [req.params.id],
      );

      const hasPaidPayment = paymentRows.length > 0;

      if (hasPaidPayment && hours !== Number(reservation.duration_hours)) {
        await connection.rollback();

        return res.status(409).json({
          message:
            "Duration cannot be changed because this reservation is already paid. You can still edit the date and time.",
        });
      }

      const updatedAmount = hasPaidPayment ? reservation.amount : hours * 50;

      await connection.query(
        `UPDATE reservations
                 SET reservation_date = ?,
                     reservation_time = ?,
                     duration_hours = ?,
                     amount = ?
                 WHERE reservation_id = ?`,
        [
          reservation_date,
          reservation_time,
          hours,
          updatedAmount,
          req.params.id,
        ],
      );

      await connection.commit();
      await recordActivity(
        req,
        "Reservation edited",
        `Updated reservation RES-${req.params.id}.`,
      );

      res.json({
        message: "Reservation updated successfully.",
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

// =====================================================
// ARCHIVE PAID OR DELETE UNPAID RESERVATION
// =====================================================

app.delete(
  "/api/reservations/:id",
  currentUser,
  allow("admin"),
  asyncRoute(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid reservation ID.",
      });
    }

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [rows] = await connection.query(
        `SELECT *
                 FROM reservations
                 WHERE reservation_id = ?
                   AND archived_at IS NULL
                 FOR UPDATE`,
        [req.params.id],
      );

      if (!rows.length) {
        await connection.rollback();

        return res.status(404).json({
          message: "Active reservation not found.",
        });
      }

      const reservation = rows[0];

      const [paymentRows] = await connection.query(
        `SELECT payment_id, payment_status
                 FROM payments
                 WHERE reservation_id = ?`,
        [req.params.id],
      );

      const hasPaidPayment = paymentRows.some(
        (payment) => payment.payment_status === "Paid",
      );

      if (hasPaidPayment) {
        await connection.query(
          `UPDATE reservations
                     SET archived_at = NOW()
                     WHERE reservation_id = ?`,
          [req.params.id],
        );

        await releaseSlotIfNoActiveReservations(
          connection,
          reservation.slot_id,
        );

        await connection.commit();
        await recordActivity(
          req,
          "Reservation archived",
          `Archived paid reservation RES-${req.params.id}.`,
        );

        return res.json({
          message: "Paid reservation archived successfully.",
        });
      }

      // No paid transaction: remove pending/failed payment rows first.
      await connection.query(
        `DELETE FROM payments
                 WHERE reservation_id = ?`,
        [req.params.id],
      );

      await connection.query(
        `DELETE FROM reservations
                 WHERE reservation_id = ?`,
        [req.params.id],
      );

      await releaseSlotIfNoActiveReservations(connection, reservation.slot_id);

      await connection.commit();

      res.json({
        message: "Unpaid reservation deleted successfully.",
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

// =====================================================
// RESTORE ARCHIVED RESERVATION
// =====================================================

app.patch(
  "/api/reservations/:id/restore",
  currentUser,
  allow("admin"),
  asyncRoute(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid reservation ID.",
      });
    }

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [rows] = await connection.query(
        `SELECT *
                 FROM reservations
                 WHERE reservation_id = ?
                   AND archived_at IS NOT NULL
                 FOR UPDATE`,
        [req.params.id],
      );

      if (!rows.length) {
        await connection.rollback();

        return res.status(404).json({
          message: "Archived reservation not found.",
        });
      }

      const reservation = rows[0];

      if (["Pending", "Confirmed"].includes(reservation.status)) {
        const [slots] = await connection.query(
          `SELECT status
                     FROM parking_slots
                     WHERE slot_id = ?
                     FOR UPDATE`,
          [reservation.slot_id],
        );

        if (!slots.length || slots[0].status !== "Available") {
          await connection.rollback();

          return res.status(409).json({
            message: "The original parking slot is no longer available.",
          });
        }

        await connection.query(
          `UPDATE parking_slots
                     SET status = 'Reserved'
                     WHERE slot_id = ?`,
          [reservation.slot_id],
        );
      }

      await connection.query(
        `UPDATE reservations
                 SET archived_at = NULL
                 WHERE reservation_id = ?`,
        [req.params.id],
      );

      await connection.commit();

      res.json({
        message: "Reservation restored successfully.",
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

// =====================================================
// PERMANENTLY DELETE ARCHIVED RESERVATION
// =====================================================

app.delete(
  "/api/reservations/:id/permanent",
  currentUser,
  allow("admin"),
  asyncRoute(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid reservation ID.",
      });
    }

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [rows] = await connection.query(
        `SELECT r.*
                 FROM reservations r
                 WHERE r.reservation_id = ?
                   AND r.archived_at IS NOT NULL
                 FOR UPDATE`,
        [req.params.id],
      );

      if (!rows.length) {
        await connection.rollback();

        return res.status(404).json({
          message: "Archived reservation not found.",
        });
      }

      // Copy all payment records to payment history archive.
      await connection.query(
        `INSERT INTO payment_history_archive (
                    payment_id,
                    original_reservation_id,
                    reservation_reference,
                    customer_name,
                    slot_number,
                    reservation_date,
                    reservation_time,
                    amount,
                    payment_method,
                    payment_status,
                    payment_created_at,
                    archived_at
                )
                SELECT
                    p.payment_id,
                    r.reservation_id,
                    CONCAT('RES-', r.reservation_id),
                    CONCAT(u.first_name, ' ', u.last_name),
                    s.slot_number,
                    r.reservation_date,
                    r.reservation_time,
                    p.amount,
                    p.payment_method,
                    p.payment_status,
                    p.created_at,
                    NOW()
                FROM payments p
                JOIN reservations r
                    ON r.reservation_id = p.reservation_id
                JOIN users u
                    ON u.user_id = r.user_id
                JOIN parking_slots s
                    ON s.slot_id = r.slot_id
                WHERE r.reservation_id = ?`,
        [req.params.id],
      );

      // Remove original payment records after copying.
      await connection.query(
        `DELETE FROM payments
                 WHERE reservation_id = ?`,
        [req.params.id],
      );

      // Remove the archived reservation.
      await connection.query(
        `DELETE FROM reservations
                 WHERE reservation_id = ?`,
        [req.params.id],
      );

      await connection.commit();

      res.json({
        message:
          "Reservation permanently deleted. Payment history was preserved.",
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

// =====================================================
// CANCEL RESERVATION
// =====================================================

app.patch(
  "/api/reservations/:id/cancel",
  currentUser,
  asyncRoute(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid reservation ID.",
      });
    }

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [rows] = await connection.query(
        `SELECT *
                 FROM reservations
                 WHERE reservation_id = ?
                   AND archived_at IS NULL
                 FOR UPDATE`,
        [req.params.id],
      );

      if (!rows.length) {
        await connection.rollback();

        return res.status(404).json({
          message: "Reservation not found.",
        });
      }

      const reservation = rows[0];

      if (
        req.user.role === "user" &&
        Number(reservation.user_id) !== Number(req.user.user_id)
      ) {
        await connection.rollback();

        return res.status(403).json({
          message: "Not your reservation.",
        });
      }

      if (!["Pending", "Confirmed"].includes(reservation.status)) {
        await connection.rollback();

        return res.status(409).json({
          message: "This reservation can no longer be cancelled.",
        });
      }

      await connection.query(
        `UPDATE reservations
                 SET status = 'Cancelled'
                 WHERE reservation_id = ?`,
        [req.params.id],
      );

      await releaseSlotIfNoActiveReservations(connection, reservation.slot_id);

      await connection.commit();
      await recordActivity(
        req,
        "Reservation cancelled",
        `Cancelled reservation RES-${req.params.id}.`,
      );

      res.json({
        message: "Reservation cancelled.",
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

// =====================================================
// UPDATE RESERVATION STATUS
// =====================================================

app.patch(
  "/api/reservations/:id/status",
  currentUser,
  allow("admin", "attendant"),
  asyncRoute(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid reservation ID.",
      });
    }

    const { status } = req.body;

    if (!["Pending", "Confirmed", "Completed", "Cancelled"].includes(status)) {
      return res.status(400).json({
        message: "Invalid reservation status.",
      });
    }

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [rows] = await connection.query(
        `SELECT *
                 FROM reservations
                 WHERE reservation_id = ?
                   AND archived_at IS NULL
                 FOR UPDATE`,
        [req.params.id],
      );

      if (!rows.length) {
        await connection.rollback();

        return res.status(404).json({
          message: "Active reservation not found.",
        });
      }

      const reservation = rows[0];

      if (status === "Pending" || status === "Confirmed") {
        const [slots] = await connection.query(
          `SELECT status
                     FROM parking_slots
                     WHERE slot_id = ?
                     FOR UPDATE`,
          [reservation.slot_id],
        );

        if (
          !slots.length ||
          !["Available", "Reserved"].includes(slots[0].status)
        ) {
          await connection.rollback();

          return res.status(409).json({
            message: "This parking slot is not available.",
          });
        }

        await connection.query(
          `UPDATE parking_slots
                     SET status = 'Reserved'
                     WHERE slot_id = ?`,
          [reservation.slot_id],
        );
      }

      await connection.query(
        `UPDATE reservations
                 SET status = ?
                 WHERE reservation_id = ?`,
        [status, req.params.id],
      );

      if (status === "Cancelled" || status === "Completed") {
        await releaseSlotIfNoActiveReservations(
          connection,
          reservation.slot_id,
        );
      }

      await connection.commit();
      await recordActivity(
        req,
        "Reservation status updated",
        `Changed reservation RES-${req.params.id} to ${status}.`,
      );

      res.json({
        message: "Reservation status updated.",
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

// =====================================================
// RECORD DEMO PAYMENT
// =====================================================

app.post(
  "/api/payments",
  currentUser,
  allow("user"),
  asyncRoute(async (req, res) => {
    const { reservation_id, payment_method } = req.body;
    const method = payment_method || "Cash";

    if (!validId(reservation_id)) {
      return res.status(400).json({
        message: "Invalid reservation ID.",
      });
    }

    if (!["Cash", "GCash", "Card"].includes(method)) {
      return res.status(400).json({
        message: "Invalid payment method.",
      });
    }

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [rows] = await connection.query(
        `SELECT *
                 FROM reservations
                 WHERE reservation_id = ?
                   AND user_id = ?
                   AND archived_at IS NULL
                 FOR UPDATE`,
        [reservation_id, req.user.user_id],
      );

      if (!rows.length) {
        await connection.rollback();

        return res.status(404).json({
          message: "Reservation not found.",
        });
      }

      const reservation = rows[0];

      if (reservation.status !== "Pending") {
        await connection.rollback();

        return res.status(409).json({
          message: "This reservation is not awaiting payment.",
        });
      }

      const [existing] = await connection.query(
        `SELECT payment_id
                 FROM payments
                 WHERE reservation_id = ?
                   AND payment_status = 'Paid'
                 LIMIT 1`,
        [reservation_id],
      );

      if (existing.length) {
        await connection.rollback();

        return res.status(409).json({
          message: "This reservation is already paid.",
        });
      }

      await connection.query(
        `INSERT INTO payments
                 (reservation_id, amount, payment_method, payment_status)
                 VALUES (?, ?, ?, 'Paid')`,
        [reservation_id, reservation.amount, method],
      );

      await connection.query(
        `UPDATE reservations
                 SET status = 'Confirmed'
                 WHERE reservation_id = ?`,
        [reservation_id],
      );

      await connection.query(
        `UPDATE parking_slots
                 SET status = 'Reserved'
                 WHERE slot_id = ?`,
        [reservation.slot_id],
      );

      await connection.commit();
      await recordActivity(
        req,
        "Payment recorded",
        `Recorded ${method} payment of ${Number(reservation.amount).toFixed(2)} for reservation RES-${reservation_id}.`,
      );

      res.status(201).json({
        message: "Demo payment recorded and reservation confirmed.",
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

// =====================================================
// GET PAYMENT RECORDS (ADMIN)
// =====================================================

app.get(
  "/api/payments",
  currentUser,
  allow("admin"),
  asyncRoute(async (_req, res) => {
    const [rows] = await pool.query(`
            SELECT
                p.*,
                r.reservation_date,
                r.reservation_time,
                r.archived_at,
                s.slot_number,
                u.first_name,
                u.last_name
            FROM payments p
            JOIN reservations r
                ON r.reservation_id = p.reservation_id
            JOIN parking_slots s
                ON s.slot_id = r.slot_id
            JOIN users u
                ON u.user_id = r.user_id
            ORDER BY p.created_at DESC
        `);

    res.json(rows);
  }),
);

// =====================================================
// GET PERMANENTLY ARCHIVED PAYMENT HISTORY (ADMIN)
// =====================================================

app.get(
  "/api/payment-history-archive",
  currentUser,
  allow("admin"),
  asyncRoute(async (_req, res) => {
    const [rows] = await pool.query(`
            SELECT *
            FROM payment_history_archive
            ORDER BY archived_at DESC
        `);

    res.json(rows);
  }),
);

// =====================================================
// GET USERS (ADMIN)
// =====================================================

app.get(
  "/api/users",
  currentUser,
  allow("admin"),
  asyncRoute(async (_req, res) => {
    const [rows] = await pool.query(`
            SELECT
                user_id,
                first_name,
                last_name,
                email,
                role,
                created_at
            FROM users
            ORDER BY created_at DESC
        `);

    res.json(rows);
  }),
);

// =====================================================
// CHANGE USER ROLE (ADMIN)
// =====================================================

app.patch(
  "/api/users/:id/role",
  currentUser,
  allow("admin"),
  asyncRoute(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    const { role } = req.body;

    if (!["admin", "attendant", "user"].includes(role)) {
      return res.status(400).json({
        message: "Invalid role.",
      });
    }

    if (Number(req.params.id) === Number(req.user.user_id)) {
      return res.status(400).json({
        message: "You cannot change your own role.",
      });
    }

    const [result] = await pool.query(
      `UPDATE users
             SET role = ?
             WHERE user_id = ?`,
      [role, req.params.id],
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.json({
      message: "User role updated.",
    });
  }),
);

// =====================================================
// DASHBOARD ACTIVITY FEED
// =====================================================

app.get(
  "/api/activity-logs",
  currentUser,
  allow("admin", "attendant"),
  asyncRoute(async (_req, res) => {
    const [rows] = await pool.query(
      `SELECT log_id, actor_name, actor_role, action, description, created_at
       FROM activity_logs
       ORDER BY created_at DESC
       LIMIT 30`,
    );
    res.json(rows);
  }),
);

// =====================================================
// REVENUE ANALYTICS
// =====================================================

app.get(
  "/api/revenue-analytics",
  currentUser,
  allow("admin"),
  asyncRoute(async (req, res) => {
    const period = ["week", "month", "year"].includes(req.query.period)
      ? req.query.period
      : "week";

    let sql;
    if (period === "year") {
      sql = `SELECT DATE_FORMAT(created_at, '%Y-%m') AS bucket,
                    DATE_FORMAT(created_at, '%b') AS label,
                    COALESCE(SUM(amount), 0) AS revenue
             FROM payments
             WHERE payment_status = 'Paid'
               AND created_at >= DATE_SUB(CURDATE(), INTERVAL 11 MONTH)
             GROUP BY DATE_FORMAT(created_at, '%Y-%m')
             ORDER BY bucket`;
    } else {
      const days = period === "month" ? 30 : 7;
      sql = `SELECT DATE(created_at) AS bucket,
                    DATE_FORMAT(created_at, '%b %e') AS label,
                    COALESCE(SUM(amount), 0) AS revenue
             FROM payments
             WHERE payment_status = 'Paid'
               AND created_at >= DATE_SUB(CURDATE(), INTERVAL ${days - 1} DAY)
             GROUP BY DATE(created_at)
             ORDER BY bucket`;
    }

    const [rows] = await pool.query(sql);
    res.json({ period, rows });
  }),
);

// =====================================================
// ERROR HANDLER
// =====================================================

app.use((err, _req, res, _next) => {
  console.error("ParkEase API error:", err);

  if (err.code === "ER_DUP_ENTRY") {
    return res.status(409).json({
      message: "That record already exists.",
    });
  }

  if (
    err.code === "ER_NO_REFERENCED_ROW_2" ||
    err.code === "ER_ROW_IS_REFERENCED_2"
  ) {
    return res.status(409).json({
      message:
        "This record is connected to another database record and cannot be changed or deleted.",
    });
  }

  if (
    err.code === "ECONNREFUSED" ||
    err.code === "ER_BAD_DB_ERROR" ||
    err.code === "ER_ACCESS_DENIED_ERROR"
  ) {
    return res.status(500).json({
      message:
        "Cannot connect to MySQL. Check XAMPP and backend/.env settings.",
    });
  }

  res.status(500).json({
    message:
      "Something went wrong on the server. Check the backend terminal for details.",
  });
});

// =====================================================
// START SERVER
// =====================================================

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`ParkEase API running at http://localhost:${PORT}`);
  console.log(`Allowed frontend origins: ${[...allowedOrigins].join(", ")}`);
});

async function shutdown(signal) {
  console.log(`${signal} received. Closing ParkEase API...`);
  server.close(async () => {
    try {
      await pool.end();
    } finally {
      process.exit(0);
    }
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
