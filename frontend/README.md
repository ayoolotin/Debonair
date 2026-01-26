# debonair - Wardrobe Management Application

A minimalist, utility-focused wardrobe management tool with modern aesthetics and sophisticated micro-interactions.

## Features

- **Wardrobe Management**: View and organize your clothing items in a beautiful product-style grid
- **Upload System**: Drag-and-drop interface for adding new items with real-time processing feedback
- **Outfit Generation**: AI-powered outfit suggestions with interactive carousel and rating system
- **Onboarding**: Progress tracking widget to guide new users

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Components**: shadcn/ui
- **Icons**: lucide-react

## Design System

### Color Palette
- Background: `#F8FAFC` (light mode)
- Text: `#0F172A`
- Primary: `#2563EB` (calm blue)
- Accent: `#FBBF24` (muted amber for tags)
- Success: `#22C55E`
- Error: `#EF4444`

### Typography
- Headlines: Geist Sans (bold, large sizes)
- Body: Inter (normal weight, readable sizes)

### Key Features
- Responsive grid layouts (2-5 columns)
- Smooth hover effects and micro-animations
- Loading skeletons with shimmer effect
- Accessible focus states and keyboard navigation

## Getting Started

### Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
frontend/
├── app/                    # Next.js App Router pages
│   ├── wardrobe/          # Wardrobe page
│   ├── upload/            # Upload page
│   ├── outfits/           # Outfits page
│   ├── about/             # About page
│   ├── settings/          # Settings page
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Root page (redirects to /wardrobe)
├── components/
│   ├── layout/            # Layout components (AppLayout)
│   ├── views/             # Page-level components
│   ├── common/            # Shared components (cards, grids, etc.)
│   └── ui/                # Base UI components (shadcn/ui)
└── lib/                   # Utility functions
```

## Component Architecture

### Separation of Concerns

- **Pages** (`app/*/page.tsx`): Route definitions
- **Views** (`components/views/`): Page-level composition
- **Common** (`components/common/`): Reusable feature components
- **UI** (`components/ui/`): Base design system components

### Key Components

- `AppLayout`: Global shell with navigation and onboarding widget
- `WardrobeCard`: Product-style clothing item card
- `WardrobeGrid`: Responsive grid layout
- `UploadDropzone`: Drag-and-drop file upload
- `UploadQueueItem`: Upload status indicator
- `OutfitCarousel`: Outfit suggestion carousel with keyboard navigation
- `FeedbackControls`: Thumbs and star rating system

## Development Notes

This is a visual prototype with placeholder data. No backend integration or real AI processing is implemented. The focus is on:

- Modern, polished UI/UX
- Smooth animations and transitions
- Responsive design
- Accessibility (keyboard navigation, focus states, semantic HTML)
- Clean component architecture

## License

Private project - All rights reserved
