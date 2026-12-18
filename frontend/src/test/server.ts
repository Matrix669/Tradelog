import { setupServer } from "msw/node"

export const server = setupServer()

export const API_URL = `${import.meta.env.VITE_API_URL}/api`
