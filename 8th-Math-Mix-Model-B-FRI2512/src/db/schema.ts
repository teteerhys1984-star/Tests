import {pgTable,serial,text,jsonb} from 'drizzle-orm/pg-core';
export const attempts=pgTable('math_attempts',{id:serial().primaryKey(),name:text().notNull(),answers:jsonb().$type<string[][]>().notNull(),scores:jsonb().$type<number[][]>().notNull()});
