# Cloudinary Upload Server (Rentora)

Small Express service that receives images from the frontend and uploads them to Cloudinary securely.

## Endpoints

- `POST /api/cloudinary/upload`
  - Content-Type: `multipart/form-data`
  - Field name: `images` (can send multiple)
  - Response: `{ urls: string[], publicIds: string[] }`

## Env vars (recommended)

Create a `.env` file (or set environment variables) in this folder:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `CLOUDINARY_FOLDER` (optional, default: `rentora_properties`)
- `PORT` (optional, default: `3001`)

## Run

```bash
cd cloudinary_upload_server
npm install
npm start
```

Then in the browser, the frontend should call `http://localhost:3001/api/cloudinary/upload`.

