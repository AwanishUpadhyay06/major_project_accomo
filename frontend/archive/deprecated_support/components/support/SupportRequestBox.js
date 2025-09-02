import React, { useMemo, useRef, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  Chip,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Divider,
  IconButton
} from '@mui/material';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import SendIcon from '@mui/icons-material/Send';

// Pure UI component to compose and preview a support request/chat
// No backend calls; emits onSubmit with composed payload if provided
const categories = [
  { value: 'general', label: 'General Query' },
  { value: 'booking', label: 'Booking/Visit' },
  { value: 'payment', label: 'Payments' },
  { value: 'listing', label: 'Property/Listing' },
  { value: 'bug', label: 'Bug/Issue' },
  { value: 'other', label: 'Other' }
];

export default function SupportRequestBox({ onSubmit }) {
  const [category, setCategory] = useState('general');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [messages, setMessages] = useState([]); // local preview thread
  const fileInputRef = useRef(null);

  const canSend = useMemo(() => subject.trim().length > 2 && message.trim().length > 0, [subject, message]);

  const handleAttach = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    // limit 3 files, 5MB each
    const accepted = [];
    for (const f of files) {
      if (f.size <= 5 * 1024 * 1024) accepted.push(f);
    }
    setAttachments((prev) => [...prev, ...accepted].slice(0, 3));
    // reset value to allow re-upload same file name
    e.target.value = '';
  };

  const handleRemoveAttachment = (name) => {
    setAttachments((prev) => prev.filter((f) => f.name !== name));
  };

  const handleSend = () => {
    if (!canSend) return;
    // append to local preview
    const newItem = {
      id: Date.now(),
      role: 'user',
      category,
      subject: subject.trim(),
      text: message.trim(),
      attachments: attachments.map((f) => ({ name: f.name, size: f.size })),
      createdAt: new Date().toISOString()
    };
    setMessages((prev) => [...prev, newItem]);
    // bubble up if parent wants to capture
    onSubmit && onSubmit(newItem);
    // reset editor
    setMessage('');
    setAttachments([]);
  };

  return (
    <Paper elevation={1} sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Send a request to Support
      </Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }}>
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel id="support-category-label">Category</InputLabel>
          <Select
            labelId="support-category-label"
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((c) => (
              <MenuItem key={c.value} value={c.value}>{c.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <TextField
          size="small"
          fullWidth
          label="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
      </Stack>

      <Box mt={2}>
        <TextField
          multiline
          minRows={4}
          fullWidth
          placeholder="Describe your problem or request in detail..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </Box>

      <Stack direction="row" spacing={1} alignItems="center" mt={1}>
        <input
          ref={fileInputRef}
          type="file"
          hidden
          multiple
          onChange={handleAttach}
        />
        <IconButton size="small" onClick={() => fileInputRef.current?.click()}>
          <AttachFileIcon />
        </IconButton>
        <Typography variant="caption" color="text.secondary">
          Up to 3 files, 5MB each
        </Typography>
        <Box flexGrow={1} />
        <Button
          variant="contained"
          endIcon={<SendIcon />}
          disabled={!canSend}
          onClick={handleSend}
        >
          Send
        </Button>
      </Stack>

      {!!attachments.length && (
        <Stack direction="row" spacing={1} mt={1} flexWrap="wrap">
          {attachments.map((f) => (
            <Chip key={f.name} label={`${f.name} (${Math.round(f.size/1024)} KB)`} onDelete={() => handleRemoveAttachment(f.name)} />
          ))}
        </Stack>
      )}

      {!!messages.length && (
        <>
          <Divider sx={{ my: 2 }} />
          <Typography variant="subtitle2" gutterBottom>
            Preview
          </Typography>
          <Stack spacing={1}>
            {messages.map((m) => (
              <Box key={m.id} sx={{ p: 1.5, bgcolor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {new Date(m.createdAt).toLocaleString()} • {m.category}
                </Typography>
                <Typography variant="subtitle2">{m.subject}</Typography>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{m.text}</Typography>
                {!!m.attachments.length && (
                  <Stack direction="row" spacing={1} mt={1} flexWrap="wrap">
                    {m.attachments.map((a) => (
                      <Chip key={a.name} label={`${a.name} (${Math.round(a.size/1024)} KB)`} size="small" />
                    ))}
                  </Stack>
                )}
              </Box>
            ))}
          </Stack>
        </>
      )}
    </Paper>
  );
}
