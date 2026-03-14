import { useState } from "react";
import { Box, Button, Card, CardContent, Slider, Stack, TextField, Typography } from "@mui/material";
import { market, simulate } from "../api/financeApi";
import type { MarketResponse, SimulateResponse } from "../types/api";

export default function MarketTab() {
  const [ticker, setTicker] = useState("INFY.NS");
  const [quote, setQuote] = useState<MarketResponse | null>(null);
  const [sim, setSim] = useState<SimulateResponse | null>(null);
  const [amount, setAmount] = useState(50000);
  const [years, setYears] = useState(8);
  const [cagr, setCagr] = useState(12);

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 }}>
      <Card>
        <CardContent>
          <Typography variant="subtitle1" fontWeight={700}>Market Snapshot</Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ mt: 1 }}>
            <TextField label="Ticker" value={ticker} onChange={(e) => setTicker(e.target.value)} fullWidth />
            <Button variant="contained" onClick={async () => setQuote(await market(ticker))}>Fetch</Button>
          </Stack>
          {quote && (
            <Typography variant="body2" sx={{ mt: 2, whiteSpace: "pre-wrap" }}>
              {JSON.stringify(quote.quote, null, 2)}
            </Typography>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="subtitle1" fontWeight={700}>Investment Simulator</Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>Amount: INR {amount.toLocaleString("en-IN")}</Typography>
          <Slider value={amount} min={1000} max={500000} step={1000} onChange={(_, v) => setAmount(v as number)} />
          <Typography variant="body2">Years: {years}</Typography>
          <Slider value={years} min={1} max={30} onChange={(_, v) => setYears(v as number)} />
          <Typography variant="body2">Expected CAGR: {cagr}%</Typography>
          <Slider value={cagr} min={4} max={30} onChange={(_, v) => setCagr(v as number)} />
          <Button
            variant="contained"
            sx={{ mt: 1 }}
            onClick={async () => setSim(await simulate({ ticker, amount_inr: amount, horizon_years: years, expected_cagr: cagr }))}
          >
            Simulate
          </Button>
          {sim && (
            <Typography variant="body2" sx={{ mt: 2, whiteSpace: "pre-wrap" }}>
              {JSON.stringify(sim, null, 2)}
            </Typography>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
