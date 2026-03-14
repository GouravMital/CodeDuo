import { useEffect, useState } from "react";
import { Box, Card, CardContent, Chip, Stack, Typography, Alert, CircularProgress } from "@mui/material";
import { searchSchemes } from "../api/financeApi";
import type { LearnerLevel, SchemeEntry } from "../types/api";

interface Props {
  level: LearnerLevel;
}

export default function SchemesTab({ level }: Props) {
  const [schemes, setSchemes] = useState<SchemeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      
      try {
        console.log(`Loading schemes for level: ${level}`);
        const data = await searchSchemes({ state: "Telangana", district: "Hyderabad", level });
        console.log("Schemes response:", data);
        
        if (data && data.schemes && Array.isArray(data.schemes)) {
          setSchemes(data.schemes);
        } else {
          console.warn("Invalid schemes data format:", data);
          setSchemes([]);
        }
      } catch (err: any) {
        console.error("Failed to load schemes:", err);
        setError(err.message || "Failed to load schemes");
        setSchemes([]);
      } finally {
        setLoading(false);
      }
    };
    
    load();
  }, [level]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", p: 4, minHeight: 200 }}>
        <CircularProgress size={40} />
        <Typography color="text.secondary" sx={{ ml: 2 }}>Loading local schemes...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="warning" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Typography color="text.secondary" textAlign="center">
          No specific schemes found for {level.replace("_", " ")} students in Hyderabad.
        </Typography>
      </Box>
    );
  }

  if (schemes.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography color="text.secondary" variant="body1" gutterBottom>
          No specific schemes found for {level.replace("_", " ")} students in Hyderabad yet.
        </Typography>
        <Typography color="text.secondary" variant="body2">
          New schemes will be added soon. Check back later!
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 }}>
      {schemes.map((scheme, index) => (
        <Card key={`${scheme.scheme_name}-${index}`} sx={{ borderRadius: 2, height: "100%", border: "1px solid", borderColor: "divider" }}>
          <CardContent>
            <Typography variant="subtitle1" fontWeight={700} color="primary.main" gutterBottom>
              {scheme.scheme_name}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
              {scheme.benefit}
            </Typography>
            <Typography variant="body2" sx={{ mt: 1, fontWeight: 500, mb: 2 }}>
              Eligibility: {scheme.eligibility}
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mt: 1.5 }}>
              {scheme.language_support?.map((lang) => (
                <Chip key={lang} label={lang.toUpperCase()} size="small" variant="outlined" sx={{ fontSize: "0.65rem", height: 20 }} />
              ))}
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}
