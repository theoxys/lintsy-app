export type ProfileIcon = 
  | 'palette'       // 🎨 Frontend
  | 'stack'         // 📚 Backend
  | 'shield'        // 🛡️ Security
  | 'lightning'     // ⚡ Performance
  | 'bug'           // 🐛 Bug Hunter
  | 'code'          // 💻 Code Quality
  | 'database'      // 🗄️ Database
  | 'device-mobile' // 📱 Mobile

export interface ReviewProfile {
  id: number
  name: string
  prompt: string
  icon: ProfileIcon
  tags: string[]
  isDefault: boolean
  createdAt?: string
  updatedAt?: string
}

export interface CreateReviewProfileInput {
  name: string
  prompt: string
  icon: ProfileIcon
  tags?: string[]
  isDefault?: boolean
}

export interface UpdateReviewProfileInput {
  name?: string
  prompt?: string
  icon?: ProfileIcon
  tags?: string[]
  isDefault?: boolean
}

export interface ProfileTemplate {
  name: string
  icon: ProfileIcon
  tags: string[]
  prompt: string
}
