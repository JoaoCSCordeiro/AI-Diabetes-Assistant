import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import Definitions from './Definitions';
import Chat from './Chat';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  CssBaseline,
  ThemeProvider,
  createTheme,
  Button,
} from '@mui/material';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

export default function App() {
  return (
    <Router>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AppBar position="sticky">
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Health Literacy Assistant
            </Typography>
            <Button color="inherit" component={Link} to="/definitions">
              Definitions
            </Button>
            <Button color="inherit" component={Link} to="/chat">
              Chat
            </Button>
          </Toolbar>
        </AppBar>
        <Container component="main" sx={{ mt: 4, mb: 4 }} maxWidth="md">
          <Routes>
            <Route path="/" element={<Navigate to="/definitions" />} />
            <Route path="/definitions" element={<Definitions />} />
            <Route path="/chat" element={<Chat />} />
          </Routes>
        </Container>
      </ThemeProvider>
    </Router>
  );
}
