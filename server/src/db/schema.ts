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

/**
 * Someone using the app. The columns match what Better Auth expects, so sign in
 * (sprint 4) can use this table as it is. Until then there's one local user.
 */
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  createdAt: createdAt(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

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
