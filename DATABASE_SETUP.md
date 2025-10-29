# AFAQ v2 - Database Setup Instructions

## Step 1: Access Supabase SQL Editor

1. Go to your Supabase project dashboard at https://supabase.com
2. Navigate to **SQL Editor** in the left sidebar
3. Click **New Query**

## Step 2: Run the Database Schema

1. Copy the entire contents of `supabase/schema.sql`
2. Paste it into the SQL editor
3. Click **Run** or press `Ctrl+Enter`

The schema will create all necessary tables and pre-populate:
- **8 GCC/MENA jurisdiction profiles** (Saudi Arabia, UAE, Qatar, Kuwait, Oman, Bahrain, Egypt, Morocco)
- **6 core frameworks** (ISSB S1, ISSB S2, GRI 2021, TCFD, Tadawul ESG, Vision 2030)
- **7 emission factors** (Saudi/UAE/Qatar grid electricity, diesel, natural gas, CH4, N2O)
- **5 climate scenarios** (IEA NZE, IEA APS, IEA STEPS, NGFS, GCC Regional)

## Step 3: Verify Database Setup

Run this query to verify the setup:

```sql
-- Check jurisdiction profiles
SELECT country_code, country_name, issb_adoption_status FROM jurisdiction_profiles;

-- Check frameworks
SELECT framework_code, name, framework_type FROM frameworks_master;

-- Check emission factors
SELECT factor_name, region, value, unit FROM factors_registry;

-- Check scenarios
SELECT scenario_code, scenario_name, scenario_type FROM scenarios_registry;
```

You should see:
- 8 jurisdiction profiles
- 6 frameworks
- 7 emission factors
- 5 climate scenarios

## Database Schema Overview

### Core Tables

#### Companies
Stores company profiles with multi-country support, industry classification, and size.

#### Projects  
ESG reporting projects with ISSB settings, materiality mode, scenario selection, and assurance intent.

#### Jurisdiction Profiles
GCC/MENA regulatory requirements with ISSB adoption status, filing requirements, and compliance notes.

#### Frameworks Master
ISSB-centric framework registry with alignment levels (core, compatible, mappable, independent).

#### Factors Registry
Versioned emission factors, GWP values, and energy conversions for region-specific calculations.

#### Scenarios Registry
Climate scenarios for forward-looking analysis (ISSB S2.15 compliance).

### New Tables (Added December 2024)

**Data Collection & Processing:**
- **entities**: Organization entities/subsidiaries for multi-entity reporting
- **user_profiles**: Extended user profiles with roles and preferences
- **uploaded_files**: File upload tracking with extraction status and metadata
- **data_points**: Verified ESG data points with source tracking
- **calculations**: Calculation records with formulas and audit trail
- **method_registry**: Calculation methodology library

**Materiality & Compliance:**
- **materiality_assessments**: Double materiality assessments
- **materiality_topics**: Topic-level materiality scores
- **compliance_tracking**: Framework requirement tracking
- **targets**: Climate and ESG targets with progress tracking
- **target_initiatives**: Target achievement initiatives

**Reporting & Assurance:**
- **reports**: ESG report management with multi-language support
- **report_sections**: Report section content and structure
- **assurance_packs**: Audit-ready evidence packages
- **narrative_learning**: AI writing style learning

**Governance & Strategy:**
- **governance**: ESG governance structures and CSR programs
- **stakeholders**: Stakeholder engagement tracking
- **industry_contexts**: Industry-specific ESG context

### Data Processing Tables

- **uploaded_files**: File uploads with AI extraction status
- **data_points**: Verified metrics with ISSB mapping and factor versioning
- **calculations**: Calculation results with audit trail and checksums
- **compliance_tracking**: Real-time ISSB + regional compliance status
- **reports**: Generated reports in multiple formats and languages
- **assurance_packs**: Evidence ledger for ISAE 3410 readiness

### Security

All sensitive tables have **Row Level Security (RLS)** enabled:
- Users only see their own companies, projects, and data
- RLS policies enforce user isolation at the database level

## Next Steps

After running the schema:
1. Create your account at `/signup`
2. Complete the 5-step ISSB-aware onboarding wizard
3. Start your ESG reporting journey!

## Troubleshooting

**Error: relation already exists**
- This means the tables are already created. You can either:
  - Drop existing tables first (⚠️ destructive): `DROP TABLE IF EXISTS [table_name] CASCADE;`
  - Or skip the schema creation if it's already set up

**Error: permission denied**
- Make sure you're using the Supabase SQL Editor as the project owner
- Check that your Supabase project is active and accessible
