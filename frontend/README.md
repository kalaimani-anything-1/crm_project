# MM Exports

A secure internal system for export trading businesses with comprehensive order management, document workflows, approval systems, and finance tracking.

## Features

### Core Functionality
- **Order Management**: Create and track orders with unique OrderID generation (ORD-YYMM-####)
- **Multi-Stage Workflow**: Sales → Procurement → Export Docs → Finance
- **Document Management**: Upload up to 100+ files per document with version control
- **Approval System**: Role-based approval workflows with comments and audit trails
- **Finance Tracking**: Client remittances and vendor payments with file attachments
- **Activity Logging**: Complete audit trail for all order and document actions
- **Template System**: Generate documents from templates with variable substitution
- **Dashboard**: Real-time metrics and filterable order views

### Security & Access Control
- **Role-Based Access Control (RBAC)**: 7 user roles (Admin, Director, Sales, Procurement, DocsTeam, Finance, ReadOnly)
- **Document Permissions**: Only owners can edit Draft documents
- **Approval Permissions**: Only assigned approvers can approve/reject/request changes
- **Data Filtering**: Users see only data relevant to their role
- **JWT Authentication**: Secure session management with HTTP-only cookies

### Advanced Features
- **Document Versioning**: Clone metadata, increment version, reset to Draft
- **PDF Watermarking**: Downloads include OrderID, UserName, and Timestamp
- **Storage Abstraction**: Local filesystem (dev) or S3 (production)
- **Multi-file Upload**: Support for 100+ files per document

## Tech Stack

### Frontend
- **React** with TypeScript
- **Wouter** for routing
- **TanStack Query** for data fetching
- **Shadcn UI** components
- **Tailwind CSS** for styling

### Backend
- **Express.js** with TypeScript
- **PostgreSQL** database
- **Drizzle ORM** for database operations
- **JWT** for authentication
- **Multer** for file uploads
- **PDF-lib** for watermarking
- **AWS SDK** for S3 storage (optional)

## Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL database (provided by Replit)

### Installation

1. **Clone and install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Push database schema**
   ```bash
   npm run db:push
   ```

4. **Seed the database with demo data**
   ```bash
   tsx server/seed.ts
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:5000`

## Demo Login Credentials

After running the seed script, you can log in with these demo accounts:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@mmexports.com | admin123 |
| Director | director@mmexports.com | director123 |
| Sales | sales@mmexports.com | sales123 |
| Procurement | procurement@mmexports.com | procurement123 |
| Docs Team | docs@mmexports.com | docs123 |               
| Finance | finance@mmexports.com | finance123 |
| Read Only | readonly@mmexports.com | readonly123 |

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Orders
- `GET /api/orders` - List orders (filtered by role)
- `GET /api/orders/:id` - Get order details
- `POST /api/orders` - Create order (Admin/Director/Sales only)
- `PATCH /api/orders/:id` - Update order

### Documents
- `GET /api/documents?orderId=...` - List documents for order
- `POST /api/documents` - Create document with file upload
- `POST /api/documents/:id/submit` - Submit for approval (owner only)
- `POST /api/documents/:id/approve` - Approve/Reject/Request Changes (approver only)
- `POST /api/documents/:id/new-version` - Create new version (owner only)
- `GET /api/documents/:id/download` - Download with watermark

### Approvals
- `GET /api/approvals` - List pending approvals for current user

### Payments
- `GET /api/payments?orderId=...` - List payments (Finance/Admin/Director only)
- `POST /api/payments` - Record payment (Finance/Admin/Director only)

### Templates
- `GET /api/templates` - List templates
- `POST /api/templates` - Create template (Admin/Director only)
- `DELETE /api/templates/:id` - Delete template (Admin/Director only)

### Dashboard
- `GET /api/dashboard/metrics` - Get dashboard metrics

### Activity Logs
- `GET /api/activity-logs?orderId=...` - Get order activity logs
- `GET /api/activity-logs?documentId=...` - Get document activity logs

## Storage Configuration

### Local Storage (Development)
Set `STORAGE_TYPE=local` in `.env`. Files are stored in the `uploads/` directory.

### S3 Storage (Production)
Set `STORAGE_TYPE=s3` and configure:
```env
S3_BUCKET=your-bucket-name
S3_REGION=us-east-1
S3_ACCESS_KEY=your-access-key
S3_SECRET=your-secret-key
```

## Role-Based Access Control

### Permission Matrix

| Feature | Admin | Director | Sales | Procurement | DocsTeam | Finance | ReadOnly |
|---------|-------|----------|-------|-------------|----------|---------|----------|
| View All Orders | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Create Orders | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Edit Draft Docs | ✅ | ✅ | Owner Only | Owner Only | Owner Only | Owner Only | ❌ |
| Approve Docs | ✅ | ✅ | If Assigned | If Assigned | If Assigned | If Assigned | ❌ |
| View Payments | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ |
| Manage Templates | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |

## Document Workflow

1. **Create Draft**: Document owner creates document and uploads files
2. **Submit for Approval**: Owner submits when ready
3. **Review**: Assigned approver reviews document
4. **Approve/Reject/Request Changes**: Approver takes action
5. **New Version** (if needed): Owner creates new version, repeats process

## Development

### Database Migrations
```bash
# Push schema changes to database
npm run db:push

# Generate migration files (if needed)
npx drizzle-kit generate
```

### Code Quality
```bash
# Type checking
npm run check

# Build for production
npm run build

# Start production server
npm start
```

## Project Structure

```
.
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/        # Page components
│   │   └── lib/          # Utilities and API client
│   └── index.html
├── server/                # Express backend
│   ├── auth.ts           # Authentication middleware
│   ├── routes.ts         # API routes
│   ├── storage.ts        # Database operations
│   ├── storage-service.ts # File storage abstraction
│   ├── seed.ts           # Database seed script
│   └── index.ts          # Server entry point
├── shared/               # Shared types and schemas
│   └── schema.ts         # Database schema
└── uploads/              # Local file storage (gitignored)
```

## Security Notes

- All passwords are hashed using bcrypt
- JWT tokens are stored in HTTP-only cookies
- File uploads are validated and stored securely
- Role-based middleware protects all sensitive routes
- Ownership checks prevent unauthorized access
- Audit logs track all critical actions

## License

MIT

## Support

For questions or issues, please contact the development team.
