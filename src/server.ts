
import express, { Request, Response } from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import supabase from './supabaseClient';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;
const JWT_SECRET = process.env.JWT_SECRET || 'secret';
const IPINFO_TOKEN = process.env.IPINFO_TOKEN;

app.use(cors());
app.use(express.json());

// IPinfo proxy (avoids CORS and keeps token server-side)
app.get('/api/ipinfo', async (req: Request, res: Response): Promise<void> => {
  if (!IPINFO_TOKEN) {
    res.status(503).json({ error: 'IPinfo token not configured' });
    return;
  }
  try {
    const url = `https://ipinfo.io/json?token=${IPINFO_TOKEN}`;
    const response = await fetch(url);
    const data = await response.json();
    if (!response.ok) {
      res.status(response.status).json(data);
      return;
    }
    res.json(data);
  } catch (err) {
    console.error('IPinfo proxy error:', err);
    res.status(502).json({ error: 'Failed to fetch IP info' });
  }
});

app.get('/api/ipinfo/:ip', async (req: Request, res: Response): Promise<void> => {
  if (!IPINFO_TOKEN) {
    res.status(503).json({ error: 'IPinfo token not configured' });
    return;
  }
  const { ip } = req.params;
  try {
    const url = `https://ipinfo.io/${ip}/geo?token=${IPINFO_TOKEN}`;
    const response = await fetch(url);
    const data = await response.json();
    if (!response.ok) {
      res.status(response.status).json(data);
      return;
    }
    res.json(data);
  } catch (err) {
    console.error('IPinfo proxy error:', err);
    res.status(502).json({ error: 'Failed to fetch IP info' });
  }
});

// Routes
// LOGIN API
app.post('/api/login', async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;

    if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
    }

    try {
        // Check if user exists
        const { data: users, error: findError } = await supabase
            .from('users')
            .select('*')
            .eq('email', email);

        if (findError) {
            throw findError;
        }

        const user = users && users.length > 0 ? users[0] : null;

        if (!user) {
            res.status(401).json({ error: 'Invalid credentials' });
            return;
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            res.status(401).json({ error: 'Invalid credentials' });
            return;
        }

        const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1h' });
        res.json({ message: 'Login successful', token, user: { id: user.id, email: user.email } });

    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
