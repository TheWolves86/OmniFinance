
# OmniFinance

A mobile personal finance, budget tracking, and money management app built with React Native, Expo, SQLite, and multi-provider AI.

## About

OmniFinance helps forgetful people like me track daily expenses, manage multiple bank accounts, monitor budgets, pay bills, and manage loans from a single, offline-first mobile application.Cause I was also tired of writing each transacton in my notes.

The app was designed for:

* Everyday UPI & card spenders who want automated expense capture
* Multi-account owners (Savings, Salary, Credit Cards, Cash, Wallets)
* Privacy-conscious users who do not want their financial SMS sent to cloud servers
* Anyone managing recurring bills, EMI loans, and insurance renewals
* People looking for an intelligent, interactive AI financial advisor with local-first data privacy

Users can log income and expenses,automatically detect upi transaction,magae budget,insurances and loans and also you can chat with an AI coach to provide real help.

## Features

### First-Time Setup & Onboarding

* Multi-screen onboarding experience
* Feature overview and privacy assurance
* Notification capture permission configuration
* Optional AI provider and API key setup

### Accounts Management

* Support for multiple account types:
  * Bank Accounts
  * Credit Cards
  * Cash / Wallets
  * Investments
* Real-time balance updates
* Custom account colors and icons(idk why I made this)

### Transaction Tracking & On-Device Capture

* Add income and expense transactions
* Categorize with custom tags and notes
* Filter and search transaction history
* **Automated Notification Capture (Android)**:(a feature so good)
  * Listens locally for UPI and bank SMS/app notifications
  * Automatic parser for Indian banking alerts (Google Pay, PhonePe, Paytm, CRED, Bank SMS)
  * Review queue with one-tap approval before anything enters the ledger
  * Intelligent duplicate detection

### Budget Management

* Monthly category-wise spending budgets.
* Real-time budget progress and percentage showcase.
* Warning alerts when approaching or exceeding limits.

### Savings Goals

* Set financial targets with dates so you don't forget
* Add deposits directly deducted from chosen accounts
* Withdraw savings
* Progress tracking

### Bills & Subscriptions

* Track one-time and recurring monthly bills
* Due date Alerts
* Mark as paid with automatic expense logging

### Loans & Debt Tracking

* Track loans with principal, interest, and monthly EMI
* Record EMI payments with automatic balance deduction
* Remaining amount and months-paid progress tracker

### Insurance Policies

* Track health, life, vehicle, and property insurance policies
* Premium amount and renewal date reminders

### AI Financial Coach

* A smart asf(like me) financial assistant with function calling.
* Multi-provider support:
  * Google Gemini (e.g., `gemini-3.7-flash`)
  * Anthropic Claude (e.g., `claude-sonnet-5`)
  * OpenAI (e.g., `gpt-5.6-luna`)
  * xAI Grok (e.g., `grok-4.6`)
* Explores real account balances, recent spends, bills, and budget health, and more that you can't even track.
* Safe write operations requiring user confirmation

### Settings & Privacy

* Choose preferred AI provider & manage API keys (stored in secure hardware storage)
* Notification preferences and capture toggle
* Reset database / factory reset option

---

## Tech Stack

### Frontend
* React Native
* Expo (SDK 57)
* Expo Router
* TypeScript
* React Native Reanimated
* Gorhom Bottom Sheet

### Local Storage & Database
* SQLite (`expo-sqlite`)
* Secure Storage (`expo-secure-store`)
* AsyncStorage (`@react-native-async-storage/async-storage`)(barely used)

### Native Android Bridge
* Custom Java Notification Listener Plugin (`OmniFinanceCaptureModule`)

---

## Screens

* Dashboard (Financial Overview & Quick Access)
* Activity (Transaction History & Capture Review Queue)
* Goals (Savings Targets)
* Reports (Visual Income, Expense & Category Analytics)
* Accounts Management
* Budgets
* Bills & Subscriptions
* Loans & EMIs
* Insurance Policies
* AI Financial Coach
* AI Settings
* Notification Settings & Inbox
* Onboarding Flow


### Installation

## For Android

Just Downlaod the apk from the release.

## Future Improvements

* Biometric App Lock (Fingerprint / Face ID)
* Receipt scanner using on-device OCR
* Custom export to CSV and PDF reports
* Advanced recurring transaction frequency rules (custom intervals)
* Multi-currency support

---

## Project Status

**Version**: V1.0.0 (Production-Ready)

## Where was AI used?

Ai was used to get help in making the ai chat feature and the automatic notification capture feature.

## Demo Video



https://github.com/user-attachments/assets/9a4a2218-da4e-4414-806b-2947695f05bc

## Image of the app



<img width="1080" height="2220" alt="Screenshot_20260831-223020_OmniFinance" src="https://github.com/user-attachments/assets/4a4103dd-da0b-4594-a850-775b489a24bf" />
