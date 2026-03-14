import { useEffect, useState } from "react";
import { Box, Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import { getDashboard } from "../api/financeApi";
import type { DashboardResponse } from "../types/api";

export default function DashboardTab() {
  const [data, setData] = useState<DashboardResponse | null>(null);

  useEffect(() => {
    const load = async () => setData(await getDashboard());
    load();
  }, []);

  if (!data) {
    return <Typography variant="body2">Loading dashboard...</Typography>;
  }

  return (
    <Stack spacing={2}>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" }, gap: 1 }}>
        <Card><CardContent><Typography variant="caption">Total Events</Typography><Typography variant="h5">{data.stats.total_events}</Typography></CardContent></Card>
        <Card><CardContent><Typography variant="caption">Completed</Typography><Typography variant="h5">{data.stats.modules_completed}</Typography></CardContent></Card>
        <Card><CardContent><Typography variant="caption">Avg Quiz</Typography><Typography variant="h5">{data.stats.avg_quiz_score ?? "-"}</Typography></CardContent></Card>
        <Card><CardContent><Typography variant="caption">Modules</Typography><Typography variant="h5">{data.stats.modules_seen.length}</Typography></CardContent></Card>
      </Box>

      <Card>
        <CardContent>
          <Typography variant="subtitle1" fontWeight={700}>Recent Activity</Typography>
          <Stack spacing={1} sx={{ mt: 1 }}>
            {data.recent_events.slice(0, 10).map((event) => (
              <Stack key={event.id} direction={{ xs: "column", sm: "row" }} justifyContent="space-between">
                <Stack direction="row" spacing={1}>
                  <Chip label={event.event_type} size="small" />
                  <Typography variant="body2">{event.module_name}</Typography>
                </Stack>
                <Typography variant="caption" color="text.secondary">{new Date(event.created_at).toLocaleString()}</Typography>
              </Stack>
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
