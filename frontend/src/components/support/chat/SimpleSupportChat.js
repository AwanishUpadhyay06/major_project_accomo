import React, { useEffect, useRef, useState } from 'react';
import { Box, Paper, Typography, TextField, IconButton, Stack, Button } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';

// Simple UI-only chat for Support: local state, no backend
export default function SimpleSupportChat() {
  const [messages, setMessages] = useState([
    { id: 1, role: 'agent', text: 'Hi! How can we help you today?', at: new Date().toISOString() }
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef(null);

  const send = () => {
    const text = input.trim();
    if (!text) return;
    const me = { id: Date.now(), role: 'user', text, at: new Date().toISOString() };
    setMessages((prev) => [...prev, me]);
    setInput('');
    // Optional: mock auto-reply
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'agent', text: 'Thanks! Our team will get back shortly.', at: new Date().toISOString() }
      ]);
    }, 700);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length]);

  return (
    <Paper elevation={1} sx={{ p: 0, height: { xs: 480, md: 560 }, display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant="h6">Chat with Support</Typography>
        <Typography variant="body2" color="text.secondary">UI preview — messages are not sent to server.</Typography>
      </Box>

      <Box ref={scrollRef} sx={{ flex: 1, overflowY: 'auto', p: 2, bgcolor: 'grey.50' }}>
        <Stack spacing={1.5}>
          {messages.map((m) => (
            <Box key={m.id} sx={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <Box
                sx={{
                  maxWidth: '75%',
                  px: 1.5,
                  py: 1,
                  borderRadius: 2,
                  bgcolor: m.role === 'user' ? 'primary.main' : 'white',
                  color: m.role === 'user' ? 'primary.contrastText' : 'text.primary',
                  boxShadow: 1
                }}
              >
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{m.text}</Typography>
                <Typography variant="caption" sx={{ opacity: 0.7, display: 'block', mt: 0.5 }}>
                  {new Date(m.at).toLocaleTimeString()}
                </Typography>
              </Box>
            </Box>
          ))}
        </Stack>
      </Box>

      <Box sx={{ p: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <TextField
            fullWidth
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
          />
          <IconButton color="primary" disabled={!input.trim()} onClick={send}>
            <SendIcon />
          </IconButton>
        </Stack>
      </Box>
    </Paper>
  );
}
