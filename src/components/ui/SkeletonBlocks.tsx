import { Box, Skeleton, Stack } from '@mui/material'

export function StatCardSkeleton() {
  return (
    <Box
      sx={{
        borderRadius: 3,
        p: 2.5,
        border: (t) => `1px solid ${t.palette.divider}`,
        background: (t) =>
          t.palette.mode === 'dark' ? 'rgba(15,23,42,0.55)' : 'rgba(255,255,255,0.65)',
      }}
    >
      <Skeleton variant="text" width="42%" height={18} sx={{ mb: 2 }} />
      <Skeleton variant="text" width="68%" height={40} />
      <Skeleton variant="rounded" height={10} sx={{ mt: 2, borderRadius: 999 }} />
    </Box>
  )
}

export function TableSkeletonRows({ rows = 8 }: { rows?: number }) {
  return (
    <Stack spacing={1.25}>
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} variant="rounded" height={52} sx={{ borderRadius: 2 }} />
      ))}
    </Stack>
  )
}
