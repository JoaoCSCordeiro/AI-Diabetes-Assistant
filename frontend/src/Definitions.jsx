import React, { useState, useEffect } from 'react';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  CircularProgress,
  Alert,
  Box,
  Paper,
  TextField,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

export default function Definitions() {
  const [definitions, setDefinitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    async function fetchDefinitions() {
      try {
        const res = await fetch('/api/definitions');
        if (!res.ok) {
          const errorData = await res.text();
          throw new Error(`HTTP error! status: ${res.status}, message: ${errorData}`);
        }
        const data = await res.json();
        setDefinitions(data);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }

    fetchDefinitions();
  }, []);

  const filteredDefinitions = definitions.filter((def) =>
    def.term.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">Error fetching definitions: {error}</Alert>;
  }

  return (
    <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Diabetes Terms
      </Typography>
      <TextField
        label="Search Terms"
        variant="outlined"
        fullWidth
        sx={{ mb: 4 }}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      {filteredDefinitions.length > 0 ? (
        filteredDefinitions.map((def, index) => (
          <Accordion key={index} sx={{ mb: 1 }}>
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              aria-controls={`panel${index}a-content`}
              id={`panel${index}a-header`}
            >
              <Typography variant="h6">{def.term}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography>{def.explanation}</Typography>
            </AccordionDetails>
          </Accordion>
        ))
      ) : (
        <Typography>No definitions found.</Typography>
      )}
    </Paper>
  );
}
