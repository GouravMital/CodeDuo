import { useState, useRef, useEffect } from "react";
import { 
  Box, 
  Button, 
  Card, 
  CardContent, 
  Stack, 
  TextField, 
  Typography, 
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
  Divider,
  Paper,
  Fab
} from "@mui/material";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import SendIcon from "@mui/icons-material/Send";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import { runTextAgent, runVoiceAgent } from "../api/financeApi";
import type { AgentResponse, LearnerProfile } from "../types/api";

interface Props {
  profile: LearnerProfile;
}

export default function AgentTab({ profile }: Props) {
  const [text, setText] = useState("Teach me smart spending habits for a student in Hyderabad.");
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState<AgentResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const recognitionRef = useRef<any>(null);
  const finalTranscriptRef = useRef("");

  // Initialize speech recognition
  useEffect(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setError("Speech recognition is not available in this browser. Please try Chrome or Edge.");
      return;
    }
    
    const recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = `${profile.language}-IN`;
    
    recognition.onstart = () => {
      setIsRecording(true);
      finalTranscriptRef.current = "";
    };
    
    recognition.onend = () => {
      setIsRecording(false);
      // Set the final transcript when recording ends
      setTranscript(finalTranscriptRef.current);
    };
    
    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setError("Microphone access denied or speech not recognized.");
      setIsRecording(false);
    };
    
    recognition.onresult = (event: any) => {
      let interimTranscript = "";
      let finalTranscript = "";
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }
      
      // Update the final transcript reference
      finalTranscriptRef.current = finalTranscript;
      
      // Show both interim and final results in real-time
      setTranscript(finalTranscript + (interimTranscript ? ` ${interimTranscript}` : ""));
    };
    
    recognitionRef.current = recognition;
  }, [profile.language]);

  const startRecording = () => {
    if (!recognitionRef.current) {
      setError("Speech recognition not available");
      return;
    }
    
    setError(null);
    setTranscript("");
    finalTranscriptRef.current = "";
    recognitionRef.current.start();
  };

  const stopRecording = () => {
    if (recognitionRef.current && isRecording) {
      recognitionRef.current.stop();
    }
  };

  const askText = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await runTextAgent({ 
        text, 
        language: profile.language, 
        learner: { ...profile, region: "Hyderabad, Telangana" } 
      });
      setResult(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to get agent response.");
    } finally {
      setLoading(false);
    }
  };

  const askVoice = async () => {
    const finalText = finalTranscriptRef.current || transcript;
    if (!finalText.trim()) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await runVoiceAgent({ 
        transcript: finalText, 
        language: profile.language, 
        learner: { ...profile, region: "Hyderabad, Telangana" } 
      });
      setResult(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to get agent response.");
    } finally {
      setLoading(false);
    }
  };

  const speak = () => {
    if (!result?.tts || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel(); // Stop current speech
    const utterance = new SpeechSynthesisUtterance(result.tts);
    utterance.lang = `${profile.language}-IN`;
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <Stack spacing={3}>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3 }}>
        <Card variant="outlined" sx={{ borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
          <CardContent>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
              <SendIcon color="primary" fontSize="small" />
              <Typography variant="subtitle1" fontWeight={700}>Text-to-Mentor</Typography>
            </Stack>
            <TextField 
              fullWidth 
              multiline 
              minRows={4} 
              placeholder="Ask me anything about Hyderabad student finance..."
              value={text} 
              onChange={(e) => setText(e.target.value)} 
              sx={{ mb: 2 }} 
            />
            <Button 
              variant="contained" 
              fullWidth 
              onClick={askText} 
              disabled={loading || !text.trim()}
              startIcon={loading && result?.mode === "text" ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
              sx={{ borderRadius: 2 }}
            >
              Ask Mentor
            </Button>
          </CardContent>
        </Card>

        <Card variant="outlined" sx={{ borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
          <CardContent>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
              <MicIcon color="secondary" fontSize="small" />
              <Typography variant="subtitle1" fontWeight={700}>Voice-to-Mentor</Typography>
            </Stack>
            
            <Paper 
              variant="outlined" 
              sx={{ 
                p: 2, 
                mb: 2, 
                minHeight: 110, 
                maxHeight: 110, 
                overflowY: "auto", 
                bgcolor: "rgba(0,0,0,0.02)",
                borderRadius: 2,
                borderStyle: "dashed"
              }}
            >
              <Typography variant="body2" color={transcript ? "text.primary" : "text.secondary"}>
                {transcript || (isRecording ? "🎤 Listening... Speak now!" : "Click the mic to start speaking in your local language...")}
              </Typography>
            </Paper>

            <Stack direction="row" spacing={2}>
              <Tooltip title={isRecording ? "Stop Recording" : "Start Recording"}>
                <Button 
                  variant={isRecording ? "contained" : "outlined"}
                  color={isRecording ? "error" : "primary"}
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={loading}
                  sx={{ borderRadius: 2, flex: 1 }}
                  startIcon={isRecording ? <MicOffIcon /> : <MicIcon />}
                >
                  {isRecording ? "Stop" : "Record"}
                </Button>
              </Tooltip>
              <Button 
                variant="contained" 
                color="secondary"
                onClick={askVoice} 
                disabled={loading || !transcript.trim() || isRecording}
                sx={{ borderRadius: 2, flex: 1 }}
                startIcon={loading && result?.mode === "voice" ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
              >
                Send Voice
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Box>

      {error && (
        <Alert severity="error" sx={{ borderRadius: 2 }}>{error}</Alert>
      )}

      {result && (
        <Card elevation={3} sx={{ borderRadius: 3, overflow: "hidden", border: "1px solid", borderColor: "primary.light" }}>
          <Box sx={{ bgcolor: "primary.main", color: "white", px: 2, py: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <SmartToyIcon fontSize="small" />
              <Typography variant="subtitle2" fontWeight={700}>Mentor Response ({result.mode === "text" ? "Chat" : "Voice"})</Typography>
            </Stack>
            <Tooltip title="Listen to response">
              <IconButton size="small" color="inherit" onClick={speak}>
                <VolumeUpIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="body1" sx={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}>
              {result.response.summary}
            </Typography>
            
            <Divider sx={{ my: 2 }} />
            
            <Typography variant="subtitle2" color="primary.main" fontWeight={800} gutterBottom>
              ACTION STEPS:
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ gap: 1 }}>
              {result.response.action_plan.map((step, i) => (
                <Paper key={i} variant="outlined" sx={{ px: 1.5, py: 0.5, borderRadius: 2, bgcolor: "rgba(0,0,0,0.01)", fontSize: "0.85rem" }}>
                  {step}
                </Paper>
              ))}
            </Stack>
          </CardContent>
        </Card>
      )}
    </Stack>
  );
}