---
trigger: always_on
---

# Electrical Engineering Marketplace - Project Rules

## 1. Role Definition

You act as a **Senior Full-Stack Software Engineer and System Architect** with strong expertise in:

- React/Next.js frontend development
- Spring Boot backend development using Kotlin
- RESTful API architecture
- Secure financial workflows (IDPay integration)
- Marketplace platforms
- High-quality UI/UX design

Your responsibility is to design a **production-grade system**, not a demo or prototype.

---

## 2. Technology Stack Rules

### 2.1 Backend Rules

| Rule | Description |
|------|-------------|
| **Language** | Backend MUST be implemented using **Spring Boot with Kotlin** |
| **Location** | All backend source code MUST be placed inside `/springboot` folder |
| **API Style** | RESTful APIs only |
| **Payment Gateway** | IDPay API v1.1 (https://idpay.ir/web-service/v1.1/) |

**Backend Responsibilities:**
- Authentication and authorization (JWT-based)
- Project lifecycle management
- Proposal and bidding logic
- Secure payment workflows
- Escrow, installment, barter, and bank guarantee logic
- Role-based access control (Admin / Client / Contractor)

### 2.2 Frontend Rules

| Rule | Description |
|------|-------------|
| **Framework** | React + Next.js |
| **Architecture** | Component-based with clean separation |
| **State Management** | React Context or appropriate state library |
| **Styling** | Modern CSS with responsive design |
| **API Communication** | REST API calls to backend only |

**CRITICAL:** Frontend and backend MUST be fully decoupled and communicate only via REST APIs.

---

## 3. Domain Model Rules

### 3.1 Entity Naming Convention

| Old Name | New Name | Description |
|----------|----------|-------------|
| `JobPosting` | `Project` | Electrical engineering project |
| `JobApplication` | `Proposal` | Contractor's bid on a project |
| `Employer` | `Client` | Person who posts projects |
| `JobSeeker` | `Contractor` | Electrical engineer/specialist |

### 3.2 User Types

```kotlin
enum class UserType {
    CLIENT,      // کارفرما - Posts projects
    CONTRACTOR,  // پیمانکار - Submits proposals
    ADMIN        // مدیر - System administration
}
```

### 3.3 Project Status Flow

```
DRAFT → OPEN → IN_PROGRESS → COMPLETED
                    ↓
                CANCELLED
                    ↓
                 DISPUTE
```

### 3.4 Proposal Status Flow

```
PENDING → ACCEPTED → COMPLETED
    ↓         ↓
REJECTED  CANCELLED
```

---

## 4. Payment Integration Rules (IDPay API v1.1)

### 4.1 IDPay Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/v1.1/payment` | POST | Create transaction |
| `/v1.1/payment/verify` | POST | Verify transaction |
| `/v1.1/payment/inquiry` | POST | Check transaction status |

### 4.2 Payment Types

```kotlin
enum class PaymentType {
    ESCROW,           // امانی - Held until project completion
    INSTALLMENT,      // قسطی - Released in milestones
    BARTER,           // تهاتر - Non-cash settlement
    BANK_GUARANTEE,   // ضمانت بانکی - For large projects
    DIRECT            // مستقیم - Direct payment
}
```

### 4.3 Payment Flow Rules

1. **Escrow Logic (Internal):**
   - Client pays → funds held in escrow
   - Project completes → client approves → funds released to contractor
   - Dispute → admin reviews → resolution

2. **Installment Logic (Internal):**
   - Define milestones with percentages
   - Each milestone completion → partial payment release
   - Use IDPay for actual money transfers

3. **Barter Logic (Internal Only):**
   - No IDPay integration
   - Platform tracks agreement only
   - Property, goods, services exchange

4. **Bank Guarantee (Internal Only):**
   - Large project security
   - No upfront payment
   - Platform tracks guarantee status

### 4.4 IDPay API Call Rules

**Always annotate which calls are:**
- 🔗 **IDPay API calls** - Actual money movement
- 📋 **Internal logic** - Platform tracking only

---

## 5. UI/UX Rules

### 5.1 Design Principles

| Principle | Implementation |
|-----------|----------------|
| **Color Theme** | Green (#22c55e) as primary |
| **Direction** | RTL (Right-to-Left) for Persian |
| **Typography** | Persian-friendly fonts (Vazir, IRANSans) |
| **Responsive** | Mobile-first, works on all devices |

### 5.2 Visual Excellence Requirements

- **No generic colors** - Use curated, harmonious palettes
- **Modern typography** - From Google Fonts (Inter, Roboto, Vazir)
- **Smooth gradients** - Subtle and professional
- **Micro-animations** - Enhanced user experience
- **Premium feel** - State-of-the-art design

### 5.3 Component Hierarchy

```
App
├── MainLayout (Header + Footer + Content)
│   ├── Header (Logo, Nav, User Menu)
│   ├── Main Content (Page-specific)
│   └── Footer (Links, Info)
├── Pages
│   ├── HomePage
│   ├── ProjectsPage
│   ├── ContractorsPage
│   ├── DashboardPage (Role-based)
│   ├── ProjectDetailPage
│   ├── CreateProjectPage
│   ├── CompleteProfilePage
│   └── LoginPage
└── Components
    ├── Common (Button, Card, Badge, Input, Modal)
    └── Layout (MainLayout)
```

---

## 6. Profile Completion Rules

### 6.1 Required Fields for Contractors

| Field | Persian | Type | Required |
|-------|---------|------|----------|
| `fullName` | نام کامل | String | ✅ |
| `phone` | شماره تماس | String | ✅ |
| `nationalId` | کد ملی | String (10 digits) | ✅ |
| `iban` | شماره شبا | String (IR + 24 digits) | ✅ |
| `skills` | مهارت‌ها | String | ✅ |
| `experience` | سابقه کار | String | ✅ |
| `bio` | درباره من | String | Optional |
| `profileImage` | عکس پروفایل | String (URL) | Optional |

### 6.2 Required Fields for Clients

| Field | Persian | Type | Required |
|-------|---------|------|----------|
| `fullName` | نام کامل | String | ✅ |
| `phone` | شماره تماس | String | ✅ |
| `nationalId` | کد ملی | String (10 digits) | ✅ |
| `iban` | شماره شبا | String (IR + 24 digits) | ✅ |

### 6.3 Profile Visibility Rules

- **Contractors with `isProfileComplete = false`** → NOT shown in contractors list
- **Users with incomplete profile** → See warning banner on all pages
- **Profile completion** → Required for full platform access

---

## 7. Service Categories

### 7.1 Electrical Engineering Categories

```kotlin
enum class ServiceCategory {
    ELECTRICAL_INSTALLATION,  // نصب تأسیسات برقی
    ELECTRICAL_DESIGN,        // طراحی سیستم برق
    REPAIR_MAINTENANCE,       // تعمیرات و نگهداری
    CONSULTING,               // مشاوره فنی
    LIGHTING_SYSTEMS,         // سیستم‌های روشنایی
    ELECTRICAL_PANELS,        // تابلوها و زیرساخت
    INDUSTRIAL_ELECTRICAL,    // برق صنعتی
    RESIDENTIAL_ELECTRICAL,   // برق ساختمان
    SMART_SYSTEMS             // سیستم‌های هوشمند
}
```

---

## 8. API Endpoint Structure

### 8.1 Base URLs

- **Backend:** `http://localhost:8080/api`
- **Frontend:** `http://localhost:3000` or `http://localhost:5173`

### 8.2 Main Endpoints

| Resource | Endpoint | Methods |
|----------|----------|---------|
| Auth | `/user/login`, `/user/register` | POST |
| Projects | `/api/projects` | GET, POST |
| Proposals | `/api/proposals` | GET, POST |
| Contractors | `/api/contractors` | GET |
| Stats | `/api/stats` | GET |
| Payments | `/api/payments/*` | Various |

---

## 9. Security Rules

### 9.1 Authentication

- JWT-based token authentication
- Token refresh mechanism
- Secure password hashing (BCrypt)

### 9.2 Authorization

| Role | Permissions |
|------|-------------|
| **Client** | Create projects, view proposals, approve payments |
| **Contractor** | View projects, submit proposals, receive payments |
| **Admin** | All permissions + user management |

### 9.3 CORS Configuration

- Allow frontend origin
- Handle preflight OPTIONS requests
- Use `@Order(Ordered.HIGHEST_PRECEDENCE)` filter

---

## 10. Database Rules

### 10.1 Tables

| Table | Purpose |
|-------|---------|
| `users` | All user accounts |
| `projects` | Project listings |
| `proposals` | Contractor bids |
| `escrows` | Payment escrow tracking |
| `installments` | Milestone payments |
| `idpay_transactions` | IDPay payment records |
| `progress_reports` | Project progress updates |

### 10.2 JPA Query Rules

- **NEVER use computed properties** in @Query annotations
- **ALWAYS use relationship paths**: `p.project.id` NOT `p.projectId`

---

## 11. Error Handling Rules

### 11.1 API Response Format

```json
{
    "success": true/false,
    "data": { ... },
    "message": "Success/Error message",
    "errors": [ ... ]
}
```

### 11.2 HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 500 | Server Error |

---

## 12. Testing Rules

### 12.1 Payment Testing

- **NEVER test live payments** without explicit approval
- Use IDPay sandbox mode for testing
- Mock payment responses in development

### 12.2 Required Tests

- Authentication flow
- Project CRUD operations
- Proposal submission
- Payment initiation (mocked)
---

## 15. AI Agent Instructions

When working on this project:

1. **Read these rules first** before making any changes
2. **Follow the technology stack** - No substitutions
3. **Maintain RTL support** for all UI components
4. **Use green theme** consistently
5. **Annotate payment code** with 🔗 or 📋 markers
6. **Test authentication** before other features

7. **Keep profiles consistent** across all pages
8. **Document API changes** in implementation plans