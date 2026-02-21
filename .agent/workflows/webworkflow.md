---
description: his workflow defines the end-to-end lifecycle of electrical engineering projects, from project creation and contractor selection to execution, monitoring, secure payment settlement, and post-project evaluation, ensuring transparency, trust,
---

# Electrical Engineering Marketplace - End-to-End Workflow

## 1. Introduction

This document defines the complete operational workflows for the **Electrical Engineering Services Marketplace**. It details user interactions, system logic, financial transactions via IDPay, and state transitions for projects and proposals.

**Key Actors:**
- **Client (Client):** Employer posting projects.
- **Contractor (Contractor):** Electrical engineer/specialist.
- **Admin:** Platform administrator.
- **System:** The platform backend/frontend logic.
- **IDPay Gateway:** External payment service provider (API v1.1).

---

## 2. Authentication & Onboarding Workflow

### 2.1 User Registration
1. **User** visits `/login` and selects "Register".
2. **User** enters mobile number.
3. **System** sends OTP (simulated/real).
4. **User** enters OTP.
5. **User** selects Role: `CLIENT` or `CONTRACTOR`.
6. **System** creates `User` entity with basic info.

### 2.2 Profile Completion (Mandatory for Full Access)
*Goal: Ensure trust and legal compliance.*

**Contractor Flow:**
1. **Contractor** attempts to view "Contractors List" or "Submit Proposal".
2. **System** checks `user.isProfileComplete`.
3. **If False:** Redirects to `/complete-profile`.
4. **Contractor** fills:
   - Full Name
   - National ID (10 digits)
   - IBAN (Sheba)
   - Skills & Experience
   - Uploads Certifications (optional)
5. **System** validates inputs and saves. Sets `isProfileComplete = true`.
6. **System** allows access to restricted features.

**Client Flow:**
1. **Client** attempts to "Create Project".
2. **System** checks `user.isProfileComplete`.
3. **If False:** Redirects to `/complete-profile`.
4. **Client** fills:
   - Full Name
   - National ID
   - IBAN
5. **System** saves and authorizes project creation.

---

## 3. Project Lifecycle Workflow

### 3.1 Project Creation
1. **Client** navigates to `/projects/new`.
2. **Client** fills project details:
   - Title, Description, Category (e.g., Lighting, Design).
   - Budget Range (Min/Max).
   - Deadline.
   - Payment Preference (Secure Payment, Installment, Barter).
3. **Client** submits form.
   - **API:** `POST /api/projects`
4. **System** creates Project with status `OPEN`.
5. **System** notifies relevant Contractors (via notification/email).

### 3.2 Proposal Submission
1. **Contractor** browses `/projects` or receives notification.
2. **Contractor** views project details.
3. **Contractor** clicks "Submit Proposal".
4. **Contractor** enters:
   - Proposed Price.
   - Estimated Duration.
   - Description/Strategy.
5. **Contractor** submits.
   - **API:** `POST /api/proposals`
6. **System** saves Proposal with status `PENDING`.

### 3.3 Contractor Selection
1. **Client** views "Project Dashboard".
2. **Client** reviews list of Proposals (Price, Contractor Rating, Experience).
3. **Client** selects a Proposal.
4. **System** changes Proposal status to `ACCEPTED`.
5. **System** changes Project status to `WAITING_FOR_PAYMENT`.

---

## 4. Financial Workflows (IDPay Integration) 🔗

*All monetary transactions MUST go through IDPay API v1.1.*

### 4.1 Escrow Payment (Secure Transaction)
*Funds are held by the platform until project completion.*

1. **Initiation:**
   - **Client** clicks "Pay & Start Project" on the accepted proposal.
   - **Frontend** calls `POST /api/payments/escrow/{projectId}/pay`.
   
2. **Backend Processing:**
   - **Backend** creates `Escrow` entity (status: `PENDING`).
   - **Backend** creates `IDPayTransaction` entity.
   - **Backend** calls **IDPay API**: `POST /v1.1/payment` 🔗
     - Body: `{ order_id: "TRX_...", amount: 50000000, callback: ".../payment/callback" }`
   - **IDPay** returns `{ id: "...", link: "https://idpay.ir/..." }`.
   - **Backend** returns payment link to Frontend.

3. **User Payment:**
   - **Frontend** redirects **Client** to IDPay payment gateway.
   - **Client** completes payment.

4. **Verification (Callback):**
   - **IDPay** redirects user to `.../payment/callback`.
   - **Frontend** grabs params (`status`, `track_id`, etc.) and calls backend.
   - **API:** `POST /api/payments/callback`.
   - **Backend** calls **IDPay API**: `POST /v1.1/payment/verify` 🔗.
   - **If Success:**
     - Update `IDPayTransaction` to `VERIFIED`.
     - Update `Escrow` to `HELD`.
     - Update Project status to `IN_PROGRESS`.
   - **Frontend** shows "Success" page.

### 4.2 Installment Payment (Milestone-based)
*Payment is split into chunks (e.g., 30% start, 30% mid, 40% end).*

**Step 1: First Installment**
1. **Client** agrees to installments.
2. **System** generates `Installment` records (e.g., 3 records).
3. **Client** pays 1st installment (Same IDPay flow as Escrow).
4. **System** marks 1st installment `PAID`.
5. **System** marks Project `IN_PROGRESS`.

**Step 2: Subsequent Installments**
1. **Contractor** requests next payment (or Milestone reached).
2. **Client** approves.
3. **Client** pays next installment via IDPay 🔗.

### 4.3 Payment Release (Settlement)
*Transferring funds from Platform Account to Contractor.*

1. **Condition:** Project is `COMPLETED` and Client approves.
2. **Admin/System Action:**
   - **Backend** calculates platform fee (e.g., 10%).
   - **Backend** transfers remaining amount to **Contractor's IBAN**.
   - *Note: If IDPay supports Payout API, use it. Otherwise, this is a manual/batch transfer process marked in System.*
   - **System** updates `Escrow` status to `RELEASED`.

### 4.4 Refund / Dispute
1. **Client/Contractor** raises Dispute.
2. **Project** status becomes `DISPUTE`.
3. **Admin** reviews chat logs and evidence.
4. **Resolution:**
   - **Refund Client:** System records refund, money returned manually/via gateway.
   - **Release to Contractor:** System releases funds.

---

## 5. Execution & Monitoring Workflow

### 5.1 Progress Reporting
1. **Contractor** works on project.
2. **Contractor** goes to Project Detail.
3. **Contractor** clicks "Add Progress Report".
4. **Contractor** uploads photos/text description.
5. **System** notifies **Client**.
6. **Client** views report on Dashboard.

### 5.2 Project Completion
1. **Contractor** marks project as "Finished".
2. **System** notifies **Client**.
3. **Client** reviews work.
   - **Option A:** Approve → Go to "Payment Release".
   - **Option B:** Request Revision → Project stays `IN_PROGRESS`.

---

## 6. Feedback & Rating
1. **After Payment Release**, both parties are prompted to rate.
2. **Client** rates Contractor (1-5 Stars + Comment).
   - Affects Contractor's public profile score.
3. **Contractor** rates Client.
4. **System** recalculates average ratings.
5. **Project** moves to `ARCHIVED` / `COMPLETED` history.

---

## 7. System Architecture Implementation Reference

### Frontend Pages Mapping
- `/login`, `/register`: Auth flow.
- `/dashboard`: Role-specific view (Client: My Projects; Contractor: My Bids).
- `/projects/new`: Create project form.
- `/projects`: Search/Filter projects.
- `/projects/[id]`: Details, Proposals, Progress Reports.
- `/contractors`: Public list of verified contractors.
- `/profile/complete`: Mandatory profile completion form.

### Backend Controller Mapping
- `AuthController`: Login/Register.
- `ProjectController`: CRUD Projects.
- `ProposalController`: Submit/Accept Proposals.
- `ContractorController`: List/Search Contractors.
- `PaymentController`: Handle IDPay redirects, callbacks, verification.
- `StatsController`: Homepage counters.

---

## 8. Development Guidelines (AI Agent)

When modifying this system:
1. **Always check `isProfileComplete`** before allowing sensitive actions.
2. **Never mock payments** in "Production Mode"; always use the IDPay Service.
3. **Maintain Data Integrity:** A project cannot be `IN_PROGRESS` without a verified payment/escrow record (unless Barter/Guarantee).
4. **Security:** Verify JWT tokens for every API call. Ensure Users can only edit their own data.
