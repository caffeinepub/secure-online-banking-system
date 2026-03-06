# Secure Online Banking System

## Current State
New project with empty backend and default frontend scaffold. No existing features.

## Requested Changes (Diff)

### Add
- **User Authentication**: Registration (name, email, password, phone), login, logout, JWT-style session via Internet Identity / authorization component
- **Account Management**: Auto-generated account number on registration, starting balance, account status (active/blocked)
- **User Dashboard**: Shows account number, current balance, recent transactions, profile details
- **Money Transfer**: Send money by account number, validate receiver exists, check balance, atomic debit/credit, store transaction record
- **Transaction History**: Full list of all user transactions (sent + received), sorted by latest, with sender/receiver/amount/date/type
- **Admin Dashboard**: View all users, view all transactions, block/unblock user accounts
- **Role-based access**: user vs admin roles enforced on backend

### Modify
- Nothing existing to modify (new project)

### Remove
- Nothing to remove

## Implementation Plan

### Backend (Motoko)
1. **Data Models**
   - `User` record: id, name, email, passwordHash, accountNumber, phone, balance, role (user/admin), status (active/blocked), createdAt
   - `Transaction` record: id, senderAccount, receiverAccount, amount, transactionType, status, createdAt

2. **Stable Storage**
   - `HashMap<Text, User>` keyed by principal/userId
   - `HashMap<Text, User>` lookup by accountNumber
   - `[Transaction]` array for all transactions

3. **Auth APIs**
   - `register(name, email, phone, password)` -> generates accountNumber, hashes password, stores user, returns token
   - `login(email, password)` -> validates credentials, returns user profile
   - `getMe()` -> returns calling user's profile

4. **Account APIs**
   - `getBalance()` -> returns caller's balance
   - `getDashboard()` -> account number, balance, recent 5 transactions, profile

5. **Transfer APIs**
   - `transfer(receiverAccount, amount)` -> validates, deducts sender, credits receiver, records transaction
   - `getTransactions()` -> returns all transactions for caller (sent or received)

6. **Admin APIs**
   - `getAllUsers()` -> admin only
   - `getAllTransactions()` -> admin only
   - `setAccountStatus(userId, status)` -> block/unblock user

### Frontend (React)
1. **Pages**: Login, Register, Dashboard, Transfer, TransactionHistory, AdminPanel
2. **Auth flow**: Store session in localStorage, protected routes
3. **Components**: Navbar, BalanceCard, TransactionTable, UserTable, TransferForm
4. **Responsive layout** with clean modern banking UI
5. **Loading states, error messages, input validation** on all forms
