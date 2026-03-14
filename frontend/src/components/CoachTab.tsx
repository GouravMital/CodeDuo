import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import SavingsOutlinedIcon from "@mui/icons-material/SavingsOutlined";
import TrendingUpOutlinedIcon from "@mui/icons-material/TrendingUpOutlined";
import type { CoachResponse, LearnerProfile, RiskAppetite } from "../types/api";
import { coach } from "../api/financeApi";

interface Props {
  profile: LearnerProfile;
  onProfileChange: (next: LearnerProfile) => void;
}

interface SummaryBlock {
  title: string;
  narrative: string[];
  details: Array<{ label: string; value: string }>;
}

const detailLabels = ["Action", "Why", "How", "Location Tip", "Risk Note", "Next Steps", "Benefit"];
const detailPattern = new RegExp(`(${detailLabels.join("|")}):`, "g");

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatLevel(level: LearnerProfile["level"]): string {
  if (level === "class_11_12") return "Class 11-12";
  if (level === "graduate") return "Masters / Graduate";
  return "Bachelors / UG";
}

function cleanInlineMarkdown(value: string): string {
  return value.replace(/\*\*/g, "").replace(/`/g, "").replace(/\s+/g, " ").trim();
}

function parseBlock(segment: string): SummaryBlock {
  const cleaned = cleanInlineMarkdown(segment).replace(/^#{1,6}\s*/, "").trim();
  const match = Array.from(cleaned.matchAll(detailPattern))[0];
  const title = cleanInlineMarkdown(match ? cleaned.slice(0, match.index).trim() : cleaned);
  const body = match ? cleaned.slice(match.index).trim() : "";

  const details = Array.from(body.matchAll(detailPattern)).map((labelMatch, index, allMatches) => {
    const label = labelMatch[1];
    const start = labelMatch.index! + label.length + 1;
    const end = index + 1 < allMatches.length ? allMatches[index + 1].index! : body.length;
    const value = cleanInlineMarkdown(body.slice(start, end));
    return { label, value };
  }).filter((item) => item.value.length > 0);

  const narrativeSource = match ? cleaned.slice(0, match.index).trim() : cleaned;
  const narrative = narrativeSource
    .split(/\.\s+(?=[A-Z0-9])/)
    .map((part) => cleanInlineMarkdown(part))
    .filter((part) => part.length > 0 && part !== title);

  return {
    title: title || "Coach Guidance",
    narrative,
    details,
  };
}

function parseSummary(summary: string): SummaryBlock[] {
  const normalized = summary
    .replace(/\r\n/g, "\n")
    .replace(/\s+---\s+/g, "\n---\n")
    .replace(/\n{3,}/g, "\n\n");

  return normalized
    .split(/\n?---\n?/)
    .map((segment) => segment.trim())
    .filter(Boolean)
    .map(parseBlock);
}

export default function CoachTab({ profile, onProfileChange }: Props) {
  const [goal, setGoal] = useState("Give me a practical financial plan for a student in Hyderabad.");
  const [result, setResult] = useState<CoachResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const monthlySurplus = Math.max(0, profile.monthly_income - profile.monthly_expenses);
  const summaryBlocks = result ? parseSummary(result.summary) : [];
  const heroBlock = summaryBlocks[0] ?? null;
  const detailBlocks = summaryBlocks.slice(1);

  const runCoach = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await coach({ learner: { ...profile, region: "Hyderabad, Telangana" }, goal });
      setResult(data);
    } catch (err: any) {
      console.error("Coach failed:", err);
      setError(err.response?.data?.detail || "Failed to connect to the Finance Coach. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stack spacing={3}>
      <Card variant="outlined" sx={{ borderRadius: 2, bgcolor: "rgba(0,0,0,0.02)" }}>
        <CardContent sx={{ p: 2 }}>
          <Typography variant="overline" fontWeight={700} color="text.secondary" gutterBottom display="block">
            Step 1: Your Financial Profile
          </Typography>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" }, gap: 2 }}>
            <TextField label="Monthly Income (₹)" type="number" size="small" value={profile.monthly_income} onChange={(e) => onProfileChange({ ...profile, monthly_income: Number(e.target.value) })} />
            <TextField label="Monthly Expenses (₹)" type="number" size="small" value={profile.monthly_expenses} onChange={(e) => onProfileChange({ ...profile, monthly_expenses: Number(e.target.value) })} />
            <TextField label="Risk Appetite" select size="small" value={profile.risk_appetite} onChange={(e) => onProfileChange({ ...profile, risk_appetite: e.target.value as RiskAppetite })}>
              <MenuItem value="low">Low (Safe)</MenuItem>
              <MenuItem value="medium">Medium (Balanced)</MenuItem>
              <MenuItem value="high">High (Growth)</MenuItem>
            </TextField>
          </Box>
        </CardContent>
      </Card>

      <Box>
        <Typography variant="overline" fontWeight={700} color="text.secondary" gutterBottom display="block">
          Step 2: Your Goal
        </Typography>
        <TextField
          placeholder="e.g., How can I save ₹5000 for a new laptop while studying in Hyderabad?"
          fullWidth
          multiline
          minRows={3}
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          sx={{ mb: 2 }}
        />
        <Button
          variant="contained"
          fullWidth
          size="large"
          onClick={runCoach}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SmartToyIcon />}
          sx={{ borderRadius: 2, py: 1.5, fontWeight: 700 }}
        >
          {loading ? "Generating Your Plan..." : "Get My Finance Plan"}
        </Button>
      </Box>

      {error && (
        <Alert severity="error" icon={<WarningAmberIcon />} sx={{ borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {result && (
        <Stack spacing={3}>
          <Card
            elevation={0}
            sx={{
              borderRadius: 4,
              overflow: "hidden",
              border: "1px solid",
              borderColor: "primary.light",
              background: "linear-gradient(135deg, rgba(11,112,103,0.14), rgba(11,112,103,0.04))",
            }}
          >
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Stack spacing={2.5}>
                <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2}>
                  <Box>
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                      <SmartToyIcon color="primary" />
                      <Typography variant="overline" fontWeight={800} color="primary.main">
                        Personal Finance Brief
                      </Typography>
                    </Stack>
                    <Typography variant="h5" fontWeight={900} color="text.primary" sx={{ mb: 0.5 }}>
                      {heroBlock?.title || `Plan for ${profile.name || "You"}`}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Built for {profile.name || "you"} in Hyderabad with a {profile.risk_appetite} risk profile and {formatCurrency(monthlySurplus)} monthly surplus.
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <Chip icon={<PlaceOutlinedIcon />} label={profile.region || "Hyderabad, Telangana"} color="primary" variant="outlined" />
                    <Chip icon={<SavingsOutlinedIcon />} label={`Surplus ${formatCurrency(monthlySurplus)}`} color="success" variant="outlined" />
                    <Chip icon={<TrendingUpOutlinedIcon />} label={formatLevel(profile.level)} color="default" variant="outlined" />
                  </Stack>
                </Stack>

                {heroBlock?.narrative.length ? (
                  <Stack spacing={1.25}>
                    {heroBlock.narrative.map((paragraph) => (
                      <Typography key={paragraph} variant="body1" sx={{ lineHeight: 1.8, color: "text.primary" }}>
                        {paragraph}
                      </Typography>
                    ))}
                  </Stack>
                ) : null}

                {heroBlock?.details.length ? (
                  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 1.5 }}>
                    {heroBlock.details.map((detail) => (
                      <Box
                        key={`${detail.label}-${detail.value}`}
                        sx={{
                          p: 1.5,
                          borderRadius: 2.5,
                          bgcolor: "rgba(255,255,255,0.68)",
                          border: "1px solid",
                          borderColor: "rgba(11,112,103,0.16)",
                        }}
                      >
                        <Typography variant="caption" sx={{ color: "primary.dark", fontWeight: 800, letterSpacing: 0.4 }}>
                          {detail.label.toUpperCase()}
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 0.5, lineHeight: 1.7 }}>
                          {detail.value}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                ) : null}

                <Divider />

                <Typography variant="subtitle2" fontWeight={800} sx={{ color: "text.secondary" }}>
                  LOCAL TIP FOR {profile.name ? profile.name.toUpperCase() : "YOU"}
                </Typography>
                <Alert icon={false} severity="info" sx={{ borderRadius: 2.5 }}>
                  {result.local_language_tip}
                </Alert>
              </Stack>
            </CardContent>
          </Card>

          {detailBlocks.length > 0 && (
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" }, gap: 2 }}>
              {detailBlocks.map((block, index) => (
                <Card key={`${block.title}-${index}`} variant="outlined" sx={{ borderRadius: 3, height: "100%" }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Typography variant="h6" fontWeight={800} sx={{ mb: 1.5 }}>
                      {block.title}
                    </Typography>
                    <Stack spacing={1.25}>
                      {block.narrative.map((paragraph) => (
                        <Typography key={paragraph} variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                          {paragraph}
                        </Typography>
                      ))}
                      {block.details.map((detail) => (
                        <Box key={`${detail.label}-${detail.value}`}>
                          <Typography variant="caption" sx={{ color: "primary.main", fontWeight: 800, letterSpacing: 0.35 }}>
                            {detail.label}
                          </Typography>
                          <Typography variant="body2" sx={{ lineHeight: 1.7 }}>
                            {detail.value}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}

          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={800} sx={{ mb: 2 }}>
                Your Action Plan
              </Typography>
              <List>
                {result.action_plan.map((action, idx) => (
                  <ListItem key={idx} disableGutters>
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      <CheckCircleOutlineIcon color="success" />
                    </ListItemIcon>
                    <ListItemText primary={action} />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>

          {result.suggested_tools.length > 0 && (
            <Box>
              <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1, ml: 1, color: "text.secondary" }}>
                SUGGESTED TOOLS
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {result.suggested_tools.map((tool) => (
                  <Chip key={tool} label={tool} color="primary" variant="outlined" sx={{ fontWeight: 600 }} />
                ))}
              </Stack>
            </Box>
          )}

          <Typography variant="caption" color="text.secondary" textAlign="center" sx={{ px: 2 }}>
            {result.disclaimer}
          </Typography>
        </Stack>
      )}
    </Stack>
  );
}
