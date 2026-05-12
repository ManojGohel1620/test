import * as yup from 'yup'

export const loginSchema = yup.object({
  username: yup.string().min(2, 'Username is too short').required('Username is required'),
  password: yup.string().min(3, 'Password is too short').required('Password is required'),
  remember: yup.boolean().optional(),
})

export const registerSchema = yup.object({
  firstName: yup.string().min(2, 'Required').required('First name is required'),
  lastName: yup.string().min(2, 'Required').required('Last name is required'),
  email: yup.string().email('Enter a valid email').required('Email is required'),
  username: yup.string().min(3, 'Username is too short').required('Username is required'),
  password: yup.string().min(4, 'Use at least 4 characters').required('Password is required'),
})

export const productSchema = yup.object({
  title: yup.string().min(3, 'Title is required').required(),
  description: yup.string().min(8, 'Add more detail').required(),
  price: yup
    .number()
    .typeError('Price must be a number')
    .positive('Must be positive')
    .required(),
  stock: yup
    .number()
    .integer('Whole units only')
    .min(0, 'Cannot be negative')
    .required(),
  category: yup.string().min(2, 'Pick a category').required(),
  brand: yup.string().optional(),
  discountPercentage: yup
    .number()
    .min(0)
    .max(95)
    .optional()
    .transform((v) => (Number.isNaN(v) ? undefined : v)),
})
