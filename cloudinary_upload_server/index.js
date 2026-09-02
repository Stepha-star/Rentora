import express from 'express';
import cors from 'cors';
import cloudinary from 'cloudinary';
import Busboy from 'busboy';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

const allowedOrigins = [
  'http://localhost:5500',
  'http://127.0.0.1:5500',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'https://rentora-cd3d7.web.app',
  'https://rentora-cd3d7--live-check-d4s12d19.web.app',
  'https://rentora-cd3d7.firebaseapp.com',
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

app.options('*', cors({
  origin: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Health check for hosting services
app.get('/health', (req, res) => res.status(200).send('OK'));

const requiredEnv = [
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
];

const missingEnv = requiredEnv.filter((name) => !process.env[name]);
if (missingEnv.length) {
  throw new Error(`Missing required environment variables: ${missingEnv.join(', ')}`);
}

cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

function uploadBufferToCloudinary(buffer, filename, folder) {
  return new Promise((resolve, reject) => {
    const safePublicId =
      typeof filename === 'string' && filename.trim().length
        ? filename
            .replace(/[^a-zA-Z0-9._-]/g, '_')
            .replace(/\.[^.]+$/, '')
        : undefined;

    const stream = cloudinary.v2.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        ...(safePublicId ? { public_id: safePublicId } : {}),
      },
      (err, result) => {
        if (err) return reject(err);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
}


app.post('/api/cloudinary/upload', (req, res) => {
  try {
    const contentType = req.headers['content-type'] || '';
    console.log('[cloudinary upload] content-type:', contentType);
    console.log('[cloudinary upload] headers:', {
      origin: req.headers.origin,
      'content-length': req.headers['content-length'],
      'user-agent': req.headers['user-agent'],
    });

    if (!contentType.includes('multipart/form-data')) {
      return res.status(400).json({ error: 'Expected multipart/form-data', receivedContentType: contentType });
    }

    const folder = process.env.CLOUDINARY_FOLDER || 'rentora_properties';
    const busboy = Busboy({ headers: req.headers });

    const files = [];
    let totalBytes = 0;

    busboy.on('file', (fieldname, file, filename) => {
      const chunks = [];
      file.on('data', (data) => {
        totalBytes += data.length;
        chunks.push(data);
      });
      file.on('limit', () => {
        file.resume();
      });
      file.on('end', () => {
        const buffer = Buffer.concat(chunks);
        files.push({ buffer, filename, fieldname, byteLength: buffer.length });
        console.log('[cloudinary upload] received file:', { fieldname, filename, byteLength: buffer.length });
      });
    });

    busboy.on('field', (name, val) => {
      // helpful if you ever send non-file fields
      console.log('[cloudinary upload] received field:', { name, val });
    });

    busboy.on('error', (err) => {
      console.error('[cloudinary upload] Busboy parse error:', err);
      return res.status(400).json({ error: 'Malformed multipart/form-data.', details: String(err?.message || err) });
    });

    busboy.on('finish', async () => {
      console.log('[cloudinary upload] busboy finish. totalBytes:', totalBytes);
      console.log('[cloudinary upload] files parsed:', files.map(f => ({ fieldname: f.fieldname, filename: f.filename, byteLength: f.byteLength })));

      try {
        const images = files.filter((f) => f.fieldname === 'images');
        if (!images.length) {
          return res.status(400).json({
            error: 'No images provided. Use form-data field name "images".',
            receivedFieldnames: [...new Set(files.map(f => f.fieldname))],
          });
        }

        const results = await Promise.all(
          images.map(async (f) => uploadBufferToCloudinary(f.buffer, f.filename, folder))
        );

        const urls = results.map((r) => r.secure_url).filter(Boolean);
        const publicIds = results.map((r) => r.public_id).filter(Boolean);

        console.log('[cloudinary upload] upload complete. urls:', urls);

        return res.json({ urls, publicIds });
      } catch (err) {
        console.error('[cloudinary upload] Cloudinary upload failed:', err);
        return res.status(500).json({ error: 'Cloudinary upload failed.', details: String(err?.message || err) });
      }
    });

    req.on('aborted', () => {
      console.warn('[cloudinary upload] request aborted by client');
    });

    req.pipe(busboy);
  } catch (err) {
    console.error('[cloudinary upload] Upload handler failed:', err);
    return res.status(500).json({ error: 'Upload failed.', details: String(err?.message || err) });
  }
});


const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`Cloudinary upload server listening on http://localhost:${port}`);
});

