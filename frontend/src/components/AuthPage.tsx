import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  MenuItem,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import { motion } from "framer-motion";
import { login, register } from "../api/financeApi";
import type { AuthResponse, LanguageCode, LearnerLevel } from "../types/api";

interface Props {
  onAuth: (response: AuthResponse) => void;
}

const levels: Array<{ value: LearnerLevel; label: string }> = [
  { value: "class_11_12", label: "10th-12th" },
  { value: "undergraduate", label: "Bachelors" },
  { value: "graduate", label: "Masters" },
];

const languages: Array<{ value: LanguageCode; label: string }> = [
  { value: "en", label: "English" },
  { value: "te", label: "Telugu" },
  { value: "hi", label: "Hindi" },
  { value: "ta", label: "Tamil" },
  { value: "kn", label: "Kannada" },
  { value: "bn", label: "Bengali" },
];

export default function AuthPage({ onAuth }: Props) {
  const [tab, setTab] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [level, setLevel] = useState<LearnerLevel>("undergraduate");
  const [language, setLanguage] = useState<LanguageCode>("en");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const doRegister = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await register({
        name,
        email,
        password,
        level,
        language,
        region: "Hyderabad, Telangana",
      });
      onAuth(result);
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const doLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await login({ email: loginEmail, password: loginPassword });
      onAuth(result);
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        p: 2,
        background: "radial-gradient(circle at 20% 20%, #0f766e 0%, #0e4c92 60%, #08345f 100%)",
      }}
    >
      <Box sx={{ width: "100%", maxWidth: 980, display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 420px" }, gap: 3 }}>
        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}>
          <Stack spacing={2} sx={{ color: "white", p: { xs: 0, md: 2 } }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <AccountBalanceIcon />
              <Typography variant="h4" fontWeight={700}>Hyderabad Finance Studio</Typography>
            </Stack>
            <Typography variant="h6" sx={{ opacity: 0.9 }}>
              Student-first finance coaching with voice, schemes, and progress tracking.
            </Typography>
            <Chip label="Hyderabad Students Only" sx={{ width: "fit-content", bgcolor: "rgba(255,255,255,0.2)", color: "white" }} />
          </Stack>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardContent>
              <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="fullWidth" sx={{ mb: 2 }}>
                <Tab label="Login" />
                <Tab label="Register" />
              </Tabs>

              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

              {tab === 0 ? (
                <Stack spacing={2}>
                  <TextField label="Email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} fullWidth />
                  <TextField label="Password" type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} fullWidth />
                  <Button variant="contained" onClick={doLogin} disabled={loading}>Sign In</Button>
                </Stack>
              ) : (
                <Stack spacing={2}>
                  <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} fullWidth />
                  <TextField label="Email" value={email} onChange={(e) => setEmail(e.target.value)} fullWidth />
                  <TextField label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} fullWidth />
                  <TextField label="Level" select value={level} onChange={(e) => setLevel(e.target.value as LearnerLevel)} fullWidth>
                    {levels.map((l) => <MenuItem key={l.value} value={l.value}>{l.label}</MenuItem>)}
                  </TextField>
                  <TextField label="Language" select value={language} onChange={(e) => setLanguage(e.target.value as LanguageCode)} fullWidth>
                    {languages.map((l) => <MenuItem key={l.value} value={l.value}>{l.label}</MenuItem>)}
                  </TextField>
                  <Button variant="contained" onClick={doRegister} disabled={loading}>Create Account</Button>
                </Stack>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </Box>
    </Box>
  );
}
