import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { pageTransition } from '@/animations/variants'

type PageTransitionProps = {
  children: ReactNode
}

export function PageTransition({ children }: PageTransitionProps) {
  return (
    <motion.div variants={pageTransition} initial="initial" animate="animate" exit="exit">
      {children}
    </motion.div>
  )
}
