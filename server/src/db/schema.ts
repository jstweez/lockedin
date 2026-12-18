import {
  boolean,
  doublePrecision,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
const updatedAt = () =>
  timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date())

// users, sessions, accounts and verifications are the tables Better Auth signs people in with.
// Their columns are the ones it expects, so don't rename them.

/** Someone using the app. */
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  // Picked after signing in for the first time, so it's empty until then. Always lowercase.
  username: text('username').unique(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
})

/** A signed-in device. The browser keeps the token in a cookie. */
export const sessions = pgTable(
  'sessions',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    token: text('token').notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index('sessions_user_id_idx').on(table.userId)],
)

/** A Google or GitHub account someone signs in with. One person can link both. */
export const accounts = pgTable(
  'accounts',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    // "google" or "github", and the person's id on that site.
    providerId: text('provider_id').notNull(),
    accountId: text('account_id').notNull(),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
    scope: text('scope'),
    // Only for email and password sign in, which the app doesn't offer.
    password: text('password'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index('accounts_user_id_idx').on(table.userId)],
)

/** Short-lived values, such as the check that a Google sign in started here. */
export const verifications = pgTable(
  'verifications',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index('verifications_identifier_idx').on(table.identifier)],
)

/** A habit someone tracks, such as programming or chess. */
export const habits = pgTable(
  'habits',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    // Which habit it is, matching the app's list, such as "code" or "chess".
    key: text('key').notNull(),
    // Where it sits in their list, from 0.
    position: integer('position').notNull().default(0),
    createdAt: createdAt(),
  },
  // Each person tracks a habit once.
  (table) => [unique('habits_user_key_unique').on(table.userId, table.key)],
)

/** One logged activity, such as 45 minutes of programming or 3 games of chess. */
export const entries = pgTable(
  'entries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    habitId: uuid('habit_id')
      .notNull()
      .references(() => habits.id, { onDelete: 'cascade' }),
    // Minutes for timed habits, otherwise the habit's own unit. Can have decimals, such as 6.2 miles.
    amount: doublePrecision('amount').notNull(),
    // Matches the app's 280-character limit.
    note: varchar('note', { length: 280 }),
    // When it happened, which can be earlier than when it was logged.
    loggedAt: timestamp('logged_at', { withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  // Today and the history pages look up someone's entries by when they happened.
  (table) => [index('entries_user_logged_at_idx').on(table.userId, table.loggedAt)],
)
