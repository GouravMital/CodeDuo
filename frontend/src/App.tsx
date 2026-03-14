import { useEffect, useState } from "react";
import {
  Box,
  Button,
  ButtonGroup,
  Chip,
  Container,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import InsightsIcon from "@mui/icons-material/Insights";
import RecordVoiceOverIcon from "@mui/icons-material/RecordVoiceOver";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import BarChartIcon from "@mui/icons-material/BarChart";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import { motion } from "framer-motion";

import AuthPage from "./components/AuthPage";
import Header from "./components/Header";
import CoachTab from "./components/CoachTab";
import AgentTab from "./components/AgentTab";
import SchemesTab from "./components/SchemesTab";
import MarketTab from "./components/MarketTab";
import DashboardTab from "./components/DashboardTab";
import EventsTab from "./components/EventsTab";
import type { AuthResponse, AuthUser, LearnerLevel, LearnerProfile } from "./types/api";

const defaultProfile = (level: LearnerLevel = "undergraduate"): LearnerProfile => ({
  name: "",
  age: level === "class_11_12" ? 16 : 21,
  level,
  language: "en",
  region: "Hyderabad, Telangana",
  monthly_income: level === "class_11_12" ? 3000 : 15000,
  monthly_expenses: level === "class_11_12" ? 2200 : 11000,
  risk_appetite: "low",
});

const levelLabel: Record<LearnerLevel, string> = {
  class_11_12: "10th-12th",
  undergraduate: "Bachelors",
  graduate: "Masters",
};

export default function App() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [authToken, setAuthToken] = useState<string | null>(() => localStorage.getItem("auth_token"));
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => {
    try {
      const raw = localStorage.getItem("auth_user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [profile, setProfile] = useState<LearnerProfile>(() => {
    try {
      const raw = localStorage.getItem("auth_user");
      if (raw) {
        const u: AuthUser = JSON.parse(raw);
        return { ...defaultProfile(u.level), name: u.name, language: u.language };
      }
    } catch {
      return defaultProfile();
    }
    return defaultProfile();
  });
  const [tab, setTab] = useState(0);

  useEffect(() => {
    if (authToken) {
      localStorage.setItem("auth_token", authToken);
    } else {
      localStorage.removeItem("auth_token");
    }
  }, [authToken]);

  useEffect(() => {
    if (authUser) {
      localStorage.setItem("auth_user", JSON.stringify(authUser));
    } else {
      localStorage.removeItem("auth_user");
    }
  }, [authUser]);

  const handleAuth = (res: AuthResponse) => {
    setAuthToken(res.access_token);
    setAuthUser(res.user);
    setProfile({ ...defaultProfile(res.user.level), name: res.user.name, language: res.user.language });
  };

  const handleLogout = () => {
    setAuthToken(null);
    setAuthUser(null);
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
  };

  const switchTrack = (level: LearnerLevel) => {
    setProfile((prev) => ({
      ...prev,
      level,
      age: level === "class_11_12" ? 16 : level === "undergraduate" ? 21 : 24,
      monthly_income: level === "class_11_12" ? 3000 : level === "undergraduate" ? 15000 : 35000,
      monthly_expenses: level === "class_11_12" ? 2200 : level === "undergraduate" ? 11000 : 22000,
    }));
  };

  if (!authToken || !authUser) {
    return <AuthPage onAuth={handleAuth} />;
  }

  const tabs = [
    { label: "Finance Coach", icon: <InsightsIcon /> },
    { label: "Voice & Text", icon: <RecordVoiceOverIcon /> },
    { label: "Schemes", icon: <AccountBalanceIcon /> },
    { label: "Events", icon: <EmojiEventsIcon /> },
    { label: "Market", icon: <ShowChartIcon /> },
    { label: "Dashboard", icon: <BarChartIcon /> },
  ];

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", display: "flex", flexDirection: "column" }}>
      <Header user={authUser} onLogout={handleLogout} />

      <Container maxWidth="lg" sx={{ py: 3, flexGrow: 1 }}>
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, sm: 3 },
              mb: 3,
              borderRadius: 3,
              color: "white",
              background: "linear-gradient(135deg, #0f766e 0%, #0e4c92 100%)",
            }}
          >
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={2}>
              <Box>
                <Typography variant="h5" fontWeight={800}>
                  Hey, {authUser.name.split(" ")[0]}!
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  {profile.level === "class_11_12"
                    ? "10th-12th track: budgeting, UPI safety, and savings habits."
                    : profile.level === "undergraduate"
                    ? "Bachelors track: internship income, investing basics, and credit growth."
                    : "Masters track: salary planning, tax optimization, and wealth strategy."}
                </Typography>
              </Box>

              <Stack direction="row" spacing={1} flexWrap="wrap">
                <ButtonGroup
                  size="small"
                  variant="outlined"
                  sx={{
                    "& .MuiButton-root": {
                      color: "white",
                      borderColor: "rgba(255,255,255,0.45)",
                    },
                  }}
                >
                  {(["class_11_12", "undergraduate", "graduate"] as LearnerLevel[]).map((lv) => (
                    <Button
                      key={lv}
                      onClick={() => switchTrack(lv)}
                      sx={{
                        fontWeight: profile.level === lv ? 700 : 400,
                        bgcolor: profile.level === lv ? "rgba(255,255,255,0.2)" : "transparent",
                      }}
                    >
                      {levelLabel[lv]}
                    </Button>
                  ))}
                </ButtonGroup>
                <Chip label="Hyderabad" sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "white" }} />
              </Stack>
            </Stack>
          </Paper>
        </motion.div>

        <Paper sx={{ borderRadius: 3, overflow: "hidden", border: "1px solid", borderColor: "divider" }}>
          <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              variant={isMobile ? "scrollable" : "fullWidth"}
              scrollButtons="auto"
              allowScrollButtonsMobile
            >
              {tabs.map((tabItem) => (
                <Tab
                  key={tabItem.label}
                  icon={tabItem.icon}
                  iconPosition={isMobile ? "top" : "start"}
                  label={isMobile ? undefined : tabItem.label}
                  aria-label={tabItem.label}
                />
              ))}
            </Tabs>
          </Box>

          <Box sx={{ p: { xs: 2, sm: 3 } }}>
            {tab === 0 && <CoachTab profile={profile} onProfileChange={setProfile} />}
            {tab === 1 && <AgentTab profile={profile} />}
            {tab === 2 && <SchemesTab level={profile.level} />}
            {tab === 3 && <EventsTab profile={profile} />}
            {tab === 4 && <MarketTab />}
            {tab === 5 && <DashboardTab />}
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
