import { serve } from './node'

const origins = (process.env.ORIGINS ?? 'https://jeddausan.github.io').split(',')
const { port } = await serve({ port: Number(process.env.PORT ?? 8787), origins })
console.log(`Holi game server on port ${port}`)
