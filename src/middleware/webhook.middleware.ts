import express from 'express';

// Custom JSON parser to retain raw body
const rawBodySaver = (req: any, res: any, buf: Buffer) => {
  if (buf && buf.length) {
    req.rawBody = buf.toString('utf8');
  }
};

export const jsonWithRawBody = express.json({ verify: rawBodySaver });