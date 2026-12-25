const { z } = require('zod');

const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    role: z.enum(['user', 'admin']).optional(),
  }),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
});

const transactionSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    amount: z.number({ required_error: 'Amount must be a number' }),
    type: z.enum(['income', 'expense']),
    category: z.string().min(1, 'Category is required'),
    date: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: 'Invalid date format (use YYYY-MM-DD)',
    }),
  }),
});

const updateTransactionSchema = z.object({
  body: z.object({
    title: z.string().min(1).optional(),
    amount: z.number().optional(),
    type: z.enum(['income', 'expense']).optional(),
    category: z.string().min(1).optional(),
    date: z
      .string()
      .refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid date format' })
      .optional(),
  }),
});

module.exports = {
  registerSchema,
  loginSchema,
  transactionSchema,
  updateTransactionSchema,
};