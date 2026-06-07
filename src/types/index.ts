export interface Message {
  id: string
  type: 'user' | 'bot'
  content: string
  timestamp: string
  avatar?: string
}
