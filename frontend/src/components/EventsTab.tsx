import { useState, useEffect } from "react";
import { 
  Box, 
  Card, 
  CardContent, 
  Typography, 
  Chip, 
  Button, 
  Grid, 
  Alert,
  CircularProgress,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Divider
} from "@mui/material";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import GroupIcon from "@mui/icons-material/Group";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import LinkIcon from "@mui/icons-material/Link";
import type { LearnerProfile } from "../types/api";

interface Props {
  profile: LearnerProfile;
}

interface Event {
  id: string;
  title: string;
  type: "hackathon" | "bizzathon" | "ideathon";
  description: string;
  date: string;
  location: string;
  mode: "online" | "offline" | "hybrid";
  prize_pool: string;
  team_size: string;
  registration_deadline: string;
  website: string;
  tags: string[];
  difficulty: "beginner" | "intermediate" | "advanced";
  is_featured: boolean;
}

const MOCK_EVENTS: Event[] = [
  {
    id: "1",
    title: "Hyderabad Student FinTech Hackathon",
    type: "hackathon",
    description: "Build innovative financial solutions for students. Perfect for learning fintech while solving real student problems.",
    date: "2024-04-15",
    location: "Hyderabad, India",
    mode: "hybrid",
    prize_pool: "₹2,00,000",
    team_size: "2-4 members",
    registration_deadline: "2024-04-10",
    website: "https://fintechhackathon.example.com",
    tags: ["fintech", "student", "blockchain", "mobile"],
    difficulty: "intermediate",
    is_featured: true
  },
  {
    id: "2",
    title: "Student Startup Bizzathon",
    type: "bizzathon",
    description: "Transform your business ideas into viable startups. Get mentorship from successful entrepreneurs.",
    date: "2024-04-20",
    location: "Virtual",
    mode: "online",
    prize_pool: "₹1,50,000 + Incubation",
    team_size: "3-5 members",
    registration_deadline: "2024-04-18",
    website: "https://studentstartup.example.com",
    tags: ["startup", "business", "entrepreneurship", "mentorship"],
    difficulty: "beginner",
    is_featured: true
  },
  {
    id: "3",
    title: "Green Innovation Ideathon",
    type: "ideathon",
    description: "Pitch sustainable solutions for campus and community challenges. No coding required - just great ideas!",
    date: "2024-04-25",
    location: "Hyderabad Campus",
    mode: "offline",
    prize_pool: "₹75,000",
    team_size: "1-3 members",
    registration_deadline: "2024-04-22",
    website: "https://greeninnovation.example.com",
    tags: ["sustainability", "environment", "innovation", "social-impact"],
    difficulty: "beginner",
    is_featured: false
  },
  {
    id: "4",
    title: "AI/ML Student Challenge",
    type: "hackathon",
    description: "Build AI-powered solutions for education, healthcare, or social good. Beginner-friendly workshops included.",
    date: "2024-05-01",
    location: "Online",
    mode: "online",
    prize_pool: "₹3,00,000",
    team_size: "2-4 members",
    registration_deadline: "2024-04-28",
    website: "https://aimlchallenge.example.com",
    tags: ["ai", "machine-learning", "python", "data-science"],
    difficulty: "intermediate",
    is_featured: false
  },
  {
    id: "5",
    title: "Campus Innovation Bizzathon",
    type: "bizzathon",
    description: "Solve real campus problems with business solutions. Perfect for first-time entrepreneurs.",
    date: "2024-05-10",
    location: "Your College",
    mode: "offline",
    prize_pool: "₹1,00,000",
    team_size: "2-5 members",
    registration_deadline: "2024-05-05",
    website: "https://campusinnovation.example.com",
    tags: ["campus-problems", "innovation", "student-life", "business"],
    difficulty: "beginner",
    is_featured: false
  }
];

export default function EventsTab({ profile }: Props) {
  const [events, setEvents] = useState<Event[]>(MOCK_EVENTS);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [filter, setFilter] = useState<"all" | "hackathon" | "bizzathon" | "ideathon">("all");
  const [difficultyFilter, setDifficultyFilter] = useState<"all" | "beginner" | "intermediate" | "advanced">("all");
  const [loading, setLoading] = useState(false);

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case "hackathon": return "primary";
      case "bizzathon": return "success";
      case "ideathon": return "warning";
      default: return "default";
    }
  };

  const getEventTypeIcon = (type: string) => {
    switch (type) {
      case "hackathon": return "💻";
      case "bizzathon": return "💼";
      case "ideathon": return "💡";
      default: return "🎯";
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner": return "success";
      case "intermediate": return "warning";
      case "advanced": return "error";
      default: return "default";
    }
  };

  const getModeColor = (mode: string) => {
    switch (mode) {
      case "online": return "info";
      case "offline": return "success";
      case "hybrid": return "secondary";
      default: return "default";
    }
  };

  const filteredEvents = events.filter(event => {
    const typeMatch = filter === "all" || event.type === filter;
    const difficultyMatch = difficultyFilter === "all" || event.difficulty === difficultyFilter;
    return typeMatch && difficultyMatch;
  });

  const featuredEvents = filteredEvents.filter(event => event.is_featured);
  const regularEvents = filteredEvents.filter(event => !event.is_featured);

  const handleRegister = (event: Event) => {
    window.open(event.website, "_blank");
  };

  const daysUntilDeadline = (deadline: string) => {
    const deadlineDate = new Date(deadline);
    const today = new Date();
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom fontWeight={700} color="primary.main">
        🚀 Upskill Events for Hyderabad Students
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Discover hackathons, bizzathons, and ideathons to build your skills, network with peers, and win prizes!
      </Typography>

      {/* Filters */}
      <Stack direction="row" spacing={2} sx={{ mb: 4 }} flexWrap="wrap" useFlexGap>
        <Button
          variant={filter === "all" ? "contained" : "outlined"}
          onClick={() => setFilter("all")}
          startIcon={<EmojiEventsIcon />}
        >
          All Events
        </Button>
        <Button
          variant={filter === "hackathon" ? "contained" : "outlined"}
          onClick={() => setFilter("hackathon")}
          startIcon={<span>💻</span>}
        >
          Hackathons
        </Button>
        <Button
          variant={filter === "bizzathon" ? "contained" : "outlined"}
          onClick={() => setFilter("bizzathon")}
          startIcon={<span>💼</span>}
        >
          Bizzathons
        </Button>
        <Button
          variant={filter === "ideathon" ? "contained" : "outlined"}
          onClick={() => setFilter("ideathon")}
          startIcon={<span>💡</span>}
        >
          Ideathons
        </Button>
      </Stack>

      {/* Difficulty Filter */}
      <Stack direction="row" spacing={1} sx={{ mb: 4 }}>
        <Typography variant="subtitle2" color="text.secondary" sx={{ mr: 2, display: "flex", alignItems: "center" }}>
          Difficulty:
        </Typography>
        {["all", "beginner", "intermediate", "advanced"].map((level) => (
          <Chip
            key={level}
            label={level.charAt(0).toUpperCase() + level.slice(1)}
            color={difficultyFilter === level ? getDifficultyColor(level) : "default"}
            variant={difficultyFilter === level ? "filled" : "outlined"}
            onClick={() => setDifficultyFilter(level as any)}
            size="small"
          />
        ))}
      </Stack>

      {/* Featured Events */}
      {featuredEvents.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom fontWeight={700} color="secondary.main">
            ⭐ Featured Events
          </Typography>
          <Grid container spacing={3}>
            {featuredEvents.map((event) => (
              <Grid size={{ xs: 12, md: 6 }} key={event.id}>
                <Card sx={{ 
                  border: "2px solid", 
                  borderColor: "secondary.main", 
                  borderRadius: 3,
                  background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)"
                }}>
                  <CardContent>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
                      <Box>
                        <Typography variant="h6" gutterBottom fontWeight={700}>
                          {getEventTypeIcon(event.type)} {event.title}
                        </Typography>
                        <Chip 
                          label={event.type.toUpperCase()} 
                          color={getEventTypeColor(event.type) as any}
                          size="small"
                          sx={{ fontWeight: 600 }}
                        />
                      </Box>
                      <Chip 
                        icon={<CalendarTodayIcon />}
                        label={`${daysUntilDeadline(event.registration_deadline)} days left`}
                        color={daysUntilDeadline(event.registration_deadline) <= 3 ? "error" : "default"}
                        size="small"
                      />
                    </Stack>

                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {event.description}
                    </Typography>

                    <Stack direction="row" spacing={2} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
                      <Chip icon={<EmojiEventsIcon />} label={`Prize: ${event.prize_pool}`} size="small" />
                      <Chip icon={<GroupIcon />} label={event.team_size} size="small" />
                      <Chip icon={<LocationOnIcon />} label={`${event.location} (${event.mode})`} size="small" />
                      <Chip 
                        label={event.difficulty.toUpperCase()} 
                        color={getDifficultyColor(event.difficulty) as any}
                        size="small"
                      />
                    </Stack>

                    <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
                      {event.tags.map((tag) => (
                        <Chip key={tag} label={tag} variant="outlined" size="small" />
                      ))}
                    </Stack>

                    <Stack direction="row" spacing={2}>
                      <Button 
                        variant="contained" 
                        fullWidth
                        onClick={() => handleRegister(event)}
                        startIcon={<LinkIcon />}
                      >
                        Register Now
                      </Button>
                      <Button 
                        variant="outlined" 
                        onClick={() => setSelectedEvent(event)}
                      >
                        Learn More
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Regular Events */}
      <Box>
        <Typography variant="h6" gutterBottom fontWeight={700}>
          All Events
        </Typography>
        <Grid container spacing={3}>
          {regularEvents.map((event) => (
            <Grid size={{ xs: 12, md: 6, lg: 4 }} key={event.id}>
              <Card sx={{ borderRadius: 2, height: "100%" }}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
                    <Box>
                      <Typography variant="subtitle1" gutterBottom fontWeight={600}>
                        {getEventTypeIcon(event.type)} {event.title}
                      </Typography>
                      <Chip 
                        label={event.type.toUpperCase()} 
                        color={getEventTypeColor(event.type) as any}
                        size="small"
                      />
                    </Box>
                    <Chip 
                      label={`${daysUntilDeadline(event.registration_deadline)}d left`}
                      color={daysUntilDeadline(event.registration_deadline) <= 3 ? "error" : "default"}
                      size="small"
                    />
                  </Stack>

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {event.description}
                  </Typography>

                  <Stack spacing={1} sx={{ mb: 2 }}>
                    <Typography variant="caption" color="text.secondary">
                      💰 Prize Pool: {event.prize_pool}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      👥 Team Size: {event.team_size}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      📍 {event.location} ({event.mode})
                    </Typography>
                  </Stack>

                  <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
                    {event.tags.slice(0, 3).map((tag) => (
                      <Chip key={tag} label={tag} variant="outlined" size="small" />
                    ))}
                  </Stack>

                  <Stack direction="row" spacing={1}>
                    <Button 
                      variant="contained" 
                      size="small"
                      onClick={() => handleRegister(event)}
                      fullWidth
                    >
                      Register
                    </Button>
                    <Button 
                      variant="outlined" 
                      size="small"
                      onClick={() => setSelectedEvent(event)}
                    >
                      Details
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Event Detail Dialog */}
      <Dialog 
        open={!!selectedEvent} 
        onClose={() => setSelectedEvent(null)}
        maxWidth="md"
        fullWidth
      >
        {selectedEvent && (
          <>
            <DialogTitle>
              <Stack direction="row" alignItems="center" spacing={1}>
                <span>{getEventTypeIcon(selectedEvent.type)}</span>
                <span>{selectedEvent.title}</span>
              </Stack>
            </DialogTitle>
            <DialogContent>
              <Stack spacing={3}>
                <Box>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                    About This Event
                  </Typography>
                  <Typography variant="body1">
                    {selectedEvent.description}
                  </Typography>
                </Box>

                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                      Event Details
                    </Typography>
                    <Stack spacing={1}>
                      <Typography variant="body2">
                        <strong>Type:</strong> {selectedEvent.type.toUpperCase()}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Date:</strong> {new Date(selectedEvent.date).toLocaleDateString()}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Location:</strong> {selectedEvent.location}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Mode:</strong> {selectedEvent.mode}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Difficulty:</strong> {selectedEvent.difficulty.toUpperCase()}
                      </Typography>
                    </Stack>
                  </Grid>
                  
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                      Participation Info
                    </Typography>
                    <Stack spacing={1}>
                      <Typography variant="body2">
                        <strong>Prize Pool:</strong> {selectedEvent.prize_pool}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Team Size:</strong> {selectedEvent.team_size}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Registration Deadline:</strong> {new Date(selectedEvent.registration_deadline).toLocaleDateString()}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Days Left:</strong> {daysUntilDeadline(selectedEvent.registration_deadline)} days
                      </Typography>
                    </Stack>
                  </Grid>
                </Grid>

                <Box>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                    Tags & Technologies
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {selectedEvent.tags.map((tag) => (
                      <Chip key={tag} label={tag} variant="outlined" />
                    ))}
                  </Stack>
                </Box>
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setSelectedEvent(null)}>
                Close
              </Button>
              <Button 
                variant="contained" 
                onClick={() => handleRegister(selectedEvent)}
                startIcon={<LinkIcon />}
              >
                Register Now
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {filteredEvents.length === 0 && (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No events found matching your criteria
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Try adjusting your filters or check back later for new events!
          </Typography>
        </Box>
      )}
    </Box>
  );
}