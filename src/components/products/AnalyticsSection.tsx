import { Box, Chip, Grid, Stack, Typography, alpha, useTheme } from '@mui/material'
import { motion } from 'framer-motion'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { GlassCard } from '@/components/ui/GlassCard'
import { StatCardSkeleton } from '@/components/ui/SkeletonBlocks'
import { formatCurrency, formatNumber } from '@/utils/format'
import type { Product } from '@/types/models'
import { staggerContainer, fadeInUp } from '@/animations/variants'

type AnalyticsSectionProps = {
  items: Product[]
  totalCatalog: number
  categoriesCount: number
  loading?: boolean
}

function aggregateByCategory(items: Product[]) {
  const map = new Map<string, number>()
  for (const p of items) {
    map.set(p.category, (map.get(p.category) ?? 0) + 1)
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)
}

export function AnalyticsSection({
  items,
  totalCatalog,
  categoriesCount,
  loading,
}: AnalyticsSectionProps) {
  const theme = useTheme()
  const inventory = items.reduce((sum, p) => sum + (p.stock ?? 0), 0)
  const lowStock = items.filter((p) => p.stock < 20).length
  const avgPrice =
    items.length > 0 ? items.reduce((sum, p) => sum + p.price, 0) / items.length : 0

  const categoryRows = aggregateByCategory(items)
  const stockLeaders = [...items]
    .sort((a, b) => b.stock - a.stock)
    .slice(0, 10)
    .map((p) => ({ name: p.title.slice(0, 18), stock: p.stock }))

  const cards = [
    {
      label: 'Catalog volume',
      value: formatNumber(totalCatalog),
      hint: 'Total SKUs reported by DummyJSON',
      accent: theme.palette.primary.main,
    },
    {
      label: 'Category breadth',
      value: formatNumber(categoriesCount),
      hint: 'Distinct categories available',
      accent: theme.palette.secondary.main,
    },
    {
      label: 'Page inventory',
      value: formatNumber(inventory),
      hint: 'Units represented in this slice',
      accent: '#a855f7',
    },
    {
      label: 'Avg. price (slice)',
      value: formatCurrency(avgPrice || 0),
      hint: 'Blended ASP across loaded rows',
      accent: '#f97316',
    },
  ]

  if (loading) {
    return (
      <Grid container spacing={2}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Grid key={i} size={{ xs: 12, md: 6, xl: 3 }}>
            <StatCardSkeleton />
          </Grid>
        ))}
      </Grid>
    )
  }

  return (
    <Stack id="analytics" spacing={3} sx={{ scrollMarginTop: 96 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          flexWrap: 'wrap',
        }}
      >
        <Box>
          {/* <Typography variant="overline" color="text.secondary">
            Intelligence deck
          </Typography> */}
          <Typography variant="h5" sx={{ fontWeight: 900 }}>
            Operations analytics
          </Typography>
        </Box>
        <Chip
          label={`${lowStock} low-stock signals`}
          color={lowStock ? 'warning' : 'success'}
          variant="outlined"
        />
      </Box>

      <motion.div variants={staggerContainer} initial="hidden" animate="visible">
        <Grid container spacing={2}>
          {cards.map((card) => (
            <Grid key={card.label} size={{ xs: 12, md: 6, xl: 3 }}>
              <motion.div variants={fadeInUp}>
                <GlassCard sx={{ p: 2.5, height: '100%' }}>
                  <Typography variant="caption" color="text.secondary">
                    {card.label}
                  </Typography>
                  <Typography variant="h4" sx={{ mt: 1, fontWeight: 900 }}>
                    {card.value}
                  </Typography>
                  <Box
                    sx={{
                      mt: 2,
                      height: 4,
                      borderRadius: 999,
                      background: `linear-gradient(90deg, ${alpha(card.accent, 0.2)}, ${card.accent})`,
                    }}
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1.5, display: 'block' }}>
                    {card.hint}
                  </Typography>
                </GlassCard>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </motion.div>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <GlassCard sx={{ p: 2.5, height: 360 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800 }} gutterBottom>
              Category distribution (current page)
            </Typography>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={categoryRows}>
                <CartesianGrid strokeDasharray="4 8" opacity={0.25} />
                <XAxis dataKey="name" tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} />
                <YAxis tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} />
                <Tooltip
                  cursor={{ fill: alpha(theme.palette.primary.main, 0.08) }}
                  contentStyle={{
                    borderRadius: 12,
                    border: `1px solid ${alpha(theme.palette.divider, 0.35)}`,
                    background: alpha(theme.palette.background.paper, 0.92),
                  }}
                />
                <Bar dataKey="count" radius={[10, 10, 0, 0]} fill={theme.palette.primary.main} />
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }}>
          <GlassCard sx={{ p: 2.5, height: 360 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800 }} gutterBottom>
              Stock leaders
            </Typography>
            <ResponsiveContainer width="100%" height="85%">
              <AreaChart data={stockLeaders}>
                <defs>
                  <linearGradient id="stockFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={theme.palette.secondary.main} stopOpacity={0.9} />
                    <stop offset="95%" stopColor={theme.palette.secondary.main} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 8" opacity={0.25} />
                <XAxis dataKey="name" tick={{ fill: theme.palette.text.secondary, fontSize: 10 }} />
                <YAxis tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: `1px solid ${alpha(theme.palette.divider, 0.35)}`,
                    background: alpha(theme.palette.background.paper, 0.92),
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="stock"
                  stroke={theme.palette.secondary.main}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#stockFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </GlassCard>
        </Grid>
      </Grid>
    </Stack>
  )
}
