// Entry point: listens locally and exports the request handler for Vercel
import { createServer, handler } from './lib/app.mjs'

const PORT = Number(process.env.PORT) || 3000
createServer().listen(PORT, '0.0.0.0', () => console.log(`Flute API listening on port ${PORT}`))

export default handler
