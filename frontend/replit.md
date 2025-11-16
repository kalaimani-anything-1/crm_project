# MM Exports

## Overview

MM Exports is an internal export trading management system designed to streamline order processing, document workflows, approval systems, and finance tracking. The application provides a secure, role-based environment where users can manage the complete lifecycle of export orders from initial enquiry through to final payment and shipment.

The system implements a multi-stage workflow (Sales → Procurement → Export Docs → Finance) with comprehensive document management, version control, approval workflows, and activity logging to ensure full traceability of all business operations.

## Recent Changes (October 15, 2025)

### Dashboard Integration
- **Real-time Metrics**: Dashboard now displays live data from backend APIs
  - Active Orders: Real count based on order status
  - Approvals Pending: Role-based count (Admin/Director see all, others see their own)
  - Docs In Progress: Count of documents in Draft/Submitted/UnderReview/ChangesRequested states
  - Payments Due: Total pending payment amounts
- **Orders Table**: Connected to real order data with client-side search and server-side filtering
- **Loading States**: Skeleton loaders for all metrics and table during data fetch
- **Empty States**: User-friendly messages when no data is available

### Approvals Page Implementation
- **Real Data Integration**: Converted from mock to live backend data
  - Fetches pending approvals from `/api/approvals` endpoint
  - Role-based visibility (Admin/Director see all, others see assigned approvals)
- **Approval Actions**: Fully functional approve/reject/request changes workflow
  - Single endpoint `/api/documents/:id/approve` handles all actions
  - Supports adding reviewer comments
  - Invalidates queries after action to refresh approval list
- **UI/UX**: Displays approval details, document info, requestor, and timestamps
  - Click-to-review interface with approval action buttons
  - Real-time updates after approval actions

### Finance Page Implementation
- **Payment Tracking**: New dedicated Finance page showing client remittances and vendor payments
  - Fetches all payments from `/api/payments` (orderId optional)
  - Displays ClientRemittance (incoming funds) and VendorPayment (outgoing funds)
- **Financial Metrics**: Real-time calculation of key finance indicators
  - Total Client Remittances: Sum of cleared/completed remittances
  - Total Vendor Payments: Sum of cleared/completed payments
  - Pending Amount: Sum of all pending payments
  - Net Cash Flow: Remittances minus Payments
- **Advanced Filtering**: Multi-dimensional filtering system
  - Search by Order ID or payment notes
  - Filter by payment type (remittance/payment)
  - Filter by status (pending/cleared/completed/failed/on hold)
- **Visual Design**: Color-coded payment types and status indicators
  - Green arrows (↓) for client remittances with positive amounts (+)
  - Red arrows (↑) for vendor payments with negative amounts (-)
  - Conditional status badges (cleared=green, pending=yellow, failed=red)
- **Backend Support**: Added `getAllPayments()` method to storage interface
  - Modified GET `/api/payments` to support fetching all payments when orderId not provided
  - Maintains backward compatibility with order-specific payment queries

### Authentication Hook
- **useUser Hook**: New custom hook (`client/src/hooks/use-user.ts`) for accessing current authenticated user
  - Queries `/api/auth/me` endpoint
  - Handles 401 responses gracefully (returns null for unauthenticated users)
  - Cached for 5 minutes to reduce API calls
  - Used across dashboard and other pages for role-based UI rendering

### AI-Powered Document Automation (Production-Ready)
- **Real OCR Implementation**: Production-ready text extraction from documents
  - **Tesseract.js**: Image OCR with proper worker lifecycle (createWorker → load → loadLanguage → initialize → recognize → terminate)
  - **pdf-parse**: PDF text extraction with ESM-compatible default import
  - **Text files**: Direct UTF-8 text extraction
  - Supports all common image formats (PNG, JPG, TIFF) and PDF documents
  
- **AI Document Generation**: Automated document creation using OpenAI GPT-4
  - **Bulk Generation**: Auto-generates 100+ documents per order with one click
  - **Template-Based**: Uses predefined templates for consistent document structure
  - **Smart Auto-Fill**: AI extracts data from order info and populates all fields automatically
  - **Confidence Scoring**: Each generated document includes AI confidence score
  
- **Document Validation & Auto-Fill**:
  - **OCR Data Extraction**: Upload existing documents to extract structured data
  - **AI Validation**: Checks document completeness and suggests improvements
  - **Smart Field Mapping**: AI maps extracted data to document fields
  - **Auto-Routing**: AI determines correct approver role based on document type and order stage
  
- **Workflow Integration**:
  - **Database Persistence**: Generated documents stored with contentText in files metadata
  - **Status Management**: Documents created as "Submitted" to auto-trigger approval workflow
  - **Approval Records**: System automatically creates approval records with correct approver
  - **Activity Logging**: Complete audit trail of AI generation, submission, and approvals
  
- **Security & Access Control**:
  - **RBAC on AI Endpoints**: Role-based restrictions on all AI features
    - `/api/ai/generate-document`: Admin, Director, DocsTeam, Sales, Procurement
    - `/api/ai/generate-bulk-documents`: Admin, Director, DocsTeam
    - `/api/ai/extract-data`: Admin, Director, DocsTeam
    - `/api/ai/validate-document`: Admin, Director, DocsTeam, Sales, Procurement
    - `/api/ai/auto-fill`: Admin, Director, DocsTeam, Sales, Procurement
    - `/api/ai/determine-approver`: Admin, Director, DocsTeam
  
- **AI Service Architecture** (`server/ai-service.ts`):
  - **OpenAI Integration**: Uses Replit AI Integrations (charges billed to Replit credits, no API key needed)
  - **Text Extraction Pipeline**: OCR → Text parsing → AI structuring
  - **Document Generation**: Template + Order data → AI content creation
  - **Intelligent Routing**: AI analyzes document type/stage to determine approver role
  
- **Frontend AI Generator** (`client/src/pages/AIDocumentGeneratorPage.tsx`):
  - **Order Selection**: Choose order and add optional context
  - **One-Click Generation**: Generate all required documents automatically
  - **Preview & Review**: View AI-generated content before submission
  - **Direct Submission**: Documents auto-saved and submitted for approval
  - **Progress Tracking**: Real-time progress indicators during generation

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript
- **Routing**: Wouter for lightweight, hook-based routing
- **State Management**: TanStack Query (React Query) for server state management and data fetching
- **UI Components**: Shadcn UI component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom design system
- **Theme Support**: Light/dark mode with persistent user preference

**Design Philosophy**: The application follows a "Design System (Utility-Focused)" approach inspired by modern productivity tools (Linear, Asana, Material Design). Prioritizes clarity, efficiency, and information density over visual flair, making it ideal for data-intensive CRM workflows.

**Key Frontend Patterns**:
- Component-based architecture with reusable UI primitives
- Custom hooks for authentication (`use-user`), toasts (`use-toast`), and mobile responsiveness (`use-mobile`)
- Centralized query client configuration with custom error handling
- Path aliases for clean imports (`@/`, `@shared/`, `@assets/`)

### Backend Architecture

**Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints with role-based access control
- **Authentication**: JWT-based authentication with HTTP-only cookies
- **File Handling**: Multer for multi-file uploads (supports 100+ files per document)
- **PDF Processing**: PDF-lib for watermarking downloaded documents with OrderID, UserName, and Timestamp

**Security Model**: 
- Role-Based Access Control (RBAC) with 7 roles: Admin, Director, Sales, Procurement, DocsTeam, Finance, ReadOnly
- Document ownership permissions (only owners can edit Draft documents)
- Approval permissions (only assigned approvers can approve/reject/request changes)
- Data filtering ensures users only see information relevant to their role

**Key Backend Patterns**:
- Middleware-based authentication and authorization
- Activity logging for complete audit trail
- Template-based document generation with variable substitution
- Unique ID generation for Orders (ORD-YYMM-####) and Documents (DOC-#####)

### Data Layer

**Database**: PostgreSQL with Neon serverless driver
- **ORM**: Drizzle ORM for type-safe database operations
- **Connection Management**: WebSocket-based connection pooling for serverless compatibility
- **Migrations**: Drizzle Kit for schema migrations

**Data Model**:
- **Users**: Authentication and role management
- **Orders**: Core order tracking with multi-stage workflow
- **Documents**: Version-controlled documents with approval workflows
- **Approvals**: Approval requests and responses
- **Payments**: Client remittances and vendor payments with file attachments
- **Activity Logs**: Complete audit trail for orders and documents
- **Templates**: Document templates for automated generation

**Design Decisions**:
- PostgreSQL enums for type safety on roles, stages, statuses
- UUID primary keys for distributed systems compatibility
- JSON fields for flexible metadata storage
- Foreign key relationships ensure data integrity

### File Storage System

**Storage Abstraction**: Pluggable storage service interface
- **Development**: Local filesystem storage in `uploads/` directory
- **Production**: AWS S3 storage with presigned URLs

**Design Rationale**: 
- Interface-based design (`IStorageService`) allows seamless switching between local and cloud storage
- Supports massive file uploads (100+ files per document) required for export documentation
- Presigned URLs for secure, temporary file access in production
- Local storage for simplified development without cloud dependencies

### Authentication & Session Management

**Authentication Flow**:
- JWT tokens stored in HTTP-only cookies for security
- 7-day token expiration with refresh capability
- Bcrypt password hashing with salt rounds
- Role and user metadata embedded in JWT payload

**Authorization Middleware**:
- `requireAuth`: Validates JWT and attaches user to request
- `requireRole`: Ensures user has specific role(s)
- `requireDocumentOwnership`: Validates document ownership for edit operations
- `requireApproverPermission`: Validates approval permissions

### Document Workflow System

**Multi-Stage Workflow**: Sales → Procurement → Export Docs → Finance
- Documents move through stages as order progresses
- Each stage has specific document types and requirements
- Status transitions: Draft → Submitted → UnderReview → ChangesRequested/Approved/Rejected

**Version Control**:
- Documents support versioning with metadata cloning
- Version increment creates new Draft document
- Previous versions remain accessible for audit trail

**Approval System**:
- Role-based approval assignments
- Approvers can approve, reject, or request changes
- Comments and audit trail for all approval actions
- Notifications for approval requests and responses

## External Dependencies

### Cloud Services
- **AWS S3**: File storage for production (via `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner`)
- **Neon Database**: Serverless PostgreSQL hosting (via `@neondatabase/serverless`)

### Core Libraries
- **Authentication**: `jsonwebtoken` for JWT, `bcryptjs` for password hashing, `cookie-parser` for cookie handling
- **File Processing**: `multer` for uploads, `pdf-lib` for PDF watermarking
- **AI & OCR**: `openai` for AI automation (via Replit AI Integrations), `tesseract.js` for image OCR, `pdf-parse` for PDF text extraction
- **Database**: `drizzle-orm` with `drizzle-kit` for migrations
- **Validation**: `zod` for schema validation, integrated with Drizzle

### UI Framework
- **Radix UI**: Accessible component primitives (dialog, dropdown, select, toast, etc.)
- **Shadcn UI**: Pre-styled components built on Radix
- **Tailwind CSS**: Utility-first styling with custom design tokens
- **Lucide React**: Icon library

### Development Tools
- **Vite**: Frontend build tool with HMR
- **TypeScript**: Type safety across frontend and backend
- **Replit**: Development environment with custom plugins for error handling and debugging

### Fonts
- **Inter**: Primary UI font (weights: 400, 500, 600, 700)
- **Fira Code**: Monospace font for code/IDs (weights: 400, 500)